"""Test a disposable local Next server on 3211 with the dummy admin below.
Use PILOT_SQLITE_FILE=:memory: and no DATABASE_URL. Never run on real data.
"""
from pathlib import Path
from uuid import uuid4
import os
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:3211"
ADMIN = "local-test-only-000000000000000000000"
SHOTS = os.environ.get("INDIC_SCREENSHOTS")
errors = []


def snap(page, name):
    if SHOTS:
        page.screenshot(path=str(Path(SHOTS) / (name + ".png")), animations="disabled")


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def reader(browser, width=390):
    context = browser.new_context(viewport={"width": width, "height": 884},
                                  permissions=["clipboard-read", "clipboard-write"])
    context.route("**/*", lambda route: route.continue_()
                  if route.request.url.startswith(BASE + "/") else route.abort())
    page = context.new_page()
    page.set_default_timeout(7000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error"
            and "Failed to load resource" not in msg.text else None)
    page.on("dialog", lambda dialog: dialog.accept())
    return page


def join(page):
    page.goto(BASE + "/stories/")
    button(page, "Join or sign in").click()
    page.get_by_label("Nickname", exact=True).fill("Oak" + uuid4().hex[:9])
    page.locator("dialog[open] input[type=checkbox]").check()
    button(page, "Create free account").click()
    button(page, "I’ve saved my key").click()
    expect(button(page, "Share a decision")).to_be_visible()


def stories(browser):
    page, admin, friend = reader(browser), reader(browser, 1280), reader(browser)
    join(page)
    button(page, "Share a decision").click()
    question = "Will I be able to complete the exercise in time?"
    page.locator("[name=scene]").fill("I have committed to a new morning exercise every day for a month.")
    page.locator("[name=question]").fill(question)
    page.locator("label.agree input").check()
    button(page, "Submit for review").click()
    expect(page.get_by_text(question)).to_be_visible()
    join(friend)
    expect(friend.get_by_text(question)).to_have_count(0)
    admin.goto(BASE + "/owner/")
    admin.get_by_label("Owner key").fill(ADMIN)
    button(admin, "Open dashboard").click()
    button(admin, "Review stories").click()
    button(admin, "Approve story").first.click()
    expect(button(admin, "Approve story")).to_have_count(0)
    friend.reload()
    button(friend, "Predict yes").click()
    expect(friend.get_by_text("Your prediction", exact=False)).to_be_visible()
    button(friend, "My stories & predictions").click()
    expect(friend.get_by_text(question)).to_be_visible()
    button(page, "Delete story").click()
    expect(page.get_by_text(question)).to_have_count(0)
    friend.reload()
    expect(button(friend, "Share a decision")).to_be_visible()
    expect(friend.get_by_text(question)).to_have_count(0)
    print("Story review, prediction, follow and deletion passed.")


def daily(browser):
    page = reader(browser, 1280)
    requests = []
    page.on("request", lambda r: requests.append(r.post_data) if r.method == "POST" else None)
    page.goto(BASE + "/dilemma/")
    page.locator(".round-options button").first.click()
    page.locator(".round-options button").nth(1).click()
    expect(page.locator(".lens")).to_be_visible()
    expect(page.locator(".counter h3")).to_have_count(1)
    button(page, "Save for review").click()
    expect(page.get_by_text("Saved on this browser.", exact=False)).to_be_visible()
    assert not requests, requests
    button(page, "See results without voting").click()
    expect(page.locator(".poll div[role=status]")).to_contain_text("0 votes")
    button(page, "Add my vote").click()
    expect(page.locator(".poll div[role=status]")).to_contain_text("1 vote")
    button(page, "Withdraw my vote").click()
    expect(page.locator(".poll div[role=status]")).to_contain_text("0 votes")
    page.locator(".counter").scroll_into_view_if_needed()
    page.evaluate("window.scrollTo(0,document.querySelector('.counter').getBoundingClientRect().top+scrollY-50)")
    snap(page, "reasoning")
    page.get_by_text("Take my choices", exact=False).click()
    expect(page.locator("#reason")).to_be_visible()
    page.goto(BASE + "/profile/")
    expect(page.locator(".score")).to_contain_text("1 of 1")
    snap(page, "history")
    button(page, "Remove round").click()
    expect(page.locator(".sheet")).to_contain_text("first round")
    page.locator(".auto-round input").check()
    page.goto(BASE + "/dilemma/#credit")
    for _ in range(2):
        page.locator(".round-options button").nth(2).click()
    expect(page.locator(".counter h3")).to_have_count(2)
    page.goto(BASE + "/profile/")
    expect(page.locator(".score")).to_contain_text("0 of 1")
    page.locator(".auto-round input").uncheck()
    page.reload()
    expect(page.locator(".auto-round input")).not_to_be_checked()
    print("Private daily play, vote, withdrawal, discussion, history and third option passed.")


def challenge(browser):
    me, guest = reader(browser, 1280), reader(browser)
    me.goto(BASE + "/challenge/")
    for _ in range(5):
        me.locator(".picks button").first.click()
    button(me, "← Back one choice").click()
    me.locator(".picks button").first.click()
    button(me, "Create a share link").click()
    button(me, "Copy link").click()
    expect(me.get_by_text("Copied!", exact=True)).to_be_visible()
    url = me.evaluate("navigator.clipboard.readText()")
    assert url.startswith(BASE + "/challenge/#") and len(url.split("#")[1]) == 32
    counts = []
    guest.on("request", lambda r: counts.append(r.post_data_json)
             if r.method == "POST" and r.url == BASE + "/api/pilot/" else None)
    guest.goto(url)
    expect(guest.locator(".picks button")).to_have_count(3)
    button(guest, "Allow counting").click()
    button(guest, "हिन्दी").click()
    expect(guest.locator(".game .sheet")).to_have_attribute("lang", "hi")
    snap(guest, "friend")
    for i in range(5):
        guest.locator(".picks button").nth(0 if i < 3 else 1).click()
        guest.locator(".picks button").first.click()
    button(guest, "Reveal answers").click()
    expect(guest.locator(".score")).to_contain_text("5 of 5")
    expect(guest.locator(".score")).to_contain_text("agreed on 3")
    assert [c["kind"] for c in counts] == ["visit", "complete"]
    assert all(c["source"] == "friend" and url.split("#")[1] not in str(c) for c in counts)
    button(guest, "Share result card ↗").click()
    expect(guest.locator(".card-preview img")).to_be_visible()
    assert url.split("#")[1] not in guest.locator(".card-preview [target=_blank]").get_attribute("href")
    button(guest, "Close card").click()
    guest.evaluate("window.scrollTo(0,0)")
    snap(guest, "result")
    me.reload()
    button(me, "Disable link").click()
    expect(button(me, "Disable link")).to_have_count(0)
    guest.reload()
    expect(guest.locator(".game [role=alert]")).to_contain_text("expired")
    print("Two independent browsers, link creation, scoring and revocation passed.")


def widths(browser):
    page = reader(browser)
    for path in ["", "challenge/", "stories/", "profile/", "dilemma/", "community/"]:
        page.goto(BASE + "/" + path, wait_until="networkidle")
        for width in [320, 390, 768, 931, 1024, 1280, 1440]:
            page.set_viewport_size({"width": width, "height": 900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (path, width)
            if width in (390, 1440) and path in ("", "dilemma/"):
                snap(page, (path.strip("/") or "home") + str(width))
    print("42 layout checks passed.")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        guard = browser.new_page()
        response = guard.request.post(BASE + "/api/pilot/", data={"kind": "report"},
                                      headers={"Origin": BASE, "Authorization": "Bearer " + ADMIN})
        assert response.ok, "Start the disposable server with the local test admin"
        guard.close()
        widths(browser)
        daily(browser)
        challenge(browser)
        stories(browser)
        assert not errors, errors
        browser.close()
