const make=(id,title,category,icon,tint,description,run)=>({id,title,category,icon,tint,description,mount:run});
const shell=(root,title,desc,html)=>{root.innerHTML='<div class="game-shell"><div class="eyebrow">DENKSPIEL</div><h2>'+title+'</h2><p class="game-desc">'+desc+'</p>'+html+'</div>';};
const simon=make("simon","Memory","Gedächtnis","🎨","#49354d","Merke dir die Farbfolge.",(root,{finish,sound})=>{
 shell(root,"Memory","Wiederhole die Farbfolge.",'<div class="scoreline">Runde <b id="lv">0</b></div><div class="simon-grid"><button class="simon-pad red" data-i="0"></button><button class="simon-pad green" data-i="1"></button><button class="simon-pad blue" data-i="2"></button><button class="simon-pad yellow" data-i="3"></button></div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
 let seq=[],pos=0,level=0,lock=true,pads=[...root.querySelectorAll(".simon-pad")],st=root.querySelector("#st");
 const flash=i=>{pads[i].classList.add("active");setTimeout(()=>pads[i].classList.remove("active"),300);if(sound())try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=260+i*90;o.start();o.stop(a.currentTime+.12);o.onended=()=>a.close();}catch(e){}};
 const next=()=>{level++;root.querySelector("#lv").textContent=level;seq.push(Math.floor(Math.random()*4));lock=true;seq.forEach((v,n)=>setTimeout(()=>flash(v),450+n*600));setTimeout(()=>{pos=0;lock=false;st.textContent="Du bist dran!";},450+seq.length*600);};
 root.querySelector("#go").onclick=()=>{seq=[];level=0;next();};
 pads.forEach(p=>p.onclick=()=>{if(lock||!seq.length)return;const i=Number(p.dataset.i);flash(i);if(seq[pos]!==i){lock=true;st.textContent="Vorbei – Runde "+level+" · Neue Runde startet …";finish(level*50);setTimeout(()=>{seq=[];level=0;next();},900);}else if(++pos===seq.length){lock=true;st.textContent="Richtig!";setTimeout(next,650);}});
});
const numbers=make("numbers","Zahlenfolge","Gedächtnis","🔢","#283f60","Merke dir die Zahlen.",(root,{finish})=>{
 shell(root,"Zahlenfolge","Merke dir die Zahlen und tippe sie anschließend nach.",'<div class="game-status" id="st">Bereit?</div><div id="show" class="number-row"></div><div id="keys" class="number-row"></div><button class="primary" id="go">Start</button>');
 let seq=[],ans=[],round=0,phase="idle",show=root.querySelector("#show"),keys=root.querySelector("#keys"),st=root.querySelector("#st");
 for(let n=0;n<10;n++){const b=document.createElement("button");b.className="number-tile";b.textContent=n;b.onclick=()=>{if(phase!=="input")return;ans.push(n);if(ans.length===seq.length){if(ans.every((v,i)=>v===seq[i])){st.textContent="Richtig!";phase="wait";setTimeout(next,650);}else{st.textContent="Falsch – Runde "+round+" · Neue Runde startet …";phase="wait";finish(round*40);setTimeout(next,900);}}};keys.appendChild(b);}
 function next(){round++;seq=Array.from({length:Math.min(3+round,9)},()=>Math.floor(Math.random()*10));ans=[];phase="show";show.textContent=seq.join("  ");st.textContent="Einprägen!";setTimeout(()=>{show.textContent="";phase="input";st.textContent="Jetzt eingeben.";},1400+seq.length*180);}
 root.querySelector("#go").onclick=()=>{round=0;next();};
});
const reaction=make("reaction","Reaktionstest","Reaktion","⚡","#493b2c","Tippe erst, wenn das Feld grün wird.",(root,{finish})=>{
 shell(root,"Reaktionstest","Warte auf Grün und tippe so schnell du kannst.",'<button class="reaction-box" id="box">Start drücken</button><p class="game-status" id="st">Bereit?</p><button class="primary" id="go">Start</button>');
 let phase="idle",timer=0,start=0,box=root.querySelector("#box"),st=root.querySelector("#st");
 root.querySelector("#go").onclick=()=>{clearTimeout(timer);phase="wait";box.className="reaction-box ready";box.textContent="Warte …";timer=setTimeout(()=>{phase="go";start=performance.now();box.className="reaction-box go";box.textContent="JETZT!";},1000+Math.random()*2500);};
 box.onclick=()=>{if(phase==="wait"){clearTimeout(timer);phase="idle";st.textContent="Zu früh!";box.textContent="Nochmal versuchen";box.className="reaction-box";}else if(phase==="go"){const ms=Math.round(performance.now()-start);phase="idle";box.className="reaction-box";box.textContent=ms+" ms";st.textContent="Deine Reaktionszeit: "+ms+" ms · Starte die nächste Runde.";finish(Math.max(1,1000-ms));}};
});
const math=make("math","Kopfrechnen","Mathematik","➗","#24483f","45 Sekunden Kopfrechnen.",(root,{finish})=>{
 shell(root,"Kopfrechnen","Löse so viele Aufgaben wie möglich in 45 Sekunden.",'<div class="scoreline">Zeit <b id="time">45</b> · Punkte <b id="score">0</b></div><h2 id="q">Bereit?</h2><input class="answer-input" id="ans" type="number" inputmode="numeric" placeholder="Ergebnis"><p class="game-status" id="st"></p><button class="primary" id="go">Start</button>');
 let active=false,left=45,score=0,correct=0,timer=0,ans=root.querySelector("#ans"),q=root.querySelector("#q"),st=root.querySelector("#st");
 const ask=()=>{const a=2+Math.floor(Math.random()*15),b=2+Math.floor(Math.random()*12),mul=Math.random()<.5;correct=mul?a*b:a+b;q.textContent=a+(mul?" × ":" + ")+b+" = ?";ans.value="";};
 const submit=()=>{if(!active||ans.value==="")return;if(Number(ans.value)===correct){score++;root.querySelector("#score").textContent=score;st.textContent="Richtig!";ask();}};
 ans.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});
 root.querySelector("#go").onclick=()=>{clearInterval(timer);active=true;left=45;score=0;root.querySelector("#time").textContent=45;root.querySelector("#score").textContent=0;ask();timer=setInterval(()=>{left--;root.querySelector("#time").textContent=left;if(left<=0){clearInterval(timer);active=false;q.textContent=score+" Punkte · Neue Runde startet …";finish(score*10);setTimeout(()=>root.querySelector("#go").click(),900);}},1000);};
});
const pattern=make("pattern","Muster merken","Gedächtnis","🟪","#3d3158","Merke dir die leuchtenden Felder.",(root,{finish})=>{
 shell(root,"Muster merken","Wiederhole die aufleuchtenden Felder.",'<div class="pattern-grid">'+Array.from({length:9},(_,i)=>'<button class="pattern-cell" data-i="'+i+'"></button>').join("")+'</div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
 let seq=[],pos=0,round=0,phase="idle",cells=[...root.querySelectorAll(".pattern-cell")],st=root.querySelector("#st");
 const light=i=>{cells[i].classList.add("lit");setTimeout(()=>cells[i].classList.remove("lit"),350);};
 const next=()=>{round++;seq.push(Math.floor(Math.random()*9));phase="show";seq.forEach((v,n)=>setTimeout(()=>light(v),400+n*500));setTimeout(()=>{phase="input";pos=0;st.textContent="Jetzt du!";},400+seq.length*500);};
 root.querySelector("#go").onclick=()=>{seq=[];round=0;next();};
 cells.forEach(c=>c.onclick=()=>{if(phase!=="input")return;const i=Number(c.dataset.i);if(seq[pos]!==i){phase="wait";st.textContent="Vorbei – Runde "+round+" · Neue Runde startet …";finish(round*50);setTimeout(()=>{seq=[];round=0;next();},900);}else if(++pos===seq.length){phase="wait";st.textContent="Richtig!";setTimeout(next,600);}});
});
const sliding=make("sliding","Schiebepuzzle","Logik & Rätsel","🧩","#34465a","Sortiere die Zahlen von 1 bis 8.",(root,{finish})=>{
 shell(root,"Schiebepuzzle","Verschiebe die Zahlen in die richtige Reihenfolge.",'<div class="scoreline">Züge <b id="moves">0</b></div><div class="slide-grid" id="board"></div><p class="game-status" id="st">Los geht’s!</p><button class="primary" id="go">Neues Puzzle</button>');
 let arr=[],moves=0,board=root.querySelector("#board"),st=root.querySelector("#st");
 const near=i=>[i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(n=>n>=0&&n<9);
 const draw=()=>{board.innerHTML=arr.map((v,i)=>'<button class="slide-tile '+(!v?'empty':'')+'" data-i="'+i+'" '+(!v?'disabled':'')+'>'+(v||"")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>move(Number(b.dataset.i)));};
 const move=i=>{const z=arr.indexOf(0);if(!near(z).includes(i))return;[arr[z],arr[i]]=[arr[i],arr[z]];moves++;root.querySelector("#moves").textContent=moves;draw();if(arr.every((v,i)=>v===(i+1)%9)){st.textContent="Geschafft in "+moves+" Zügen! Neues Puzzle folgt …";finish(Math.max(1,500-moves));setTimeout(()=>root.querySelector("#go").click(),900);}};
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
  ended=true;draw();status.textContent="Perfekt! Sudoku gelöst · Neues Rätsel folgt …";finish(levels[root.querySelector("#sudokuDifficulty").value].points);setTimeout(generate,900);
 };
 generate();
});
const crossword=make("crossword","Kreuzworträtsel","Sprache","📝","#493b55","Ein echtes Kreuzworträtsel: Wörter kreuzen sich in einem gemeinsamen Gitter.",(root,{finish})=>{
 shell(root,"Kreuzworträtsel","Fülle das gemeinsame Rätselgitter. Waagerechte und senkrechte Wörter teilen sich Buchstaben.",'<div class="puzzle-controls"><label>Komplexität <select id="crosswordDifficulty"><option value="easy">Leicht · 5 Wörter</option><option value="normal" selected>Normal · 7 Wörter</option><option value="hard">Schwer · 9 Wörter</option></select></label><button class="secondary" id="crosswordNew">Neues Rätsel</button></div><div class="cw-layout"><div class="crossword-board" id="crosswordBoard" role="group" aria-label="Kreuzworträtselgitter"></div><div class="cw-clues"><section><h3>Waagerecht</h3><div id="crosswordAcross"></div></section><section><h3>Senkrecht</h3><div id="crosswordDown"></div></section></div></div><p class="game-status" id="crosswordStatus">Wähle einen Hinweis oder ein Feld und trage die Buchstaben ein.</p><div class="cw-actions"><button class="secondary" id="crosswordReveal">Buchstaben zeigen</button><button class="primary" id="crosswordCheck">Lösung prüfen</button></div>');
 const bank=[
  {w:"PLANET",c:"Himmelskörper auf einer Umlaufbahn um einen Stern."},{w:"KOMPASS",c:"Zeigt zuverlässig die Himmelsrichtungen."},{w:"BRUECKE",c:"Verbindet zwei Ufer oder getrennte Wege."},{w:"GARTEN",c:"Hier wachsen Blumen, Kräuter und Gemüse."},{w:"KAMERA",c:"Gerät zum Aufnehmen von Bildern."},{w:"SCHNECKE",c:"Weichtier, das sein Haus meist mit sich trägt."},{w:"GALAXIE",c:"Riesige Ansammlung aus Sternen und Gas."},{w:"KALENDER",c:"Ordnet Tage, Wochen und Monate."},{w:"ABENTEUER",c:"Erlebnisreiche und oft unerwartete Unternehmung."},{w:"BIBLIOTHEK",c:"Ort, an dem Bücher ausgeliehen werden."},{w:"REGENBOGEN",c:"Farbiges Lichtband am Himmel."},{w:"WANDERUNG",c:"Längere Strecke, die man zu Fuß zurücklegt."},{w:"ALGORITHMUS",c:"Eindeutige Schrittfolge zur Lösung eines Problems."},{w:"FREQUENZ",c:"Anzahl der Wiederholungen pro Zeiteinheit."},{w:"SYMMETRIE",c:"Ausgewogenes Verhältnis entsprechender Teile."},{w:"THERMIK",c:"Aufsteigende warme Luft, die Segelflieger nutzen."},{w:"KATALYSATOR",c:"Beschleunigt eine chemische Reaktion."},{w:"KOORDINATE",c:"Zahlenwert zur Bestimmung einer Position."},{w:"RESILIENZ",c:"Psychische Widerstandskraft gegenüber Belastungen."},{w:"KRYPTON",c:"Edelgas mit dem Elementsymbol Kr."},{w:"MOSAIK",c:"Bild aus vielen kleinen Steinchen oder Teilen."},{w:"VEKTOR",c:"Mathematische Größe mit Betrag und Richtung."},{w:"SYNTAX",c:"Regeln für den Aufbau gültiger Ausdrücke."},{w:"OZEAN",c:"Sehr großes zusammenhängendes Meer."},{w:"QUARZ",c:"Häufiges Mineral, oft Bestandteil von Gestein."},{w:"IMPULS",c:"Kurzer Anstoß oder entscheidender Denkanstoß."},{w:"MODUL",c:"Eigenständiger Baustein eines größeren Systems."},{w:"VOLUMEN",c:"Räumlicher Inhalt eines Körpers."},{w:"KONTEXT",c:"Zusammenhang, in dem eine Aussage steht."},{w:"DYNAMIK",c:"Lehre von Kräften und Bewegungen."},{w:"PRISMA",c:"Körper, der Licht brechen kann."},{w:"MATRIX",c:"Rechteckiges Schema aus Zeilen und Spalten."}
 ];
 const size=17,mid=8;
 let grid=[],entries=[],cells=[],active=null,ended=false,solved=false;
 const shuffle=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
 function canPlace(word,x,y,dir,g){
  let crosses=0;
  for(let k=0;k<word.length;k++){
   const xx=x+(dir==="across"?k:0),yy=y+(dir==="down"?k:0);
   if(xx<1||yy<1||xx>=size-1||yy>=size-1)return -1;
   const old=g[yy][xx];
   if(old&&old.letter!==word[k])return -1;
   if(old){if(old.letter===word[k])crosses++;continue;}
   const sides=dir==="across"?[[xx,yy-1],[xx,yy+1]]:[[xx-1,yy],[xx+1,yy]];
   if(sides.some(([sx,sy])=>g[sy][sx]))return -1;
  }
  const bx=x+(dir==="across"?-1:0),by=y+(dir==="down"?-1:0);
  const ax=x+(dir==="across"?word.length:0),ay=y+(dir==="down"?word.length:0);
  if(g[by]?.[bx]||g[ay]?.[ax])return -1;
  return crosses;
 }
 function place(word,clue,x,y,dir,g,list){
  const entry={word,clue,x,y,dir,number:0};
  for(let k=0;k<word.length;k++){
   const xx=x+(dir==="across"?k:0),yy=y+(dir==="down"?k:0);
   if(!g[yy][xx])g[yy][xx]={letter:word[k],entries:[]};
   g[yy][xx].entries.push(entry);
  }
  list.push(entry);
 }
 function build(){
  const wanted={easy:5,normal:7,hard:9}[root.querySelector("#crosswordDifficulty").value];
  let best=null;
  for(let attempt=0;attempt<80;attempt++){
   const g=Array.from({length:size},()=>Array(size).fill(null)),list=[];
   const pool=shuffle(bank);
   const first=pool.shift();
   place(first.w,first.c,mid-Math.floor(first.w.length/2),mid,"across",g,list);
   while(list.length<wanted&&pool.length){
    let options=[];
    for(let pi=0;pi<pool.length;pi++){
     const item=pool[pi];
     for(const existing of list){
      const dir=existing.dir==="across"?"down":"across";
      for(let a=0;a<item.w.length;a++)for(let b=0;b<existing.word.length;b++){
       if(item.w[a]!==existing.word[b])continue;
       const x=existing.x+(existing.dir==="across"?b:0)-(dir==="across"?a:0);
       const y=existing.y+(existing.dir==="down"?b:0)-(dir==="down"?a:0);
       const score=canPlace(item.w,x,y,dir,g);
       if(score>0)options.push({pi,item,x,y,dir,score,rank:score*10+Math.random()*5});
      }
     }
    }
    if(!options.length)break;
    options.sort((a,b)=>b.rank-a.rank);
    const chosen=options[0];
    place(chosen.item.w,chosen.item.c,chosen.x,chosen.y,chosen.dir,g,list);
    pool.splice(chosen.pi,1);
   }
   const intersections=Object.values(g.flat().filter(Boolean)).length;
   const crossCount=g.flat().filter(cell=>cell&&cell.entries.length>1).length;
   const candidate={g,list,quality:list.length*100+crossCount};
   if(!best||candidate.quality>best.quality)best=candidate;
   if(list.length===wanted&&crossCount>=wanted-1)break;
  }
  return best;
 }
 function render(){
  const built=build();grid=built.g;entries=built.list;cells=[];
  entries.sort((a,b)=>a.y-b.y||a.x-b.x);
  let num=0;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const cell=grid[y][x];if(!cell)continue;
   const starts=entries.filter(e=>e.x===x&&e.y===y);
   if(starts.length){num++;starts.forEach(e=>e.number=num);cell.number=num;}
  }
  const minX=Math.min(...grid.flatMap((row,y)=>row.map((v,x)=>v?x:size)));
  const maxX=Math.max(...grid.flatMap(row=>row.map((v,x)=>v?x:-1)));
  const minY=grid.findIndex(row=>row.some(Boolean));
  const maxY=grid.length-1-grid.slice().reverse().findIndex(row=>row.some(Boolean));
  const board=root.querySelector("#crosswordBoard");board.innerHTML="";
  board.style.gridTemplateColumns="repeat("+(maxX-minX+1)+", minmax(0,1fr))";
  board.style.gridTemplateRows="repeat("+(maxY-minY+1)+", minmax(0,1fr))";
  board.style.setProperty("--cw-cols",maxX-minX+1);
  board.style.aspectRatio=(maxX-minX+1)+"/"+(maxY-minY+1);
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const data=grid[y][x],sq=document.createElement("div");
   sq.className="cw-cell"+(data?"":" cw-black");
   if(data){
    if(data.number){const n=document.createElement("span");n.className="cw-number";n.textContent=data.number;sq.appendChild(n);}
    const input=document.createElement("input");input.maxLength=1;input.autocomplete="off";input.spellcheck=false;input.setAttribute("aria-label","Gitterfeld "+(x-minX+1)+", "+(y-minY+1));
    input.addEventListener("focus",()=>{const options=data.entries;if(!active||!options.includes(active))active=options[0];highlight();});
    input.addEventListener("click",()=>{if(data.entries.length>1&&active&&data.entries.includes(active)){active=data.entries[(data.entries.indexOf(active)+1)%data.entries.length];highlight();}});
    input.addEventListener("input",()=>{input.value=input.value.toLocaleUpperCase("de-DE").replace(/[^A-Z]/g,"").slice(-1);if(input.value)focusNext(x,y,1);});
    input.addEventListener("keydown",e=>{
     if(e.key==="Backspace"&&!input.value){e.preventDefault();focusNext(x,y,-1);}
     else if(e.key==="ArrowRight"){e.preventDefault();focusCell(x+1,y);}
     else if(e.key==="ArrowLeft"){e.preventDefault();focusCell(x-1,y);}
     else if(e.key==="ArrowDown"){e.preventDefault();focusCell(x,y+1);}
     else if(e.key==="ArrowUp"){e.preventDefault();focusCell(x,y-1);}
    });
    sq.appendChild(input);cells.push({x,y,input,data});
   }
   board.appendChild(sq);
  }
  function clueList(dir,id){
   const host=root.querySelector(id);host.innerHTML="";
   entries.filter(e=>e.dir===dir).sort((a,b)=>a.number-b.number).forEach(e=>{
    const b=document.createElement("button");b.type="button";b.className="cw-clue";b.textContent=e.number+". "+e.clue+" ("+e.word.length+")";
    b.addEventListener("click",()=>{active=e;highlight();focusCell(e.x,e.y);});
    host.appendChild(b);
   });
  }
  clueList("across","#crosswordAcross");clueList("down","#crosswordDown");
  function focusCell(x,y){const found=cells.find(c=>c.x===x&&c.y===y);if(found)found.input.focus();}
  function focusNext(x,y,step){
   if(!active)return;
   const pos=active.word.split("").map((_,k)=>({x:active.x+(active.dir==="across"?k:0),y:active.y+(active.dir==="down"?k:0)}));
   const idx=pos.findIndex(p=>p.x===x&&p.y===y),target=pos[idx+step];
   if(target)focusCell(target.x,target.y);
  }
  function highlight(){
   cells.forEach(c=>{const el=c.input.parentElement;el.classList.toggle("cw-active",!!active&&active.word.split("").some((_,k)=>c.x===active.x+(active.dir==="across"?k:0)&&c.y===active.y+(active.dir==="down"?k:0)));});
   root.querySelectorAll(".cw-clue").forEach((b)=>b.classList.remove("selected"));
   const clueButtons=[...root.querySelectorAll(".cw-clue")];
   const idx=entries.filter(e=>e.dir===active?.dir).sort((a,b)=>a.number-b.number).indexOf(active);
   const selected=clueButtons.filter(b=>b.textContent.startsWith((active?.number||0)+"."));
   selected.forEach(b=>b.classList.add("selected"));
  }
  active=entries[0];highlight();
  return {focusCell};
 }
 let navigation=null;
 function start(){
  ended=false;solved=false;
  root.querySelector("#crosswordCheck").disabled=false;
  root.querySelector("#crosswordReveal").disabled=false;
  navigation=render();
  root.querySelector("#crosswordStatus").textContent=entries.length+" Wörter kreuzen sich im Gitter. Wähle einen Hinweis.";
 }
 root.querySelector("#crosswordNew").onclick=start;
 root.querySelector("#crosswordDifficulty").onchange=start;
 root.querySelector("#crosswordCheck").onclick=()=>{
  if(ended)return;
  const wrong=cells.filter(c=>c.input.value.toUpperCase()!==c.data.letter);
  if(wrong.length){
   wrong.forEach(c=>{c.input.parentElement.classList.add("cw-wrong");setTimeout(()=>c.input.parentElement.classList.remove("cw-wrong"),850);});
   root.querySelector("#crosswordStatus").textContent=wrong.length+" Felder sind noch nicht richtig. Beachte die Kreuzungen!";
   return;
  }
  ended=true;cells.forEach(c=>c.input.disabled=true);
  root.querySelector("#crosswordStatus").textContent="Perfekt! Alle waagerechten und senkrechten Wörter stimmen.";
  root.querySelector("#crosswordCheck").disabled=true;
  root.querySelector("#crosswordReveal").disabled=true;
  finish(({easy:200,normal:400,hard:650}[root.querySelector("#crosswordDifficulty").value]));
 };
 root.querySelector("#crosswordReveal").onclick=()=>{
  if(ended)return;
  cells.forEach(c=>c.input.value=c.data.letter);
  root.querySelector("#crosswordStatus").textContent="Lösung eingeblendet. Prüfe das ausgefüllte Gitter.";
 };
 start();
});
const pairs=make("pairs","Paare finden","Gedächtnis","🃏","#3c3458","Finde alle zusammengehörenden Kartenpaare.",(root,{finish})=>{
 shell(root,"Paare finden","Decke immer zwei Karten auf und finde alle acht Paare.",'<div class="scoreline">Züge <b id="pairMoves">0</b> · Paare <b id="pairFound">0 / 8</b></div><div class="pair-grid" id="pairGrid"></div><p class="game-status" id="pairStatus">Finde die passenden Paare.</p><button class="primary" id="pairStart">Neu mischen</button>');
 const symbols=["🍋","🚀","🐙","🎸","🌻","🍕","🦊","⚽"];
 let deck=[],first=null,lock=false,moves=0,found=0;
 const board=root.querySelector("#pairGrid"),status=root.querySelector("#pairStatus");
 function draw(){board.innerHTML=deck.map((v,i)=>'<button class="pair-card '+(v.open?"open ":"")+(v.done?"done":"")+'" data-i="'+i+'" aria-label="Karte '+(i+1)+'">'+(v.open||v.done?v.symbol:"?")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>flip(Number(b.dataset.i)));}
 function start(){deck=[...symbols,...symbols].sort(()=>Math.random()-.5).map(symbol=>({symbol,open:false,done:false}));first=null;lock=false;moves=0;found=0;root.querySelector("#pairMoves").textContent="0";root.querySelector("#pairFound").textContent="0 / 8";status.textContent="Los geht's!";draw();}
 function flip(i){if(lock||deck[i].open||deck[i].done)return;deck[i].open=true;draw();if(first===null){first=i;return;}moves++;root.querySelector("#pairMoves").textContent=moves;if(deck[first].symbol===deck[i].symbol){deck[first].done=true;deck[i].done=true;found++;root.querySelector("#pairFound").textContent=found+" / 8";first=null;draw();if(found===8){status.textContent="Alle Paare gefunden! Neues Deck folgt …";finish(Math.max(100,900-moves*25));setTimeout(start,900);}}else{lock=true;const old=first;first=null;setTimeout(()=>{deck[old].open=false;deck[i].open=false;lock=false;draw();},750);}}
 root.querySelector("#pairStart").onclick=start;start();
});
const wordmix=make("wordmix","Wortsalat","Sprache","🔤","#493b55","Entwirre anspruchsvolle Begriffe mit immer längeren Buchstabenfolgen.",(root,{finish})=>{
 const bank=[
  {w:"MATRIX",c:"Ein mathematisches Ordnungsschema aus Zeilen und Spalten."},
  {w:"KOMET",c:"Ein Himmelskörper, dessen Erscheinung sich in Sonnennähe stark verändert."},
  {w:"QUARZ",c:"Ein weit verbreitetes Mineral mit kristalliner Struktur."},
  {w:"ZYKLUS",c:"Eine Folge von Vorgängen, die wieder von vorn beginnt."},
  {w:"PIXEL",c:"Kleinste adressierbare Einheit einer digitalen Rastergrafik."},
  {w:"ARCHIV",c:"Ein geordnetes Gedächtnis für dauerhaft aufzubewahrende Unterlagen."},
  {w:"KONVEKT",c:"Wärmeübertragung durch die Bewegung von Flüssigkeiten oder Gasen."},
  {w:"PRISMA",c:"Ein Körper, der Licht abhängig von seiner Wellenlänge ablenken kann."},
  {w:"IMPULS",c:"Ein kurzer Anstoß oder eine auslösende Wirkung."},
  {w:"MOSAik".toUpperCase(),c:"Ein Bild oder Muster aus vielen einzelnen Teilen."},
  {w:"SYNTAX",c:"Regeln, nach denen Zeichen und Wörter angeordnet werden."},
  {w:"VOLUMEN",c:"Das Maß für den räumlichen Inhalt eines Körpers."},
  {w:"KONTEXT",c:"Der Zusammenhang, in dem eine Aussage verstanden werden muss."},
  {w:"DYNAMIK",c:"Die Lehre von Kräften und den dadurch verursachten Bewegungen."},
  {w:"FREQUENZ",c:"Anzahl wiederkehrender Ereignisse innerhalb einer Zeiteinheit."},
  {w:"KALIBER",c:"Ein Maß für die Größe oder Leistungsfähigkeit; auch eine Qualitätsstufe."},
  {w:"KATALYSATOR",c:"Ein Stoff, der eine Reaktion beschleunigt, ohne dauerhaft verbraucht zu werden."},
  {w:"ALGORITHMUS",c:"Eine eindeutige Schrittfolge zur Lösung einer Aufgabe."},
  {w:"KOORDINATE",c:"Eine Zahlenangabe zur eindeutigen Bestimmung einer Position."},
  {w:"PERIPHERIE",c:"Der äußere Bereich oder ergänzende Geräte eines Systems."},
  {w:"KONVERGENZ",c:"Die Annäherung ursprünglich unterschiedlicher Entwicklungen."},
  {w:"SYMMETRIE",c:"Eine Eigenschaft, bei der Teile nach einer bestimmten Abbildung übereinstimmen."},
  {w:"PARADOXON",c:"Eine scheinbar widersprüchliche Aussage mit überraschendem Kern."},
  {w:"RESILIENZ",c:"Die Fähigkeit, Belastungen zu bewältigen und sich davon zu erholen."},
  {w:"ISOMORPHIE",c:"Eine strukturelle Übereinstimmung trotz unterschiedlicher Erscheinungsformen."},
  {w:"METAPHER",c:"Ein sprachliches Bild, das Bedeutung durch Übertragung vermittelt."},
  {w:"OZONSPHÄRE",c:"Ein Bereich der Atmosphäre mit erhöhter Konzentration eines bestimmten Gases."},
  {w:"KRYPTOGRAFIE",c:"Verfahren zum Verschlüsseln und geschützten Übertragen von Informationen."},
  {w:"THERMODYNAMIK",c:"Ein Teilgebiet der Physik rund um Wärme, Arbeit und Energie."},
  {w:"PHÄNOMENOLOGIE",c:"Ein philosophischer Ansatz, der die Erscheinungen selbst untersucht."}
 ];
 const rounds=[6,7,8,9,10,11];
 bank.push({w:"SIGNAL",c:"Eine übertragene Information, die einen Zustand oder eine Nachricht kenntlich macht."},{w:"VEKTOR",c:"Eine mathematische Größe mit Betrag und Richtung."},{w:"MODUL",c:"Eine in sich geschlossene Funktionseinheit eines größeren Systems."},{w:"RELATIVITAET",c:"Einsteins Theorie beschreibt damit Raum, Zeit und Gravitation."});
 bank.forEach(q=>{q.w=q.w.replace(/Ä/g,"AE").replace(/Ö/g,"OE").replace(/Ü/g,"UE").replace(/ß/g,"SS");});
 let chosen=[],index=0,score=0,attempts=0,solved=false,ended=false;
 shell(root,"Wortsalat","Sechs Runden – die Begriffe werden länger und die Hinweise abstrakter. Du hast pro Wort höchstens drei Versuche.",'<div class="scoreline">Wort <b id="wordRound">1 / 6</b> · Treffer <b id="wordScore">0</b> · Versuche <b id="wordAttempts">3</b></div><p class="word-clue" id="wordClue"></p><div class="word-scramble" id="wordScramble"></div><input class="answer-input" id="wordAnswer" autocomplete="off" placeholder="Gesuchtes Wort eingeben"><p class="game-status" id="wordStatus">Entwirre die Buchstaben.</p><button class="primary" id="wordSubmit">Prüfen</button>');
 const scramble=w=>{
  let a=[...w],out=w;
  for(let tries=0;tries<40&&(out===w||[...out].some((ch,j)=>ch===w[j]));tries++){
   for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]];}
   out=a.join("");
  }
  return [...out].join(" · ");
 };
 function selectWords(){
  const pool=bank.slice();
  chosen=rounds.map(len=>{
   const options=pool.filter(q=>q.w.length===len);
   const pick=options.length?options[Math.floor(Math.random()*options.length)]:pool[Math.floor(Math.random()*pool.length)];
   const at=pool.indexOf(pick);if(at>=0)pool.splice(at,1);
   return pick;
  });
 }
 function show(){
  const q=chosen[index];attempts=0;solved=false;
  root.querySelector("#wordRound").textContent=(index+1)+" / 6";
  root.querySelector("#wordScore").textContent=score;
  root.querySelector("#wordAttempts").textContent="3";
  root.querySelector("#wordClue").textContent="Hinweis: "+q.c;
  root.querySelector("#wordScramble").textContent=scramble(q.w);
  root.querySelector("#wordAnswer").value="";
  root.querySelector("#wordAnswer").disabled=false;
  root.querySelector("#wordStatus").textContent="Welcher Begriff verbirgt sich dahinter?";
  root.querySelector("#wordSubmit").textContent="Prüfen";
  root.querySelector("#wordSubmit").onclick=check;
  root.querySelector("#wordAnswer").focus();
 }
 function next(){
  if(ended)return;
  index++;
  if(index>=6){
   ended=true;
   root.querySelector("#wordStatus").textContent="Runde abgeschlossen: "+score+" von 6 richtig.";
   root.querySelector("#wordAnswer").disabled=true;
   root.querySelector("#wordSubmit").disabled=true;
   finish(score*150);
   setTimeout(()=>{if(!root.isConnected)return;index=0;score=0;ended=false;selectWords();root.querySelector("#wordSubmit").disabled=false;show();},1100);
   return;
  }
  show();
 }
 function check(){
  if(ended||solved)return;
  const q=chosen[index];
  const answer=root.querySelector("#wordAnswer").value.toLocaleUpperCase("de-DE").replace(/Ä/g,"AE").replace(/Ö/g,"OE").replace(/Ü/g,"UE").replace(/ß/g,"SS").replace(/[^A-Z]/g,"");
  if(answer===q.w){
   solved=true;score++;
   root.querySelector("#wordScore").textContent=score;
   root.querySelector("#wordStatus").textContent="Richtig! Gut kombiniert.";
   root.querySelector("#wordAnswer").disabled=true;
   root.querySelector("#wordSubmit").textContent=index===5?"Auswerten":"Nächstes Wort";
   root.querySelector("#wordSubmit").onclick=next;
   return;
  }
  attempts++;
  root.querySelector("#wordAttempts").textContent=String(3-attempts);
  if(attempts>=3){
   solved=true;
   root.querySelector("#wordStatus").textContent="Keine Versuche mehr. Gesucht war: "+q.w;
   root.querySelector("#wordAnswer").disabled=true;
   root.querySelector("#wordSubmit").textContent=index===5?"Auswerten":"Weiter";
   root.querySelector("#wordSubmit").onclick=next;
  }else{
   root.querySelector("#wordStatus").textContent="Noch nicht richtig – "+(3-attempts)+" Versuche übrig.";
   root.querySelector("#wordAnswer").select();
  }
 }
 root.querySelector("#wordSubmit").onclick=check;
 root.querySelector("#wordAnswer").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(solved)next();else check();}});
 selectWords();show();
});
const game2048=make("game2048","2048","Strategie","🔢","#34465a","Kombiniere gleiche Zahlen bis zur 2048.",(root,{finish})=>{
 shell(root,"2048","Schiebe die Zahlen. Gleiche Werte verschmelzen zu einer größeren Zahl.",'<div class="scoreline">Punkte <b id="g2048Score">0</b> · Bestwert <b id="g2048Best">0</b></div><div class="board2048" id="board2048"></div><div class="move-pad"><button data-dir="up">↑</button><div><button data-dir="left">←</button><button data-dir="down">↓</button><button data-dir="right">→</button></div></div><p class="game-status" id="g2048Status">Nutze Pfeiltasten oder die Richtungstasten.</p><button class="primary" id="g2048New">Neues Spiel</button>');
 let board=[],score=0,ended=false,milestoneAwarded=false;
 const el=root.querySelector("#board2048"),status=root.querySelector("#g2048Status");
 function addTile(){const empty=[];board.forEach((v,i)=>{if(!v)empty.push(i);});if(empty.length)board[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4;}
 function draw(){el.innerHTML=board.map(v=>'<div class="tile2048 '+(v?"v"+Math.min(v,2048):"")+'">'+(v||"")+'</div>').join("");root.querySelector("#g2048Score").textContent=score;root.querySelector("#g2048Best").textContent=Math.max(score,Number(localStorage.getItem("denkspiel_2048_best")||0));}
 function start(){board=Array(16).fill(0);score=0;ended=false;milestoneAwarded=false;addTile();addTile();status.textContent="Neue Runde – kombiniere die Zahlen!";draw();}
 function lineMove(line){const vals=line.filter(Boolean),out=[];for(let i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);score+=vals[i]*2;i++;}else out.push(vals[i]);}while(out.length<4)out.push(0);return out;}
 function move(dir){if(ended)return;const old=board.join(",");let next=Array(16).fill(0);for(let n=0;n<4;n++){let ids=[];for(let k=0;k<4;k++){if(dir==="left")ids.push(n*4+k);if(dir==="right")ids.push(n*4+(3-k));if(dir==="up")ids.push(k*4+n);if(dir==="down")ids.push((3-k)*4+n);}const vals=lineMove(ids.map(i=>board[i]));ids.forEach((id,k)=>next[id]=vals[k]);}board=next;if(board.join(",")===old)return;addTile();draw();if(score>Number(localStorage.getItem("denkspiel_2048_best")||0))localStorage.setItem("denkspiel_2048_best",score);if(board.includes(2048)&&!milestoneAwarded){milestoneAwarded=true;status.textContent="2048 erreicht! Weiter geht’s – +500 Bonus.";finish(score+500);score=0;draw();}if(board.every(Boolean)&&!canMove()){ended=true;status.textContent="Keine Züge mehr. Neue Runde startet …";finish(score);setTimeout(start,1000);}}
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
 let questions=bank.slice().sort(()=>Math.random()-.5).slice(0,10),index=0,score=0,answered=false,ended=false;
 const q=root.querySelector("#quizQuestion"),opts=root.querySelector("#quizOptions"),status=root.querySelector("#quizStatus"),next=root.querySelector("#quizNext");
 function show(){const item=questions[index];answered=false;root.querySelector("#quizProgress").textContent=(index+1)+" / 10";root.querySelector("#quizScore").textContent=score;q.textContent=item[0];opts.innerHTML=item[1].map((v,i)=>'<button class="quiz-option" data-answer="'+i+'">'+v+'</button>').join("");opts.querySelectorAll("button").forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));status.textContent="Wähle eine Antwort.";next.disabled=true;next.textContent=index===9?"Ergebnis":"Weiter";}
 function answer(n){if(answered||ended)return;answered=true;const correct=questions[index][2];if(n===correct){score++;root.querySelector("#quizScore").textContent=score;status.textContent="Richtig!";}else status.textContent="Leider falsch. Richtig ist: "+questions[index][1][correct];opts.querySelectorAll("button").forEach((b,i)=>{b.disabled=true;if(i===correct)b.classList.add("correct");else if(i===n)b.classList.add("wrong");});next.disabled=false;}
 next.onclick=()=>{if(!answered)return;if(index===9){ended=true;status.textContent="Runde beendet: "+score+" von 10 richtig. Neue Fragen folgen …";finish(score*100);setTimeout(()=>{questions=bank.slice().sort(()=>Math.random()-.5).slice(0,10);index=0;score=0;ended=false;show();},900);}else{index++;show();}};
 show();
});


const mastermind=make("mastermind","Codeknacker","Logik & Rätsel","🔐","#4b3b62","Knacke den geheimen Farbcode in acht Versuchen.",(root,{finish})=>{
 shell(root,"Codeknacker","Finde den geheimen Code aus vier Farben. Nach jedem Versuch zeigen dir die Hinweise, wie viele Farben richtig liegen.",'<div class="scoreline">Versuch <b id="mmTurn">1 / 8</b></div><div class="mm-selects" id="mmSelects"></div><button class="primary" id="mmCheck">Versuch prüfen</button><div class="mm-history" id="mmHistory"></div><p class="game-status" id="mmStatus">Wähle vier Farben.</p>');
 const colors=[["Koralle","#ef6461"],["Blau","#4d8ee8"],["Grün","#45b879"],["Gelb","#edc84c"],["Violett","#a879db"],["Türkis","#43c5c2"]];
 let secret=Array.from({length:4},()=>Math.floor(Math.random()*colors.length));
 let turn=1,ended=false;
 const selects=root.querySelector("#mmSelects"),history=root.querySelector("#mmHistory"),status=root.querySelector("#mmStatus"),check=root.querySelector("#mmCheck");
 selects.innerHTML=Array.from({length:4},(_,i)=>'<label class="mm-select-wrap"><span>Farbe '+(i+1)+'</span><select class="mm-select" aria-label="Farbe '+(i+1)+'">'+colors.map((c,n)=>'<option value="'+n+'">'+c[0]+'</option>').join("")+'</select></label>').join("");
 function evaluate(guess){let exact=0,remaining=secret.slice(),other=guess.slice();for(let i=0;i<4;i++){if(other[i]===secret[i]){exact++;remaining[i]=-1;other[i]=-1;}}let misplaced=0;for(let i=0;i<4;i++){if(other[i]<0)continue;const at=remaining.indexOf(other[i]);if(at>=0){misplaced++;remaining[at]=-1;}}return {exact,misplaced};}
 function newCode(){secret=Array.from({length:4},()=>Math.floor(Math.random()*colors.length));turn=1;ended=false;history.innerHTML="";check.disabled=false;root.querySelector("#mmTurn").textContent="1 / 8";status.textContent="Neuer Farbcode – knacke ihn!";selects.querySelectorAll("select").forEach(s=>s.value="0");}
 check.onclick=()=>{if(ended)return;const guess=[...selects.querySelectorAll("select")].map(x=>Number(x.value));const result=evaluate(guess);const row=document.createElement("div");row.className="mm-history-row";row.innerHTML='<span class="mm-guess">'+guess.map(v=>'<i style="background:'+colors[v][1]+'"></i>').join("")+'</span><span>'+result.exact+' exakt · '+result.misplaced+' richtige Farbe</span>';history.prepend(row);
 if(result.exact===4){ended=true;status.textContent="Code geknackt! Neuer Code folgt …";check.disabled=true;finish(500+(8-turn)*100);setTimeout(newCode,900);return;}
 if(turn===8){ended=true;status.textContent="Nicht geknackt. Code: "+secret.map(v=>colors[v][0]).join(", ")+". Neuer Code folgt …";
 check.disabled=true;finish(50);setTimeout(newCode,1100);return;}
 turn++;root.querySelector("#mmTurn").textContent=turn+" / 8";status.textContent="Noch nicht. Probiere eine andere Kombination.";
 };
});


const schaltkreis=make("schaltkreis","Logik-Labor","Technik & Logik","💡","#254d58","Verdrahte Logikgatter und erfülle die geforderte Wahrheitstabelle.",(root,{finish})=>{
 shell(root,"Logik-Labor","Baue die geforderte Schaltung. Wähle einen OUT-Anschluss und danach den passenden IN-Anschluss. Jede Aufgabe ist lösbar – Rückgängig hilft bei Fehlern.",'<div class="logic-layout"><section class="logic-main"><div class="logic-task"><div class="logic-task-top"><span class="logic-kicker">SCHALTPLAN</span><span class="logic-level" id="logicLevel">1 / 8</span></div><strong id="logicTitle"></strong><p id="logicPrompt"></p><div class="logic-target" id="logicTarget"></div></div><div class="logic-board" id="logicBoard"><svg class="logic-wires" id="logicSvg" aria-hidden="true"></svg><div class="logic-nodes" id="logicNodes"></div></div><div class="logic-controls"><div class="logic-hint" id="logicHint" aria-live="polite">1. Ausgang OUT auswählen · 2. Eingang IN verbinden</div><div class="logic-buttons"><button class="secondary" id="logicUndo">↶ Rückgängig</button><button class="secondary" id="logicReset">Neu starten</button></div></div><p class="game-status" id="logicStatus" aria-live="polite">Verbinde die Bauteile von links nach rechts.</p><button class="primary logic-next" id="logicNext" disabled>Nächste Aufgabe →</button></section><aside class="logic-aside"><section class="logic-truth"><strong>Wahrheitstabelle</strong><p>Deine Schaltung wird mit allen vier Schalterstellungen getestet.</p><div id="logicTruth"></div></section><details class="circuit-reference"><summary>Logikgatter-Lexikon</summary><div class="circuit-reference-grid"><span>∧ <b>UND (AND)</b><small>1 nur wenn beide Eingänge 1 sind.</small></span><span>∨ <b>ODER (OR)</b><small>1 wenn mindestens ein Eingang 1 ist.</small></span><span>⊕ <b>XOR</b><small>1 wenn genau ein Eingang 1 ist.</small></span><span>¬ <b>NICHT (NOT)</b><small>Kehrt das Signal um.</small></span></div></details><div class="logic-key"><b>Anschlüsse</b><span><i class="key-out"></i> Ausgang OUT</span><span><i class="key-in"></i> Eingang IN</span><span><i class="key-live"></i> Korrekt verbunden</span></div></aside></div>');
 const rounds=[
  {title:"01 · UND-Gatter",prompt:"Die Lampe soll nur leuchten, wenn A UND B eingeschaltet sind.",target:"0001",gates:[["g1","AND"]],solution:{"g1:in1":"A","g1:in2":"B","L:in1":"g1"}},
  {title:"02 · ODER-Gatter",prompt:"Die Lampe soll leuchten, sobald A ODER B eingeschaltet ist – auch wenn beide an sind.",target:"0111",gates:[["g1","OR"]],solution:{"g1:in1":"A","g1:in2":"B","L:in1":"g1"}},
  {title:"03 · Exklusiv-ODER",prompt:"Die Lampe soll nur leuchten, wenn genau einer der beiden Schalter eingeschaltet ist.",target:"0110",gates:[["g1","XOR"]],solution:{"g1:in1":"A","g1:in2":"B","L:in1":"g1"}},
  {title:"04 · NAND-Schaltung",prompt:"Die Lampe leuchtet in allen Fällen außer dann, wenn A und B beide eingeschaltet sind.",target:"1110",gates:[["g1","AND"],["g2","NOT"]],solution:{"g1:in1":"A","g1:in2":"B","g2:in1":"g1","L:in1":"g2"}},
  {title:"05 · NOR-Schaltung",prompt:"Nur wenn A und B beide ausgeschaltet sind, darf die Lampe leuchten.",target:"1000",gates:[["g1","OR"],["g2","NOT"]],solution:{"g1:in1":"A","g1:in2":"B","g2:in1":"g1","L:in1":"g2"}},
  {title:"06 · XNOR-Schaltung",prompt:"Die Lampe soll leuchten, wenn A und B denselben Zustand haben.",target:"1001",gates:[["g1","XOR"],["g2","NOT"]],solution:{"g1:in1":"A","g1:in2":"B","g2:in1":"g1","L:in1":"g2"}},
  {title:"07 · Doppelte Umkehr",prompt:"Verbinde UND mit zwei NICHT-Gattern. Das Signal soll zweimal umgekehrt werden und wieder der UND-Funktion entsprechen.",target:"0001",gates:[["g1","AND"],["g2","NOT"],["g3","NOT"]],solution:{"g1:in1":"A","g1:in2":"B","g2:in1":"g1","g3:in1":"g2","L:in1":"g3"}},
  {title:"08 · Kombinationsschaltung",prompt:"Baue ODER aus XOR und UND: Beide Ergebnisse gehen in das letzte ODER-Gatter.",target:"0111",gates:[["g1","XOR"],["g2","AND"],["g3","OR"]],solution:{"g1:in1":"A","g1:in2":"B","g2:in1":"A","g2:in2":"B","g3:in1":"g1","g3:in2":"g2","L:in1":"g3"}}
 ];
 const gateInfo={AND:{symbol:"∧",name:"UND",inputs:2},OR:{symbol:"∨",name:"ODER",inputs:2},XOR:{symbol:"⊕",name:"XOR",inputs:2},NOT:{symbol:"¬",name:"NICHT",inputs:1}};
 let level=0,roundOrder=rounds.map((_,i)=>i).sort(()=>Math.random()-.5),connections={},history=[],selectedOutput=null,won=false;
 const board=root.querySelector("#logicBoard"),nodes=root.querySelector("#logicNodes"),svg=root.querySelector("#logicSvg"),status=root.querySelector("#logicStatus"),next=root.querySelector("#logicNext");
 const current=()=>rounds[roundOrder[level%rounds.length]],inputKey=(id,n)=>id+":in"+n;
 const allNodes=()=>[{id:"A",kind:"source",name:"Schalter A",symbol:"A"},{id:"B",kind:"source",name:"Schalter B",symbol:"B"},...current().gates.map(([id,type])=>({id,kind:"gate",type,name:gateInfo[type].name,symbol:gateInfo[type].symbol})),{id:"L",kind:"lamp",name:"Kontrolllampe",symbol:"💡"}];
 function port(id,kind,label){return '<button type="button" class="logic-port '+kind+'" data-node="'+id+'" data-port="'+kind+'" '+(kind==="input"?'data-input="'+label+'"':'')+' aria-label="'+(kind==="output"?"Ausgang ":"Eingang ")+id+'">'+(kind==="output"?"OUT":label)+'</button>';}
 function renderNodes(){
  nodes.innerHTML=allNodes().map(n=>{
   let ins="",out="";
   if(n.kind==="source")out=port(n.id,"output","OUT");
   if(n.kind==="gate"){for(let i=1;i<=gateInfo[n.type].inputs;i++)ins+=port(n.id,"input","IN"+i);out=port(n.id,"output","OUT");}
   if(n.kind==="lamp")ins=port(n.id,"input","IN");
   return '<article class="logic-node '+n.kind+'" data-card="'+n.id+'"><div class="logic-node-head"><span class="logic-symbol">'+n.symbol+'</span><span><b>'+n.name+'</b><small>'+(n.kind==="gate"?n.type:n.kind==="source"?"EINGANG":"AUSGABE")+'</small></span></div><div class="logic-ports">'+(ins?'<div class="logic-inputs">'+ins+'</div>':'<span class="logic-port-space"></span>')+(out?'<div class="logic-output">'+out+'</div>':'')+'</div></article>';
  }).join("");
  requestAnimationFrame(drawWires);
 }
 function drawWires(){
  const rect=board.getBoundingClientRect();if(!rect.width||!rect.height)return;
  svg.setAttribute("viewBox","0 0 "+rect.width+" "+rect.height);svg.setAttribute("width",rect.width);svg.setAttribute("height",rect.height);svg.innerHTML="";
  Object.entries(connections).forEach(([key,source])=>{
   const [target,input]=key.split(":in");
   const from=nodes.querySelector('[data-node="'+source+'"][data-port="output"]');
   const to=nodes.querySelector('[data-node="'+target+'"][data-port="input"][data-input="IN'+input+'"]');
   if(!from||!to)return;
   const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
   const x1=a.left+a.width/2-rect.left,y1=a.top+a.height/2-rect.top,x2=b.left+b.width/2-rect.left,y2=b.top+b.height/2-rect.top;
   const dx=Math.max(34,(x2-x1)*.48);
   const path=document.createElementNS("http://www.w3.org/2000/svg","path");
   path.setAttribute("d","M "+x1+" "+y1+" C "+(x1+dx)+" "+y1+", "+(x2-dx)+" "+y2+", "+x2+" "+y2);
   path.setAttribute("class","logic-wire");svg.appendChild(path);
  });
 }
 function evaluate(a,b,map=connections){
  const visit=(id,path)=>{
   if(id==="A")return a;if(id==="B")return b;
   if(path.has(id))return null;
   const gate=current().gates.find(x=>x[0]===id);if(!gate)return null;
   const [gid,type]=gate,vals=[],nextPath=new Set(path);nextPath.add(id);
   for(let i=1;i<=gateInfo[type].inputs;i++){const source=map[inputKey(gid,i)];if(!source)return null;const v=visit(source,nextPath);if(v===null)return null;vals.push(v);}
   if(type==="AND")return vals[0]&vals[1];
   if(type==="OR")return vals[0]|vals[1];
   if(type==="XOR")return vals[0]^vals[1];
   if(type==="NOT")return vals[0]?0:1;
   return null;
  };
  const source=map[inputKey("L",1)];return source?visit(source,new Set()):null;
 }
 function truthString(map=connections){return [[0,0],[0,1],[1,0],[1,1]].map(([a,b])=>{const v=evaluate(a,b,map);return v===null?"–":String(v);}).join("");}
 function verifyBuiltInSolutions(){
  return rounds.every(r=>{
   const old=level;level=roundOrder.indexOf(rounds.indexOf(r));
   const ok=truthString(r.solution)===r.target;
   level=old;return ok;
  });
 }
 function connectedGateIds(){
  const seen=new Set(),visit=id=>{if(seen.has(id))return;seen.add(id);const gate=current().gates.find(x=>x[0]===id);if(gate)for(let i=1;i<=gateInfo[gate[1]].inputs;i++){const s=connections[inputKey(id,i)];if(s)visit(s);}};
  const source=connections[inputKey("L",1)];if(source)visit(source);return seen;
 }
 function wouldCreateCycle(source,target){
  const stack=[target],seen=new Set();
  while(stack.length){const id=stack.pop();if(id===source)return true;if(seen.has(id))continue;seen.add(id);
   for(const [key,from] of Object.entries(connections)){if(from===id)stack.push(key.split(":in")[0]);}
  }
  return false;
 }
 function updateTruth(){
  const got=truthString(),target=current().target;
  root.querySelector("#logicTruth").innerHTML='<div class="logic-truth-row"><span>A</span><span>B</span><span>IST</span><span>SOLL</span></div>'+[[0,0],[0,1],[1,0],[1,1]].map(([a,b],i)=>'<div class="logic-truth-row"><span>'+a+'</span><span>'+b+'</span><b class="'+(got[i]===target[i]?"truth-match":"")+'">'+got[i]+'</b><b>'+target[i]+'</b></div>').join("");
  return got;
 }
 function check(){
  const got=updateTruth(),gates=current().gates.map(x=>x[0]),used=connectedGateIds();
  const required=current().gates.reduce((n,g)=>n+gateInfo[g[1]].inputs,0)+1;
  const complete=Object.keys(connections).length===required,allGatesUsed=gates.every(id=>used.has(id));
  const success=complete&&allGatesUsed&&got===current().target;
  nodes.querySelectorAll(".logic-node").forEach(card=>card.classList.toggle("logic-active",used.has(card.dataset.card)));
  if(success&&!won){won=true;next.disabled=false;const points=400+level*175;status.textContent="Geschafft! Alle vier Testfälle stimmen. +"+points+" Punkte.";finish(points);}
  else if(won)status.textContent="Aufgabe gelöst. Weiter zur nächsten Schaltung!";
  else if(!connections[inputKey("L",1)])status.textContent="Verbinde den letzten Ausgang mit der Kontrolllampe.";
  else if(!complete)status.textContent="Es fehlen noch "+(required-Object.keys(connections).length)+" Verbindung(en).";
  else if(!allGatesUsed)status.textContent="Noch nicht alle vorgegebenen Gatter sind mit der Lampe verbunden.";
  else if(got.includes("–"))status.textContent="Signalweg unvollständig. Prüfe, ob jedes Gatter einen Eingang hat.";
  else status.textContent=got===current().target?"Fast geschafft – prüfe die fehlenden Verbindungen.":"Die Logik stimmt noch nicht. Vergleiche IST und SOLL in der Tabelle.";
  return success;
 }
 function refresh(){
  drawWires();check();
  nodes.querySelectorAll(".logic-port.input").forEach(p=>{const k=inputKey(p.dataset.node,p.dataset.input.slice(2));p.classList.toggle("connected",!!connections[k]);});
  nodes.querySelectorAll(".logic-port.output").forEach(p=>p.classList.toggle("chosen",p.dataset.node===selectedOutput));
 }
 function reset(){connections={};history=[];selectedOutput=null;won=false;next.disabled=true;root.querySelector("#logicHint").textContent="1. Ausgang OUT auswählen · 2. Eingang IN verbinden";renderNodes();refresh();status.textContent="Aufgabe zurückgesetzt. Du kannst neu verdrahten.";}
 nodes.addEventListener("click",e=>{
  const p=e.target.closest(".logic-port");if(!p||won)return;
  if(p.dataset.port==="output"){
   selectedOutput=p.dataset.node;
   root.querySelector("#logicHint").textContent="Ausgang "+selectedOutput+" ausgewählt. Jetzt den gewünschten Eingang antippen.";
   refresh();return;
  }
  if(!selectedOutput){root.querySelector("#logicHint").textContent="Wähle zuerst einen Ausgang OUT.";return;}
  const target=p.dataset.node,input=p.dataset.input.slice(2),key=inputKey(target,input),old=connections[key];
  if(wouldCreateCycle(selectedOutput,target)){root.querySelector("#logicHint").textContent="Diese Verbindung würde einen Kreis erzeugen. Verbinde das Signal in Richtung Lampe.";return;}
  history.push({...connections});connections[key]=selectedOutput;selectedOutput=null;
  root.querySelector("#logicHint").textContent=old?"Verbindung ersetzt.":"Verbindung gesetzt.";
  refresh();
 });
 root.querySelector("#logicUndo").onclick=()=>{if(!history.length)return;connections=history.pop();selectedOutput=null;won=false;next.disabled=true;root.querySelector("#logicHint").textContent="Letzte Änderung rückgängig gemacht.";refresh();};
 root.querySelector("#logicReset").onclick=reset;
 next.onclick=()=>{if(!won)return;level++;if(level%rounds.length===0)roundOrder=rounds.map((_,i)=>i).sort(()=>Math.random()-.5);load();};
 function load(){
  won=false;connections={};history=[];selectedOutput=null;next.disabled=true;
  root.querySelector("#logicLevel").textContent="RUNDE "+(level+1);
  root.querySelector("#logicTitle").textContent=current().title;
  root.querySelector("#logicPrompt").textContent=current().prompt;
  root.querySelector("#logicTarget").innerHTML='<span>GEFORDERT</span>'+current().target.split("").map((v,i)=>'<b>'+v+'</b>').join("")+' <small>Reihenfolge: A/B = 00 · 01 · 10 · 11</small>';
  renderNodes();refresh();
  status.textContent="Verbinde die Bauteile von links nach rechts.";
  root.querySelector("#logicHint").textContent="1. Ausgang OUT auswählen · 2. Eingang IN verbinden";
 }
 if(!verifyBuiltInSolutions())throw new Error("Interner Fehler: Mindestens eine Logik-Aufgabe ist nicht lösbar.");
 const resizeObserver=typeof ResizeObserver!=="undefined"?new ResizeObserver(drawWires):null;
 if(resizeObserver)resizeObserver.observe(board);
 window.addEventListener("resize",drawWires);
 load();
});


const terminalHacking=make("terminalHacking","Ödland-Terminal","Abenteuer","▣","#28533d","Hacke RobCo-Terminals mit Passwortversuchen, Zeichenrastern und Klammerpaaren.",(root,{finish})=>{
 shell(root,"Ödland-Terminal","Wie im klassischen Ödland-Terminal: Suche das richtige Passwort im Zeichenraster. Die Ähnlichkeit zeigt passende Zeichen an derselben Position. Klammerpaare können Duds entfernen oder Versuche auffüllen.",'<div class="wasteland-terminal"><div class="wt-top"><span>ROBCO INDUSTRIES (TM)</span><span id="wtRound">TERMINAL 01</span></div><div class="wt-screen"><div class="wt-banner">WELCOME TO ROBCO INDUSTRIES (TM) TERMLINK</div><div class="wt-meta">PASSWORT-SICHERHEITSPROTOKOLL · LEVEL <b id="wtLevel">1</b></div><div class="wt-log" id="wtLog" aria-live="polite"></div><div class="wt-grid" id="wtGrid"></div><div class="wt-feedback" id="wtFeedback">Wähle ein Passwort oder untersuche ein Klammerpaar.</div><div class="wt-lockout hidden" id="wtLockout" aria-live="assertive"><div class="wt-lockout-panel"><div class="wt-lockout-icon">▣</div><strong>TERMINAL GESPERRT</strong><span>SICHERHEITSPROTOKOLL AKTIVIERT</span><p id="wtLockoutText">Zugriff verweigert. Verbindung wird getrennt.</p><small>NEUES TERMINAL WIRD INITIALISIERT …</small></div></div></div><div class="wt-stats"><span>VERSUCHE <b id="wtTries">4</b></span><span>GEKNACKT <b id="wtSolved">0</b></span><span>PUNKTE <b id="wtScore">0</b></span></div><div class="wt-actions"><button class="secondary" id="wtStop">Sitzung beenden</button><button class="primary" id="wtNext" disabled>Nächstes Terminal →</button></div></div>');
 const bank=["ATOM","BUNKER","GECKO","RADIO","LASER","POWER","VAULT","WATER","STEEL","NIGHT","ROBOT","MUTANT","SHELTER","WASTELAND","RADIATION","CARAVAN","CAPITAL","BROTHER","OUTPOST","REACTOR","TUNNEL","PLASMA","CRATER","HUNTER","SURVIVE","SECURITY","TERMINAL","OVERSEER","WANDERER","SCAVENGER","PROTECTOR","COMPUTER","ENCLAVE","CITADEL","MACHINE","DANGER","SUPPLIES","MISSION","EXPLORE","FREEDOM","ARMOR","ENERGY","CIRCUIT","CONTROL","SENTRY","BARRACKS","COMMAND","ARCHIVE","GENERATOR","ACCESS","ABANDON","ABILITY","ABSOLUTE","ACCOUNT","ACCURATE","ACHIEVED","ACOUSTIC","ADVENTURE","AGENT","ALERT","ALGORITHM","ALLIANCE","AMBIENT","ANALYSIS","ANCIENT","ANOMALY","ANTENNA","AQUATIC","ARCTIC","ARTIFACT","ASSAULT","ASTEROID","ATLANTIC","ATOMIC","AURORA","AUTOMATE","AVALANCHE","BACKUP","BANDAGE","BARRICADE","BATTERY","BEACON","BIOHAZARD","BLAST","BLIZZARD","BLUEPRINT","BORDER","BREAKER","BRIDGE","BRONZE","BUNKERED","CALIBRATE","CAPSULE","CATALYST","CAUTION","CENTRAL","CHAMBER","CHANNEL","CIPHER","CLEANSE","CLIMATE","COLLAPSE","COLONY","COMBAT","COMMANDER","COMPASS","CONCRETE","CONDITION","CONDUIT","CONFIDENT","CONFLICT","CONSOLE","CONSTRUCT","CONTACT","CONTAIN","CONTRACT","CRITICAL","CRYSTAL","DATALINK","DECODE","DEFENDER","DELTA","DENSITY","DEPLOY","DESCENT","DETECTOR","DIAMOND","DIGITAL","DISASTER","DORMANT","DYNAMO","ECLIPSE","ELECTRIC","EMERGENCY","EMISSARY","ENCRYPT","ENGINEER","EQUIPMENT","ESCAPE","EVIDENCE","EXCHANGE","EXPERIMENT","EXTREME","FALLOUT","FISSION","FLUX","FORTRESS","FRAGMENT","FRONTIER","FUSION","GALAXY","GATEWAY","GENESIS","GRAVITY","HABITAT","HARMONY","HARVEST","HORIZON","IDENTITY","IGNITION","IMPACT","INCOMING","INDUSTRY","INFINITE","INFRARED","INSPECT","INSULATE","INTERFACE","ISOLATION","JUNCTION","KEYSTONE","KINETIC","LANDMARK","LEGACY","LIFELINE","LIGHTNING","LOCATION","MAGNETIC","MAINFRAME","MAINTAIN","MANIFEST","MECHANIC","MEMORY","MERIDIAN","METAL","MIDNIGHT","MILESTONE","MINERAL","MIRACLE","MIRROR","MONITOR","MONOLITH","NETWORK","NEUTRON","NOMAD","NUCLEAR","OBSERVER","OBSIDIAN","OPERATOR","OPTICAL","ORBITAL","ORIGIN","PACKAGE","PARAGON","PATTERN","PERIMETER","PHANTOM","PHOENIX","PIONEER","PLATFORM","POLARIS","PORTAL","POTENTIAL","PREDATOR","PRESERVE","PRIME","PROCESS","PROGRAM","PROTOCOL","PULSE","QUANTUM","RADIANT","RANGER","REACTOR","REALITY","REBUILD","RECORD","RECOVER","REFUGE","RELAY","RELIC","REMOTE","REPAIR","RESEARCH","RESCUE","RESIST","RESOURCE","RESTORE","RETREAT","REVIVAL","ROVER","RUPTURE","SAMPLE","SANCTUARY","SCANNER","SCHEMATIC","SCIENCE","SCOUT","SECTOR","SENSOR","SEQUENCE","SERIES","SIGNAL","SILENCE","SILICON","SHELTERED","SHIELD","SILVER","SITUATION","SOLAR","SOLUTION","SOURCE","STATION","STORAGE","STRATEGY","SUBJECT","SURVIVOR","SYSTEM","TACTICAL","TARGET","TECHNIC","TEMPEST","THUNDER","TITANIUM","TRACKER","TRANSFER","TRANSMIT","TRIGGER","TURBINE","UNKNOWN","UPLINK","UTILITY","VECTOR","VEHICLE","VENTURE","VERDICT","VERTICAL","VIRTUAL","VISION","VOLTAGE","WARNING","WARRIOR","WEAPON","WILDLIFE","WIRELESS","WORKSHOP"];
 const symbols="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}<>?/\\|;:.,~";
 let round=0,score=0,solved=0,tries=4,secret="",ended=false,waiting=false,advanceTimer=0,words=[],duds=[],usedPairs=new Set(),usedPasswords=new Set();
 const log=root.querySelector("#wtLog"),grid=root.querySelector("#wtGrid"),feedback=root.querySelector("#wtFeedback"),next=root.querySelector("#wtNext"),lockout=root.querySelector("#wtLockout"),lockoutText=root.querySelector("#wtLockoutText");
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const likeness=(a,b)=>[...a].filter((ch,i)=>ch===b[i]).length;
 function finishSession(message){if(ended)return;ended=true;clearTimeout(advanceTimer);next.disabled=true;grid.querySelectorAll("button").forEach(b=>b.disabled=true);feedback.textContent=message+" · Sitzung beendet.";root.querySelector("#wtStop").disabled=true;}
 function newTerminal(){
  clearTimeout(advanceTimer);round++;tries=4;waiting=false;ended=false;next.disabled=true;lockout.classList.add("hidden");grid.classList.remove("wt-disabled");
  const length=Math.min(4+Math.floor((round+1)/2),10);
  if(bank.filter(w=>!usedPasswords.has(w)).length<8)usedPasswords.clear();
  let available=bank.filter(w=>!usedPasswords.has(w));
  let pool=available.filter(w=>w.length===length);
  if(pool.length<8){const lens=[...new Set(available.map(w=>w.length))].filter(n=>available.filter(w=>w.length===n).length>=8).sort((a,b)=>Math.abs(a-length)-Math.abs(b-length));pool=available.filter(w=>w.length===lens[0]);}
  words=[];while(words.length<8){const w=pick(pool);if(!words.includes(w)){words.push(w);usedPasswords.add(w);}}
  secret=pick(words);duds=words.filter(w=>w!==secret);usedPairs=new Set();
  root.querySelector("#wtRound").textContent="TERMINAL "+String(round).padStart(2,"0");root.querySelector("#wtLevel").textContent=Math.ceil(round/2);root.querySelector("#wtTries").textContent=tries;
  log.innerHTML='<div>ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL</div><div>PASSWORTLÄNGE: '+secret.length+' ZEICHEN</div><div>VERSUCHE VERBLEIBEND: 4</div><div>BITTE PASSWORT EINGEBEN:</div>';
  const rows=Array.from({length:18},(_,i)=>({address:(0xF000+i*16).toString(16).toUpperCase(),cells:Array.from({length:24},()=>pick([...symbols])),items:[]}));
  words.forEach((word,i)=>{const row=rows[i];const start=Math.floor(Math.random()*(24-word.length+1));row.items.push({start,end:start+word.length,type:"word",value:word});});
  const brackets=["()","[]","{}","<>"];
  [10,13,16].forEach((rowIndex,i)=>{const row=rows[rowIndex],pair=brackets[i%brackets.length],start=Math.floor(Math.random()*19),inside=Array.from({length:1+Math.floor(Math.random()*3)},()=>pick([...symbols])).join("");const token=pair[0]+inside+pair[1];row.items.push({start,end:start+token.length,type:"pair",value:token});});
  grid.innerHTML=rows.map(row=>{let html="",cursor=0;row.items.sort((a,b)=>a.start-b.start).forEach(item=>{while(cursor<item.start)html+='<span class="wt-char">'+row.cells[cursor++]+'</span>';if(item.type==="word")html+='<button class="wt-word" data-word="'+item.value+'" type="button">'+item.value+'</button>';else{const id=round+"-"+row.address+"-"+item.start;html+='<button class="wt-pair" data-pair="'+id+'" type="button">'+item.value+'</button>';}cursor=item.end;});while(cursor<24)html+='<span class="wt-char">'+row.cells[cursor++]+'</span>';return '<div class="wt-row"><span class="wt-address">'+row.address+'</span><span class="wt-data">'+html+'</span></div>';}).join("");
  grid.querySelectorAll("[data-word]").forEach(b=>b.onclick=()=>guess(b.dataset.word,b));
  grid.querySelectorAll("[data-pair]").forEach(b=>b.onclick=()=>usePair(b));
  feedback.textContent="Wähle eines der 8 Passwörter oder aktiviere ein Klammerpaar.";
 }
 function guess(word,button){
  if(ended||waiting||tries<=0||!words.includes(word)||!duds.includes(word)&&word!==secret)return;
  const match=likeness(word,secret);tries--;root.querySelector("#wtTries").textContent=tries;
  const line=document.createElement("div");line.className="wt-line";line.textContent="> "+word+"  // LIKENESS: "+match;log.appendChild(line);button.disabled=true;
  if(word===secret){solved++;const earned=180+round*35+tries*45;score+=earned;finish(earned);root.querySelector("#wtSolved").textContent=solved;root.querySelector("#wtScore").textContent=score;feedback.textContent="ZUGRIFF GEWÄHRT · +"+earned+" PUNKTE · NEUES TERMINAL IN 1 SEKUNDE …";waiting=true;next.disabled=true;log.insertAdjacentHTML("beforeend","<div class='wt-success'>> PASSWORD ACCEPTED. WELCOME BACK.</div>");advanceTimer=setTimeout(()=>{if(!ended&&waiting)newTerminal();},1000);}
  else if(tries===0){log.insertAdjacentHTML("beforeend","<div class='wt-fail'>> TERMINAL LOCKOUT. PASSWORT: "+secret+"</div>");feedback.textContent="Zugriff verweigert.";waiting=true;grid.classList.add("wt-disabled");grid.querySelectorAll("button").forEach(b=>b.disabled=true);lockoutText.textContent="Passwort falsch: "+secret+" · Alle Zugriffe wurden gesperrt.";lockout.classList.remove("hidden");finish(0);setTimeout(()=>{if(!ended)newTerminal();},2100);}
  else feedback.textContent=match+" Zeichen an der richtigen Position. Noch "+tries+" Versuche.";
 }
 function usePair(button){
  if(ended||waiting||button.disabled||usedPairs.has(button.dataset.pair))return;
  usedPairs.add(button.dataset.pair);button.disabled=true;
  const action=Math.random()<.62?"dud":"tries";
  if(action==="dud"&&duds.length){const removed=pick(duds);duds=duds.filter(w=>w!==removed);const dudButton=grid.querySelector('[data-word="'+removed+'"]');if(dudButton)dudButton.disabled=true;feedback.textContent="DUD REMOVED: "+removed+" wurde aus der Passwortliste gelöscht.";}
  else{tries=Math.min(4,tries+1);root.querySelector("#wtTries").textContent=tries;feedback.textContent="ATTEMPT REPLENISHED · Ein Versuch wurde wiederhergestellt.";}
  const line=document.createElement("div");line.className="wt-line";line.textContent="> "+button.textContent+"  // BRACKET SEQUENCE ACCEPTED";log.appendChild(line);
 }
 next.onclick=()=>{if(waiting&&!ended)newTerminal();};
 root.querySelector("#wtStop").onclick=()=>finishSession("Verbindung manuell getrennt");
 newTerminal();
});
const lockpicking=make("lockpicking","Ödland-Schlossknacker","Abenteuer","⚿","#66502d","Wie in Fallout: Dietrich am Schloss ausrichten und den Zylinder direkt drehen.",(root,{finish})=>{
 shell(root,"Ödland-Schlossknacker","Stelle den Dietrichwinkel ein. Halte anschließend direkt auf dem Schloss gedrückt, um den Zylinder zu drehen. Am Anschlag loslassen und den Winkel korrigieren – oder das Schloss öffnen.",'<div class="lock-game"><div class="lock-top"><span>WASTELAND SECURITY · LOCKPICKING</span><span id="lpRound">SCHLOSS 01</span></div><div class="lp-instructions"><span>1 · DIETRICHWINKEL EINSTELLEN</span><span>2 · SCHLOSS DIREKT DREHEN</span><span>3 · AM ANSCHLAG LOSLASSEN</span></div><div class="lock-visual"><div class="lock-face" id="lpFace" role="button" tabindex="0" aria-label="Schloss gedrückt halten zum Drehen"><div class="lock-plate"></div><div class="lock-cylinder" id="lpCylinder"><div class="lock-keyway"><div class="lock-pick" id="lpPick"></div><div class="lock-core"></div></div></div><div class="lock-rivet one"></div><div class="lock-rivet two"></div><div class="lock-rivet three"></div><div class="lock-rivet four"></div><div class="lock-turn-mark" id="lpMark">0°</div><div class="lp-touch-hint">HIER GEDRÜCKT HALTEN ↻</div></div></div><div class="lp-controls"><label>Dietrich-Position <b id="lpAngleValue">90°</b><input id="lpAngle" type="range" min="0" max="180" value="90"></label></div><div class="lp-feedback" id="lpFeedback">Der Zylinder ist bereit. Halte das Schloss gedrückt.</div><div class="lp-progress-label">SCHLOSSDREHUNG <strong id="lpProgressText">0%</strong></div><div class="lp-progress"><i id="lpProgress"></i></div><div class="lp-stats"><span>DIETRICHE <b id="lpPicks">3</b></span><span>GEKNACKT <b id="lpSolved">0</b></span><span>PUNKTE <b id="lpScore">0</b></span></div><p class="game-status" id="lpStatus">Drehe direkt am Schloss.</p><div class="lp-actions"><button class="secondary" id="lpStop">Beenden & Punkte sichern</button></div></div>');
 let round=0,score=0,solved=0,picks=3,target=90,progress=0,stress=0,broken=false,open=false,ended=false,turnTimer=null,atStop=false,isHolding=false,pressureTimer=null,advanceTimer=null;
 const angle=root.querySelector("#lpAngle"),pick=root.querySelector("#lpPick"),face=root.querySelector("#lpFace"),cylinder=root.querySelector("#lpCylinder"),status=root.querySelector("#lpStatus"),feedback=root.querySelector("#lpFeedback");
 const tolerance=()=>Math.max(4,11-Math.floor((round-1)/3));
 function clearTimers(){if(turnTimer){clearInterval(turnTimer);turnTimer=null;}if(pressureTimer){clearInterval(pressureTimer);pressureTimer=null;}if(advanceTimer){clearTimeout(advanceTimer);advanceTimer=null;}}
 function stopTurning(){if(turnTimer){clearInterval(turnTimer);turnTimer=null;}face.classList.remove("turning");}
 function finishSession(msg){if(ended)return;ended=true;isHolding=false;clearTimers();angle.disabled=true;face.classList.add("disabled");root.querySelector("#lpStop").disabled=true;status.textContent=msg+" · "+solved+" Schlösser geöffnet · "+score+" Punkte gesichert.";}
 function updateAngle(){const a=Number(angle.value);root.querySelector("#lpAngleValue").textContent=a+"°";pick.style.transform="rotate("+(a-90)+"deg)";}
 function updateProgress(){const pct=Math.min(100,Math.round(progress/90*100));root.querySelector("#lpProgress").style.width=pct+"%";root.querySelector("#lpProgressText").textContent=pct+"%";cylinder.style.transform="rotate("+progress+"deg)";root.querySelector("#lpMark").textContent=Math.round(progress)+"°";}
 function scheduleNext(){isHolding=false;stopTurning();angle.disabled=true;face.classList.add("disabled");feedback.textContent="Schloss abgeschlossen. Das nächste Schloss wird vorbereitet …";advanceTimer=setTimeout(()=>{if(!ended)newLock();},1000);}
 function newLock(){
  clearTimers();pressureTimer=setInterval(()=>{if(atStop&&isHolding&&!ended&&!open&&!broken){stress++;if(stress>=9)breakPick();}},100);round++;picks=3;progress=0;stress=0;broken=false;open=false;atStop=false;isHolding=false;angle.disabled=false;angle.value=90;target=Math.round(18+Math.random()*144);
  root.querySelector("#lpRound").textContent="SCHLOSS "+String(round).padStart(2,"0");root.querySelector("#lpPicks").textContent=picks;root.querySelector("#lpSolved").textContent=solved;root.querySelector("#lpScore").textContent=score;
  face.classList.remove("unlocked","jammed","disabled","turning");feedback.textContent="Halte das Schloss gedrückt, um den Zylinder zu drehen.";status.textContent="Neues Schloss · Drei Dietriche verfügbar.";updateAngle();updateProgress();
 }
 function openLock(){if(open||ended)return;open=true;solved++;const earned=250+round*35+(picks-1)*100;score+=earned;finish(earned);face.classList.add("unlocked");feedback.textContent="KLICK! Der Riegel springt zurück.";status.textContent="Schloss geöffnet · +"+earned+" Punkte.";root.querySelector("#lpSolved").textContent=solved;root.querySelector("#lpScore").textContent=score;scheduleNext();}
 function breakPick(){stopTurning();isHolding=false;broken=true;picks--;root.querySelector("#lpPicks").textContent=picks;face.classList.add("jammed");feedback.textContent="KNACK! Der Dietrich ist abgebrochen. Ein neuer wird eingesetzt …";status.textContent="Dietriche übrig: "+picks;if(picks<=0){feedback.textContent="Alle Dietriche abgebrochen. Das nächste Schloss wird vorbereitet …";scheduleNext();}else{setTimeout(()=>{if(!ended&&!open){broken=false;atStop=false;stress=0;face.classList.remove("jammed");feedback.textContent="Neuer Dietrich eingesetzt. Winkel verändern und erneut drehen.";status.textContent="Bereit für den nächsten Versuch."; }},650);}}
 function turnStep(){
  if(ended||open||broken||atStop)return;
  const delta=Math.abs(Number(angle.value)-target),tol=tolerance();
  const allowed=Math.max(5,88-Math.max(0,delta-tol)*1.12);
  progress=Math.min(90,progress+2.8);updateProgress();
  if(progress>=allowed){
   atStop=true;stopTurning();face.classList.add("jammed");setTimeout(()=>face.classList.remove("jammed"),180);
   feedback.textContent="ANSCHLAG! Lass los und verändere den Dietrichwinkel.";status.textContent="Der Zylinder blockiert bei "+Math.round(progress)+"°. Nicht mit Gewalt weiterdrehen!";
   if(allowed>=84&&delta<=tol+5){atStop=false;progress=Math.min(90,progress+3);updateProgress();if(progress>=90)openLock();}
  }else{
   feedback.textContent="Der Zylinder dreht sich … Beim Anschlag sofort loslassen.";status.textContent="Schlossdrehung: "+Math.round(progress)+"°.";
  }
 }
 function startTurning(){if(ended||open||broken||face.classList.contains("disabled")||turnTimer||atStop)return;face.classList.add("turning");turnStep();if(!atStop&&!open&&!broken)turnTimer=setInterval(turnStep,90);}
 function releaseTurn(){isHolding=false;stopTurning();if(atStop&&!ended&&!open&&!broken){feedback.textContent="Anschlag ertastet. Winkel korrigieren und erneut drehen.";}}
 face.addEventListener("pointerdown",e=>{if(ended||open||broken||face.classList.contains("disabled"))return;e.preventDefault();isHolding=true;try{face.setPointerCapture(e.pointerId);}catch{}startTurning();});
 face.addEventListener("pointerup",releaseTurn);face.addEventListener("pointercancel",releaseTurn);face.addEventListener("lostpointercapture",releaseTurn);
 face.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!isHolding){e.preventDefault();isHolding=true;startTurning();}});
 face.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")releaseTurn();});
 angle.oninput=()=>{if(turnTimer)stopTurning();atStop=false;stress=0;updateAngle();face.classList.remove("jammed");feedback.textContent="Winkel geändert. Drehe erneut direkt am Schloss.";};
 root.querySelector("#lpStop").onclick=()=>finishSession("Du hast die Tresorarbeit beendet");
 newLock();
});const nonogram=make("nonogram","Pixel-Logik","Logik","▦","#315b55","Entschlüssle versteckte Pixelbilder anhand der Zahlenhinweise.",(root,{finish})=>{
 shell(root,"Pixel-Logik","Fülle die Felder passend zu den Zahlen an jeder Zeile und Spalte. Tippe einmal für gefüllt, zweimal für ein Kreuz.",'<div class="ng-wrap"><div class="ng-meta">RÄTSEL <b id="ngRound">1</b> · GRÖSSE <b id="ngSize">5 × 5</b></div><div class="ng-board" id="ngBoard"></div><p class="game-status" id="ngStatus">Löse das Pixelbild.</p><div class="ng-actions"><button class="secondary" id="ngReset">Rätsel zurücksetzen</button></div></div>');
 let round=0,n=5,target=[],marks=[],locked=false;
 const board=root.querySelector("#ngBoard"),status=root.querySelector("#ngStatus");
 const clues=line=>{let out=[],count=0;line.forEach(v=>{if(v)count++;else if(count){out.push(count);count=0;}});if(count)out.push(count);return out.length?out:[0];};
 function start(){
  round++;n=round<3?5:round<7?7:10;target=Array.from({length:n},()=>Array.from({length:n},()=>Math.random()<.43));
  for(let y=0;y<n;y++)if(!target[y].some(Boolean))target[y][Math.floor(Math.random()*n)]=true;
  for(let x=0;x<n;x++)if(!target.some(row=>row[x]))target[Math.floor(Math.random()*n)][x]=true;
  marks=Array.from({length:n},()=>Array(n).fill(0));locked=false;
  root.querySelector("#ngRound").textContent=round;root.querySelector("#ngSize").textContent=n+" × "+n;
  board.style.setProperty("--ng-n",n);
  let html='<div class="ng-corner"></div>';
  for(let x=0;x<n;x++)html+='<div class="ng-colclue">'+clues(target.map(row=>row[x])).join("<br>")+'</div>';
  for(let y=0;y<n;y++){html+='<div class="ng-rowclue">'+clues(target[y]).join(" ")+'</div>';for(let x=0;x<n;x++)html+='<button type="button" class="ng-cell" data-x="'+x+'" data-y="'+y+'" aria-label="Zeile '+(y+1)+', Spalte '+(x+1)+'"></button>';}
  board.innerHTML=html;board.querySelectorAll(".ng-cell").forEach(b=>b.onclick=()=>mark(b));
  status.textContent="Finde das verborgene Bild.";
 }
 function mark(button){if(locked)return;const x=+button.dataset.x,y=+button.dataset.y;marks[y][x]=(marks[y][x]+1)%3;button.classList.toggle("filled",marks[y][x]===1);button.classList.toggle("crossed",marks[y][x]===2);if(check()){locked=true;const pts=100+round*35+n*10;status.textContent="Richtig! Pixelbild gelöst · +"+pts+" Punkte. Neues Rätsel folgt …";finish(pts);setTimeout(start,1000);}}
 function check(){return target.every((row,y)=>row.every((v,x)=>v?marks[y][x]===1:marks[y][x]!==1));}
 root.querySelector("#ngReset").onclick=()=>{if(locked)return;marks=Array.from({length:n},()=>Array(n).fill(0));board.querySelectorAll(".ng-cell").forEach(b=>b.classList.remove("filled","crossed"));status.textContent="Alle Markierungen zurückgesetzt.";};
 start();
});
const waterSort=make("waterSort","Farbfluss","Logik","🧪","#426078","Sortiere die Flüssigkeiten, bis jede Farbe in einem eigenen Reagenzglas ist.",(root,{finish})=>{
 shell(root,"Farbfluss","Tippe ein Glas an und danach ein anderes. Du kannst nur auf leere Gläser oder dieselbe obere Farbe gießen.",'<div class="ws-meta">LEVEL <b id="wsRound">1</b> · ZÜGE <b id="wsMoves">0</b></div><div class="ws-tubes" id="wsTubes"></div><p class="game-status" id="wsStatus">Sortiere jede Farbe in ein eigenes Glas.</p><div class="ws-actions"><button class="secondary" id="wsUndo">Zug rückgängig</button><button class="secondary" id="wsRestart">Neu mischen</button></div>');
 const colors=["#e76f51","#e9c46a","#4d96d1","#65b889","#b07acb","#ed8bb3"];
 let round=0,tubes=[],selected=-1,moves=0,history=[],locked=false;
 const area=root.querySelector("#wsTubes"),status=root.querySelector("#wsStatus");
 const clone=a=>a.map(t=>t.slice());
 function pour(state,a,b){const src=state[a],dst=state[b];if(a===b||!src.length||dst.length>=4)return false;const color=src[src.length-1];if(dst.length&&dst[dst.length-1]!==color)return false;let count=0;while(src.length&&src[src.length-1]===color&&dst.length<4){dst.push(src.pop());count++;}return count>0;}
 function start(){round++;const base=colors.slice(0,Math.min(3+Math.floor((round-1)/3),6));tubes=base.map(c=>Array(4).fill(c));tubes.push([],[]);for(let i=0;i<120+round*8;i++){const valid=[];for(let a=0;a<tubes.length;a++)for(let b=0;b<tubes.length;b++){const cp=clone(tubes);if(pour(cp,a,b))valid.push([a,b]);}if(valid.length){const [a,b]=valid[Math.floor(Math.random()*valid.length)];pour(tubes,a,b);}}
  selected=-1;moves=0;history=[];locked=false;root.querySelector("#wsRound").textContent=round;render();status.textContent="Sortiere die Flüssigkeiten nach Farben.";
 }
 function render(){root.querySelector("#wsMoves").textContent=moves;area.innerHTML=tubes.map((tube,i)=>'<button type="button" class="ws-tube '+(selected===i?"selected":"")+'" data-tube="'+i+'" aria-label="Reagenzglas '+(i+1)+'"><span class="ws-liquid">'+tube.map(c=>'<i style="background:'+c+'"></i>').join("")+'</span></button>').join("");area.querySelectorAll("button").forEach(b=>b.onclick=()=>tap(+b.dataset.tube));}
 function tap(i){if(locked)return;if(selected<0){if(!tubes[i].length)return;selected=i;render();return;}if(selected===i){selected=-1;render();return;}const before=clone(tubes);if(pour(tubes,selected,i)){history.push(before);moves++;selected=-1;render();if(tubes.every(t=>!t.length||(t.length===4&&t.every(c=>c===t[0])))){locked=true;const pts=180+round*45+Math.max(0,100-moves)*2;status.textContent="Perfekt sortiert! +"+pts+" Punkte. Neues Level folgt …";finish(pts);setTimeout(start,1000);}else status.textContent="Gut gegossen. Weiter sortieren.";}else{selected=tubes[i].length?i:-1;render();status.textContent="Dorthin passt diese Farbe nicht.";}}
 root.querySelector("#wsUndo").onclick=()=>{if(locked||!history.length)return;tubes=history.pop();moves=Math.max(0,moves-1);selected=-1;render();status.textContent="Letzter Zug zurückgenommen.";};
 root.querySelector("#wsRestart").onclick=()=>{if(!locked)start();};
 start();
});
const blockPuzzle=make("blockPuzzle","Blockwerk","Logik","▦","#526044","Platziere Formen, vervollständige Reihen und Spalten und halte das Feld frei.",(root,{finish})=>{
 shell(root,"Blockwerk","Wähle eine Form und tippe auf das Feld, um sie zu platzieren. Volle Reihen und Spalten verschwinden. Das Spiel endet, wenn keine Form mehr passt.",'<div class="bp-meta">PUNKTE <b id="bpScore">0</b> · BESTE RUNDE <b id="bpRound">1</b></div><div class="bp-board" id="bpBoard"></div><div class="bp-pieces" id="bpPieces"></div><p class="game-status" id="bpStatus">Wähle eine Form.</p>');
 const N=8,shapes=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,1],[1,0],[1,1],[1,2]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[1,1],[1,2]]];
 let cells=Array.from({length:N},()=>Array(N).fill(0)),pieces=[],selected=-1,score=0,round=1,locked=false;
 const board=root.querySelector("#bpBoard"),tray=root.querySelector("#bpPieces"),status=root.querySelector("#bpStatus");
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function newPieces(){pieces=Array.from({length:3},()=>pick(shapes));selected=-1;renderPieces();}
 function canPlace(shape,y,x){return shape.every(([dy,dx])=>y+dy<N&&x+dx<N&&!cells[y+dy][x+dx]);}
 function fitsAny(){return pieces.some(shape=>shape&&shape.some(([dy,dx])=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(canPlace(shape,y,x))return true;return false;}));}
 function render(){board.innerHTML=cells.flatMap((row,y)=>row.map((v,x)=>'<button type="button" class="bp-cell '+(v?"occupied":"")+'" data-y="'+y+'" data-x="'+x+'"></button>')).join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>place(+b.dataset.y,+b.dataset.x));root.querySelector("#bpScore").textContent=score;root.querySelector("#bpRound").textContent=round;}
 function renderPieces(){tray.innerHTML=pieces.map((shape,i)=>'<button type="button" class="bp-piece '+(selected===i?"selected":"")+'" data-piece="'+i+'" '+(!shape?"disabled":"")+'><span class="bp-mini">'+(shape||[]).map(([y,x])=>'<i style="grid-row:'+(y+1)+';grid-column:'+(x+1)+'"></i>').join("")+'</span></button>').join("");tray.querySelectorAll("button").forEach(b=>b.onclick=()=>{selected=+b.dataset.piece;renderPieces();status.textContent="Form ausgewählt. Tippe auf das Feld.";});}
 function place(y,x){if(locked||selected<0||!pieces[selected])return;const shape=pieces[selected];if(!canPlace(shape,y,x)){status.textContent="Dort passt die Form nicht hin.";return;}shape.forEach(([dy,dx])=>cells[y+dy][x+dx]=1);score+=shape.length*5;pieces[selected]=null;let clearRows=[];for(let r=0;r<N;r++)if(cells[r].every(Boolean))clearRows.push(r);let clearCols=[];for(let c=0;c<N;c++)if(cells.every(row=>row[c]))clearCols.push(c);clearRows.forEach(r=>cells[r].fill(0));clearCols.forEach(c=>cells.forEach(row=>row[c]=0));score+=(clearRows.length+clearCols.length)*N*10;if(clearRows.length||clearCols.length)status.textContent="Linien entfernt: "+(clearRows.length+clearCols.length)+" · Stark!";else status.textContent="Form platziert.";if(pieces.every(p=>!p))newPieces();render();if(!fitsAny()){locked=true;status.textContent="Kein Zug mehr möglich · "+score+" Punkte. Neues Feld folgt …";finish(score);setTimeout(()=>{cells=Array.from({length:N},()=>Array(N).fill(0));score=0;round++;locked=false;newPieces();render();status.textContent="Neues Spielfeld – weiter geht's!";},1100);}}
 function init(){newPieces();render();}
 init();
});

export const games=[simon,numbers,reaction,math,pattern,sliding,sudoku,crossword,pairs,wordmix,game2048,quiz,mastermind,schaltkreis,terminalHacking,lockpicking,nonogram,waterSort,blockPuzzle];