"""Build static website from independent content records. Python standard library only."""
import json,re,shutil,hashlib
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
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
 for ln in p['body'].splitlines():
  if ln.startswith('@SOLIDIMAGE|'): assert ln.split('|',1)[1] in photos,f'Missing inline image: {f}'
 assert isinstance(p.get('primaryRows'),list) and p['primaryRows'] and all(isinstance(r.get(k),str) and r[k].strip() for r in p['primaryRows'] for k in ('cue','meaning')),f'Invalid visual rows: {f}'
 p['related']=list(dict.fromkeys('liver-plumber' if x=='liver-abscesses' else str(x) for x in p.get('related',[]) or []));p['parent']=p.get('parent') or None;p['note']=p.get('note') or '';p['reviewed']=p.get('reviewed') or ''
 p['references']=[safe_url(x) for x in p.get('references',[]) or []];p['video']=safe_url(p['video']) if p.get('video') else ''
 pages.append(p)
# Permanent mnemonic numbers come from the append-only published sequence.
# Unlisted new records remain visible at the end; append their IDs in publication order.
order=json.loads((ROOT/'content/chat_sequence.json').read_text())['order']
assert len(order)==len(set(order)), 'Duplicate ID in mnemonic index'
known=set(order)
full_order=order+sorted(p['id'] for p in pages if p['id'] not in known)
number_by_id={pid:i+1 for i,pid in enumerate(full_order)}
for p in pages:p['mnemonicNumber']=number_by_id[p['id']]
pages.sort(key=lambda p:p['mnemonicNumber'])
ids={p['id'] for p in pages};assert len(ids)==len(pages)
for p in pages:
 assert all(x in ids for x in p['related']),f'Missing related topic: {p["id"]}'
 assert p['parent'] is None or p['parent'] in ids,f'Missing parent: {p["id"]}'
refs=json.loads((ROOT/'content/references.json').read_text());[safe_url(r[1]) for r in refs]
if OUT.exists():shutil.rmtree(OUT)
shutil.copytree(ROOT/'site',OUT)

# Materialize licensed photos at deployment; source outages must not break the Atlas.
pc_manifest=json.loads((ROOT/'content/pancreatic-photo-sources.json').read_text())
allowed_hosts={'upload.wikimedia.org','thumb.wikimedia.org','www.mdpi.com','media.springernature.com'}
def fetch_pc_photo(a):
 name=a['file']
 assert re.fullmatch(r'pc-photo-[a-z0-9-]+\.(jpg|png)',name)
 target=OUT/'media'/name
 try:
  if not target.is_file():
   assert urlparse(a['url']).hostname in allowed_hosts
   req=Request(a['url'],headers={'User-Agent':'ABSITE-Atlas/1.0 (educational surgical atlas; https://github.com/adamdejesus/ABSITE-Atlas)'})
   with urlopen(req,timeout=12) as r:
    assert urlparse(r.geturl()).scheme=='https'
    data=r.read(12*1024*1024+1)
   assert 0<len(data)<=12*1024*1024
   assert (name.endswith('.jpg') and data.startswith(b'\xff\xd8\xff')) or (name.endswith('.png') and data.startswith(b'\x89PNG\r\n\x1a\n'))
   target.write_bytes(data)
  print('Pancreatic photo available:',name)
  return (a['id'],'media/'+name)
 except Exception as exc:
  print('Pancreatic photo unavailable; browser source and schematic fallback:',name,type(exc).__name__)
  return (a['id'],None)
with ThreadPoolExecutor(max_workers=4) as pool:
 pc_local=dict(pool.map(fetch_pc_photo,pc_manifest['assets']))
for a in pc_manifest['assets']:
 a['local']=pc_local[a['id']]

for p in (ROOT/'src').iterdir():shutil.copy2(p,OUT/p.name)
(OUT/'study-data.js').write_text('window.ATLAS_DATA = '+json.dumps(dict(pages=pages,photos=photos,refs=refs,pcPhotos=pc_manifest),ensure_ascii=False)+';\n')
# Package the trauma curriculum locally with the versioned app shell.
lessons=ROOT/'lessons'
def trauma_records(name):
 return json.loads((lessons/(name+'.json')).read_text())
guides=trauma_records('organs')+trauma_records('scores')
assert len(guides)==len({g['id'] for g in guides})==57
assert all((OUT/'trauma'/f'board{i}.webp').is_file() for i in range(8))
payload=json.dumps([guides,*trauma_records('cases')],ensure_ascii=False,separators=(',',':'))
styles=json.dumps((lessons/'trauma.css').read_text())
bundle=(lessons/'trauma.js').read_text()
shell=OUT/'app.js'
shell.write_text("'use strict';\nconst traumaData="+payload+";\nconst traumaStyles="+styles+";\n"+bundle+"\n"+shell.read_text())
# Give the application shell content-addressed filenames. An older service worker
# cannot intercept a new URL from a newly published index.html.
index=OUT/'index.html'
html=index.read_text()
for name in ('style.css','study-data.js','app.js','atlas-sync.js'):
 asset=OUT/name
 digest=hashlib.sha256(asset.read_bytes()).hexdigest()[:16]
 fingerprinted=f'{asset.stem}.{digest}{asset.suffix}'
 shutil.copy2(asset,OUT/fingerprinted)
 html=html.replace(f'"{name}"',f'"{fingerprinted}"')
 if name=='atlas-sync.js':
  lab=OUT/'concept-lab.html'
  lab.write_text(lab.read_text().replace('"atlas-sync.js"',f'"{fingerprinted}"'))
index.write_text(html)
# Cache only public study assets; never cache CMS or authentication. Version based on content hash.
files=sorted(p for p in OUT.rglob('*') if p.is_file() and 'admin' not in p.relative_to(OUT).parts)
# Allow the media server to handle byte range requests and seeking for MP4 playback.
h=hashlib.sha256();[h.update(p.read_bytes()) for p in files];version=h.hexdigest()[:16];urls=['./']+['./'+p.relative_to(OUT).as_posix() for p in files if p.suffix.lower()!='.mp4']
(OUT/'sw.js').write_text('const CACHE="atlas-'+version+'";const URLS='+json.dumps(urls)+''';self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('atlas-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.includes('/admin/'))return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Navigation unavailable');return r}).catch(()=>caches.match('./')));return}if(!URLS.some(x=>new URL(x,self.registration.scope).href===u.href))return;if(/\\/(?:app\\.js|study-data\\.js|style\\.css)$/.test(u.pathname)){e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Asset unavailable');return r}).catch(()=>caches.match(e.request)));return;}e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request))))});''')
print(f'Built {len(pages)} pages, {sum(len(p["qa"]) for p in pages)} recall questions, {len(photos)} cropped images')
