"""End-to-end checks for the disposable localhost server used in check_social."""
from struct import unpack
from urllib.parse import unquote
from check_social import reader, button, snap, BASE, ADMIN, errors, expect, sync_playwright


def fits(page):
    for width in (320, 390, 768, 1280):
        page.set_viewport_size({"width": width, "height": 884})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (page.url, width)
    page.set_viewport_size({"width": 390, "height": 884})


def measure(browser):
    page = reader(browser)
    posts = []
    page.on("request", lambda r: posts.append(r.post_data_json) if r.method == "POST" else None)
    page.goto(BASE + "/?src=club01", wait_until="networkidle")
    page.locator(".im-hero a[href^='/dilemma/']").click()
    expect(page).to_have_url(BASE + "/dilemma/?src=club01")
    expect(page.locator(".languages")).to_be_visible()
    assert not posts
    page.locator("#visit-prompt input").check()
    with page.expect_response(lambda r: r.request.method == "POST") as visit:
        button(page, "Allow counting").click()
    assert visit.value.ok
    assert posts[0]["source"] == "club01" and posts[0]["region"] == "in"
    page.locator(".round-picker select").select_option("credit")
    button(page, "हिन्दी").click()
    expect(page.locator(".play h2")).to_contain_text("श्रेय")
    fits(page)
    page.evaluate("scrollTo(0,0)")
    snap(page, "hindi")
    page.locator(".round-options button").first.click()
    button(page, "Hinglish").click()
    expect(page.locator(".play")).to_have_attribute("lang", "hi-Latn")
    expect(page.locator(".twist")).to_be_visible()
    snap(page, "hinglish")
    button(page, "हिन्दी").click()
    expect(page.locator(".play")).to_have_attribute("lang", "hi")
    with page.expect_response(lambda r: r.request.method == "POST") as completion:
        page.locator(".round-options button").nth(1).click()
    assert completion.value.ok
    assert posts[1] == dict(kind="complete", source="club01", id=posts[0]["id"], region="in")
    button(page, "Share result card ↗").click()
    expect(page.locator(".card-preview img")).to_be_visible()
    url = unquote(page.locator(".card-preview a[target]").get_attribute("href"))
    assert "?src=card&lang=hi#credit" in url and "club01" not in url
    with page.expect_download() as dl:
        page.locator(".card-preview [download]").click()
    content = dl.value.path().read_bytes()
    assert content[:4] == b"\x89PNG" and unpack(">II", content[16:24]) == (1080, 1350)
    snap(page, "card")
    button(page, "Close card").click()
    button(page, "सहेजें").click()
    expect(page.get_by_text("Saved on this browser.", exact=False)).to_be_visible()
    page.goto(BASE + "/profile/")
    expect(page.locator(".week-strip [data-played=true]")).to_have_count(1)
    fits(page)
    assert page.locator(".week-strip span").evaluate_all(
        "dates=>dates.every(d=>d.clientHeight<=parseFloat(getComputedStyle(d).lineHeight)*2+1 && d.scrollWidth<=d.clientWidth)")
    snap(page, "week-test")
    button(page, "Share result card ↗").click()
    expect(page.locator(".card-preview img")).to_be_visible()
    button(page, "Close card").click()
    button(page, "Privacy & visit settings").click()
    button(page, "No thanks").click()
    page.goto(BASE + "/dilemma/")
    expect(page.locator(".play")).to_have_attribute("lang", "hi")
    for _ in range(2):
        page.locator(".round-options button").first.click()
    expect(page.locator(".result-button")).to_be_visible()
    assert len(posts) == 2 and not page.evaluate("localStorage.getItem('im.visitor')")
    admin = reader(browser, 1280)
    admin.goto(BASE + "/owner/")
    admin.get_by_label("Owner key").fill(ADMIN)
    button(admin, "Open dashboard").click()
    table = admin.get_by_role("region", name="Campaign results")
    expect(table).to_contain_text("club01")
    for name in ("India", "club01"):
        assert int(table.locator("tr", has_text=name).locator("td").nth(1).inner_text()) > 0
    admin.get_by_text("Make a campaign link").click()
    admin.get_by_label("Source code").fill("campus07")
    expect(admin.get_by_label("Copy this link")).to_have_value(BASE + "/dilemma/?src=campus07")
    table.evaluate("el=>window.scrollTo(0,el.getBoundingClientRect().top+scrollY-205)")
    snap(admin, "test-report")
    fits(admin)
    admin.get_by_text("WhatsApp Channel", exact=True).click()
    field = admin.get_by_label("Public channel URL")
    for value in ("https://whatsapp.com/channel/LocalTestOnly", ""):
        field.fill(value)
        button(admin, "Save channel").click()
        expect(admin.locator(".campaign-settings [role=status]")).to_contain_text(
            "published" if value else "removed")
        assert admin.request.get(BASE + "/api/pilot/").json() == {"channel": value}
    print("Consent, first source, analytics payload, opt-out, three languages, PNG, summary and dashboard passed.")


def private(browser):
    host = reader(browser, 1280)
    host.goto(BASE + "/groups/")
    button(host, "No thanks").click()
    fits(host)
    snap(host, "group-create")
    button(host, "Create private link →").click()
    button(host, "Copy group link").click()
    expect(host.get_by_text("Group link copied.")).to_be_visible()
    url = host.evaluate("navigator.clipboard.readText()")
    assert url == host.url and "/groups/#" in url
    guests = [reader(browser) for _ in range(6)]
    for i, guest in enumerate(guests):
        guest.goto(url)
        expect(guest.locator(".picks")).to_be_visible()
        expect(guest.locator(".host-tools")).to_have_count(0)
        if i == 5:
            expect(guest.locator(".group-results")).to_contain_text("Submit to see")
            expect(guest.locator(".tally")).to_have_count(0)
            break
        if i == 0:
            button(guest, "Round 2").click()
            expect(guest.locator(".sheet")).to_contain_text("Return to this link")
            button(guest, "Round 1").click()
            button(guest, "Hinglish").click()
            expect(guest.locator(".sheet")).to_have_attribute("lang", "hi-Latn")
        for pick in (i % 2, 1):
            guest.locator(".picks button").nth(pick).click()
        button(guest, "Group ko bhejein" if i == 0 else "Submit to group").click()
        expect(button(guest, "Withdraw my response")).to_be_visible()
        expect(guest.locator(".tally")).to_have_count(3 if i == 4 else 0)
    host.reload()
    expect(host.locator(".group-results")).to_contain_text("3 of 5 switched")
    host.locator(".group-results").scroll_into_view_if_needed()
    snap(host, "test-group")
    button(guests[0], "Withdraw my response").click()
    expect(guests[0].locator(".group-results")).to_contain_text("4 group responses")
    button(host, "Open round 2 early").click()
    expect(host.locator(".sheet h2")).not_to_have_text(guests[0].locator(".sheet h2").inner_text())
    guests[1].reload()
    expect(guests[1].locator(".picks")).to_be_visible()
    button(host, "Close and delete group").click()
    expect(button(host, "Create private link →")).to_be_visible()
    guests[1].reload()
    expect(guests[1].locator(".groups [role=alert]")).to_contain_text("expired or been closed")
    print("Group creation, five players, guest restrictions, withdrawal, rematch, closure passed.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        guard = browser.new_page()
        response = guard.request.post(BASE + "/api/pilot/", data={"kind": "report"},
                                      headers={"Origin": BASE, "Authorization": "Bearer " + ADMIN})
        assert response.ok, "Use only disposable localhost storage"
        assert guard.request.get(BASE + "/api/pilot/").json() == {"channel": ""}
        guard.close()
        measure(browser)
        private(browser)
        assert not errors, errors
        browser.close()
