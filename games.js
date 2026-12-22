/* ==========================================================================
   games.js – Spielekatalog: hier stehen alle Spiele mit Farbe, Feld und Regeln.
   Neues Spiel hinzufügen = eine Zeile in GAMES ergänzen.

   t (Wertungsart):  goals = Tore/Punkte   sets = Sätze   race = "wer zuerst N hat"
                     wdl = Sieg/Remis/Niederlage   rank = mehrere Spieler an einem Tisch
   pts: Tabellenpunkte [Sieg, Remis, Niederlage, Sieg n.V., Niederlage n.V.]
   tbL / tbG: Reihenfolge bei Punktgleichheit in Liga / Gruppenphase
   x: Zusatzwerte je Seite [Schlüssel, Name, sum|avg|max]   ps: Werte je Teammitglied
   ========================================================================== */
const TB={h2hp:'Punkte im direkten Vergleich',h2hd:'Differenz im direkten Vergleich',h2hf:'Erzielte im direkten Vergleich',h2ha:'Auswärtstore im direkten Vergleich',
 gd:'Gesamtdifferenz',gf:'Mehr erzielt',aw:'Auswärtstore',fp:'Fair Play (Karten)',w:'Anzahl Siege',sd:'Satzdifferenz',sr:'Satzquotient',pd:'Punktdifferenz',pr:'Punktquotient',
 h2hsr:'Satzquotient im direkten Vergleich',h2hpr:'Punktquotient im direkten Vergleich',rw:'Siege in regulärer Zeit',row:'Siege ohne Penaltyschießen',buc1:'Buchholz (ohne schlechtesten Gegner)',buc:'Buchholz (Punkte der Gegner)',
 str:'Längste Siegesserie',pod:'Podestplätze',best:'Bestes Einzelergebnis',ppg:'Punkte pro Spiel'};
const H2H=['h2hp','h2hd','h2hf'];
const X_FUSS=[['ye','Gelbe Karten','sum'],['re','Rote Karten','sum'],['sh','Schüsse','sum'],['ec','Ecken','sum'],['bb','Ballbesitz %','avg']];
const X_BASK=[['tp','Dreier','sum'],['rb','Rebounds','sum'],['as','Assists','sum'],['st','Steals','sum'],['bl','Blocks','sum']];
const X_TENN=[['ac','Asse','sum'],['df','Doppelfehler','sum'],['wi','Winner','sum'],['br','Breaks','sum']];
const V_E=[['V','n. V.'],['E','i. E.']];
const R_TENNIS={bo:3,to:6,ten:1,last:6}, R_BADM=()=>new Date()>=new Date(2027,0,4)?{bo:3,to:15,by:2,cap:21}:{bo:3,to:21,by:2,cap:30};

const CATS=[['sport','Sport'],['konsole','Konsole'],['brett','Brett- und Kartenspiele'],['party','Party und Freizeit']];
const GAMES=[
/* ---------- Sport ---------- */
{id:'fussball',n:'Fußball',k:'sport',c:'#1f7a3d',d:'soccer',t:'goals',u:'Tore',min:15,pts:[3,1,0],draw:1,dec:V_E,wo:3,tbL:['gd','gf','h2hp','h2hd','h2ha','aw'],tbG:[...H2H,'gd','gf','fp'],x:X_FUSS,ps:[['g','Tore'],['a','Vorlagen']],
 i:['Sieg 3 Punkte, Unentschieden 1, Niederlage 0.','Liga: Reihenfolge wie in der Bundesliga (Tordifferenz zuerst).','Gruppenphase: wie bei der WM 2026 zählt zuerst der direkte Vergleich.','K.-o.: Verlängerung, dann Elfmeterschießen. Auswärtstore zählen nicht doppelt.','Kampflos: 3:0.']},
{id:'basketball',n:'Basketball',k:'sport',c:'#b5531c',d:'basket',t:'goals',u:'Punkte',min:25,pts:[2,0,1],dec:[['V','n. V.']],wo:20,tbL:[...H2H,'gd','gf'],tbG:[...H2H,'gd','gf'],x:X_BASK,ps:[['g','Punkte'],['r','Rebounds'],['a','Assists']],btn:[1,2,3],
 i:['FIBA: Sieg 2 Punkte, Niederlage 1, kampflos verloren 0.','Kein Unentschieden, bei Gleichstand Verlängerung.','Punktgleich: zuerst der direkte Vergleich.','Kampflos: 20:0.']},
{id:'basket3',n:'Basketball 3 gegen 3',k:'sport',c:'#8c3f6b',d:'basket',t:'goals',u:'Punkte',min:12,pts:[1,0,0],dec:[['V','n. V.']],wo:21,tbL:['w','h2hp','gf'],tbG:['w','h2hp','gf'],x:X_BASK,ps:[['g','Punkte']],btn:[1,2],
 i:['Wer zuerst 21 Punkte hat, gewinnt, sonst zählt der Stand nach 10 Minuten.','Körbe zählen 1, von außen 2 Punkte.','Verlängerung: Wer zuerst 2 Punkte erzielt, gewinnt.']},
{id:'tennis',n:'Tennis',k:'sport',c:'#b4532a',d:'tennis',t:'sets',u:'Spiele',min:45,pts:[1,0,0],ru:R_TENNIS,tbL:['w','h2hp','sr','pr'],tbG:['w','h2hp','sr','pr'],x:X_TENN,
 i:['Satz bis 6 mit zwei Spielen Vorsprung, bei 6:6 Tiebreak (7:6).','Gruppe wie bei den ATP Finals: Siege, direkter Vergleich, Satzquote, Spielquote.','Der Entscheidungssatz kann als Match-Tiebreak bis 10 gespielt werden.']},
{id:'padel',n:'Padel',k:'sport',c:'#1c6d9c',d:'tennis',t:'sets',u:'Spiele',min:40,pts:[1,0,0],ru:R_TENNIS,tbL:['w','h2hp','sd','pd'],tbG:['w','h2hp','sd','pd'],x:X_TENN.slice(0,3),i:['Zählweise wie im Tennis: zwei Gewinnsätze, Tiebreak bei 6:6.']},
{id:'tischtennis',n:'Tischtennis',k:'sport',c:'#195f8f',d:'tt',t:'sets',u:'Bälle',min:15,pts:[2,0,1],ru:{bo:5,to:11,by:2},tbL:['h2hp','h2hsr','h2hpr','sd','pd'],tbG:['h2hp','h2hsr','h2hpr'],x:[['ac','Asse','sum'],['nr','Netzroller','sum']],
 i:['Satz bis 11 mit zwei Punkten Vorsprung.','ITTF-Gruppe: Sieg 2 Punkte, Niederlage 1, kampflos 0.','Punktgleich: nur die Spiele untereinander zählen (Punkte, Satzquote, Ballquote).']},
{id:'badminton',n:'Badminton',k:'sport',c:'#2a7d6c',d:'badm',t:'sets',u:'Punkte',min:25,pts:[1,0,0],ru:R_BADM,tbL:['w','h2hp','sd','pd'],tbG:['w','h2hp','sd','pd'],x:[['sm','Smash-Punkte','sum'],['ac','Asse','sum']],
 i:['Zwei Gewinnsätze bis 21, Verlängerung bis höchstens 30.','Ab 4. Januar 2027 gilt international 3 × 15 (höchstens 21). Die App stellt an dem Tag um, du kannst in den Regeln jederzeit wechseln.']},
{id:'volleyball',n:'Volleyball',k:'sport',c:'#c2571a',d:'volley',t:'sets',u:'Bälle',min:45,vb:1,pts:[3,0,0],ru:{bo:5,to:25,by:2,last:15},tbL:['w','sr','pr','h2hp'],tbG:['w','sr','pr','h2hp'],first:'w',x:[['ac','Asse','sum'],['bl','Blocks','sum']],ps:[['g','Punkte'],['a','Asse']],
 i:['Sätze bis 25, Entscheidungssatz bis 15, immer zwei Punkte Vorsprung.','Klarer Sieg 3 Punkte. Sieg im Entscheidungssatz 2, der Verlierer bekommt 1.','FIVB: Die Zahl der Siege geht vor Punkten.']},
{id:'beach',n:'Beachvolleyball',k:'sport',c:'#b26a14',d:'volley',t:'sets',u:'Bälle',min:35,pts:[2,0,1],ru:{bo:3,to:21,by:2,last:15},tbL:['h2hp','pr','sr'],tbG:['h2hp','pr','sr'],x:[['ac','Asse','sum'],['bl','Blocks','sum']],i:['Zwei Gewinnsätze bis 21, dritter Satz bis 15.']},
{id:'handball',n:'Handball',k:'sport',c:'#1d5aa6',d:'hand',t:'goals',u:'Tore',min:20,pts:[2,1,0],draw:1,dec:[['V','n. V.'],['E','n. 7m']],wo:10,tbL:['gd','gf','h2hp'],tbG:[...H2H,'gd','gf'],x:[['zm','Zeitstrafen','sum'],['re','Rote Karten','sum'],['sv','Paraden','sum']],ps:[['g','Tore']],
 i:['Sieg 2 Punkte, Unentschieden 1.','K.-o.: Verlängerung, dann Siebenmeterwerfen.']},
{id:'eishockey',n:'Eishockey',k:'sport',c:'#2b6f94',d:'ice',t:'goals',u:'Tore',min:20,pts:[3,0,0,2,1],dec:[['V','n. V.'],['P','n. P.']],flag:1,wo:5,tbL:['gd','gf','h2hp'],tbG:[...H2H,'gd','gf'],x:[['sh','Schüsse','sum'],['pm','Strafminuten','sum'],['sv','Paraden','sum']],ps:[['g','Tore'],['a','Vorlagen']],
 i:['Sieg 3 Punkte, Sieg nach Verlängerung oder Penaltyschießen 2, Niederlage danach 1.','Der Penalty-Sieg zählt als ein zusätzliches Tor, zum Beispiel 3:2 n. P.']},
/* ---------- Konsole ---------- */
{id:'eafc',n:'EA Sports FC',k:'konsole',c:'#12684f',d:'pad',t:'goals',u:'Tore',min:15,pts:[3,1,0],draw:1,dec:V_E,wo:3,tbL:['gd','gf','h2hp','h2hd'],tbG:[...H2H,'gd','gf','fp'],x:X_FUSS,pool:['nat','klub','de'],
 i:['Gleiche Wertung wie im Fußball: 3 Punkte, Gruppen nach WM-2026-Reihenfolge.','Beim Anlegen kannst du jedem Spieler eine Mannschaft zulosen lassen.']},
{id:'nba2k',n:'NBA 2K',k:'konsole',c:'#a3341f',d:'basket',t:'goals',u:'Punkte',min:30,pts:[1,0,0],dec:[['V','n. V.']],wo:20,tbL:['h2hp','gd','gf'],tbG:['h2hp','gd','gf'],x:X_BASK,pool:['nba'],btn:[1,2,3],
 i:['Rangfolge nach Siegen wie in der NBA, danach der direkte Vergleich.','Playoffs: Best of 1, 3, 5 oder 7 einstellbar.']},
{id:'nhl',n:'NHL',k:'konsole',c:'#34557a',d:'ice',t:'goals',u:'Tore',min:20,pts:[2,0,0,2,1],dec:[['V','n. V.'],['P','n. P.']],flag:1,wo:5,tbL:['rw','row','w','h2hp','gd','gf'],tbG:['rw','row','w','h2hp','gd','gf'],x:[['sh','Schüsse','sum'],['pm','Strafminuten','sum']],pool:['nhl'],
 i:['Sieg 2 Punkte, Niederlage nach Verlängerung 1.','Punktgleich: mehr Siege in regulärer Zeit.']},
{id:'madden',n:'Madden NFL',k:'konsole',c:'#5a4a1f',d:'foot',t:'goals',u:'Punkte',min:35,pts:[2,1,0],draw:1,dec:[['V','n. V.']],wo:2,tbL:['h2hp','gd','gf'],tbG:['h2hp','gd','gf'],x:[['td','Touchdowns','sum'],['yd','Yards','sum'],['to','Turnovers','sum']],pool:['nfl'],btn:[1,2,3,6],i:['Sieg 2, Unentschieden 1 Punkt. Punktgleich: direkter Vergleich.']},
{id:'rocket',n:'Rocket League',k:'konsole',c:'#3d4fb0',d:'pad',t:'goals',u:'Tore',min:8,pts:[1,0,0],dec:[['V','n. V.']],wo:3,tbL:['w','gd','h2hp','gf'],tbG:['w','gd','h2hp','gf'],x:[['sv','Paraden','sum'],['dm','Demos','sum']],i:['Kein Unentschieden, die Verlängerung läuft bis zum ersten Tor.']},
{id:'kampf',n:'Kampfspiele (Tekken, UFC, Smash)',k:'konsole',c:'#8a2436',d:'ring',t:'race',u:'Runden',min:10,pts:[1,0,0],ru:{to:3},tbL:['w','h2hp','gd'],tbG:['w','h2hp','gd'],x:[['ko','K.-o.-Siege','sum'],['pf','Perfects','sum']],i:['Wer zuerst die eingestellte Rundenzahl gewinnt.']},
{id:'shooter',n:'Shooter-Duell',k:'konsole',c:'#4b5a35',d:'aim',t:'goals',u:'Punkte',min:12,pts:[1,0,0],dec:[],wo:5,tbL:['w','h2hp','gd','gf'],tbG:['w','h2hp','gd','gf'],x:[['ki','Abschüsse','sum'],['de','Tode','sum'],['hs','Kopftreffer','sum']],i:['Punktestand des Duells eintragen, kein Unentschieden.']},
{id:'mariokart',n:'Mario Kart',k:'konsole',c:'#c0392b',d:'race',t:'rank',u:'Punkte',min:12,tab:4,py:'mk',x:[['bl','Panzer kassiert','sum']],i:['Punkte je Rennen: 15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1.','Alle Fahrer eines Rennens spielen gleichzeitig.']},
{id:'rennen',n:'Rennspiel (F1, Gran Turismo)',k:'konsole',c:'#3a3f47',d:'race',t:'rank',u:'Punkte',min:12,tab:2,py:'f1',i:['Punkte wie in der Formel 1: 25, 18, 15, 12, 10, 8, 6, 4, 2, 1.']},
/* ---------- Brett & Karten ---------- */
{id:'schach',n:'Schach',k:'brett',c:'#5b4636',d:'chess',t:'wdl',min:20,pts:[1,.5,0],draw:1,ha:['Weiß','Schwarz'],tbL:['h2hp','w'],tbG:['h2hp','w'],x:[['zu','Züge','avg']],sw:1,i:['Sieg 1 Punkt, Remis ½.','Schweizer System mit Buchholz-Wertung ist für viele Spieler ideal.','Weiß und Schwarz werden ausgeglichen verteilt.']},
{id:'dame',n:'Dame',k:'brett',c:'#7a2f22',d:'chess',t:'wdl',min:12,pts:[2,1,0],draw:1,tbL:['h2hp','w'],tbG:['h2hp','w'],i:['Sieg 2 Punkte, Remis 1.']},
{id:'muehle',n:'Mühle',k:'brett',c:'#46603a',d:'mill',t:'wdl',min:12,pts:[2,1,0],draw:1,tbL:['h2hp','w'],tbG:['h2hp','w'],i:['Sieg 2 Punkte, Remis 1.']},
{id:'backgammon',n:'Backgammon',k:'brett',c:'#6b3a1e',d:'gammon',t:'race',u:'Punkte',min:25,pts:[1,0,0],ru:{to:5,over:1},tbL:['w','h2hp','gd'],tbG:['w','h2hp','gd'],i:['Match bis zur eingestellten Punktzahl. Gammon zählt 2, Backgammon 3, der Verdopplungswürfel multipliziert.']},
{id:'catan',n:'Catan',k:'brett',c:'#a4541b',d:'hex',t:'rank',u:'Siegpunkte',min:75,tab:4,py:'lin',sc:1,i:['3 bis 4 Spieler je Tisch, wer 10 Siegpunkte hat, gewinnt.','Tabelle: Punkte nach Platz am Tisch.']},
{id:'monopoly',n:'Monopoly',k:'brett',c:'#1b6e63',d:'track',t:'rank',u:'Vermögen',min:90,tab:4,py:'lin',i:['Tippe die Spieler in der Reihenfolge an, in der sie abschneiden.']},
{id:'mensch',n:'Mensch ärgere dich nicht',k:'brett',c:'#b3282d',d:'ludo',t:'rank',u:'Punkte',min:30,tab:4,py:'lin',x:[['rs','Rausgeworfen','sum']],i:['Bis zu 4 Spieler je Brett, Punkte nach Zieleinlauf.']},
{id:'risiko',n:'Risiko',k:'brett',c:'#6a5427',d:'hex',t:'rank',u:'Punkte',min:120,tab:5,py:'lin',i:['Punkte nach Reihenfolge des Ausscheidens, der Sieger zuerst.']},
{id:'carcassonne',n:'Carcassonne',k:'brett',c:'#3f6f8a',d:'track',t:'rank',u:'Punkte',min:40,tab:4,py:'lin',sc:1,i:['Endpunkte eintragen, die Platzierung ergibt sich automatisch.']},
{id:'scrabble',n:'Scrabble',k:'brett',c:'#1e6b52',d:'track',t:'rank',u:'Punkte',min:50,tab:4,py:'sum',sc:1,x:[['wo','Bestes Wort','max']],i:['Alle erspielten Punkte werden addiert.']},
{id:'kniffel',n:'Kniffel',k:'brett',c:'#a2271f',d:'dice',t:'rank',u:'Punkte',min:20,tab:6,py:'sum',sc:1,x:[['kn','Kniffel','sum']],i:['Oberer Bonus: 35 Punkte ab 63. Alle Runden werden addiert.']},
{id:'uno',n:'UNO',k:'brett',c:'#c4322b',d:'cards',t:'rank',u:'Punkte',min:10,tab:6,py:'lin',i:['Reihenfolge antippen, in der die Spieler ihre Karten los sind.']},
{id:'skat',n:'Skat',k:'brett',c:'#25603a',d:'cards',t:'rank',u:'Punkte',min:30,tab:3,py:'sum',sc:1,neg:1,x:[['gs','Gewonnene Spiele','sum'],['vs','Verlorene Spiele','sum']],i:['3 Spieler je Tisch. Listenpunkte eintragen, Minus ist möglich.']},
{id:'romme',n:'Rommé / Remi',k:'brett',c:'#7b2d52',d:'cards',t:'rank',u:'Minuspunkte',min:20,tab:4,py:'sum',sc:1,low:1,i:['Minuspunkte eintragen, die wenigsten gewinnen.']},
{id:'poker',n:'Poker',k:'brett',c:'#155c48',d:'poker',t:'rank',u:'Punkte',min:60,tab:8,py:'f1',x:[['ao','All-ins gewonnen','sum']],i:['Punkte nach Reihenfolge des Ausscheidens, der Sieger zuerst.']},
{id:'quiz',n:'Quiz',k:'brett',c:'#4a4391',d:'dice',t:'rank',u:'Punkte',min:15,tab:12,py:'sum',sc:1,i:['Richtige Antworten je Runde eintragen, alles wird addiert.']},
/* ---------- Party ---------- */
{id:'dart',n:'Dart',k:'party',c:'#a32a2a',d:'dart',t:'race',u:'Legs',min:12,pts:[2,0,0],ru:{to:3},tbL:['gd','gf','h2hp'],tbG:['gd','gf','h2hp'],x:[['av','3-Dart-Average','avg'],['ma','180er','sum'],['hf','Höchstes Finish','max']],
 i:['501 Double Out, wer zuerst die eingestellten Legs gewinnt.','Sieg 2 Punkte, dann Leg-Differenz.']},
{id:'kicker',n:'Tischkicker',k:'party',c:'#2f7d46',d:'kick',t:'sets',u:'Tore',min:10,pts:[2,0,0],ru:{bo:3,to:5,by:1,byL:2,capL:8},tbL:['h2hp','sd','pd'],tbG:['h2hp','sd','pd'],x:[['zn','Eigentore','sum']],i:['Satz bis 5 Tore. Im Entscheidungssatz zwei Tore Vorsprung, höchstens bis 8.','Für die Kneipenregel: ein Satz bis 10.']},
{id:'billard',n:'Billard (8-Ball, 9-Ball)',k:'party',c:'#16695a',d:'pool',t:'race',u:'Spiele',min:15,pts:[1,0,0],ru:{to:3},tbL:['w','gd','h2hp'],tbG:['w','gd','h2hp'],x:[['ab','Break und Aus','sum']],i:['Wer zuerst die eingestellten Spiele gewinnt.']},
{id:'snooker',n:'Snooker',k:'party',c:'#0f5a3c',d:'pool',t:'race',u:'Frames',min:30,pts:[1,0,0],ru:{to:2},tbL:['w','gd','h2hp'],tbG:['w','gd','h2hp'],x:[['hb','Höchstes Break','max']],i:['Wer zuerst die eingestellten Frames gewinnt.']},
{id:'bowling',n:'Bowling',k:'party',c:'#7a4a22',d:'bowl',t:'rank',u:'Pins',min:15,tab:8,py:'sum',sc:1,x:[['sk','Strikes','sum'],['sp','Spares','sum']],i:['Pins je Spiel eintragen (höchstens 300), alles wird addiert.']},
{id:'minigolf',n:'Minigolf',k:'party',c:'#3a7d2b',d:'golf',t:'rank',u:'Schläge',min:45,tab:6,py:'sum',sc:1,low:1,x:[['as','Asse','sum']],i:['Schläge je Runde eintragen, die wenigsten gewinnen. Höchstens 7 je Bahn.']},
{id:'boule',n:'Boule / Boccia',k:'party',c:'#97702f',d:'golf',t:'race',u:'Punkte',min:25,pts:[1,0,0],ru:{to:13},tbL:['w','h2hp','gd'],tbG:['w','h2hp','gd'],i:['Wer zuerst 13 Punkte hat, gewinnt.']},
{id:'beerpong',n:'Beerpong',k:'party',c:'#b3341f',d:'cups',t:'race',u:'Becher',min:12,pts:[1,0,0],ru:{to:10},tbL:['w','h2hp','gd'],tbG:['w','h2hp','gd'],i:['Wer zuerst alle Becher trifft (10, auf Wunsch 6).']},
{id:'cornhole',n:'Cornhole',k:'party',c:'#2c6a8c',d:'cups',t:'race',u:'Punkte',min:15,pts:[1,0,0],ru:{to:21,over:1},tbL:['w','h2hp','gd'],tbG:['w','h2hp','gd'],btn:[1,3],i:['Ins Loch 3 Punkte, aufs Brett 1. Bis 21.']},
{id:'arm',n:'Armdrücken',k:'party',c:'#6d3232',d:'ring',t:'race',u:'Runden',min:5,pts:[1,0,0],ru:{to:2},tbL:['w','h2hp','gd'],tbG:['w','h2hp','gd'],i:['Wer zuerst zwei Runden gewinnt.']},
{id:'eigen1',n:'Eigenes Spiel: Duell',k:'party',c:'#50505c',d:'aim',t:'goals',u:'Punkte',min:15,pts:[3,1,0],draw:1,dec:[['V','n. V.']],wo:1,tbL:['gd','gf','h2hp'],tbG:['h2hp','gd','gf'],own:1,i:['Zwei Seiten, Punktestand eintragen. Den Namen bestimmst du beim Anlegen.']},
{id:'eigen2',n:'Eigenes Spiel: Runde',k:'party',c:'#6a5a78',d:'dice',t:'rank',u:'Punkte',min:20,tab:6,py:'lin',own:1,i:['Mehrere Spieler gleichzeitig, Platzierung antippen oder Punkte eintragen.']}
];
const GAME=id=>GAMES.find(g=>g.id===id)||GAMES.find(g=>g.id==='eigen1');

/* Punktesysteme für Spiele mit mehreren Personen an einem Tisch */
const PSYS={lin:['Nach Platz: Letzter 1, jeder Platz davor 1 mehr',(p,n)=>n-p+1],win:['Nur der Sieg zählt',p=>p===1?1:0],f1:['Formel 1: 25, 18, 15, 12, 10 …',p=>[25,18,15,12,10,8,6,4,2,1][p-1]||0],
 mk:['Mario Kart: 15, 12, 10, 9, 8 …',p=>[15,12,10,9,8,7,6,5,4,3,2,1][p-1]||0],sum:['Erspielte Punkte zusammenzählen',null]};

/* Mannschaften zum Zulosen */
const POOLS={
nat:['Nationalteams','Argentinien,Spanien,Frankreich,England,Brasilien,Portugal,Niederlande,Belgien,Italien,Deutschland,Kroatien,Marokko,Kolumbien,Uruguay,Mexiko,USA,Schweiz,Senegal,Japan,Dänemark,Serbien,Österreich,Türkei,Norwegen,Schweden,Polen,Ukraine,Ecuador,Südkorea,Australien,Nigeria,Ägypten,Algerien,Elfenbeinküste,Ghana,Kamerun,Kanada,Paraguay,Chile,Peru,Tschechien,Ungarn,Schottland,Wales,Griechenland,Slowenien,Bosnien-Herzegowina,Albanien'],
klub:['Europäische Klubs','Real Madrid,FC Barcelona,Atlético Madrid,Manchester City,FC Liverpool,FC Arsenal,FC Chelsea,Manchester United,Tottenham Hotspur,Newcastle United,Paris Saint-Germain,Olympique Marseille,AS Monaco,FC Bayern München,Borussia Dortmund,Bayer Leverkusen,RB Leipzig,Inter Mailand,AC Mailand,Juventus Turin,SSC Neapel,AS Rom,Atalanta Bergamo,SL Benfica,FC Porto,Sporting Lissabon,Ajax Amsterdam,PSV Eindhoven,Feyenoord Rotterdam,Celtic Glasgow,Galatasaray,Fenerbahçe,Beşiktaş,Roter Stern Belgrad,Partizan Belgrad,Olympiakos Piräus,Schachtar Donezk,RB Salzburg,FC Basel,FC Kopenhagen'],
de:['Deutsche Klubs','FC Bayern München,Borussia Dortmund,Bayer Leverkusen,RB Leipzig,Eintracht Frankfurt,VfB Stuttgart,SC Freiburg,Mainz 05,Borussia Mönchengladbach,VfL Wolfsburg,Werder Bremen,TSG Hoffenheim,FC Augsburg,Union Berlin,1. FC Köln,Hamburger SV,FC St. Pauli,1. FC Heidenheim,FC Schalke 04,Hertha BSC,1. FC Kaiserslautern,1. FC Nürnberg,Hannover 96,Fortuna Düsseldorf,VfL Bochum,Kickers Offenbach,Darmstadt 98,Karlsruher SC'],
nba:['NBA-Teams','Atlanta Hawks,Boston Celtics,Brooklyn Nets,Charlotte Hornets,Chicago Bulls,Cleveland Cavaliers,Dallas Mavericks,Denver Nuggets,Detroit Pistons,Golden State Warriors,Houston Rockets,Indiana Pacers,LA Clippers,Los Angeles Lakers,Memphis Grizzlies,Miami Heat,Milwaukee Bucks,Minnesota Timberwolves,New Orleans Pelicans,New York Knicks,Oklahoma City Thunder,Orlando Magic,Philadelphia 76ers,Phoenix Suns,Portland Trail Blazers,Sacramento Kings,San Antonio Spurs,Toronto Raptors,Utah Jazz,Washington Wizards'],
nhl:['NHL-Teams','Anaheim Ducks,Boston Bruins,Buffalo Sabres,Calgary Flames,Carolina Hurricanes,Chicago Blackhawks,Colorado Avalanche,Columbus Blue Jackets,Dallas Stars,Detroit Red Wings,Edmonton Oilers,Florida Panthers,Los Angeles Kings,Minnesota Wild,Montréal Canadiens,Nashville Predators,New Jersey Devils,New York Islanders,New York Rangers,Ottawa Senators,Philadelphia Flyers,Pittsburgh Penguins,San Jose Sharks,Seattle Kraken,St. Louis Blues,Tampa Bay Lightning,Toronto Maple Leafs,Utah Mammoth,Vancouver Canucks,Vegas Golden Knights,Washington Capitals,Winnipeg Jets'],
nfl:['NFL-Teams','Arizona Cardinals,Atlanta Falcons,Baltimore Ravens,Buffalo Bills,Carolina Panthers,Chicago Bears,Cincinnati Bengals,Cleveland Browns,Dallas Cowboys,Denver Broncos,Detroit Lions,Green Bay Packers,Houston Texans,Indianapolis Colts,Jacksonville Jaguars,Kansas City Chiefs,Las Vegas Raiders,Los Angeles Chargers,Los Angeles Rams,Miami Dolphins,Minnesota Vikings,New England Patriots,New Orleans Saints,New York Giants,New York Jets,Philadelphia Eagles,Pittsburgh Steelers,San Francisco 49ers,Seattle Seahawks,Tampa Bay Buccaneers,Tennessee Titans,Washington Commanders']};

/* Spielfelder von oben, als Linienzeichnung (200 × 120) */
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const FIELD={
soccer:'<path d="M12 10h176v100H12zM100 10v100"/><circle cx="100" cy="60" r="19"/><circle class="f" cx="100" cy="60" r="1.8"/><path d="M12 30h30v60H12M12 45h11v30H12M188 30h-30v60h30M188 45h-11v30h11M42 49a14 14 0 0 1 0 22M158 49a14 14 0 0 0 0 22"/>',
basket:'<path d="M12 10h176v100H12zM100 10v100"/><circle cx="100" cy="60" r="13"/><path d="M12 43h38v34H12M188 43h-38v34h38"/><circle cx="50" cy="60" r="12"/><circle cx="150" cy="60" r="12"/><path d="M12 18h14a44 44 0 0 1 0 84H12M188 18h-14a44 44 0 0 0 0 84h14"/><circle cx="21" cy="60" r="3.4"/><circle cx="179" cy="60" r="3.4"/>',
tennis:'<path d="M16 12h168v96H16zM16 26h168M16 94h168M60 26v68M140 26v68M60 60h80"/><path stroke-width="3" d="M100 5v110"/>',
tt:'<path d="M22 16h156v88H22zM22 60h156"/><path stroke-width="3.4" d="M100 8v104"/><circle class="f" cx="132" cy="40" r="4.5"/>',
badm:'<path d="M14 14h172v92H14zM14 22h172M14 98h172M26 14v92M174 14v92M76 14v92M124 14v92M14 60h62M124 60h62"/><path stroke-width="3" d="M100 7v106"/>',
volley:'<path d="M20 14h160v92H20zM74 14v92M126 14v92"/><path stroke-width="3" d="M100 6v108"/><circle cx="48" cy="60" r="10"/><path d="M39 56c6 1 12 0 17-3M48 70c-2-6-1-12 3-18"/>',
hand:'<path d="M12 10h176v100H12zM100 10v100M12 22a40 40 0 0 1 32 26v24a40 40 0 0 1-32 26M188 22a40 40 0 0 0-32 26v24a40 40 0 0 0 32 26"/><path stroke-dasharray="6 5" d="M22 10a56 56 0 0 1 40 38v24a56 56 0 0 1-40 38M178 10a56 56 0 0 0-40 38v24a56 56 0 0 0 40 38"/>',
ice:'<rect x="12" y="10" width="176" height="100" rx="26"/><path stroke-width="3" d="M100 10v100M74 10v100M126 10v100"/><circle cx="100" cy="60" r="14"/><circle cx="42" cy="36" r="10"/><circle cx="42" cy="84" r="10"/><circle cx="158" cy="36" r="10"/><circle cx="158" cy="84" r="10"/><path d="M26 13v94M174 13v94"/>',
foot:'<path d="M12 12h176v96H12zM30 12v96M170 12v96'+rep(13,i=>'M'+(40+i*10)+' 12v'+(i%2?96:6))+'"/>',
pad:'<path d="M62 30h76c26 0 38 30 38 56 0 18-20 18-30 4-6-9-10-12-18-12H72c-8 0-12 3-18 12-10 14-30 14-30-4 0-26 12-56 38-56z"/><path d="M58 44v18M49 53h18"/><circle cx="142" cy="44" r="4.4"/><circle cx="142" cy="62" r="4.4"/><circle cx="133" cy="53" r="4.4"/><circle cx="151" cy="53" r="4.4"/><circle cx="80" cy="66" r="7"/><circle cx="120" cy="66" r="7"/>',
ring:'<path d="M50 10h100v100H50zM58 18h84v84H58zM66 26h68v68H66z"/><circle cx="50" cy="10" r="4" class="f"/><circle cx="150" cy="10" r="4" class="f"/><circle cx="50" cy="110" r="4" class="f"/><circle cx="150" cy="110" r="4" class="f"/><circle cx="100" cy="60" r="16"/>',
aim:'<circle cx="100" cy="60" r="44"/><circle cx="100" cy="60" r="26"/><circle class="f" cx="100" cy="60" r="4"/><path d="M100 4v32M100 84v32M44 60h32M124 60h32"/>',
race:'<path stroke-width="15" stroke-opacity=".35" d="M40 92c-26-6-24-60 6-66 26-5 30 26 52 24s26-30 54-24c30 6 28 56 0 64-34 10-76 10-112 2z"/><path stroke-dasharray="7 6" d="M40 92c-26-6-24-60 6-66 26-5 30 26 52 24s26-30 54-24c30 6 28 56 0 64-34 10-76 10-112 2z"/><path stroke-width="4" d="M100 88v18"/>',
chess:'<path d="M52 12h96v96H52z"/>'+rep(32,i=>{const r=i>>2,c=(i%4)*2+(r%2);return `<path class="f" stroke="none" fill-opacity=".45" d="M${52+c*12} ${12+r*12}h12v12h-12z"/>`}),
mill:'<path d="M52 12h96v96H52zM68 28h64v64H68zM84 44h32v32H84zM100 12v32M100 76v32M52 60h32M116 60h32"/><circle class="f" cx="52" cy="12" r="5"/><circle class="f" cx="100" cy="12" r="5"/><circle class="f" cx="148" cy="12" r="5"/>',
gammon:'<path d="M24 10h152v100H24zM94 10h12v100H94z"/>'+rep(12,i=>{const x=26+i*11.4+(i>5?12:0);return `<path ${i%2?'class="f" fill-opacity=".5"':''} d="M${x} 10h11l-5.500 40z"/><path ${i%2?'':'class="f" fill-opacity=".5"'} d="M${x} 110h11l-5.500-40z"/>`}),
hex:rep(10,i=>{const R=[[0,3],[1,4],[2,3]],r=i<3?0:i<7?1:2,c=i-(r===0?0:r===1?3:7),x=100+(c-(R[r][1]-1)/2)*36,y=29+r*31;return `<path d="M${x} ${y-20}l17.500 10v20l-17.500 10-17.500-10v-20z"/>`}),
track:'<path d="M48 10h104v100H48zM66 28h68v64H66z'+rep(5,i=>`M${66+(i+1)*11.33} 10v18M${66+(i+1)*11.33} 92v18M48 ${28+(i+1)*10.66}h18M134 ${28+(i+1)*10.66}h18`)+'M66 10v18M134 10v18M66 92v18M134 92v18M48 28h18M134 28h18M48 92h18M134 92h18"/>',
ludo:'<path d="M85 12h30v33h33v30h-33v33H85V75H52V45h33z"/>'+rep(4,i=>`<circle cx="${i%2?138:62}" cy="${i>1?96:24}" r="10"/>`)+'<circle class="f" cx="100" cy="60" r="6"/><path d="M100 18v30M100 72v30M58 60h30M112 60h30"/>',
dice:'<rect x="42" y="34" width="54" height="54" rx="9" transform="rotate(-12 69 61)"/><rect x="108" y="28" width="54" height="54" rx="9" transform="rotate(14 135 55)"/><g class="f" stroke="none"><circle cx="69" cy="61" r="4.500"/><circle cx="53" cy="50" r="4.500"/><circle cx="85" cy="72" r="4.500"/><circle cx="121" cy="38" r="4.500"/><circle cx="149" cy="45" r="4.500"/><circle cx="135" cy="55" r="4.500"/><circle cx="121" cy="65" r="4.500"/><circle cx="149" cy="72" r="4.500"/></g>',
cards:rep(5,i=>`<rect x="78" y="18" width="44" height="66" rx="6" transform="rotate(${(i-2)*17} 100 118)" fill="var(--c)"/>`)+'<path class="f" d="M100 38l9 13-9 13-9-13z"/>',
poker:'<rect x="18" y="20" width="164" height="80" rx="40"/><rect x="30" y="32" width="140" height="56" rx="28"/>'+rep(5,i=>`<rect x="${62+i*16}" y="50" width="12" height="18" rx="2"/>`),
dart:'<circle cx="100" cy="60" r="54"/><circle cx="100" cy="60" r="50"/><circle cx="100" cy="60" r="33"/><circle cx="100" cy="60" r="29"/><circle cx="100" cy="60" r="7"/><circle class="f" cx="100" cy="60" r="3"/>'+rep(20,i=>{const a=(i+.5)*Math.PI/10;return `<path d="M${100+7*Math.cos(a)} ${60+7*Math.sin(a)}L${100+50*Math.cos(a)} ${60+50*Math.sin(a)}"/>`}),
kick:'<path d="M20 16h160v88H20zM100 16v88"/><circle cx="100" cy="60" r="13"/>'+[[34,1],[54,2],[78,3],[100,5],[122,3],[146,2],[166,1]].map(([x,n])=>`<path stroke-width="2.600" d="M${x} 6v108"/>`+rep(n,i=>`<rect class="f" stroke="none" x="${x-3}" y="${16+88/(n+1)*(i+1)-5}" width="6" height="10" rx="2"/>`)).join(''),
pool:'<rect x="16" y="14" width="168" height="92" rx="8"/><rect x="26" y="24" width="148" height="72"/>'+rep(6,i=>`<circle class="f" cx="${26+(i%3)*74}" cy="${i>2?96:24}" r="6"/>`)+rep(15,i=>{let r=0,k=i;while(k>r){k-=r+1;r++}return `<circle cx="${122+r*7}" cy="${60+(k-r/2)*8}" r="3.800"/>`})+'<circle class="f" cx="62" cy="60" r="4"/>',
bowl:'<path d="M10 26h180v68H10zM10 38h180M10 82h180"/>'+rep(10,i=>{let r=0,k=i;while(k>r){k-=r+1;r++}return `<circle class="f" cx="${148+r*10}" cy="${60+(k-r/2)*11}" r="3.600"/>`})+'<circle cx="44" cy="60" r="9"/>'+rep(5,i=>`<path d="M${78+(i>2?4-i:i)*5} ${46+i*7}l7 0"/>`),
golf:'<path d="M22 84V36h64v26h92v46H22z"/><circle class="f" cx="156" cy="86" r="4.500"/><path d="M156 86V44l20 8-20 8"/><circle cx="38" cy="54" r="4"/><path stroke-dasharray="4 5" d="M44 56l36 34 66-4"/>',
cups:rep(10,i=>{let r=0,k=i;while(k>r){k-=r+1;r++}return `<circle cx="${40+r*17}" cy="${60+(k-r/2)*20}" r="8.500"/>`})+rep(10,i=>{let r=0,k=i;while(k>r){k-=r+1;r++}return `<circle cx="${160-r*17+0}" cy="${60+(k-r/2)*20}" r="8.500"/>`}).replace(/cx="(\d+)"/g,(m,x)=>`cx="${+x}"`)
};
const field=(d,cls='')=>`<svg class="field ${cls}" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FIELD[d]||FIELD.aim}</svg>`;
