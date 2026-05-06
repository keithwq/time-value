from playwright.sync_api import sync_playwright


BASE_URL = "http://127.0.0.1:5173"


def wait_for_network_idle(page):
    page.wait_for_load_state("networkidle")


def text_contains(page, text: str) -> bool:
    return page.locator(f"text={text}").count() > 0


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1200})

    page.goto(BASE_URL)
    wait_for_network_idle(page)

    page.locator(".action-buttons .action-btn").nth(2).click()
    wait_for_network_idle(page)

    page.locator(".test-account-btn").nth(0).click()
    page.wait_for_timeout(2500)

    assert "/questionnaire" in page.url, f"expected questionnaire page, got {page.url}"
    assert page.locator(".questionnaire-title").count() == 1, "questionnaire title missing"
    assert page.locator(".interviewer-choice-card").count() == 1, "interviewer choice block missing"

    page.locator(".interviewer-choice-button").nth(1).click()
    page.wait_for_timeout(1000)
    assert "interviewerId=xiaoyun" in page.url, "interviewer switch did not update route"

    screenshot_path = r"D:\Project\time_value\runtime-check.png"
    page.screenshot(path=screenshot_path, full_page=True)
    print(f"OK:{page.url}")
    print(f"SCREENSHOT:{screenshot_path}")

    browser.close()
