# Run `npm run build` and `npx vite preview` first. Needs: pip install playwright
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width':320,'height':640}); g = c.new_page(); errors = []
    g.on('pageerror', lambda e: errors.append(str(e)))
    g.goto('http://localhost:4173/'); g.wait_for_selector('a.row'); c.set_offline(True)
    narrow = lambda: g.evaluate('document.documentElement.scrollWidth<=innerWidth')
    g.fill('input', 'giraftari'); g.click('a.row >> nth=0'); g.click('button:text-is("Save")'); assert narrow()
    g.click('text=Show Officer'); g.wait_for_selector('.officer'); assert g.is_visible('.officer'); assert narrow()
    g.go_back(); g.wait_for_selector('article'); g.click('nav >> text=Saved'); g.wait_for_selector('h2:text-is("Saved")'); assert g.locator('a.row').count() == 1
    g.click('header button'); assert g.get_attribute('html','dir') == 'rtl'; assert g.locator('a.row').count() == 1; assert narrow()
    g.click('nav >> text=فہرست'); g.click('text=آئین کے آرٹیکل'); g.wait_for_selector('h2:text-is("آئین کے آرٹیکل")'); assert g.locator('a.row').count() == 9
    g.click('a.row >> nth=0'); g.wait_for_selector('article'); assert narrow(); g.screenshot(path='/tmp/ur.png')
    assert not errors, errors; print('UI checks passed'); b.close()
