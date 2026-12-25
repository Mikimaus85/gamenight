/* ==========================================================================
   teilen.js – Ergebnis als Bild teilen und Spieleabende in den Kalender eintragen (freiwillig)
   ========================================================================== */
/* ---------- Bild ---------- */
function bildZeilen(T){const nm=id=>(P(T,id)||{n:'?'}).n,r=ranking(T);
 if(T.mode==='rounds')return rankTable(T).map(x=>[x.pos,nm(x.id),de(x.pts)+' Pkt.']);
 if(T.mode==='ko')return r.map((id,i)=>[i+1,nm(id),'']);
 if(T.mode==='cup'&&T.done)return r.map((id,i)=>[i+1,nm(id),'']);
 if(T.groups)return T.groups.flatMap((_,g)=>[['','Gruppe '+GN(g),'']].concat(table(T,{g}).map(x=>[x.pos,nm(x.id),half(x.pts)+' Pkt.'])));
 return table(T).map(x=>[x.pos,nm(x.id),T.mode==='king'?x.s+(x.s===1?' Sieg':' Siege'):half(x.pts)+' Pkt.'])}
async function bild(T){try{await document.fonts.ready}catch(e){}
 const alle=bildZeilen(T),Z=alle.slice(0,16),mehr=alle.length-Z.length,W=1080,kopf=T.done?620:330,H=kopf+Math.max(1,Z.length)*84+(mehr?70:0)+110,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),cs=getComputedStyle(document.documentElement),F=(cs.getPropertyValue('--h')||'').trim()||'sans-serif',C=(cs.getPropertyValue('--c')||'').trim()||'#1f7a3d';
 const t=(s,px,py,g,w,al,col,mx)=>{x.textAlign=al||'left';x.fillStyle=col||'#fff';let k=g;do{x.font=`${w||700} ${k}px ${F}`;k-=2}while(mx&&x.measureText(s).width>mx&&k>22);x.fillText(s,px,py)};
 x.fillStyle=C;x.fillRect(0,0,W,H);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,0,W,kopf-40);
 t(GAME(T.game).n+' · '+MODE[T.mode],W/2,86,36,600,'center','rgba(255,255,255,.88)',W-120);t(T.name,W/2,170,72,800,'center','#fff',W-120);
 if(T.done){const w=P(T,ranking(T)[0]);await new Promise(ok=>{const im=new Image(),s=POKAL.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="200" height="220" ');im.onload=()=>{x.drawImage(im,W/2-110,205,220,242);ok()};im.onerror=ok;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});t(w?w.n:'',W/2,530,76,800,'center','#ffe08a',W-120)}
 else t('Zwischenstand vom '+datum(Date.now()),W/2,240,36,600,'center','rgba(255,255,255,.88)');
 Z.forEach((z,i)=>{const y=kopf+i*84;if(z[0]===''){t(z[1],60,y+58,38,800);return}x.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(255,255,255,.17)';x.fillRect(40,y,W-80,76);t(z[0]+'.',70,y+52,40,800);t(z[1],160,y+52,40,700,'left','#fff',z[2]?620:820);if(z[2])t(z[2],W-70,y+52,40,800,'right')});
 if(mehr>0)t('und '+mehr+' weitere',W/2,kopf+Z.length*84+48,34,600,'center','rgba(255,255,255,.88)');
 t('Spieleabend · '+datum(Date.now()),W/2,H-42,30,600,'center','rgba(255,255,255,.88)');
 return new Promise(ok=>c.toBlob(ok,'image/png'))}
let BILD=null;
ACT.shareB=async()=>{const T=cur();if(!$('#stage').hidden)unstage();const b=await bild(T);if(!b)return teilen(T.name,shareTxt(T));if(BILD)URL.revokeObjectURL(BILD.u);const f=new File([b],T.name.replace(/[^\wäöüÄÖÜß-]+/g,'_')+'.png',{type:'image/png'});BILD={f,u:URL.createObjectURL(b)};const k=!inArt()&&navigator.canShare&&navigator.canShare({files:[f]});
 dlg(`<h2>Ergebnis teilen</h2><img src="${BILD.u}" alt="Bild mit dem Ergebnis von ${esc(T.name)}" style="width:100%;max-height:52vh;object-fit:contain;border-radius:10px;margin-bottom:12px"><p class="sm mut" style="margin-bottom:12px">${k?'Zum Beispiel an die WhatsApp-Gruppe.':'Bild lange antippen, um es zu sichern oder zu teilen.'}</p><div class="row wrap"><button class="btn grow" data-a="cancel">Schließen</button><button class="btn grow" data-a="shareT">Als Text</button>${k?'<button class="btn p grow" data-a="shareG">Bild teilen</button>':''}</div>`)};
ACT.shareG=async()=>{try{await navigator.share({files:[BILD.f]})}catch(e){if(e.name!=='AbortError')toast('Teilen nicht möglich. Bild lange antippen und sichern.')}};

/* ---------- Kalender (nur dieses Gerät) ---------- */
const KALK='sa_kal';
const kalNext=()=>{const d=new Date();d.setDate(d.getDate()+((5-d.getDay()+7)%7||7));return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const kalL=()=>{const o=KAL.get(KALK),h=Date.now()-864e5;return (o.l||[]).filter(e=>new Date(e.d+'T'+e.t).getTime()>h).sort((a,b)=>(a.d+a.t)<(b.d+b.t)?-1:1)};
function kalSec(){const o=KAL.get(KALK),L=kalL();return `<section class="sec"><h2>Nächster Spieleabend im Kalender</h2>${sw('kalOn','kalOn',o.on,'Kalender verwenden')}${!o.on?'<p class="sm mut" style="margin-top:8px">Freiwillig. Eingeschaltet kannst du Spieleabende planen und den Termin an deine Freunde schicken.</p>':
 `<form id="kf" style="margin-top:12px"><div class="row wrap"><label class="fl grow">Datum<input class="in" type="date" id="kd" value="${kalNext()}" required></label><label class="fl grow">Uhrzeit<input class="in" type="time" id="kt" value="19:00" required></label></div><label class="fl" style="display:block;margin-top:10px">Was wird gespielt?<input class="in" id="kn" placeholder="z. B. Dart-Turnier" maxlength="60"></label><label class="fl" style="display:block;margin-top:10px">Wo?<input class="in" id="ko" placeholder="z. B. bei uns" maxlength="80"></label><button class="btn p" style="margin-top:12px">Termin erstellen und teilen</button></form>${L.length?`<div class="list" style="margin-top:12px">${L.map(e=>`<div class="ply"><span class="grow"><b>${esc(e.n)}</b><br><span class="sm mut">${datum(e.d+'T12:00')} um ${esc(e.t)} Uhr${e.o?', '+esc(e.o):''}</span></span><button class="btn xs" data-a="kalAg" data-id="${esc(e.id)}">Teilen</button><button class="x" data-a="kalX" data-id="${esc(e.id)}" aria-label="${esc(e.n)} aus der Liste entfernen">×</button></div>`).join('')}</div>`:''}<p class="sm mut" style="margin-top:10px">Schick die Datei an deine Gruppe oder sichere sie in „Dateien“. Wer sie antippt, kann den Termin in den eigenen Kalender übernehmen, mit Erinnerung am Vortag und 2 Stunden vorher. Zum Stoppen den Schalter ausschalten. Schon übernommene Termine löschst du in der Kalender-App.</p>`}</section>`}
async function kalOut(e){const s=KAL.ics([{...e,min:240,vor:[1440,120],x:'Geplant mit der Spieleabend-App'}],'Spieleabend');if(inArt())return dlg(`<h2>Termin</h2><p style="margin-bottom:14px">Kalender-Dateien gibt es in der Version auf GitHub, nicht in dieser Vorschau.</p><button class="btn p" data-a="cancel">Schließen</button>`);
 const f=new File([s],'Spieleabend_'+e.d+'.ics',{type:'text/calendar'});if(navigator.canShare&&navigator.canShare({files:[f]}))try{return await navigator.share({files:[f]})}catch(x){if(x.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();toast('Termin gespeichert')}
function kalPlan(){const e={id:'abend-'+uid(),d:$('#kd').value,t:$('#kt').value,n:'Spieleabend'+($('#kn').value.trim()?': '+$('#kn').value.trim():''),o:$('#ko').value.trim()};if(!e.d||!e.t)return toast('Bitte Datum und Uhrzeit wählen');const o=KAL.get(KALK);o.l=kalL().concat(e);KAL.set(KALK,o);render(1);kalOut(e)}
ACT.kalOn=()=>{const o=KAL.get(KALK);o.on=o.on?0:1;if(!o.on)o.l=[];KAL.set(KALK,o);render(1);toast(o.on?'Kalender eingeschaltet':'Kalender ausgeschaltet')};
ACT.kalAg=b=>{const e=kalL().find(x=>x.id===b.dataset.id);if(e)kalOut(e)};
ACT.kalX=b=>{const o=KAL.get(KALK);o.l=kalL().filter(x=>x.id!==b.dataset.id);KAL.set(KALK,o);render(1);toast('Aus der Liste entfernt')};
