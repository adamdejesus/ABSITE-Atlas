/* The guest store stays local. Signed-in changes are queued separately by Firebase UID. */
(() => {
'use strict';
const config={apiKey:"AIzaSyDvd5j1lJJrXCEpjFM2Xe8LjrlfklPT-V4",authDomain:"rite-iq.firebaseapp.com",projectId:"rite-iq",storageBucket:"rite-iq.firebasestorage.app",messagingSenderId:"878644622928",appId:"1:878644622928:web:715e5da9d0b702992f8355"};
const base='https://www.gstatic.com/firebasejs/12.7.0/';
const $=id=>document.getElementById('atlas-'+id);
const prefix='absite-sync-v1:';
const guestKeys=['absite-atlas-progress-v1','absite-atlas-bookmarks-v1','atlas-historical-v1'];
const groups=['answers','stars','lab','pins'];
let auth,A,F,db,loading=false,uid=null,ready=false,stop,adapter,epoch=0,failed=false;
let data={},pending={},guest,shadow={},busy=false,userLabel='',warning='';
const read=(key,def={})=>{try{return JSON.parse(localStorage.getItem(key))||def}catch{return def}};
function store(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{warning='Storage unavailable. Keep this page open until synced.';return false}}
function readGuest(){
 const lab=read(guestKeys[2]);
 return {answers:read(guestKeys[0]),stars:read(guestKeys[1]),lab:lab.answers||{},pins:lab.bookmarks||{}};
}
function status(msg){
 $('state').textContent=[userLabel,warning,msg].filter(Boolean).join(' • ');
 $('account').textContent=uid?(failed?'Sync issue':!ready?'Connecting…':!navigator.onLine?'Offline':Object.keys(pending).length?'Saving…':'Synced'):loading?'Connecting…':'Sign in';
 $('in').hidden=!!uid;$('in').disabled=loading||!auth;
 $('out').hidden=!uid;$('retry').hidden=!failed;
 $('import').hidden=!uid||!ready||!Object.values(guest||{}).some(g=>Object.keys(g).length);
}
function paint(){
 const count=Object.keys(pending).length;
 status(!navigator.onLine?'Offline. Changes will retry on reconnect.':!ready?'Waiting for cloud progress…':count?count+' changes waiting to sync.':'Saved to your account.');
}
function report(e){
 failed=true;loading=false;
 const code=e?.code||'';
 status(({
 'auth/unauthorized-domain':'This Atlas domain needs Firebase authorization.',
 'auth/popup-blocked':'Allow pop-ups for this site and try again.',
 'auth/popup-closed-by-user':'Sign-in canceled.',
 'auth/operation-not-allowed':'Google sign-in needs to be enabled.',
 'permission-denied':'The server denied access. Check the ABSITE Firestore rules.'
 })[code]||'Unable to connect. Check your connection and retry.');
}
const keyFor=(g,k)=>g+'_'+encodeURIComponent(k).replaceAll('.','%2E');
function bucket(key){let n=0;for(const c of key)n=(31*n+c.charCodeAt(0))>>>0;return String(n%32)}
const newer=(x,y)=>!y||x.t>y.t||(x.t===y.t&&x.id>y.id);
function accept(k,v){
 if(!v||!Number.isSafeInteger(v.t)||typeof v.id!=='string'||!newer(v,data[k]))return false;
 data[k]=v;return true;
}
function view(){
 const out={answers:{},stars:{},lab:{},pins:{}};
 for(const [k,v] of Object.entries(data)){
  if(v.value===null)continue;
  let i=k.indexOf('_'),g=k.slice(0,i),id;
  if(!groups.includes(g))continue;
  try{id=decodeURIComponent(k.slice(i+1))}catch{continue}
  if(!id||Object.hasOwn(Object.prototype,id))continue;
  if(g==='stars'||g==='pins'){if(v.value!==true)continue}
  else if(g==='answers'?!['correct','missed'].includes(v.value?.result):typeof v.value?.correct!=='boolean')continue;
  out[g][id]=v.value;
 }
 return out;
}
function display(v,switched=false){
 shadow=structuredClone(v);adapter.apply(v,switched);
}
function persist(k,v){store(prefix+uid+':'+k,v)}
function queue(g,k,value,importing=false){
 const key=keyFor(g,k),prev=data[key];
 const time=g==='answers'?Date.parse(value?.time):NaN;
 if(importing&&prev&&(!Number.isFinite(time)||time<=prev.t))return;
 const t=importing&&Number.isFinite(time)?time:Math.max(Date.now(),(prev?.t||0)+1);
 const record={t,id:crypto.randomUUID(),value:value??null};
 data[key]=pending[key]=record;persist(key,record);
}
function save(g,values){
 if(!uid)return false;
 const before=shadow[g]||{};
 for(const k of new Set([...Object.keys(before),...Object.keys(values)])){
  if(JSON.stringify(before[k])!==JSON.stringify(values[k]))queue(g,k,values[k]);
 }
 shadow[g]=structuredClone(values);
 if(!failed)paint();queueMicrotask(flush);return true;
}
// Compare individual answers inside small shards. Retried transactions retain concurrent edits.
async function flush(){
 if(!ready||busy||!uid||!navigator.onLine||failed)return;
 const token=epoch,owner=uid;busy=true;
 try{
  while(token===epoch&&Object.keys(pending).length){
   const shard=bucket(Object.keys(pending)[0]);
   const edits=Object.entries(pending).filter(([k])=>bucket(k)===shard);
   const ref=F.doc(db,'users',owner,'absiteProgress',shard);
   const merged=await F.runTransaction(db,async tx=>{
    const snap=await tx.get(ref);
    if(token!==epoch)throw Error('Account changed');
    const rows={...(snap.data()?.rows||{})};let changed=false;
    for(const [k,v] of edits)if(newer(v,rows[k])){rows[k]=v;changed=true}
    if(changed)tx.set(ref,{rows});
    return rows;
   });
   if(token!==epoch)return;
   let changed=false;
   for(const [k,v] of edits){
    changed=accept(k,merged[k])||changed;
    if(pending[k]?.id===v.id)delete pending[k];
    const key=prefix+owner+':'+k;
    try{if(read(key).id===v.id)localStorage.removeItem(key)}catch{}
   }
   store(prefix+'cache:'+owner,data);if(changed)display(view());
   paint();
  }
 }catch(e){if(token===epoch)report(e)}
 finally{if(token===epoch)busy=false}
}
function listen(){
 stop?.();const token=++epoch;busy=false;ready=false;failed=false;paint();
 stop=F.onSnapshot(F.collection(db,'users',uid,'absiteProgress'),{includeMetadataChanges:true},snap=>{
  if(epoch!==token||snap.metadata.hasPendingWrites)return;
  let changed=false;
  for(const doc of snap.docs)for(const [k,v] of Object.entries(doc.data().rows||{}))changed=accept(k,v)||changed;
  if(changed)display(view());
  if(!snap.metadata.fromCache)store(prefix+'cache:'+uid,data);
  if(!snap.metadata.fromCache)ready=true;
  if(!failed)paint();flush();
 },e=>{if(epoch===token)report(e)});
}
function switchUser(user){
 if(uid===(user?.uid||null)&&uid)return;
 const wasSigned=!!uid;
 stop?.();stop=null;epoch++;ready=busy=failed=loading=false;
 data={};pending={};uid=user?.uid||null;userLabel=user?.email||'';
 if(!uid){
  if(wasSigned)display(readGuest(),true);
  status('Studying on this browser only.');return;
 }
 guest=readGuest();data=read(prefix+'cache:'+uid);
 const start=prefix+uid+':';
 try{for(const key of Object.keys(localStorage))if(key.startsWith(start)){
  const k=key.slice(start.length),v=read(key);
  if(v?.id&&(accept(k,v)||data[k]?.id===v.id))pending[k]=v;
 }}catch{warning='Browser storage unavailable.'}
 display(view(),true);listen();
}
async function init(){
 if(loading||auth)return;
 loading=true;status('Preparing Google sign-in…');
 try{
  const [I,a,f]=await Promise.all(['app','auth','firestore'].map(n=>import(base+'firebase-'+n+'.js')));
  A=a;F=f;const app=I.initializeApp(config);
  db=F.getFirestore(app);auth=A.getAuth(app);
  A.onAuthStateChanged(auth,switchUser,report);
 }catch(e){report(e)}
}
window.AtlasSync={save,get signed(){return !!uid},get owner(){return uid},connect(a){
 adapter=a;
 $('account').onclick=()=>{$('dialog').showModal();init()};
 $('close').onclick=()=>$('dialog').close();
 $('in').onclick=async()=>{
  try{
   const provider=new A.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
   $('in').disabled=true;failed=false;status('Choose a Google account…');$('in').disabled=true;
   store(prefix+'enabled',true);await A.signInWithPopup(auth,provider);
  }catch(e){report(e)}
 };
 $('out').onclick=async()=>{
  if(Object.keys(pending).length&&!confirm('Some changes are still pending. Sign back in here with the same account to retry. Sign out?'))return;
  try{const owner=uid;await A.signOut(auth);try{localStorage.removeItem(prefix+'cache:'+owner)}catch{}store(prefix+'enabled',false)}catch(e){report(e)}
 };
 $('retry').onclick=()=>{failed=false;if(uid)listen();else if(auth)$('in').click();else init()};
 $('import').onclick=()=>{
  if(!uid||!ready||!confirm('Copy local answers and bookmarks from both study areas to '+userLabel+'? Newer Atlas answers win. Existing cloud bookmarks and Lab answers take priority.'))return;
  for(const g of groups)for(const [k,v] of Object.entries(guest[g]))if(v)queue(g,k,v,true);
  guest={};display(view());paint();flush();
 };
 addEventListener('offline',()=>{if(uid)paint()});
 addEventListener('online',()=>{if(uid)listen()});
 addEventListener('storage',e=>{if(e.key===prefix+'enabled'&&e.newValue==='true'&&!auth)init()});
 status('Studying on this browser only.');
 if(read(prefix+'enabled',false))init();
}};
})();
