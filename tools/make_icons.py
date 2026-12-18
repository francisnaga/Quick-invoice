# Dev tool, not deployed. Renders icon PNGs from logo/*.svg. Usage: python3 tools/make_icons.py .  (needs: pip install playwright)
import sys
from playwright.sync_api import sync_playwright
import utils.transport
import utils.session
P=sys.argv[1]
jobs=[("logo/mark.svg","icon-192.png",192,True),("logo/mark.svg","icon-512.png",512,True),
      ("logo/mark-maskable.svg","icon-maskable-512.png",512,False),("logo/mark-maskable.svg","apple-touch-icon.png",180,False)]
with sync_playwright() as p:
    b=p.chromium.launch()
    for src,out,s,transparent in jobs:
        pg=b.new_page(viewport={"width":s,"height":s},device_scale_factor=1)
        svg=open(f"{P}/{src}").read()
        pg.set_content(f'<html><body style="margin:0;background:transparent">{svg.replace("<svg ", f"<svg width=\"{s}\" height=\"{s}\" ",1)}</body></html>')
        pg.screenshot(path=f"{P}/{out}",omit_background=transparent,clip={"x":0,"y":0,"width":s,"height":s})
        pg.close()
    b.close()
