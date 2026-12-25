"""Exercise the home, rehearsal and trainer flows against disposable local storage."""
from check_social import BASE, ADMIN, reader, button, snap, expect, sync_playwright, errors


def first_screen(page, selector, height=844):
    target = page.locator(selector).first
    expect(target).to_be_visible()
    rect = target.bounding_box()
    bottom = round(rect["y"] + rect["height"])
    print(page.url, "first choice ends at", bottom)
    assert bottom <= height and rect["y"] > 0, rect
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")


def practice(browser):
    p = reader(browser)
    requests = []
    p.on("request", lambda r: requests.append(r.post_data) if r.method == "POST" else None)
    p.goto(BASE + "/?src=club03", wait_until="networkidle")
    p.set_viewport_size({"width": 390, "height": 844})
    snap(p, "home-mobile")
    p.set_viewport_size({"width": 1366, "height": 900})
    snap(p, "home-desktop")
    p.set_viewport_size({"width": 390, "height": 844})
    p.locator(".im-hero .im-btn").first.click()
    expect(p).to_have_url(BASE + "/dilemma/?src=club03#deadline")
    first_screen(p, ".round-options button")
    snap(p, "deadline")
    expect(p.locator(".round-picker optgroup").first.locator("option")).to_have_count(10)
    expect(p.locator(".round-picker option")).to_have_count(100)
    button(p, "Show a sample reply ↓").click()
    draft = p.locator(".rehearse textarea").first
    expect(draft).to_have_value("Friday is our target. The hardest test is still open. Can I confirm by 4 pm today?")
    draft.fill("private-test-draft")
    button(p, "हिन्दी").click()
    expect(p.locator(".rehearse")).to_have_attribute("lang", "hi")
    assert "शुक्रवार" in draft.input_value()
    button(p, "English").click()
    expect(draft).to_have_value("private-test-draft")
    for i in (0, 1):
        p.locator(".round-options button").nth(i).click()
    expect(p.locator(".rehearse")).to_contain_text("A range")
    expect(draft).to_have_value("private-test-draft")
    button(p, "See their objection →").click()
    p.locator(".rehearse textarea").last.fill("private-test-follow-up")
    button(p, "Copy both lines").click()
    expect(p.locator(".rehearse [role=status]")).to_have_text("Copied.")
    assert p.evaluate("navigator.clipboard.readText()").replace("\r\n", "\n") == "private-test-draft\n\nprivate-test-follow-up"
    assert not p.evaluate("JSON.stringify([localStorage,sessionStorage,location.href]).includes('private-test-')")
    assert not requests, requests
    p.locator(".rehearse a[href^='/groups/']").click()
    expect(p.locator(".preview")).to_contain_text("Friday")
    for width, height in [(320, 700), (360, 740), (390, 844)]:
        p.set_viewport_size({"width": width, "height": height})
        for lang, slug in [("en", "expert"), ("hi", "credit"), ("hinglish", "parents")]:
            p.goto(BASE + "/dilemma/?src=club03&lang=" + lang + "#" + slug)
            expect(p.locator(".play")).to_have_attribute("lang", "hi-Latn" if lang == "hinglish" else lang)
            first_screen(p, ".round-options button", height)
    assert not requests
    print("Home, private drafts, language switching, mobile first choices passed.")


def trainers(browser):
    p = reader(browser)
    posted = []
    p.on("request", lambda r: posted.append(r.post_data_json) if r.method == "POST" else None)
    p.goto(BASE + "/groups/?pack=voice")
    expect(p.locator(".preview")).to_contain_text("manager")
    button(p, "No thanks").click()
    snap(p, "trainer-mobile")
    p.locator(".guide-toggle summary").click()
    expect(p.locator(".session-guide")).to_contain_text("Day seven")
    p.emulate_media(media="print")
    expect(p.locator(".session-guide")).to_be_visible()
    for selector in (".im-head", ".templates", ".preview", ".im-foot", ".host-panel > button"):
        expect(p.locator(selector)).to_be_hidden()
    p.emulate_media(media="screen")
    for i in range(5):
        p.locator(".templates button").nth(i).click()
        expect(p.locator(".preview h3")).to_have_count(2)
        expect(p.locator(".session-guide")).to_contain_text(p.locator(".preview h3").first.inner_text())
    p.locator(".templates button").last.click()
    selects = p.locator(".host-panel select")
    selects.first.select_option("salary")
    selects.last.select_option("salary")
    expect(button(p, "Create private link →")).to_be_disabled()
    selects.last.select_option("credit")
    expect(button(p, "Create private link →")).to_be_enabled()
    assert not posted, posted
    p.locator(".templates button").nth(2).click()
    button(p, "Hinglish").click()
    button(p, "Private link banayein →").click()
    expect(p.locator(".host-tools")).to_be_visible()
    assert posted[0]["slug"] == "dream" and posted[0]["next"] == "parents"
    assert "?lang=hinglish#" in p.url
    for label, status in [("Copy round 2 reminder", "Reminder copied."), ("Copy invite", "Invite copied.")]:
        button(p, label).click()
        expect(p.locator(".host-tools [role=status]")).to_have_text(status)
        message = p.evaluate("navigator.clipboard.readText()")
        assert p.url in message and posted[0]["manager"] not in message
        if "reminder" in label:
            assert message.count("IST") == 2
    guest = reader(browser)
    guest.goto(p.url)
    expect(guest.locator(".sheet")).to_have_attribute("lang", "hi-Latn")
    first_screen(guest, ".picks button")
    for _ in range(2):
        guest.locator(".picks button").first.click()
    guest.locator(".group-practice summary").click()
    expect(guest.locator(".rehearse textarea")).to_be_visible()
    expect(guest.locator(".session-guide, .host-tools, .rehearse a")).to_have_count(0)
    repeat = p.locator(".host-tools a[href*='pack=career']").last.get_attribute("href")
    assert "#" not in repeat
    guest.locator(".rehearse textarea").fill("my local words")
    button(guest, "Group ko bhejein").click()
    expect(button(guest, "Withdraw my response")).to_be_visible()
    expect(guest.locator(".rehearse textarea")).to_have_value("my local words")
    button(p, "Close and delete group").click()
    expect(p.locator(".templates")).to_be_visible()
    p.goto(BASE + repeat)
    expect(p.locator(".templates button").nth(2)).to_have_attribute("aria-pressed", "true")
    print("All trainer packs, print, custom selections, reminders, rehearsal and reuse passed.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        guard = browser.new_page()
        assert guard.request.post(BASE + "/api/pilot/", data={"kind": "report"},
                                  headers={"Origin": BASE, "Authorization": "Bearer " + ADMIN}).ok
        guard.close()
        practice(browser)
        trainers(browser)
        assert not errors, errors
        browser.close()
