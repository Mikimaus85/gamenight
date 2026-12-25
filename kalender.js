/* ===== Kalender-Export (.ics): freiwillig, je Gerät ein- und ausschaltbar ===== */
var KAL=(function(){
 var p2=function(n){return String(n).padStart(2,'0')};
 function esc(s){return String(s==null?'':s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1')}
 function fold(l){var e=new TextEncoder(),out='',n=0;Array.from(l).forEach(function(ch){var b=e.encode(ch).length;if(n+b>73){out+='\r\n ';n=1}out+=ch;n+=b});return out}
 function plus(d,k){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+k);return x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate())}
 function utc(x){return x.toISOString().replace(/[-:]|\.\d+/g,'')}
 /* Termin: {id,d:'JJJJ-MM-TT',t:'HH:MM' oder leer (ganztägig),min:Dauer,n:Titel,x:Text,o:Ort,vor:[Minuten vorher],rr:Wiederholung}; ganztägig zählt „vor“ ab 9 Uhr am selben Tag */
 function ics(L,app){var now=utc(new Date()),z=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//'+esc(app)+'//DE','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+esc(app)];
  L.forEach(function(e){z.push('BEGIN:VEVENT','UID:'+String(e.id).replace(/[^\w.@-]/g,'-')+'@'+String(app).toLowerCase().replace(/[^a-z0-9]+/g,'-'),'DTSTAMP:'+now);
   var d=e.d.replace(/-/g,'');if(e.t){var a=new Date(e.d+'T'+e.t+':00'),b=new Date(a.getTime()+(e.min||60)*6e4),f=function(x){return ''+x.getFullYear()+p2(x.getMonth()+1)+p2(x.getDate())+'T'+p2(x.getHours())+p2(x.getMinutes())+'00'};z.push('DTSTART:'+f(a),'DTEND:'+f(b))}
   else z.push('DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+plus(e.d,1).replace(/-/g,''),'TRANSP:TRANSPARENT');
   if(e.rr)z.push('RRULE:'+e.rr);z.push('SUMMARY:'+esc(e.n));if(e.x)z.push('DESCRIPTION:'+esc(e.x));if(e.o)z.push('LOCATION:'+esc(e.o));
   (e.vor||[]).forEach(function(m){var k=e.t?-m:540-m;z.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(e.n),'TRIGGER:'+(k<0?'-':'')+'PT'+Math.abs(k)+'M','END:VALARM')});z.push('END:VEVENT')});
  z.push('END:VCALENDAR');return z.map(fold).join('\r\n')+'\r\n'}
 function sig(e){var s=[e.d,e.t,e.min,e.n,e.o].join('|'),h=5381;for(var i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36)}
 function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')||{on:0,c:{},x:{}}}catch(e){return {on:0,c:{},x:{}}}}
 function set(k,o){try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
 function neu(o,L){return L.filter(function(e){return o.x[e.id]!==sig(e)})}
 function merk(o,L){L.forEach(function(e){o.x[e.id]=sig(e)});return o}
 return {ics:ics,get:get,set:set,neu:neu,merk:merk,plus:plus};
})();
