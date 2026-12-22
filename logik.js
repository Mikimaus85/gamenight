/* ==========================================================================
   logik.js – reine Turnierlogik ohne Bildschirm: Spielpläne, Tabellen, K.-o.-Baum,
   Auslosung, Statistik. Nur Funktionen, keine Klassen.

   Turnier T = {id,name,game,mode,parts,ms,ru,o,...}
     parts: [{id,n,st,mem,club}]      ms: Spiele
     Spiel: {id,st,r,g,a,b,leg,res,u}  st: L Liga, G Gruppe, S Schweizer, W Sieger bleibt, K K.-o., R Runde
     K.-o.-Spiele haben gs:[res,…] statt res (Hin-/Rückspiel, Best of)
     res: {s:[a,b]} oder {sets:[[a,b],…]} + dec, pen, wo, x, ps
   ========================================================================== */
const BYE='-';
const rnd=n=>{const u=new Uint32Array(1);crypto.getRandomValues(u);return Math.floor(u[0]/4294967296*n)};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sum=a=>a.reduce((x,y)=>x+y,0);
const uid=()=>Date.now().toString(36)+rnd(1e9).toString(36);
const typ=T=>T.mode==='rounds'?'rank':(GAME(T.game).t==='rank'?'wdl':GAME(T.game).t);
/* Regeln eines Turniers; Brettspiele, die als Duell gespielt werden, bekommen einfache Duell-Regeln */
const DUEL={pts:[1,0,0],tbL:['w','h2hp'],tbG:['w','h2hp']};
const rules=T=>{const g=GAME(T.game);return g.t==='rank'&&T.mode!=='rounds'?{...g,...DUEL,t:'wdl',dec:0,x:g.x}:g};

/* ---------- Ergebnis auswerten ---------- */
// Ist ein Satz nach den Regeln gültig beendet?
function setOk(a,b,ru,last){
 const hi=Math.max(a,b),lo=Math.min(a,b),d=hi-lo;if(d<1)return false;
 if(ru.ten){if(last&&ru.last===10)return hi>=10&&d>=2&&(hi===10||d===2);return (hi===ru.to&&d>=2)||(hi===ru.to+1&&(lo===ru.to-1||lo===ru.to))}
 const to=last&&ru.last?ru.last:ru.to,by=last&&ru.byL?ru.byL:(ru.by||1),cap=last&&ru.capL?ru.capL:(last&&ru.last?0:ru.cap);
 if(cap&&hi>cap)return false;
 if(hi<to)return false;
 if(hi===to)return d>=by;
 if(by<2)return false;
 return d===by||(cap&&hi===cap&&d>=1&&d<=by);
}
const setWins=(sets,side)=>sets.filter(s=>s[side]>s[1-side]).length;
const needSets=ru=>Math.floor(ru.bo/2)+1;
// Ergebnis -> {w:0|1|-1, s:[Hauptstand], p:[kleine Punkte]}
function view(res,ty,ru){
 if(!res)return null;
 if(ty==='sets'){const s=[setWins(res.sets,0),setWins(res.sets,1)],p=[sum(res.sets.map(x=>x[0])),sum(res.sets.map(x=>x[1]))];return {w:res.wo!=null?1-res.wo:s[0]>s[1]?0:1,s,p}}
 const s=res.s;let w=s[0]>s[1]?0:s[1]>s[0]?1:-1;
 if(res.wo!=null)w=1-res.wo;else if(w<0&&res.pen)w=res.pen[0]>res.pen[1]?0:1;
 return {w,s,p:null};
}
// Prüft eine Eingabe. need = es muss einen Sieger geben. Gibt '' oder eine Fehlermeldung zurück.
function check(res,ty,ru,need,g){
 if(res.wo!=null)return '';
 if(ty==='sets'){
  const n=needSets(ru);let a=0,b=0;if(!res.sets.length)return 'Trag mindestens einen Satz ein.';
  for(let i=0;i<res.sets.length;i++){const s=res.sets[i];if(a===n||b===n)return `Satz ${i+1} ist zu viel, das Spiel war schon entschieden.`;
   if(s[0]===s[1])return `Satz ${i+1} hat keinen Sieger.`;
   if(!setOk(s[0],s[1],ru,i===ru.bo-1))return `Satz ${i+1} (${s[0]}:${s[1]}) passt nicht zu den Regeln.`;
   s[0]>s[1]?a++:b++}
  return a===n||b===n?'':`Es fehlt noch ein Satz: ${n} Gewinnsätze sind nötig.`}
 const s=res.s;if(!s||s.some(v=>v==null||isNaN(v)))return 'Trag beide Werte ein.';
 if(ty==='race'){const hi=Math.max(...s),lo=Math.min(...s);if(hi===lo)return 'Es fehlt ein Sieger.';if(ru.over?hi<ru.to:hi!==ru.to)return `Der Sieger braucht ${ru.over?'mindestens ':''}${ru.to}.`;return lo<ru.to?'':`Nur eine Seite kann ${ru.to} erreichen.`}
 if(res.pen){if(s[0]!==s[1])return 'Bei Elfmeterschießen muss es vorher unentschieden stehen.';if(res.pen.some(v=>v==null||isNaN(v))||res.pen[0]===res.pen[1])return 'Das Elfmeterschießen braucht einen Sieger.';return ''}
 if(s[0]===s[1]&&res.dec)return 'Nach der Verlängerung muss es einen Sieger geben.';
 if(need&&s[0]===s[1])return ty==='wdl'?'Hier braucht es einen Sieger.':'Hier braucht es einen Sieger. Wähle, wie entschieden wurde.';
 return '';
}
const soft=(res,ty,ru)=>{ // Hausregel-Ergebnis: ungewöhnlich, aber mit klarem Sieger
 if(ty==='sets')return res.sets.length&&setWins(res.sets,0)!==setWins(res.sets,1);
 return ty==='race'&&res.s&&res.s[0]!==res.s[1]&&res.s.every(v=>v!=null)};
function woRes(T,side){const ty=typ(T),g=rules(T),ru=T.ru||{},r={wo:side},w=1-side,p=(x,y)=>w===0?[x,y]:[y,x];
 if(ty==='sets')r.sets=Array.from({length:needSets(ru)},()=>p(ru.to,0));else r.s=ty==='race'?p(ru.to,0):ty==='wdl'?p(1,0):p(g.wo||1,0);return r}

/* ---------- Alle Duelle als flache Liste ---------- */
const duels=(T,st)=>{const o=[];for(const m of T.ms){if(m.st==='R'||(st&&m.st!==st))continue;
 if(m.st==='K'){(m.gs||[]).forEach((res,i)=>{if(res&&m.a&&m.b&&m.b!==BYE)o.push({a:m.a,b:m.b,res,m,i})})}
 else if(m.res&&m.b!==BYE)o.push({a:m.a,b:m.b,res:m.res,m,i:0})}return o};

/* ---------- Tabelle ---------- */
function ptsFor(T,res,v,side){const g=rules(T);if(res.wo!=null)return v.w===side?g.pts[0]:0;
 if(g.vb){const c=Math.abs(v.s[0]-v.s[1])===1&&Math.max(...v.s)===needSets(T.ru);return v.w===side?(c?2:3):(c?1:0)}
 if(v.w<0)return g.pts[1];if(res.dec&&g.pts.length>3)return v.w===side?g.pts[3]:g.pts[4];return v.w===side?g.pts[0]:g.pts[2]}
function rowsFor(T,ids,ds,byes){
 const ty=typ(T),R={};ids.forEach(id=>R[id]={id,sp:0,s:0,u:0,n:0,gf:0,ga:0,pf:0,pa:0,pts:0,aw:0,fp:0,rw:0,row:0,form:[],opp:[],str:0,cur:0});
 for(const d of ds){const v=view(d.res,ty,T.ru);if(!v)continue;[d.a,d.b].forEach((id,k)=>{const r=R[id];if(!r)return;
  r.sp++;r.gf+=v.s[k];r.ga+=v.s[1-k];if(v.p){r.pf+=v.p[k];r.pa+=v.p[1-k]}
  r.pts+=ptsFor(T,d.res,v,k);if(k===1)r.aw+=v.s[1];
  if(v.w<0){r.u++;r.form.push('U');r.cur=0}else if(v.w===k){r.s++;r.form.push('S');r.cur++;r.str=Math.max(r.str,r.cur);if(!d.res.dec)r.rw++;if(d.res.dec!=='P')r.row++}else{r.n++;r.form.push('N');r.cur=0}
  const x=d.res.x||{};r.fp-=((x.ye||[0,0])[k]||0)+4*((x.re||[0,0])[k]||0);r.opp.push(k?d.a:d.b)})}
 (byes||[]).forEach(id=>{const r=R[id];if(r){r.sp++;r.s++;r.pts+=rules(T).pts[0];r.form.push('F')}});
 return R}
const q=(a,b)=>b?a/b:a?1e6+a:0;
const VAL={gd:r=>r.gf-r.ga,gf:r=>r.gf,aw:r=>r.aw,fp:r=>r.fp,w:r=>r.s,sd:r=>r.gf-r.ga,sr:r=>q(r.gf,r.ga),pd:r=>r.pf-r.pa,pr:r=>q(r.pf,r.pa),rw:r=>r.rw,row:r=>r.row,str:r=>r.str,buc:r=>r.buc||0,buc1:r=>r.buc1||0,ppg:r=>r.sp?r.pts/r.sp:0};
const H2={h2hp:r=>r.pts,h2hd:r=>r.gf-r.ga,h2hf:r=>r.gf,h2ha:r=>r.aw,h2hsr:r=>q(r.gf,r.ga),h2hpr:r=>q(r.pf,r.pa)};
const lot=(T,id)=>{let h=7;for(const c of T.id+id)h=(h*31+c.charCodeAt(0))>>>0;return h};
function crits(T){const g=rules(T);if(T.mode==='king')return ['str','gd'];
 if(T.mode==='swiss')return ['buc1','buc',...g.tbL.filter(k=>k!=='h2ha'&&k!=='aw')];
 return T.mode==='cup'?g.tbG:g.tbL.filter(k=>T.o.legs===2||(k!=='h2ha'&&k!=='aw'))}
// Sortiert Punktgleiche: jedes Kriterium trennt; direkter Vergleich wird für den Rest neu gerechnet
function breakTie(T,block,cr,ds,R,i=0){
 if(block.length<2)return block;
 if(i>=cr.length)return [...block].sort((a,b)=>lot(T,a)-lot(T,b));
 const k=cr[i];let val;
 if(H2[k]){const set=new Set(block),r=rowsFor(T,block,ds.filter(d=>set.has(d.a)&&set.has(d.b)));val=id=>H2[k](r[id])}else val=id=>VAL[k](R[id]);
 const v=new Map(block.map(id=>[id,Math.round(val(id)*1e9)/1e9])),groups=[...new Set(v.values())].sort((a,b)=>b-a).map(x=>block.filter(id=>v.get(id)===x));
 if(groups.length===1)return breakTie(T,block,cr,ds,R,i+1);
 return groups.flatMap(gr=>breakTie(T,gr,cr,ds,R,H2[k]?0:i+1));
}
function table(T,opt={}){ // opt: st, g (Gruppe), upTo (bis Spieltag)
 const st=opt.st||(T.mode==='cup'?'G':T.mode==='swiss'?'S':T.mode==='king'?'W':'L');
 const ids=opt.ids||(opt.g!=null?T.groups[opt.g]:T.parts.map(p=>p.id));
 const okm=m=>(opt.g==null||m.g===opt.g)&&(opt.upTo==null||m.r<=opt.upTo);
 const ds=duels(T,st).filter(d=>okm(d.m)),byes=T.ms.filter(m=>m.st===st&&m.b===BYE&&okm(m)).map(m=>m.a),R=rowsFor(T,ids,ds,byes);
 if(T.mode==='swiss')ids.forEach(id=>{const o=R[id].opp.map(x=>R[x]?R[x].pts:0).sort((a,b)=>a-b);R[id].buc=sum(o);R[id].buc1=sum(o.slice(o.length>1?1:0))});
 const first=T.mode==='king'?r=>r.s:rules(T).first==='w'?r=>r.s*1000+r.pts:r=>r.pts,cr=crits(T);
 const vals=[...new Set(ids.map(id=>first(R[id])))].sort((a,b)=>b-a);
 return vals.flatMap(v=>breakTie(T,ids.filter(id=>first(R[id])===v),cr,ds,R)).map((id,i)=>({...R[id],pos:i+1}));
}

/* ---------- Runden mit mehreren Spielern (Mario Kart, Kniffel …) ---------- */
function places(T,m){ // Platz und Punkte je Spieler eines Tisches
 if(!m.res)return null;const g=GAME(T.game),o={},low=T.ru&&T.ru.low;
 if(m.res.sc){const v=m.ps.map(id=>m.res.sc[id]);m.ps.forEach((id,i)=>{const p=1+v.filter(x=>low?x<v[i]:x>v[i]).length;o[id]={p,sc:v[i]}})}
 else m.res.rk.forEach((id,i)=>o[id]={p:i+1});
 const f=PSYS[T.o.ps][1],n=Math.max(...T.ms.filter(x=>x.r===m.r).map(x=>x.ps.length));
 for(const id in o)o[id].pt=f?f(o[id].p,n):o[id].sc||0;return o}
function rankTable(T,upTo){
 const R={};T.parts.forEach(p=>R[p.id]={id:p.id,sp:0,s:0,pod:0,pts:0,pl:[],best:null,sc:0,form:[]});const low=T.ru&&T.ru.low,sumMode=T.o.ps==='sum';
 T.ms.filter(m=>m.st==='R'&&m.res&&(upTo==null||m.r<=upTo)).sort((a,b)=>a.r-b.r).forEach(m=>{const o=places(T,m);for(const id in o){const r=R[id],e=o[id];r.sp++;r.pts+=e.pt;r.pl.push(e.p);r.form.push(e.p);if(e.p===1)r.s++;if(e.p<4)r.pod++;if(e.sc!=null){r.sc+=e.sc;r.best=r.best==null?e.sc:low?Math.min(r.best,e.sc):Math.max(r.best,e.sc)}}});
 const dir=low&&sumMode?1:-1;
 return Object.values(R).sort((a,b)=>(sumMode?b.sp-a.sp:0)||dir*(a.pts-b.pts)||b.s-a.s||b.pod-a.pod||(a.best!=null&&b.best!=null?dir*(a.best-b.best):0)||lot(T,a.id)-lot(T,b.id)).map((r,i)=>({...r,pos:i+1,avg:r.sp?sum(r.pl)/r.sp:0}))}

/* ---------- Spielpläne ---------- */
// Kreisverfahren: jeder gegen jeden, Heimrecht ausgeglichen
function roundRobin(ids,legs){
 const a=[...ids];if(a.length%2)a.push(BYE);const n=a.length,out=[];
 for(let r=0;r<n-1;r++){const row=[];for(let i=0;i<n/2;i++){let x=a[i],y=a[n-1-i];if(x===BYE||y===BYE)continue;if(i===0?r%2:i%2)[x,y]=[y,x];row.push([x,y])}out.push(row);a.splice(1,0,a.pop())}
 if(legs===2)out.push(...out.map(row=>row.map(([x,y])=>[y,x])));return out}
// Setzliste im Baum: 1 gegen Letzter, 1 und 2 erst im Finale
function seedOrder(size){let a=[1];while(a.length<size){const s=a.length*2+1;a=a.flatMap(x=>[x,s-x])}return a}
const koNeed=(T,m)=>{const last=isFinal(T,m);if(T.o.ko==='two')return last||m.third?1:2;return +T.o.ko||1};
const isFinal=(T,m)=>m.st==='K'&&!m.third&&m.r===koRounds(T)-1;
const koRounds=T=>Math.max(0,...T.ms.filter(m=>m.st==='K').map(m=>m.r+1));
function koWinner(T,m){ // -> 0, 1 oder null
 if(m.b===BYE)return 0;if(m.a===BYE)return 1;if(!m.a||!m.b)return null;
 const ty=typ(T),gs=(m.gs||[]).filter(Boolean),n=koNeed(T,m);
 if(T.o.ko==='two'&&n===2){if(gs.length<2)return null;const s=agg(m);if(s[0]!==s[1])return s[0]>s[1]?0:1;const p=gs[1].pen;return p&&p[0]!==p[1]?(p[0]>p[1]?0:1):null}
 const w=[0,0];gs.forEach(r=>{const v=view(r,ty,T.ru);if(v.w>=0)w[v.w]++});const need=Math.floor(n/2)+1;return w[0]>=need?0:w[1]>=need?1:null}
const agg=m=>(m.gs||[]).filter(Boolean).reduce((s,r)=>[s[0]+r.s[0],s[1]+r.s[1]],[0,0]);
const serie=(T,m)=>{const w=[0,0];(m.gs||[]).filter(Boolean).forEach(r=>{const v=view(r,typ(T),T.ru);if(v.w>=0)w[v.w]++});return w};
function makeKO(T,seeds,third){ // seeds: Teilnehmer in Setzreihenfolge
 const n=seeds.length,size=Math.max(2,2**Math.ceil(Math.log2(n))),ord=seedOrder(size),R=Math.log2(size),ms=[];
 for(let r=0;r<R;r++)for(let i=0;i<size/2**(r+1);i++)ms.push({id:`K${r}-${i}`,st:'K',r,i,a:null,b:null,gs:[]});
 for(let i=0;i<size/2;i++){const m=ms[i];m.a=seeds[ord[2*i]-1]||BYE;m.b=seeds[ord[2*i+1]-1]||BYE;if(m.a===BYE)[m.a,m.b]=[m.b,m.a]}
 if(third&&n>=4)ms.push({id:'K3',st:'K',r:R-1,i:1,third:1,a:null,b:null,gs:[]});
 T.ms=T.ms.filter(m=>m.st!=='K').concat(ms);propagate(T)}
function propagate(T){ // Sieger in die nächste Runde schieben; ändert sich ein Gegner, wird das Folgespiel geleert
 const K={};T.ms.forEach(m=>{if(m.st==='K')K[m.id]=m});const R=koRounds(T);let cleared=0;
 const put=(m,k,v)=>{if(m[k]!==v){m[k]=v;if((m.gs||[]).some(Boolean)){m.gs=[];m.u=Date.now();cleared++}}};
 for(let r=1;r<R;r++)for(let i=0;K[`K${r}-${i}`];i++){const m=K[`K${r}-${i}`];['a','b'].forEach((k,j)=>{const s=K[`K${r-1}-${2*i+j}`],w=koWinner(T,s);put(m,k,w==null?null:[s.a,s.b][w])})}
 if(K.K3)['a','b'].forEach((k,j)=>{const s=K[`K${R-2}-${j}`],w=koWinner(T,s);put(K.K3,k,w==null?null:[s.a,s.b][1-w])});
 return cleared}
function koName(T,m){if(m.third)return 'Spiel um Platz 3';const left=koRounds(T)-m.r;return ['','Finale','Halbfinale','Viertelfinale','Achtelfinale','Sechzehntelfinale','1. Runde'][left]||`${m.r+1}. Runde`}

/* ---------- Gruppen -> K.-o. ---------- */
function qualified(T){ // Gruppensieger zuerst, dann Zweite …, dann die besten Nächsten
 const G=T.groups.length,k=T.o.koN,full=Math.floor(k/G),tabs=T.groups.map((_,g)=>table(T,{g})),eq=new Set(T.groups.map(x=>x.length)).size>1;
 const cmp=(a,b)=>(eq?b.pts/(b.sp||1)-a.pts/(a.sp||1):b.pts-a.pts)||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||(b.pf-b.pa)-(a.pf-a.pa)||b.fp-a.fp||lot(T,a.id)-lot(T,b.id);
 const out=[];for(let p=0;p<full;p++)out.push(...tabs.map(t=>t[p]).filter(Boolean).sort(cmp));
 const rest=k-out.length;if(rest>0)out.push(...tabs.map(t=>t[full]).filter(Boolean).sort(cmp).slice(0,rest));return out.map(r=>r.id)}
function groupsToKO(T){
 const seeds=qualified(T),grp=id=>T.groups.findIndex(g=>g.includes(id)),size=2**Math.ceil(Math.log2(seeds.length)),half=size/2;
 // gleiche Gruppe in der ersten Runde vermeiden: Gegner aus der unteren Hälfte tauschen
 for(let i=0;i<half;i++){const j=size-1-i;if(!seeds[j]||grp(seeds[i])!==grp(seeds[j]))continue;
  for(let d=1;d<half;d++){const t=[j-d,j+d].find(t=>t>=half&&t<size&&seeds[t]&&grp(seeds[t])!==grp(seeds[i])&&grp(seeds[size-1-t])!==grp(seeds[j]));if(t!=null){[seeds[j],seeds[t]]=[seeds[t],seeds[j]];break}}}
 makeKO(T,seeds,T.o.third)}

/* ---------- Auslosung ---------- */
/* „Smart“: Es werden viele zufällige Auslosungen erzeugt und die fairste genommen:
   gleich starke Gruppen/Teams, starke Spieler treffen spät aufeinander, möglichst keine Paarung vom letzten Mal. */
const pairKey=(a,b)=>[a,b].sort().join('|');
const st=(T,id)=>(T.parts.find(p=>p.id===id)||{}).st||3;
function drawSeeds(T,last){const ids=T.parts.map(p=>p.id);if(T.o.draw==='list')return ids;if(T.o.draw==='zufall')return shuffle(ids);
 const nm=Object.fromEntries(T.parts.map(p=>[p.id,p.n.toLowerCase()])),size=2**Math.ceil(Math.log2(ids.length));let best=null,bc=1e9;
 for(let t=0;t<250;t++){const s=shuffle(ids).sort((a,b)=>st(T,b)-st(T,a));let c=0;for(let i=0;i<size/2;i++){const x=s[i],y=s[size-1-i];if(x&&y&&last.has(pairKey(nm[x],nm[y])))c++}if(c<bc){bc=c;best=s;if(!c)break}}return best}
function drawGroups(T,last){const ids=T.parts.map(p=>p.id),G=T.o.groups,mk=()=>Array.from({length:G},()=>[]);
 if(T.o.draw!=='fair'){const g=mk();(T.o.draw==='list'?ids:shuffle(ids)).forEach((id,i)=>g[i%G].push(id));return g}
 const nm=Object.fromEntries(T.parts.map(p=>[p.id,p.n.toLowerCase()]));let best=null,bc=1e9;
 for(let t=0;t<400;t++){const s=shuffle(ids).sort((a,b)=>st(T,b)-st(T,a)),g=mk();for(let i=0;i<s.length;i+=G){const pot=s.slice(i,i+G),ziel=pot.length<G?shuffle(g.map((_,k)=>k)):g.map((_,k)=>k);shuffle(pot).forEach((id,k)=>g[ziel[k]].push(id))}
  const m=g.map(x=>sum(x.map(id=>st(T,id)))/x.length),av=sum(m)/G;let c=sum(m.map(x=>(x-av)**2))*10;g.forEach(x=>x.forEach((a,i)=>x.slice(i+1).forEach(b=>{if(last.has(pairKey(nm[a],nm[b])))c+=.3})));if(c<bc){bc=c;best=g}}return best}
function drawTeams(pl,size,fair,last){ // Spieler -> Teams mit möglichst gleicher Gesamtstärke
 const n=Math.max(2,Math.round(pl.length/size));let best=null,bc=1e9;
 for(let t=0;t<(fair?1500:1);t++){const g=Array.from({length:n},()=>[]);shuffle(pl).forEach((p,i)=>g[i%n].push(p));
  const m=g.map(x=>sum(x.map(p=>p.st||3))/x.length),av=sum(m)/n;let c=sum(m.map(x=>(x-av)**2))*10;g.forEach(x=>x.forEach((a,i)=>x.slice(i+1).forEach(b=>{if(last.has(pairKey(a.n.toLowerCase(),b.n.toLowerCase())))c+=.05})));if(c<bc){bc=c;best=g}}return best}
function swissPair(T,r){ // Punktgleiche gegeneinander, keine Wiederholung
 const tab=table(T).map(x=>x.id),S=T.ms.filter(m=>m.st==='S'),met=new Set(S.map(m=>pairKey(m.a,m.b))),had=new Set(S.filter(m=>m.b===BYE).map(m=>m.a)),home={};S.forEach(m=>home[m.a]=(home[m.a]||0)+1);
 const pool=r===0?(T.o.draw==='fair'?(()=>{const s=drawSeeds(T,new Set()),h=Math.ceil(s.length/2);return s.slice(0,h).flatMap((x,i)=>[x,s[h+i]]).filter(Boolean)})():T.o.draw==='zufall'?shuffle(tab):T.parts.map(p=>p.id)):tab;
 let bye=null;if(pool.length%2){for(let i=pool.length-1;i>=0;i--)if(!had.has(pool[i])){bye=pool[i];break}bye=bye||pool[pool.length-1];pool.splice(pool.indexOf(bye),1)}
 let steps=0;const go=l=>{if(!l.length)return [];if(++steps>20000)return null;for(let i=1;i<l.length;i++)if(!met.has(pairKey(l[0],l[i]))){const rest=go(l.filter((_,k)=>k&&k!==i));if(rest)return [[l[0],l[i]],...rest]}return null};
 const pr=go(pool)||pool.reduce((o,x,i)=>(i%2?o[o.length-1].push(x):o.push([x]),o),[]);
 pr.forEach(([a,b],i)=>{if((home[a]||0)>(home[b]||0))[a,b]=[b,a];T.ms.push({id:`S${r}-${i}`,st:'S',r,i,a,b,res:null})});if(bye)T.ms.push({id:`S${r}-B`,st:'S',r,i:999,a:bye,b:BYE,res:null})}
function drawTables(T){ // Tische je Runde: möglichst oft neue Mitspieler
 const ids=T.parts.map(p=>p.id),n=ids.length,k=T.o.tab,tn=Math.ceil(n/k),met={},out=[],key=pairKey;
 for(let r=0;r<T.o.rounds;r++){let best=null,bc=1e9;for(let t=0;t<(tn>1?300:1);t++){const g=Array.from({length:tn},()=>[]);shuffle(ids).forEach((id,i)=>g[i%tn].push(id));let c=0;g.forEach(x=>x.forEach((a,i)=>x.slice(i+1).forEach(b=>c+=(met[key(a,b)]||0)**2)));if(c<bc){bc=c;best=g}}
  best.forEach((x,i)=>{x.forEach((a,j)=>x.slice(j+1).forEach(b=>met[key(a,b)]=(met[key(a,b)]||0)+1));out.push({id:`R${r}-${i}`,st:'R',r,i,ps:tn>1?x:ids,res:null})})}return out}

/* „Sieger bleibt“: Warteschlange aus der Reihenfolge der Spiele berechnen */
function kingQueue(T){let qu=[...T.order],hold=null,run=0;
 for(const m of T.ms.filter(m=>m.st==='W'&&m.res).sort((a,b)=>a.r-b.r)){const w=view(m.res,typ(T),T.ru).w,W=[m.a,m.b][w],L=[m.a,m.b][1-w];qu=qu.filter(x=>x!==W&&x!==L);run=W===hold?run+1:1;hold=W;if(T.o.max&&run>=T.o.max){qu.push(L,W);hold=null;run=0}else{qu.push(L);qu.unshift(W)}}
 return {qu,hold,run}}
function kingNext(T){if(T.end||T.ms.some(m=>m.st==='W'&&!m.res))return;const t=table(T);if(T.o.target&&t[0].s>=T.o.target)return;const {qu}=kingQueue(T);const r=T.ms.length;T.ms.push({id:'W'+r,st:'W',r,a:qu[0],b:qu[1],res:null})}

/* ---------- Turnier starten und fortschreiben ---------- */
function build(T,last=new Set()){
 T.ms=[];const ids=T.parts.map(p=>p.id);
 if(T.mode==='league'){roundRobin(T.o.draw==='list'?ids:shuffle(ids),T.o.legs).forEach((row,r)=>row.forEach(([a,b],i)=>T.ms.push({id:`L${r}-${i}`,st:'L',r,i,a,b,res:null})))}
 if(T.mode==='cup'){T.groups=drawGroups(T,last);T.groups.forEach((g,gi)=>roundRobin(g,T.o.legs).forEach((row,r)=>row.forEach(([a,b],i)=>T.ms.push({id:`G${gi}-${r}-${i}`,st:'G',g:gi,r,i,a,b,res:null}))));T.ms.sort((a,b)=>a.r-b.r||a.g-b.g||a.i-b.i)}
 if(T.mode==='ko')makeKO(T,drawSeeds(T,last),T.o.third);
 if(T.mode==='swiss')swissPair(T,0);
 if(T.mode==='king'){T.order=T.o.draw==='list'?ids:shuffle(ids);kingNext(T)}
 if(T.mode==='rounds')T.ms=drawTables(T);
 plan(T)}
const mDone=(T,m)=>m.b===BYE||(m.st==='K'?koWinner(T,m)!=null:!!m.res);
function advance(T){let info='';
 if(T.mode==='cup'){const g=T.ms.filter(m=>m.st==='G');if(g.every(m=>m.res)){if(T.qk0!==qualified(T).join()){T.qk0=qualified(T).join();groupsToKO(T);info='Die K.-o.-Runde steht fest.'}}else if(T.qk0){T.ms=T.ms.filter(m=>m.st!=='K');T.qk0=null}}
 if(T.mode==='ko'||T.mode==='cup')propagate(T);
 if(T.mode==='swiss'){const r=Math.max(...T.ms.map(m=>m.r));if(T.ms.every(m=>mDone(T,m))&&r+1<T.o.swR){swissPair(T,r+1);info=`Runde ${r+2} ist ausgelost.`}}
 if(T.mode==='king')kingNext(T);
 plan(T);const d=complete(T);if(d&&!T.done)T.doneAt=Date.now();T.done=d;if(!d)T.cel=0;return info}
function complete(T){
 if(T.mode==='king')return !!T.end||!!(T.o.target&&table(T)[0].s>=T.o.target);
 if(T.mode==='cup'&&!T.ms.some(m=>m.st==='K'))return false;
 if(T.mode==='swiss'&&Math.max(...T.ms.map(m=>m.r))+1<T.o.swR)return false;
 return T.ms.length>0&&T.ms.every(m=>mDone(T,m))}
function ranking(T){ // Endstand als Liste von Teilnehmern
 if(T.mode==='rounds')return rankTable(T).map(r=>r.id);
 if(T.mode!=='ko'&&T.mode!=='cup')return table(T).map(r=>r.id);
 const K=T.ms.filter(m=>m.st==='K'),out=[],add=id=>{if(id&&id!==BYE&&!out.includes(id))out.push(id)};
 const f=K.find(m=>isFinal(T,m));if(!f)return [];const w=koWinner(T,f);if(w!=null){add([f.a,f.b][w]);add([f.a,f.b][1-w])}
 const t=K.find(m=>m.third);if(t){const x=koWinner(T,t);if(x!=null){add([t.a,t.b][x]);add([t.a,t.b][1-x])}}
 for(let r=koRounds(T)-1;r>=0;r--)K.filter(m=>m.r===r&&!m.third).forEach(m=>{const x=koWinner(T,m);if(x!=null)add([m.a,m.b][1-x])});return out}
// Verteilt offene Spiele auf Plätze/Konsolen und Zeiten
function plan(T){const n=T.o.places||1,busy=[],free={};T.ms.forEach(m=>{const pl=m.st==='R'?m.ps:[m.a,m.b];if(m.b===BYE){m.sl=null;return}
  let s=m.st==='K'?Math.max(0,...T.ms.filter(x=>x.st==='K'&&x.r<m.r&&x.sl!=null||x.st==='G'&&m.st==='K').map(x=>x.sl+1)):m.st==='S'?Math.max(0,...T.ms.filter(x=>x.st==='S'&&x.r<m.r&&x.sl!=null).map(x=>x.sl+1)):0;
  while((busy[s]||0)>=n||pl.some(p=>p&&free[p]&&free[p].has(s)))s++;busy[s]=(busy[s]||0)+1;m.sl=s;m.pl=busy[s];pl.forEach(p=>{if(p)(free[p]=free[p]||new Set()).add(s)})})}
const slotTime=(T,m)=>{if(m.sl==null||!T.o.start)return '';const [h,mi]=T.o.start.split(':').map(Number),t=h*60+mi+m.sl*T.o.dur;return `${String(Math.floor(t/60)%24).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`};
// Anzahl der Spiele vor dem Start schätzen
function countGames(mode,n,o){const rr=k=>k*(k-1)/2;if(n<2)return 0;
 if(mode==='league')return rr(n)*o.legs;
 const ko=k=>{const f=o.ko==='two'?2:1,b=o.ko==='two'?1:Math.floor((+o.ko||1)/2)+1;return o.ko==='two'?(k-2)*f+1+(o.third&&k>=4?1:0):(k-1+(o.third&&k>=4?1:0))*b};
 if(mode==='ko')return ko(n);
 if(mode==='cup'){let s=0;for(let g=0;g<o.groups;g++)s+=rr(Math.floor(n/o.groups)+(g<n%o.groups?1:0));return s*o.legs+ko(o.koN)}
 if(mode==='swiss')return Math.floor(n/2)*o.swR;if(mode==='rounds')return Math.ceil(n/o.tab)*o.rounds;return o.target?o.target*2:0}

/* ---------- Statistik ---------- */
function xTotals(T){ // Zusatzwerte je Teilnehmer: {id:{key:{v,n}}}
 const g=rules(T),X=Object.fromEntries((g.x||[]).map(x=>[x[0],x[2]])),o={};const put=(id,k,v)=>{if(v==null||v===''||isNaN(v)||!X[k])return;const e=((o[id]=o[id]||{})[k]=o[id][k]||{v:0,n:0});e.v=X[k]==='max'?Math.max(e.v,v):e.v+v;e.n++};
 duels(T).forEach(d=>{const x=d.res.x||{};for(const k in x){put(d.a,k,x[k][0]);put(d.b,k,x[k][1])}});
 T.ms.filter(m=>m.st==='R'&&m.res&&m.res.x).forEach(m=>{for(const k in m.res.x)for(const id in m.res.x[k])put(id,k,m.res.x[k][id])});
 for(const id in o)for(const k in o[id]){const e=o[id][k];e.val=X[k]==='avg'?e.v/e.n:e.v}return o}
function scorers(T){const o={};duels(T).forEach(d=>{const ps=d.res.ps||{};for(const k in ps){const e=o[k]=o[k]||{k,sp:0};e.sp++;for(const s in ps[k])e[s]=(e[s]||0)+ps[k][s]}});
 return Object.values(o).map(e=>{const [pid,i]=e.k.split('#'),p=T.parts.find(p=>p.id===pid);return {...e,name:p&&p.mem&&p.mem[i]||'?',team:p?p.n:''}})}
// Ewige Bestenliste über alle Turniere, nach Namen
function eternal(Ts,game){
 const P={},get=n=>P[n.trim().toLowerCase()]=P[n.trim().toLowerCase()]||{n:n.trim(),t:0,ti:0,po:0,sp:0,s:0,u:0,l:0,gf:0,ga:0,games:{},form:[]};
 [...Ts].sort((a,b)=>a.at-b.at).forEach(T=>{if(game&&T.game!==game)return;const who=id=>{const p=T.parts.find(p=>p.id===id);return p?(p.mem&&p.mem.length?p.mem:[p.n]).map(get):[]};
  T.parts.forEach(p=>who(p.id).forEach(e=>{e.t++;e.games[T.game]=(e.games[T.game]||0)+1}));
  duels(T).forEach(d=>{const v=view(d.res,typ(T),T.ru);[d.a,d.b].forEach((id,k)=>who(id).forEach(e=>{e.sp++;e.gf+=v.s[k];e.ga+=v.s[1-k];const f=v.w<0?'U':v.w===k?'S':'N';e.form.push(f);f==='U'?e.u++:f==='S'?e.s++:e.l++}))});
  T.ms.filter(m=>m.st==='R'&&m.res).forEach(m=>{const o=places(T,m);for(const id in o)who(id).forEach(e=>{e.sp++;const f=o[id].p===1?'S':'N';e.form.push(f);f==='S'?e.s++:e.l++})});
  if(T.done){const r=ranking(T);if(r[0])who(r[0]).forEach(e=>e.ti++);r.slice(0,3).forEach(id=>who(id).forEach(e=>e.po++))}});
 return Object.values(P)}
function lastPairs(Ts,game){const T=[...Ts].filter(t=>t.game===game).sort((a,b)=>b.at-a.at)[0],s=new Set();if(!T)return s;const nm=id=>(T.parts.find(p=>p.id===id)||{n:''}).n.toLowerCase();
 T.ms.filter(m=>m.st==='G'||(m.st==='K'&&m.r===0&&T.mode==='ko')).forEach(m=>{if(m.a&&m.b&&m.b!==BYE)s.add(pairKey(nm(m.a),nm(m.b)))});T.parts.forEach(p=>(p.mem||[]).forEach((a,i)=>p.mem.slice(i+1).forEach(b=>s.add(pairKey(a.toLowerCase(),b.toLowerCase())))));return s}

/* ---------- Abgleich zweier Geräte: neuerer Stand gewinnt, Ergebnisse werden einzeln verglichen ---------- */
function mergeT(A,B){const N=(A.u||0)>=(B.u||0)?A:B,O=N===A?B:A,M=JSON.parse(JSON.stringify(N)),old=Object.fromEntries(O.ms.map(m=>[m.id,m]));let ch=0;
 M.ms.forEach(m=>{const o=old[m.id];if(!o||(o.u||0)<=(m.u||0))return;if(m.st==='R'?o.ps.join()!==m.ps.join():(o.a!==m.a||o.b!==m.b))return;if(m.st==='K')m.gs=o.gs;else m.res=o.res;m.u=o.u;ch=1});
 // K.-o.-Runden: erst Sieger weiterschieben, dann Ergebnisse der nächsten Runde übernehmen
 if(ch||M.ms.length<O.ms.length){for(let i=0;i<8;i++){advance(M);M.ms.forEach(m=>{const o=old[m.id];if(o&&(o.u||0)>(m.u||0)&&m.a&&o.a===m.a&&o.b===m.b){if(m.st==='K')m.gs=JSON.parse(JSON.stringify(o.gs));else m.res=o.res;m.u=o.u}})}advance(M)}
 M.u=Math.max(A.u||0,B.u||0);M.cel=A.cel||B.cel;return M}
function mergeAll(L,R){const del={...R.del};for(const k in L.del||{})del[k]=Math.max(del[k]||0,L.del[k]);const by=(a,b,f)=>{const m=new Map(a.map(x=>[x.id,x]));b.forEach(x=>m.set(x.id,m.has(x.id)?f(m.get(x.id),x):x));return [...m.values()].filter(x=>!(del[x.id]>=(x.u||0)))};
 return {ts:by(L.ts,R.ts,mergeT),pl:by(L.pl,R.pl,(a,b)=>(a.u||0)>=(b.u||0)?a:b),del}}
