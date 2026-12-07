"""Check local navigation and HTML structure without installing packages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote,urlsplit
import json

ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self,text):
        super().__init__(convert_charrefs=True)
        self.ids=[];self.refs=[];self.title=False;self.viewport=False;self.images=[]
        self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get('id'):self.ids.append(a['id'])
        if tag=='title':self.title=True
        if tag=='meta' and a.get('name')=='viewport':self.viewport=True
        if tag=='img':self.images.append(a)
        for key in ('href','src'):
            if a.get(key):self.refs.append(a[key])

pages={p.name:Page(p.read_text(encoding='utf-8')) for p in ROOT.glob('*.html')}
checked=0;errors=[]
for name,page in pages.items():
    if not page.title or not page.viewport:errors.append(name+': missing title/viewport')
    if len(page.ids)!=len(set(page.ids)):errors.append(name+': duplicate IDs')
    for img in page.images:
        if 'alt' not in img:errors.append(name+': image missing alt')
    for ref in page.refs:
        parsed=urlsplit(ref)
        if parsed.scheme or parsed.netloc:continue
        target=ROOT/unquote(parsed.path) if parsed.path else ROOT/name
        if not target.exists():errors.append(name+': missing '+ref)
        if parsed.fragment and target.suffix=='.html' and target.name in pages:
            if unquote(parsed.fragment) not in pages[target.name].ids:errors.append(name+': missing fragment '+ref)
        checked+=1
if errors:raise SystemExit('\n'.join(errors))
print(json.dumps({'pages':len(pages),'local_links_and_assets':checked,'result':'passed'}))
