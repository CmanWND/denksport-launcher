const make=(id,title,category,icon,tint,description,run)=>({id,title,category,icon,tint,description,mount:run});
const shell=(root,title,desc,html)=>{root.innerHTML='<div class="game-shell"><div class="eyebrow">DENKSPIEL</div><h2>'+title+'</h2><p class="game-desc">'+desc+'</p>'+html+'</div>';};
const simon=make("simon","Memory","Gedächtnis","🎨","#49354d","Merke dir die Farbfolge.",(root,{finish,sound})=>{
 shell(root,"Memory","Wiederhole die Farbfolge.",'<div class="scoreline">Runde <b id="lv">0</b></div><div class="simon-grid"><button class="simon-pad red" data-i="0"></button><button class="simon-pad green" data-i="1"></button><button class="simon-pad blue" data-i="2"></button><button class="simon-pad yellow" data-i="3"></button></div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
 let seq=[],pos=0,level=0,lock=true,pads=[...root.querySelectorAll(".simon-pad")],st=root.querySelector("#st");
 const flash=i=>{pads[i].classList.add("active");setTimeout(()=>pads[i].classList.remove("active"),300);if(sound())try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=260+i*90;o.start();o.stop(a.currentTime+.12);o.onended=()=>a.close();}catch(e){}};
 const next=()=>{level++;root.querySelector("#lv").textContent=level;seq.push(Math.floor(Math.random()*4));lock=true;seq.forEach((v,n)=>setTimeout(()=>flash(v),450+n*600));setTimeout(()=>{pos=0;lock=false;st.textContent="Du bist dran!";},450+seq.length*600);};
 root.querySelector("#go").onclick=()=>{seq=[];level=0;next();};
 pads.forEach(p=>p.onclick=()=>{if(lock||!seq.length)return;const i=Number(p.dataset.i);flash(i);if(seq[pos]!==i){lock=true;st.textContent="Vorbei – Runde "+level;finish(level);}else if(++pos===seq.length){lock=true;st.textContent="Richtig!";setTimeout(next,650);}});
});
const numbers=make("numbers","Zahlenfolge","Gedächtnis","🔢","#283f60","Merke dir die Zahlen.",(root,{finish})=>{
 shell(root,"Zahlenfolge","Merke dir die Zahlen und tippe sie anschließend nach.",'<div class="game-status" id="st">Bereit?</div><div id="show" class="number-row"></div><div id="keys" class="number-row"></div><button class="primary" id="go">Start</button>');
 let seq=[],ans=[],round=0,phase="idle",show=root.querySelector("#show"),keys=root.querySelector("#keys"),st=root.querySelector("#st");
 for(let n=0;n<10;n++){const b=document.createElement("button");b.className="number-tile";b.textContent=n;b.onclick=()=>{if(phase!=="input")return;ans.push(n);if(ans.length===seq.length){if(ans.every((v,i)=>v===seq[i])){st.textContent="Richtig!";phase="wait";setTimeout(next,650);}else{st.textContent="Falsch – "+round+" Runden";phase="over";finish(round);}}};keys.appendChild(b);}
 function next(){round++;seq=Array.from({length:Math.min(3+round,9)},()=>Math.floor(Math.random()*10));ans=[];phase="show";show.textContent=seq.join("  ");st.textContent="Einprägen!";setTimeout(()=>{show.textContent="";phase="input";st.textContent="Jetzt eingeben.";},1400+seq.length*180);}
 root.querySelector("#go").onclick=()=>{round=0;next();};
});
const reaction=make("reaction","Reaktionstest","Reaktion","⚡","#493b2c","Tippe erst, wenn das Feld grün wird.",(root,{finish})=>{
 shell(root,"Reaktionstest","Warte auf Grün und tippe so schnell du kannst.",'<button class="reaction-box" id="box">Start drücken</button><p class="game-status" id="st">Bereit?</p><button class="primary" id="go">Start</button>');
 let phase="idle",timer=0,start=0,box=root.querySelector("#box"),st=root.querySelector("#st");
 root.querySelector("#go").onclick=()=>{clearTimeout(timer);phase="wait";box.className="reaction-box ready";box.textContent="Warte …";timer=setTimeout(()=>{phase="go";start=performance.now();box.className="reaction-box go";box.textContent="JETZT!";},1000+Math.random()*2500);};
 box.onclick=()=>{if(phase==="wait"){clearTimeout(timer);phase="idle";st.textContent="Zu früh!";box.textContent="Nochmal versuchen";box.className="reaction-box";}else if(phase==="go"){const ms=Math.round(performance.now()-start);phase="idle";box.className="reaction-box";box.textContent=ms+" ms";st.textContent="Deine Reaktionszeit";finish(Math.max(1,1000-ms));}};
});
const math=make("math","Kopfrechnen","Mathematik","➗","#24483f","45 Sekunden Kopfrechnen.",(root,{finish})=>{
 shell(root,"Kopfrechnen","Löse so viele Aufgaben wie möglich in 45 Sekunden.",'<div class="scoreline">Zeit <b id="time">45</b> · Punkte <b id="score">0</b></div><h2 id="q">Bereit?</h2><input class="answer-input" id="ans" type="number" inputmode="numeric" placeholder="Ergebnis"><p class="game-status" id="st"></p><button class="primary" id="go">Start</button>');
 let active=false,left=45,score=0,correct=0,timer=0,ans=root.querySelector("#ans"),q=root.querySelector("#q"),st=root.querySelector("#st");
 const ask=()=>{const a=2+Math.floor(Math.random()*15),b=2+Math.floor(Math.random()*12),mul=Math.random()<.5;correct=mul?a*b:a+b;q.textContent=a+(mul?" × ":" + ")+b+" = ?";ans.value="";};
 const submit=()=>{if(!active||ans.value==="")return;if(Number(ans.value)===correct){score++;root.querySelector("#score").textContent=score;st.textContent="Richtig!";ask();}};
 ans.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});
 root.querySelector("#go").onclick=()=>{clearInterval(timer);active=true;left=45;score=0;root.querySelector("#time").textContent=45;root.querySelector("#score").textContent=0;ask();timer=setInterval(()=>{left--;root.querySelector("#time").textContent=left;if(left<=0){clearInterval(timer);active=false;q.textContent=score+" Punkte";finish(score);}},1000);};
});
const pattern=make("pattern","Muster merken","Gedächtnis","🟪","#3d3158","Merke dir die leuchtenden Felder.",(root,{finish})=>{
 shell(root,"Muster merken","Wiederhole die aufleuchtenden Felder.",'<div class="pattern-grid">'+Array.from({length:9},(_,i)=>'<button class="pattern-cell" data-i="'+i+'"></button>').join("")+'</div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
 let seq=[],pos=0,round=0,phase="idle",cells=[...root.querySelectorAll(".pattern-cell")],st=root.querySelector("#st");
 const light=i=>{cells[i].classList.add("lit");setTimeout(()=>cells[i].classList.remove("lit"),350);};
 const next=()=>{round++;seq.push(Math.floor(Math.random()*9));phase="show";seq.forEach((v,n)=>setTimeout(()=>light(v),400+n*500));setTimeout(()=>{phase="input";pos=0;st.textContent="Jetzt du!";},400+seq.length*500);};
 root.querySelector("#go").onclick=()=>{seq=[];round=0;next();};
 cells.forEach(c=>c.onclick=()=>{if(phase!=="input")return;const i=Number(c.dataset.i);if(seq[pos]!==i){phase="over";st.textContent="Vorbei – "+round+" Runden";finish(round);}else if(++pos===seq.length){phase="wait";st.textContent="Richtig!";setTimeout(next,600);}});
});
const sliding=make("sliding","Schiebepuzzle","Logik & Rätsel","🧩","#34465a","Sortiere die Zahlen von 1 bis 8.",(root,{finish})=>{
 shell(root,"Schiebepuzzle","Verschiebe die Zahlen in die richtige Reihenfolge.",'<div class="scoreline">Züge <b id="moves">0</b></div><div class="slide-grid" id="board"></div><p class="game-status" id="st">Los geht’s!</p><button class="primary" id="go">Neues Puzzle</button>');
 let arr=[],moves=0,board=root.querySelector("#board"),st=root.querySelector("#st");
 const near=i=>[i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(n=>n>=0&&n<9);
 const draw=()=>{board.innerHTML=arr.map((v,i)=>'<button class="slide-tile '+(!v?'empty':'')+'" data-i="'+i+'" '+(!v?'disabled':'')+'>'+(v||"")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>move(Number(b.dataset.i)));};
 const move=i=>{const z=arr.indexOf(0);if(!near(z).includes(i))return;[arr[z],arr[i]]=[arr[i],arr[z]];moves++;root.querySelector("#moves").textContent=moves;draw();if(arr.every((v,i)=>v===(i+1)%9)){st.textContent="Geschafft in "+moves+" Zügen!";finish(Math.max(1,500-moves));}};
 root.querySelector("#go").onclick=()=>{arr=[1,2,3,4,5,6,7,8,0];for(let n=0;n<120;n++){const z=arr.indexOf(0),opts=near(z),i=opts[Math.floor(Math.random()*opts.length)];[arr[z],arr[i]]=[arr[i],arr[z]];}moves=0;root.querySelector("#moves").textContent=0;draw();st.textContent="Viel Erfolg!";};
 root.querySelector("#go").click();
});

const sudoku=make("sudoku","Sudoku","Logik & Rätsel","🔢","#34465a","Fülle das Zahlenquadrat logisch aus.",(root,{finish})=>{
 shell(root,"Sudoku","Wähle zuerst den Schwierigkeitsgrad. Je schwieriger das Rätsel, desto mehr Punkte gibt es.",'<div class="puzzle-controls"><label>Komplexität <select id="sudokuDifficulty"><option value="easy">Leicht · 32 Felder · 250 Punkte</option><option value="normal" selected>Normal · 42 Felder · 450 Punkte</option><option value="hard">Schwer · 52 Felder · 700 Punkte</option></select></label><button class="secondary" id="sudokuNew">Neues Rätsel</button></div><div class="sudoku-tools"><span class="game-status" id="sudokuStatus\">Fülle die leeren Felder aus.</span></div><div class="sudoku-board" id="sudokuBoard" aria-label="Sudoku Spielfeld"></div><div class="sudoku-numbers" id="sudokuNumbers"></div><button class="primary" id="sudokuCheck">Lösung prüfen</button>');
 let solution=[],puzzle=[],selected=null,ended=false,holes=42;
 const levels={easy:{holes:32,points:250},normal:{holes:42,points:450},hard:{holes:52,points:700}};
 const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
 const pattern=(r,c)=>(r*3+Math.floor(r/3)+c)%9;
 function generate(){
  const cfg=levels[root.querySelector("#sudokuDifficulty").value];holes=cfg.holes;
  const bands=shuffle([0,1,2]),rows=bands.flatMap(b=>shuffle([0,1,2]).map(r=>b*3+r));
  const stacks=shuffle([0,1,2]),cols=stacks.flatMap(s=>shuffle([0,1,2]).map(c=>s*3+c));
  const nums=shuffle([1,2,3,4,5,6,7,8,9]);
  solution=rows.map(r=>cols.map(c=>nums[pattern(r,c)]));
  puzzle=solution.map(row=>[...row]);let remaining=holes;
  while(remaining>0){const r=Math.floor(Math.random()*9),c=Math.floor(Math.random()*9);if(puzzle[r][c]){puzzle[r][c]=0;remaining--;}}
  selected=null;ended=false;draw();
  root.querySelector("#sudokuStatus").textContent=holes+" Felder fehlen. Viel Erfolg!";
 }
 function draw(){
  const board=root.querySelector("#sudokuBoard");board.innerHTML="";
  puzzle.forEach((row,r)=>row.forEach((v,c)=>{
   const b=document.createElement("button");b.type="button";b.className="sudoku-cell"+(v?" given":"")+(selected&&selected[0]===r&&selected[1]===c?" selected":"")+(r%3===2&&r!==8?" block-bottom":"")+(c%3===2&&c!==8?" block-right":"");
   b.textContent=v||"";b.setAttribute("aria-label","Zeile "+(r+1)+", Spalte "+(c+1)+", "+(v||"leer"));
   b.disabled=!!v||ended;b.onclick=()=>{selected=[r,c];draw();};board.appendChild(b);
  }));
 }
 const keys=root.querySelector("#sudokuNumbers");
 for(let n=1;n<=9;n++){const b=document.createElement("button");b.type="button";b.className="number-tile";b.textContent=n;b.onclick=()=>{if(!selected||ended)return;const [r,c]=selected;puzzle[r][c]=n;draw();};keys.appendChild(b);}
 root.querySelector("#sudokuNew").onclick=generate;root.querySelector("#sudokuDifficulty").onchange=generate;
 root.querySelector("#sudokuCheck").onclick=()=>{
  if(ended)return;
  let empty=0,wrong=0;for(let r=0;r<9;r++)for(let c=0;c<9;c++){if(!puzzle[r][c])empty++;else if(puzzle[r][c]!==solution[r][c])wrong++;}
  const status=root.querySelector("#sudokuStatus");
  if(empty){status.textContent=empty+" Felder sind noch leer.";return;}
  if(wrong){status.textContent=wrong+" Zahlen sind noch falsch. Prüfe Zeilen, Spalten und Blöcke.";return;}
  ended=true;draw();status.textContent="Perfekt! Sudoku gelöst · +"+levels[root.querySelector("#sudokuDifficulty").value].points+" Basispunkte.";finish(levels[root.querySelector("#sudokuDifficulty").value].points);
 };
 generate();
});
const crossword=make("crossword","Kreuzworträtsel","Sprache","📝","#493b55","Finde die Wörter anhand ihrer Hinweise.",(root,{finish})=>{
 shell(root,"Kreuzworträtsel","Wähle die Komplexität und trage die gesuchten Wörter ein. Schwierige Rätsel bringen mehr Punkte.",'<div class="puzzle-controls"><label>Komplexität <select id="crosswordDifficulty"><option value="easy">Leicht · 3 Wörter · 200 Punkte</option><option value="normal" selected>Normal · 5 Wörter · 400 Punkte</option><option value="hard">Schwer · 7 Wörter · 650 Punkte</option></select></label><button class="secondary" id="crosswordNew">Neues Rätsel</button></div><div class="crossword-board" id="crosswordBoard"></div><p class="game-status" id="crosswordStatus">Löse alle Wörter anhand der Hinweise.</p><button class="primary" id="crosswordCheck">Lösung prüfen</button>');
 const puzzles={
  easy:[
   {word:"LAMPE",clue:"Spendet Licht im Zimmer."},
   {word:"APFEL",clue:"Rundes Obst, oft rot oder grün."},
   {word:"STUHL",clue:"Darauf sitzt man."}
  ],
  normal:[
   {word:"GARTEN",clue:"Hier wachsen Blumen und Gemüse."},
   {word:"FENSTER",clue:"Durchblick nach draußen."},
   {word:"KIRCHE",clue:"Ein Gebäude für Gottesdienste."},
   {word:"KUCHEN",clue:"Süßes Gebäck zum Kaffee."},
   {word:"BRILLE",clue:"Hilft beim Sehen."}
  ],
  hard:[
   {word:"SCHLUESSEL",clue:"Damit öffnet man ein Schloss."},
   {word:"KALENDER",clue:"Zeigt Tage, Wochen und Monate."},
   {word:"ABENTEUER",clue:"Eine spannende Unternehmung."},
   {word:"KUEHLSCHRANK",clue:"Hält Lebensmittel kalt."},
   {word:"BIBLIOTHEK",clue:"Hier kann man Bücher ausleihen."},
   {word:"REGENBOGEN",clue:"Bunte Farben am Himmel nach Regen."},
   {word:"WANDERUNG",clue:"Längere Strecke zu Fuß in der Natur."}
  ]
 };
 let current=[],inputs=[],ended=false;
 function generate(){
  current=puzzles[root.querySelector("#crosswordDifficulty").value];inputs=[];ended=false;
  const board=root.querySelector("#crosswordBoard");board.innerHTML="";
  current.forEach((entry,index)=>{
   const row=document.createElement("div");row.className="crossword-entry";
   const clue=document.createElement("label");clue.className="crossword-clue";clue.textContent=(index+1)+". "+entry.clue;
   const slots=document.createElement("div");slots.className="crossword-slots";
   const fields=[];
   [...entry.word].forEach((letter,pos)=>{
    const input=document.createElement("input");input.maxLength=1;input.autocomplete="off";input.className="crossword-letter";input.setAttribute("aria-label","Wort "+(index+1)+", Buchstabe "+(pos+1));
    input.addEventListener("input",()=>{input.value=input.value.toLocaleUpperCase("de-DE").replace(/[^A-Z]/g,"").slice(-1);});
    input.addEventListener("keydown",e=>{if(e.key==="Backspace"&&!input.value){fields[pos-1]?.focus();}else if(e.key.length===1&&/[a-zA-Z]/.test(e.key)){setTimeout(()=>fields[pos+1]?.focus(),0);}});
    fields.push(input);inputs.push(input);slots.appendChild(input);
   });
   row.appendChild(clue);row.appendChild(slots);board.appendChild(row);
  });
  root.querySelector("#crosswordStatus").textContent=current.length+" Wörter warten auf dich.";
 }
 root.querySelector("#crosswordNew").onclick=generate;root.querySelector("#crosswordDifficulty").onchange=generate;
 root.querySelector("#crosswordCheck").onclick=()=>{
  if(ended)return;
  let total=0,correct=0,offset=0;
  current.forEach(entry=>{const typed=inputs.slice(offset,offset+entry.word.length).map(i=>i.value.toUpperCase()).join("");total+=entry.word.length;for(let i=0;i<entry.word.length;i++)if(typed[i]===entry.word[i])correct++;offset+=entry.word.length;});
  if(correct!==total){root.querySelector("#crosswordStatus").textContent=correct+" von "+total+" Buchstaben stimmen. Prüfe die Hinweise!";return;}
  ended=true;inputs.forEach(i=>i.disabled=true);
  const points={easy:200,normal:400,hard:650}[root.querySelector("#crosswordDifficulty").value];
  root.querySelector("#crosswordStatus").textContent="Ausgezeichnet! Alle "+current.length+" Wörter gefunden · +"+points+" Basispunkte.";
  finish(points);
 };
 generate();
});

const pairs=make("pairs","Paare finden","Gedächtnis","🃏","#3c3458","Finde alle zusammengehörenden Kartenpaare.",(root,{finish})=>{
 shell(root,"Paare finden","Decke immer zwei Karten auf und finde alle acht Paare.",'<div class="scoreline">Züge <b id="pairMoves">0</b> · Paare <b id="pairFound">0 / 8</b></div><div class="pair-grid" id="pairGrid"></div><p class="game-status" id="pairStatus">Finde die passenden Paare.</p><button class="primary" id="pairStart">Neu mischen</button>');
 const symbols=["🍋","🚀","🐙","🎸","🌻","🍕","🦊","⚽"];
 let deck=[],first=null,lock=false,moves=0,found=0;
 const board=root.querySelector("#pairGrid"),status=root.querySelector("#pairStatus");
 function draw(){board.innerHTML=deck.map((v,i)=>'<button class="pair-card '+(v.open?"open ":"")+(v.done?"done":"")+'" data-i="'+i+'" aria-label="Karte '+(i+1)+'">'+(v.open||v.done?v.symbol:"?")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>flip(Number(b.dataset.i)));}
 function start(){deck=[...symbols,...symbols].sort(()=>Math.random()-.5).map(symbol=>({symbol,open:false,done:false}));first=null;lock=false;moves=0;found=0;root.querySelector("#pairMoves").textContent="0";root.querySelector("#pairFound").textContent="0 / 8";status.textContent="Los geht's!";draw();}
 function flip(i){if(lock||deck[i].open||deck[i].done)return;deck[i].open=true;draw();if(first===null){first=i;return;}moves++;root.querySelector("#pairMoves").textContent=moves;if(deck[first].symbol===deck[i].symbol){deck[first].done=true;deck[i].done=true;found++;root.querySelector("#pairFound").textContent=found+" / 8";first=null;draw();if(found===8){status.textContent="Alle Paare gefunden!";finish(Math.max(100,900-moves*25));}}else{lock=true;const old=first;first=null;setTimeout(()=>{deck[old].open=false;deck[i].open=false;lock=false;draw();},750);}}
 root.querySelector("#pairStart").onclick=start;start();
});
const wordmix=make("wordmix","Wortsalat","Sprache","🔤","#493b55","Entwirre Buchstaben und finde das gesuchte Wort.",(root,{finish})=>{
 shell(root,"Wortsalat","Ordne die Buchstaben richtig. Fünf Wörter warten auf dich.",'<div class="scoreline">Wort <b id="wordRound">1 / 5</b> · Treffer <b id="wordScore">0</b></div><p class="word-clue" id="wordClue"></p><div class="word-scramble" id="wordScramble"></div><input class="answer-input" id="wordAnswer" autocomplete="off" placeholder="Deine Lösung"><p class="game-status" id="wordStatus">Viel Erfolg!</p><button class="primary" id="wordSubmit">Prüfen</button>');
 const bank=[{w:"PLANET",c:"Ein Himmelskörper, der um einen Stern kreist."},{w:"GIRAFFE",c:"Ein Tier mit sehr langem Hals."},{w:"KOMPASS",c:"Hilft dir, die Himmelsrichtungen zu finden."},{w:"BRUECKE",c:"Verbindet zwei Ufer oder Wege."},{w:"KAMERA",c:"Damit machst du Fotos."},{w:"SCHNECKE",c:"Ein langsames Tier mit Haus."},{w:"INSEL",c:"Land, das vollständig von Wasser umgeben ist."},{w:"GALAXIE",c:"Eine riesige Ansammlung von Sternen."},{w:"KAKTUS",c:"Eine Pflanze mit Stacheln."}];
 let chosen=[],index=0,score=0,ended=false;
 const scramble=w=>{let a=[...w];for(let n=0;n<10;n++){const i=Math.floor(Math.random()*a.length),j=Math.floor(Math.random()*a.length);[a[i],a[j]]=[a[j],a[i]];}if(a.join("")===w&&a.length>1)[a[0],a[1]]=[a[1],a[0]];return a.join(" · ");};
 function show(){const q=chosen[index];root.querySelector("#wordRound").textContent=(index+1)+" / 5";root.querySelector("#wordScore").textContent=score;root.querySelector("#wordClue").textContent=q.c;root.querySelector("#wordScramble").textContent=scramble(q.w);root.querySelector("#wordAnswer").value="";root.querySelector("#wordStatus").textContent="Welches Wort wird gesucht?";root.querySelector("#wordSubmit").textContent="Prüfen";root.querySelector("#wordSubmit").onclick=check;root.querySelector("#wordAnswer").focus();}
 function next(){index++;if(index>=5){ended=true;root.querySelector("#wordStatus").textContent="Fertig! "+score+" von 5 Wörtern richtig.";root.querySelector("#wordSubmit").disabled=true;finish(score*120);return;}show();}
 function check(){if(ended)return;const q=chosen[index],answer=root.querySelector("#wordAnswer").value.toLocaleUpperCase("de-DE").replace(/Ä/g,"AE").replace(/Ö/g,"OE").replace(/Ü/g,"UE").replace(/ß/g,"SS").replace(/[^A-Z]/g,"");if(answer===q.w){score++;root.querySelector("#wordScore").textContent=score;root.querySelector("#wordStatus").textContent="Richtig!";}else root.querySelector("#wordStatus").textContent="Gesucht war: "+q.w;root.querySelector("#wordSubmit").textContent=index===4?"Auswerten":"Weiter";root.querySelector("#wordSubmit").onclick=next;}
 root.querySelector("#wordSubmit").onclick=check;root.querySelector("#wordAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")check();});
 chosen=bank.sort(()=>Math.random()-.5).slice(0,5);show();
});
const game2048=make("game2048","2048","Strategie","🔢","#34465a","Kombiniere gleiche Zahlen bis zur 2048.",(root,{finish})=>{
 shell(root,"2048","Schiebe die Zahlen. Gleiche Werte verschmelzen zu einer größeren Zahl.",'<div class="scoreline">Punkte <b id="g2048Score">0</b> · Bestwert <b id="g2048Best">0</b></div><div class="board2048" id="board2048"></div><div class="move-pad"><button data-dir="up">↑</button><div><button data-dir="left">←</button><button data-dir="down">↓</button><button data-dir="right">→</button></div></div><p class="game-status" id="g2048Status">Nutze Pfeiltasten oder die Richtungstasten.</p><button class="primary" id="g2048New">Neues Spiel</button>');
 let board=[],score=0,ended=false;
 const el=root.querySelector("#board2048"),status=root.querySelector("#g2048Status");
 function addTile(){const empty=[];board.forEach((v,i)=>{if(!v)empty.push(i);});if(empty.length)board[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4;}
 function draw(){el.innerHTML=board.map(v=>'<div class="tile2048 '+(v?"v"+Math.min(v,2048):"")+'">'+(v||"")+'</div>').join("");root.querySelector("#g2048Score").textContent=score;root.querySelector("#g2048Best").textContent=Math.max(score,Number(localStorage.getItem("denkspiel_2048_best")||0));}
 function start(){board=Array(16).fill(0);score=0;ended=false;addTile();addTile();status.textContent="Viel Erfolg!";draw();}
 function lineMove(line){const vals=line.filter(Boolean),out=[];for(let i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);score+=vals[i]*2;i++;}else out.push(vals[i]);}while(out.length<4)out.push(0);return out;}
 function move(dir){if(ended)return;const old=board.join(",");let next=Array(16).fill(0);for(let n=0;n<4;n++){let ids=[];for(let k=0;k<4;k++){if(dir==="left")ids.push(n*4+k);if(dir==="right")ids.push(n*4+(3-k));if(dir==="up")ids.push(k*4+n);if(dir==="down")ids.push((3-k)*4+n);}const vals=lineMove(ids.map(i=>board[i]));ids.forEach((id,k)=>next[id]=vals[k]);}board=next;if(board.join(",")===old)return;addTile();draw();if(score>Number(localStorage.getItem("denkspiel_2048_best")||0))localStorage.setItem("denkspiel_2048_best",score);if(board.includes(2048)){ended=true;status.textContent="2048 erreicht! Großartig!";finish(score+500);}else if(!board.some((v,i)=>!v&&board.length)){if(!canMove()){ended=true;status.textContent="Keine Züge mehr. Spiel beendet.";finish(score);}}}
 function canMove(){for(let r=0;r<4;r++)for(let c=0;c<4;c++){const i=r*4+c;if(c<3&&board[i]===board[i+1]||r<3&&board[i]===board[i+4])return true;}return false;}
 root.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>move(b.dataset.dir));root.querySelector("#g2048New").onclick=start;
 const key=e=>{const d={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"}[e.key];if(d&&!ended){e.preventDefault();move(d);}};document.addEventListener("keydown",key);
 start();
 return ()=>document.removeEventListener("keydown",key);
});
const quiz=make("quiz","Wissensquiz","Wissen","🧠","#24483f","Teste dein Allgemeinwissen in zehn Fragen.",(root,{finish})=>{
 shell(root,"Wissensquiz","Zehn Fragen aus Natur, Technik, Geschichte und Alltag.",'<div class="scoreline">Frage <b id="quizProgress">1 / 10</b> · Richtig <b id="quizScore">0</b></div><h3 class="quiz-question" id="quizQuestion"></h3><div class="quiz-options" id="quizOptions"></div><p class="game-status" id="quizStatus">Wähle eine Antwort.</p><button class="primary" id="quizNext" disabled>Weiter</button>');
 const bank=[
  ["Welcher Planet ist der Sonne am nächsten?",["Venus","Merkur","Mars","Erde"],1],
  ["Wie viele Seiten hat ein Würfel?",["4","6","8","12"],1],
  ["Welches Gas nehmen Pflanzen hauptsächlich auf?",["Sauerstoff","Stickstoff","Kohlendioxid","Wasserstoff"],2],
  ["In welchem Land steht der Eiffelturm?",["Italien","Spanien","Frankreich","Belgien"],2],
  ["Wie viele Minuten hat eine Stunde?",["50","60","90","100"],1],
  ["Welches Tier ist ein Säugetier?",["Hai","Delfin","Forelle","Krake"],1],
  ["Was ist die Hauptstadt von Kanada?",["Toronto","Vancouver","Ottawa","Montreal"],2],
  ["Welche Farbe entsteht aus Blau und Gelb?",["Violett","Grün","Orange","Braun"],1],
  ["Wie heißt die kleinste Primzahl?",["0","1","2","3"],2],
  ["Welcher Stoff hat das chemische Zeichen O?",["Gold","Sauerstoff","Silber","Kohlenstoff"],1],
  ["Wie viele Kontinente gibt es nach gängiger Zählung?",["5","6","7","8"],2],
  ["Welches Instrument hat normalerweise Tasten?",["Geige","Trompete","Klavier","Flöte"],2]
 ];
 let questions=bank.sort(()=>Math.random()-.5).slice(0,10),index=0,score=0,answered=false,ended=false;
 const q=root.querySelector("#quizQuestion"),opts=root.querySelector("#quizOptions"),status=root.querySelector("#quizStatus"),next=root.querySelector("#quizNext");
 function show(){const item=questions[index];answered=false;root.querySelector("#quizProgress").textContent=(index+1)+" / 10";root.querySelector("#quizScore").textContent=score;q.textContent=item[0];opts.innerHTML=item[1].map((v,i)=>'<button class="quiz-option" data-answer="'+i+'">'+v+'</button>').join("");opts.querySelectorAll("button").forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));status.textContent="Wähle eine Antwort.";next.disabled=true;next.textContent=index===9?"Ergebnis":"Weiter";}
 function answer(n){if(answered||ended)return;answered=true;const correct=questions[index][2];if(n===correct){score++;root.querySelector("#quizScore").textContent=score;status.textContent="Richtig!";}else status.textContent="Leider falsch. Richtig ist: "+questions[index][1][correct];opts.querySelectorAll("button").forEach((b,i)=>{b.disabled=true;if(i===correct)b.classList.add("correct");else if(i===n)b.classList.add("wrong");});next.disabled=false;}
 next.onclick=()=>{if(!answered)return;if(index===9){ended=true;status.textContent="Quiz beendet: "+score+" von 10 richtig.";next.disabled=true;finish(score*100);}else{index++;show();}};
 show();
});


const mastermind=make("mastermind","Codeknacker","Logik & Rätsel","🔐","#4b3b62","Knacke den geheimen Farbcode in acht Versuchen.",(root,{finish})=>{
 shell(root,"Codeknacker","Finde den geheimen Code aus vier Farben. Nach jedem Versuch zeigen dir die Hinweise, wie viele Farben richtig liegen.",'<div class="scoreline">Versuch <b id="mmTurn">1 / 8</b></div><div class="mm-selects" id="mmSelects"></div><button class="primary" id="mmCheck">Versuch prüfen</button><div class="mm-history" id="mmHistory"></div><p class="game-status" id="mmStatus">Wähle vier Farben.</p>');
 const colors=[["Koralle","#ef6461"],["Blau","#4d8ee8"],["Grün","#45b879"],["Gelb","#edc84c"],["Violett","#a879db"],["Türkis","#43c5c2"]];
 const secret=Array.from({length:4},()=>Math.floor(Math.random()*colors.length));
 let turn=1,ended=false;
 const selects=root.querySelector("#mmSelects"),history=root.querySelector("#mmHistory"),status=root.querySelector("#mmStatus"),check=root.querySelector("#mmCheck");
 selects.innerHTML=Array.from({length:4},(_,i)=>'<label class="mm-select-wrap"><span>Farbe '+(i+1)+'</span><select class="mm-select" aria-label="Farbe '+(i+1)+'">'+colors.map((c,n)=>'<option value="'+n+'">'+c[0]+'</option>').join("")+'</select></label>').join("");
 function evaluate(guess){let exact=0,remaining=secret.slice(),other=guess.slice();for(let i=0;i<4;i++){if(other[i]===secret[i]){exact++;remaining[i]=-1;other[i]=-1;}}let misplaced=0;for(let i=0;i<4;i++){if(other[i]<0)continue;const at=remaining.indexOf(other[i]);if(at>=0){misplaced++;remaining[at]=-1;}}return {exact,misplaced};}
 check.onclick=()=>{if(ended)return;const guess=[...selects.querySelectorAll("select")].map(x=>Number(x.value));const result=evaluate(guess);const row=document.createElement("div");row.className="mm-history-row";row.innerHTML='<span class="mm-guess">'+guess.map(v=>'<i style="background:'+colors[v][1]+'"></i>').join("")+'</span><span>'+result.exact+' exakt · '+result.misplaced+' richtige Farbe</span>';history.prepend(row);
 if(result.exact===4){ended=true;status.textContent="Code geknackt! Versuche: "+turn+".";check.disabled=true;finish(500+(8-turn)*100);return;}
 if(turn===8){ended=true;status.textContent="Nicht geknackt. Der Code war: "+secret.map(v=>colors[v][0]).join(", ")+".";
 check.disabled=true;finish(50);return;}
 turn++;root.querySelector("#mmTurn").textContent=turn+" / 8";status.textContent="Noch nicht. Probiere eine andere Kombination.";
 };
});


const schaltkreis=make("schaltkreis","Schaltkreis","Technik & Logik","💡","#254d58","Baue auf einem 2D-Spielfeld komplette Stromkreise aus allen vorgegebenen Bauteilen.",(root,{finish})=>{
 shell(root,"Schaltkreis","Elektronik-Werkstatt: Platziere jedes Bauteil auf dem Raster, drehe die Elemente und verbinde Batterie und Lampe zu einem geschlossenen Stromkreis.",'<div class="scoreline">Schaltung <b id="circuitLevel">1 / 8</b> · Teile <b id="circuitPlaced">0 / 0</b></div><div class="circuit-task"><strong id="circuitTitle"></strong><p id="circuitPrompt"></p></div><div class="circuit-workbench"><div class="circuit-board circuit-grid" id="circuitBoard" aria-label="2D-Spielfeld für den Stromkreis"></div><div class="circuit-side"><strong>Bauteile dieser Runde</strong><p class="circuit-help">Bauteil auswählen und dann ein freies Feld antippen. Bereits platzierte Leitungen antippen, um sie zu drehen.</p><div id="circuitTray" class="circuit-tray"></div><div class="circuit-tools"><button class="secondary" id="circuitRotate">↻ Drehen</button><button class="secondary" id="circuitErase">⌫ Entfernen</button><button class="secondary" id="circuitSwitch">Schalter EIN/AUS</button><button class="secondary" id="circuitClear">Neu aufbauen</button></div><div id="circuitSelection" class="circuit-selection">Wähle ein Bauteil aus.</div></div></div><div class="circuit-result" id="circuitResult"></div><p class="game-status" id="circuitStatus">Verbinde alle Bauteile lückenlos von der Batterie bis zur Lampe.</p><div class="circuit-actions"><button class="secondary" id="circuitReset">Runde zurücksetzen</button><button class="primary" id="circuitNext" disabled>Nächste Runde</button></div><details class="circuit-reference"><summary>Bauteile-Lexikon</summary><div class="circuit-reference-grid"><span>🔋 <b>Batterie</b><small>Startpunkt des Stroms.</small></span><span>💡 <b>Lampe</b><small>Leuchtet bei geschlossenem Stromkreis.</small></span><span>〰️ <b>Leitung</b><small>Verbindet benachbarte Bauteile.</small></span><span>🎚️ <b>Schalter</b><small>Unterbricht oder schließt den Stromkreis.</small></span><span>▤ <b>Widerstand</b><small>Teil des Stromwegs.</small></span><span>⌁ <b>Sicherung</b><small>Muss ebenfalls korrekt eingebaut sein.</small></span></div></details>');
 const rounds=[
  {title:"Der erste Stromkreis",prompt:"Baue einen geschlossenen Weg von der Batterie zur Lampe. Verwende jedes Teil.",parts:["battery","wire","wire","elbow","elbow","switch","lamp"]},
  {title:"Um die Ecke",prompt:"Führe den Stromweg mit mehreren Ecken um das Raster. Kein Bauteil darf übrig bleiben.",parts:["battery","wire","wire","wire","elbow","elbow","elbow","switch","lamp"]},
  {title:"Mit Widerstand",prompt:"Der Widerstand muss in Reihe eingebaut sein. Verbinde alle Teile zu einem einzigen Weg.",parts:["battery","wire","wire","elbow","elbow","switch","resistor","wire","lamp"]},
  {title:"Langer Leitungsweg",prompt:"Nutze alle Leitungen und Bauteile. Plane den Weg so, dass jedes Teil genau einen Vorgänger und Nachfolger hat.",parts:["battery","wire","wire","wire","wire","elbow","elbow","elbow","switch","resistor","lamp"]},
  {title:"Doppelte Sicherung",prompt:"Baue Schalter, Widerstand und Sicherung in den Stromkreis ein. Alle Teile müssen verbunden sein.",parts:["battery","wire","wire","elbow","elbow","switch","resistor","fuse","wire","lamp"]},
  {title:"Viele Richtungswechsel",prompt:"Finde eine passende Anordnung für alle Teile. Achte auf die Anschlüsse an jeder Kachel.",parts:["battery","wire","wire","wire","wire","elbow","elbow","elbow","elbow","switch","resistor","fuse","lamp"]},
  {title:"Die große Werkstatt",prompt:"Ein langer Stromkreis mit mehreren Bauteilen: Verwende wirklich jedes Teil und schließe alle Kontakte.",parts:["battery","wire","wire","wire","wire","wire","elbow","elbow","elbow","elbow","switch","switch","resistor","fuse","lamp"]},
  {title:"Meisterprüfung",prompt:"Die anspruchsvollste Schaltung: Baue alle Bauteile ein, verbinde jeden Anschluss und bringe die Lampe zum Leuchten.",parts:["battery","wire","wire","wire","wire","wire","wire","elbow","elbow","elbow","elbow","switch","switch","resistor","fuse","lamp"]}
 ];
 const meta={
  battery:{name:"Batterie",icon:"🔋",ports:["E"]},
  lamp:{name:"Lampe",icon:"💡",ports:["W"]},
  wire:{name:"Leitung",icon:"━",ports:["W","E"]},
  elbow:{name:"Eckleitung",icon:"└",ports:["N","E"]},
  switch:{name:"Schalter",icon:"🎚️",ports:["W","E"]},
  resistor:{name:"Widerstand",icon:"▤",ports:["W","E"]},
  fuse:{name:"Sicherung",icon:"⌁",ports:["W","E"]}
 };
 const dirs=["N","E","S","W"],delta={N:[-1,0],E:[0,1],S:[1,0],W:[0,-1]},opposite={N:"S",E:"W",S:"N",W:"E"};
 let level=Math.max(0,Math.min(rounds.length-1,Number(localStorage.getItem("denkspiel_circuit_level")||0)));
 let cells=Array(36).fill(null),selected=null,rotation=0,erase=false,toggleSwitch=false,won=false;
 const board=root.querySelector("#circuitBoard"),tray=root.querySelector("#circuitTray"),status=root.querySelector("#circuitStatus"),next=root.querySelector("#circuitNext");
 const rotateDir=(d,n)=>dirs[(dirs.indexOf(d)+n)%4];
 const portsFor=item=>meta[item.type].ports.map(d=>rotateDir(d,item.rotation));
 function inventory(){return rounds[level].parts.reduce((o,p)=>(o[p]=(o[p]||0)+1,o),{});}
 function placed(){return cells.filter(Boolean).length;}
 function tileHTML(item,index){
  const m=meta[item.type],ports=portsFor(item),powered=item.powered;
  const arms=dirs.map(d=>'<i class="circuit-arm '+(ports.includes(d)?"arm-"+d:"arm-hidden")+' '+(powered?"arm-live":"")+'"></i>').join("");
  return '<button class="circuit-cell occupied '+(powered?"cell-powered":"")+' '+(item.type==="battery"?"cell-battery":"")+' '+(item.type==="lamp"&&powered?"cell-lamp-on":"")+'" data-cell="'+index+'" aria-label="'+m.name+'">'+arms+'<span class="circuit-piece">'+(item.type==="switch"?(item.closed?"🔘":"⚪"):m.icon)+'</span><small>'+m.name+'</small></button>';
 }
 function trayDraw(){
  const inv=inventory(),used={};cells.forEach(x=>{if(x)used[x.type]=(used[x.type]||0)+1;});
  tray.innerHTML=Object.keys(inv).map(type=>{const left=inv[type]-(used[type]||0),m=meta[type];return '<button class="circuit-part-choice '+(selected===type&&!erase?"selected":"")+'" data-part="'+type+'" '+(left<=0?"disabled":"")+'><span>'+m.icon+'</span><b>'+m.name+'</b><small>'+left+' / '+inv[type]+' übrig</small></button>';}).join("");
  root.querySelector("#circuitPlaced").textContent=placed()+" / "+rounds[level].parts.length;
  root.querySelector("#circuitSelection").textContent=erase?"Entfernmodus: Feld antippen":toggleSwitch?"Schaltermodus: Schalter antippen":selected?"Ausgewählt: "+meta[selected].name+" · Drehung "+(rotation*90)+"°":"Wähle ein Bauteil aus.";
 }
 function evaluate(){
  const all=rounds[level].parts.length,full=placed()===all;
  const graph=Array.from({length:36},()=>[]);
  cells.forEach((item,i)=>{
   if(!item)return;
   const r=Math.floor(i/6),c=i%6;
   for(const d of portsFor(item)){
    if(item.type==="switch"&&!item.closed)continue;
    const [dr,dc]=delta[d],nr=r+dr,nc=c+dc;
    if(nr<0||nr>=6||nc<0||nc>=6)continue;
    const j=nr*6+nc,other=cells[j];
    if(other&&!(other.type==="switch"&&!other.closed)&&portsFor(other).includes(opposite[d]))graph[i].push(j);
   }
  });
  const start=cells.findIndex(x=>x&&x.type==="battery"),goal=cells.findIndex(x=>x&&x.type==="lamp");
  let reached=new Set(),queue=start>=0?[start]:[];
  while(queue.length){const n=queue.shift();if(reached.has(n))continue;reached.add(n);graph[n].forEach(v=>{if(!reached.has(v))queue.push(v);});}
  const connected=start>=0&&goal>=0&&reached.has(goal);
  const allConnected=connected&&cells.every((x,i)=>!x||reached.has(i));
  const degreeOK=cells.every((x,i)=>!x||graph[i].length===(x.type==="battery"||x.type==="lamp"?1:2));
  const success=full&&allConnected&&degreeOK;
  cells=cells.map((x,i)=>x?{...x,powered:reached.has(i)&&connected}:null);
  board.querySelectorAll(".circuit-cell.occupied").forEach((el)=>{const i=Number(el.dataset.cell),item=cells[i];el.classList.toggle("cell-powered",!!item?.powered);el.classList.toggle("cell-lamp-on",item?.type==="lamp"&&success);el.querySelectorAll(".circuit-arm").forEach(arm=>arm.classList.toggle("arm-live",!!item?.powered));});
  const lamp=root.querySelector("#circuitResult");
  lamp.innerHTML='<span class="circuit-output '+(success?"output-on":"")+'">'+(success?"💡 Lampe leuchtet!":"💡 Lampe aus")+'</span><span class="circuit-target">Verbunden: <b>'+reached.size+' / '+all+'</b></span>';
  if(success&&!won){won=true;const points=350+level*175;status.textContent="Perfekt! Alle Bauteile sind korrekt verbunden. +"+points+" Punkte.";next.disabled=false;finish(points);}
  else if(won)status.textContent="Schaltung geschafft! Du kannst zur nächsten Runde wechseln.";
  else if(!full)status.textContent="Platziere noch "+(all-placed())+" Bauteil(e) aus der Ablage.";
  else if(!connected)status.textContent="Noch kein geschlossener Weg von der Batterie zur Lampe. Prüfe die Ausrichtung der Anschlüsse.";
  else if(!allConnected)status.textContent="Einige Bauteile hängen noch nicht am Hauptstromkreis.";
  else if(!degreeOK)status.textContent="Prüfe die Anschlüsse: Jedes Leitungs- und Zusatzbauteil braucht zwei Verbindungen.";
  else status.textContent="Fast geschafft – kontrolliere alle Verbindungen.";
  trayDraw();
 }
 function draw(){
  board.innerHTML=cells.map((item,i)=>item?tileHTML(item,i):'<button class="circuit-cell empty" data-cell="'+i+'" aria-label="Freies Feld '+(i+1)+'"><span>＋</span></button>').join("");
  trayDraw();evaluate();
 }
 function load(){
  level=Math.min(level,rounds.length-1);cells=Array(36).fill(null);selected=null;rotation=0;erase=false;toggleSwitch=false;won=false;next.disabled=true;
  root.querySelector("#circuitLevel").textContent=(level+1)+" / "+rounds.length;
  root.querySelector("#circuitTitle").textContent=rounds[level].title;
  root.querySelector("#circuitPrompt").textContent=rounds[level].prompt;
  draw();
 }
 tray.addEventListener("click",e=>{const b=e.target.closest("[data-part]");if(!b||b.disabled)return;selected=b.dataset.part;erase=false;trayDraw();});
 board.addEventListener("click",e=>{
  const b=e.target.closest("[data-cell]");if(!b||won)return;const i=Number(b.dataset.cell);
  if(erase){cells[i]=null;draw();return;}
  if(cells[i]){const item=cells[i];if(item.type==="switch"&&toggleSwitch){item.closed=!item.closed;status.textContent=item.closed?"Schalter geschlossen.":"Schalter geöffnet.";}else item.rotation=(item.rotation+1)%4;draw();return;}
  if(!selected){status.textContent="Wähle zuerst ein Bauteil aus der Ablage.";return;}
  const inv=inventory(),used=cells.filter(x=>x&&x.type===selected).length;if(used>=inv[selected]){status.textContent="Alle Bauteile dieses Typs sind bereits verbaut.";return;}
  cells[i]={type:selected,rotation,closed:true,powered:false};draw();
 });
 root.querySelector("#circuitRotate").onclick=()=>{rotation=(rotation+1)%4;trayDraw();};
 root.querySelector("#circuitErase").onclick=()=>{erase=!erase;toggleSwitch=false;selected=null;trayDraw();};
 root.querySelector("#circuitSwitch").onclick=()=>{toggleSwitch=!toggleSwitch;erase=false;selected=null;trayDraw();};
 root.querySelector("#circuitClear").onclick=()=>{cells=Array(36).fill(null);won=false;next.disabled=true;draw();};
 root.querySelector("#circuitReset").onclick=load;
 next.onclick=()=>{if(!won)return;if(level<rounds.length-1){level++;localStorage.setItem("denkspiel_circuit_level",String(level));load();}else{level=0;localStorage.setItem("denkspiel_circuit_level","0");status.textContent="Alle acht Werkstatt-Runden gemeistert!";load();}};
 load();
});

export const games=[simon,numbers,reaction,math,pattern,sliding,sudoku,crossword,pairs,wordmix,game2048,quiz,mastermind,schaltkreis];