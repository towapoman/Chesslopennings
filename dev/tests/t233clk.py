import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

mode = sys.argv[1] if len(sys.argv) > 1 else "pc"
port = sys.argv[2] if len(sys.argv) > 2 else "8768"
screenshots = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).parent
game = {
    "id": "tclk3", "t": 2, "src": "direct", "w": "Alice", "b": "Bob", "res": "1-0",
    "san": ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"], "col": "w",
    "t0": [180000, 180000], "inc": [0, 0],
    "clk": [[172600, 180000], [172600, 179750], [107600, 179750],
            [107600, 176750], [105600, 176750], [105600, 171750], [101600, 171750]],
}
untimed = {
    "id": "tclk4", "t": 1, "src": "bot", "res": "0-1",
    "san": ["f3", "e5", "g4", "Qh4#"], "col": "b",
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    if mode == "pc":
        context = browser.new_context(viewport={"width": 1366, "height": 768})
    else:
        device = "Pixel 5 landscape" if mode == "phoneH" else "Pixel 5"
        context = browser.new_context(**p.devices[device])
    context.add_init_script("localStorage.setItem('ot.games', %s);" % json.dumps(json.dumps([game, untimed])))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://localhost:{port}/", wait_until="domcontentloaded")
    page.locator("#landLinks button").last.click()

    def open_game(index):
        page.locator(f'#prList [data-gi="{index}"]').click()
        page.locator("#gmClk").wait_for()
        page.wait_for_function("""() => {
            const graph = document.querySelector('#gmClk svg');
            return graph.querySelector('path')?.getAttribute('d').includes('L');
        }""", timeout=20000)

    open_game(0)
    assert page.locator("#gmClk .gmClkN").inner_text().split() == [
        "White", "1:42", "This", "move", "4.0s", "Black", "2:52",
    ]
    assert page.locator("#gmPlT, #gmPlB").count() == 0
    assert page.locator("#gmClk svg .gmEqual").get_attribute("y1") == "28"
    assert float(page.locator("#gmClk svg circle").get_attribute("cy")) < 28
    chart = page.locator("#gmClk svg")
    chart.scroll_into_view_if_needed()
    rect = chart.bounding_box()
    y = rect["y"] + rect["height"] / 2

    def x(ply):
        return rect["x"] + rect["width"] * (4 + 312 * ply / 7) / 320

    page.mouse.move(x(1), y)
    page.mouse.down()
    assert "7.4s" in page.locator("#gmClk .u").inner_text()
    page.mouse.move(x(2), y, steps=4)
    assert "0.25s" in page.locator("#gmClk .u").inner_text()
    page.mouse.move(x(3), y, steps=4)
    assert "1:05" in page.locator("#gmClk .u").inner_text()
    page.mouse.up()
    page.screenshot(path=str(screenshots / f"review-{port}-{mode}.png"))

    page.evaluate("document.querySelector('#bProf').click()")
    open_game(1)
    assert page.locator("#gmClk .gmClkN").is_hidden()
    assert float(page.locator("#gmClk svg circle").get_attribute("cy")) > 28
    page.evaluate("document.querySelector('#bReset').click()")
    assert page.locator("#gmClk").is_hidden()
    assert not errors, errors
    print(mode, "OK")
    browser.close()
