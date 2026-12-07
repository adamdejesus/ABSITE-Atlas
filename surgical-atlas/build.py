"""Build static website from independent content records. Python standard library only."""
import json,re,shutil,hashlib
from pathlib import Path
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parent; OUT=ROOT/'dist'
CATS={'Anatomy','Oncology','Endocrine','GI / HPB','Critical care','Hematology','Immunology','Pediatrics','Pharmacology'}
def safe_url(value):
 p=urlparse(value)
 if p.scheme!='https' or not p.hostname or p.username or p.password: raise ValueError('Only public HTTPS references allowed: '+value)
 return value
pages=[]; photos={f.name:'media/'+f.name for f in (ROOT/'site/media').iterdir() if f.is_file() and re.fullmatch(r'[A-Za-z0-9_.-]+',f.name) and f.suffix.lower() in {'.png','.jpg','.jpeg','.webp','.svg'}}
for f in (ROOT/'content/topics').glob('*.json'):
 p=json.loads(f.read_text()); pid=p['id'];assert isinstance(pid,str) and re.fullmatch(r'[a-zA-Z0-9_-]+',pid) and pid==f.stem, f'Invalid ID {f}'
 assert p['cat'] in CATS and all(isinstance(p[k],str) and p[k].strip() for k in ['title','cue','body']),f'Invalid required field: {f}'
 assert isinstance(p['qa'],list) and p['qa'],f'No questions: {f}'
 qkeys=[str(q['key']) for q in p['qa']];assert len(set(qkeys))==len(qkeys) and all(re.fullmatch(r'[a-zA-Z0-9_-]+',k) for k in qkeys),f'Duplicate/invalid question ID: {f}'
 assert all(isinstance(q[k],str) and q[k].strip() for q in p['qa'] for k in ['question','answer']),f'Blank question or answer: {f}'
 p['qaKeys']=qkeys;p['qa']=[[q['question'],q['answer']] for q in p['qa']];p['photos']=[Path(x).name for x in p.get('photos',[]) or []];assert all(x in photos for x in p['photos']),f'Missing image: {f}'
 if p.get('primaryImage'): assert isinstance(p['primaryImage'],str) and p['primaryImage'] in photos,f'Missing primary image: {f}'
 if p.get('treatmentImage'): assert p['treatmentImage'] in photos,f'Missing treatment image: {f}'
 for img in re.findall(r'(?m)^@SOLIDIMAGE\|([^\n]+) and p['primaryRows'] and all(isinstance(r.get(k),str) and r[k].strip() for r in p['primaryRows'] for k in ('cue','meaning')),f'Invalid visual rows: {f}'
 p['related']=[str(x) for x in p.get('related',[]) or []];p['parent']=p.get('parent') or None;p['note']=p.get('note') or '';p['reviewed']=p.get('reviewed') or ''
 p['references']=[safe_url(x) for x in p.get('references',[]) or []];p['video']=safe_url(p['video']) if p.get('video') else ''
 pages.append(p)
# original order, followed by new ID strings; preserve IDs rather than array indexes
order=json.loads((ROOT/'content/chat_sequence.json').read_text())['order']
pages.sort(key=lambda p:(order.index(p['id']) if p['id'] in order else len(order),p['id']))
ids={p['id'] for p in pages};assert len(ids)==len(pages)
for p in pages:
 assert all(x in ids for x in p['related']),f'Missing related topic: {p["id"]}'
 assert p['parent'] is None or p['parent'] in ids,f'Missing parent: {p["id"]}'
refs=json.loads((ROOT/'content/references.json').read_text());[safe_url(r[1]) for r in refs]
if OUT.exists():shutil.rmtree(OUT)
shutil.copytree(ROOT/'site',OUT)
for p in (ROOT/'src').iterdir():shutil.copy2(p,OUT/p.name)
(OUT/'study-data.js').write_text('window.ATLAS_DATA = '+json.dumps(dict(pages=pages,photos=photos,refs=refs),ensure_ascii=False)+';\n')
# Cache only public study assets; never cache CMS or authentication. Version based on content hash.
files=sorted(p for p in OUT.rglob('*') if p.is_file() and 'admin' not in p.relative_to(OUT).parts)
h=hashlib.sha256();[h.update(p.read_bytes()) for p in files];version=h.hexdigest()[:16];urls=['./']+['./'+p.relative_to(OUT).as_posix() for p in files]
(OUT/'sw.js').write_text('const CACHE="atlas-'+version+'";const URLS='+json.dumps(urls)+''';self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('atlas-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.includes('/admin/'))return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./')));return}if(!URLS.some(x=>new URL(x,self.registration.scope).href===u.href))return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request))))});''')
print(f'Built {len(pages)} pages, {sum(len(p["qa"]) for p in pages)} recall questions, {len(photos)} cropped images')
,p['body']): assert img in photos,f'Missing inline image: {f}'
 assert isinstance(p.get('primaryRows'),list) and p['primaryRows'] and all(isinstance(r.get(k),str) and r[k].strip() for r in p['primaryRows'] for k in ('cue','meaning')),f'Invalid visual rows: {f}'
 p['related']=[str(x) for x in p.get('related',[]) or []];p['parent']=p.get('parent') or None;p['note']=p.get('note') or '';p['reviewed']=p.get('reviewed') or ''
 p['references']=[safe_url(x) for x in p.get('references',[]) or []];p['video']=safe_url(p['video']) if p.get('video') else ''
 pages.append(p)
# original order, followed by new ID strings; preserve IDs rather than array indexes
order=json.loads((ROOT/'content/chat_sequence.json').read_text())['order']
pages.sort(key=lambda p:(order.index(p['id']) if p['id'] in order else len(order),p['id']))
ids={p['id'] for p in pages};assert len(ids)==len(pages)
for p in pages:
 assert all(x in ids for x in p['related']),f'Missing related topic: {p["id"]}'
 assert p['parent'] is None or p['parent'] in ids,f'Missing parent: {p["id"]}'
refs=json.loads((ROOT/'content/references.json').read_text());[safe_url(r[1]) for r in refs]
if OUT.exists():shutil.rmtree(OUT)
shutil.copytree(ROOT/'site',OUT)
for p in (ROOT/'src').iterdir():shutil.copy2(p,OUT/p.name)
(OUT/'study-data.js').write_text('window.ATLAS_DATA = '+json.dumps(dict(pages=pages,photos=photos,refs=refs),ensure_ascii=False)+';\n')
# Cache only public study assets; never cache CMS or authentication. Version based on content hash.
files=sorted(p for p in OUT.rglob('*') if p.is_file() and 'admin' not in p.relative_to(OUT).parts)
h=hashlib.sha256();[h.update(p.read_bytes()) for p in files];version=h.hexdigest()[:16];urls=['./']+['./'+p.relative_to(OUT).as_posix() for p in files]
(OUT/'sw.js').write_text('const CACHE="atlas-'+version+'";const URLS='+json.dumps(urls)+''';self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('atlas-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.includes('/admin/'))return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./')));return}if(!URLS.some(x=>new URL(x,self.registration.scope).href===u.href))return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request))))});''')
print(f'Built {len(pages)} pages, {sum(len(p["qa"]) for p in pages)} recall questions, {len(photos)} cropped images')
