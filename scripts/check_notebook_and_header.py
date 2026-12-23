"""Smoke test the local production preview on port 3211 with disposable storage.

Run python scripts/check_notebook_and_header.py with Playwright and Chromium.
This never attaches to an existing browser profile or submits data to the site.
"""
import json
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:3211"


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def add_note(page, text):
    page.get_by_label("Private reflection").fill(text)
    page.locator(".reflect-consent input").check()
    button(page, "Save locally").click()
    expect(page.get_by_text(text, exact=True)).to_be_visible()


def notebook(page):
    page.goto(BASE + "/lab/")
    fields = page.locator("#my-decision textarea")
    fields.nth(0).fill("Disposable decision")
    fields.nth(1).fill("A fictional constraint")
    button(page, "Save to notebook").click()
    expect(page.get_by_text("Saved in this browser.", exact=True)).to_be_visible()
    page.goto(BASE + "/reflect/")
    add_note(page, "Disposable reflection")
    page.reload()
    rows = page.locator(".reflect-list article")
    expect(rows).to_have_count(2)
    delete = button(page, "Delete all")
    delete.click()
    expect(button(page, "Cancel")).to_be_focused()
    page.keyboard.press("Escape")
    expect(delete).to_be_focused()
    delete.click()
    button(page, "Cancel").click()
    expect(rows).to_have_count(2)

    other = page.context.new_page()
    other.goto(BASE + "/reflect/")
    delete.click()
    other.get_by_text("Record what happened", exact=True).click()
    other.locator(".follow-up textarea").fill("Edited in second tab")
    button(other, "Save follow-up locally").click()
    expect(other.locator(".case-update")).to_be_visible()
    button(page, "Delete permanently").click()
    expect(page.locator(".case-update")).to_be_visible()
    expect(rows).to_have_count(2)
    delete.click()
    add_note(other, "Added in second tab")
    button(page, "Delete permanently").click()
    expect(rows).to_have_count(3)
    other.close()

    delete.click()
    expect(page.locator("#erase-summary")).to_contain_text("3 reflections and 1 follow-up")
    with page.expect_download() as result:
        button(page, "Export a copy first (JSON)").click()
    notes = json.loads(result.value.path().read_text(encoding="utf8"))["reflections"]
    assert len(notes) == 3
    assert any(n.get("followUps", [{}])[0].get("text") == "Edited in second tab" for n in notes)
    button(page, "Delete permanently").click()
    expect(page.get_by_text("Nothing saved yet")).to_be_visible()
    page.reload()
    expect(delete).to_be_disabled()
    expect(rows).to_have_count(0)


def header(page):
    page.goto(BASE + "/")
    menu = button(page, "Menu")
    nav = page.get_by_role("navigation", name="Main")
    for width, height in [(320, 568), (390, 844), (844, 370)]:
        page.set_viewport_size({"width": width, "height": height})
        menu.focus()
        page.keyboard.press("Enter")
        expect(nav.get_by_role("link").first).to_be_focused()
        page.keyboard.press("Tab")
        expect(nav.get_by_role("link").nth(1)).to_be_focused()
        page.keyboard.press("Escape")
        expect(menu).to_be_focused()
        expect(nav).to_be_hidden()

    button(page, "Search").click()
    query = page.get_by_role("searchbox")
    expect(query).to_be_focused()
    for phrase, path in [
        ("procrastination", "/lab/late-night/"),
        ("How do I stop procrastinating?", "/lab/late-night/"),
        ("putting things off", "/lab/late-night/"),
        ("Steve Jobs", "/decisions/which-feature-to-build/"),
        ("Margaret Hamilton", "/decisions/is-the-app-ready-to-launch/"),
    ]:
        query.fill(phrase)
        expect(page.locator(".im-results > a").first).to_have_attribute("href", path)
    query.fill("a")
    expect(page.locator(".im-results > a").nth(10)).to_be_visible()
    page.keyboard.press("Tab")
    for key in ["Tab"] * 10 + ["Shift+Tab"] * 8:
        page.keyboard.press(key)
        page.wait_for_function("""() => {
          const link = document.activeElement.getBoundingClientRect();
          const box = document.querySelector('.im-results').getBoundingClientRect();
          return link.top >= box.top - 1 && link.bottom <= box.bottom + 1;
        }""", timeout=2000)
    query.fill("salary cut")
    page.keyboard.press("Escape")
    expect(button(page, "Search")).to_be_focused()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        context = browser.new_context(viewport={"width": 390, "height": 844})
        context.route("**/*", lambda route: route.continue_()
                      if route.request.method == "GET" and route.request.url.startswith(BASE + "/")
                      else route.abort())
        tab = context.new_page()
        errors = []
        tab.on("pageerror", lambda error: errors.append(str(error)))
        notebook(tab)
        header(tab)
        assert not errors, errors
        browser.close()
        print("Notebook and navigation checks passed in disposable storage.")
