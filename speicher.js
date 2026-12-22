/* ==========================================================================
   speicher.js – Speichern auf dem Gerät (IndexedDB) und Abgleich über Google Drive.
   DATA = {ts:Turniere, pl:Spieler, del:gelöschte Einträge, set:Einstellungen nur für dieses Gerät}
   ========================================================================== */
let DATA={ts:[],pl:[],del:{},set:{ton:1}};
const LS={get:k=>{try{return localStorage.getItem('sa_'+k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem('sa_'+k):localStorage.setItem('sa_'+k,v)}catch(e){}}};
const DB={open:()=>new Promise((ok,no)=>{const r=indexedDB.open('spieleabend',1);r.onupgradeneeded=()=>r.result.createObjectStore('d');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}),
 async get(){try{const d=await DB.open();return await new Promise((ok,no)=>{const q=d.transaction('d').objectStore('d').get('data');q.onsuccess=()=>ok(q.result);q.onerror=no})}catch(e){return JSON.parse(LS.get('data')||'null')}},
 async put(v){v=JSON.stringify(v);try{const d=await DB.open();await new Promise((ok,no)=>{const t=d.transaction('d','readwrite');t.objectStore('d').put(v,'data');t.oncomplete=ok;t.onerror=no})}catch(e){LS.set('data',v)}}};
async function loadData(){let v=await DB.get();if(typeof v==='string')v=JSON.parse(v);if(v)DATA={...DATA,...v,set:{ton:1,...v.set}};try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
// Schreibt immer nur einmal gleichzeitig; Änderungen währenddessen werden danach gesammelt gespeichert
let wr=null,again=false;
const save=()=>{gdKick();if(wr){again=true;return wr}return wr=(async()=>{do{again=false;await DB.put(DATA)}while(again);wr=null})()};
const touch=T=>{T.u=Date.now();return save()};

/* ---------- Google Drive: eine Datei im versteckten App-Ordner deines Kontos ---------- */
const GSC='https://www.googleapis.com/auth/drive.appdata',GAPI='https://www.googleapis.com/drive/v3/files',GUP='https://www.googleapis.com/upload/drive/v3/files',GFILE='spieleabend-daten.json';
const GD={tok:null,busy:false,again:false,err:'',info:'',tm:null,last:0};
const gdAvail=()=>/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const gdRedir=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const gdOn=()=>gdAvail()&&!!LS.get('cid')&&LS.get('gd')==='1';
function gdTok(){try{const o=JSON.parse(LS.get('tok')||'null');if(o&&o.e>Date.now()){GD.tok=o.t;return true}}catch(e){}GD.tok=null;return false}
// Rückkehr von der Google-Anmeldung
(function(){const h=location.hash||'';if(!/access_token=|error=/.test(h))return;const p=new URLSearchParams(h.slice(1));history.replaceState(null,'',location.pathname);
 if(!p.get('state')||p.get('state')!==LS.get('state'))return;LS.set('state',null);
 if(p.get('access_token')&&(p.get('scope')||GSC).includes('drive.appdata')){LS.set('tok',JSON.stringify({t:p.get('access_token'),e:Date.now()+((+p.get('expires_in')||3600)-120)*1000}));LS.set('gd','1')}
 else GD.err=p.get('error')==='access_denied'?'Die Freigabe bei Google wurde abgebrochen.':'Google hat keinen Zugriff auf den App-Ordner erlaubt.'})();
async function gdAuth(){const s=uid();LS.set('state',s);await DB.put(DATA);location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:LS.get('cid'),redirect_uri:gdRedir(),response_type:'token',scope:GSC,state:s,...(LS.get('gd')==='1'?{}:{prompt:'select_account'})}))}
async function gdFetch(u,o={}){const r=await fetch(u,{...o,headers:{Authorization:'Bearer '+GD.tok,...o.headers}});if(r.status===401){LS.set('tok',null);throw {code:'auth'}}if(!r.ok)throw {code:r.status};return r}
async function gdSync(manual){
 if(!gdOn())return;if(!gdTok()){GD.err='need';gdStat();if(manual)gdAuth();return}
 if(GD.busy){GD.again=true;return}if(!navigator.onLine){GD.info='Kein Internet. Der Abgleich folgt später.';gdStat();return}
 GD.busy=true;GD.err='';gdStat();
 try{const l=await (await gdFetch(GAPI+'?spaces=appDataFolder&pageSize=100&fields=files(id,name)')).json(),f=(l.files||[]).find(x=>x.name===GFILE);
  const R=f?await (await gdFetch(GAPI+'/'+f.id+'?alt=media')).json():null,core=d=>JSON.stringify({ts:d.ts,pl:d.pl,del:d.del||{}});
  if(R){const M=mergeAll(DATA,R);if(core(M)!==core(DATA)){Object.assign(DATA,M);await DB.put(DATA);if(window.onRemote)onRemote()}}
  if(!R||core(DATA)!==core(R)){if(f)await gdFetch(GUP+'/'+f.id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:core(DATA)});
   else{const b='sa'+uid();await gdFetch(GUP+'?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:GFILE,parents:['appDataFolder']})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${core(DATA)}\r\n--${b}--`})}}
  GD.last=Date.now();GD.info=''}
 catch(e){GD.err=e&&e.code==='auth'?'need':e&&e.code===403?'Google verweigert den Zugriff. Ist die Google Drive API im Projekt aktiviert?':'Abgleich nicht möglich. Die App versucht es in einer Minute wieder.';if(GD.err!=='need'){clearTimeout(GD.tm);GD.tm=setTimeout(gdSync,60000)}}
 GD.busy=false;gdStat();if(GD.again){GD.again=false;gdKick(1500)}}
function gdKick(ms=5000){if(!gdOn())return;clearTimeout(GD.tm);GD.tm=setTimeout(()=>gdSync(),ms)}
const gdText=()=>GD.busy?'Abgleich läuft …':GD.err==='need'?'Bei Google neu anmelden: hier tippen':GD.err||GD.info||(GD.last?'Abgeglichen um '+new Date(GD.last).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr':'Bereit zum Abgleich');
function gdStat(){const e=document.getElementById('gdst');if(e)e.textContent=gdText()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)gdKick(500)});window.addEventListener('online',()=>gdKick(500));
setInterval(()=>{if(!document.hidden&&gdOn()&&gdTok())gdSync()},45000); // läuft während des Abends mit
