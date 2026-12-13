const make=(id,title,category,icon,tint,description,run)=>({id,title,category,icon,tint,description,mount:run});
const shell=(root,title,desc,html)=>{root.innerHTML='<div class="game-shell"><div class="eyebrow">DENKSPIEL</div><h2>'+title+'</h2><p class="game-desc">'+desc+'</p>'+html+'</div>';};
const simon=make("simon","Farbfolge","Gedächtnis","🎨","#49354d","Merke dir die Farbfolge.",(root,{finish,sound})=>{
 shell(root,"Farbfolge","Wiederhole die Farbfolge.",'<div class="scoreline">Runde <b id="lv">0</b></div><div class="simon-grid"><button class="simon-pad red" data-i="0"></button><button class="simon-pad green" data-i="1"></button><button class="simon-pad blue" data-i="2"></button><button class="simon-pad yellow" data-i="3"></button></div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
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
const reaction=make("reaction","Reaktionstest","Reaktion","⚡","#493b2c","Miss deine Reaktionszeit in Millisekunden und erreiche einen möglichst hohen Rang.",(root,{finish})=>{
 shell(root,"Reaktionstest","Warte auf das grüne Signal. Je schneller du reagierst, desto mehr Punkte und desto höher dein Rang.",'<div class="rx-record"><span>PERSÖNLICHER BESTWERT</span><b id="rxBest">– ms</b></div><button class="reaction-box" id="box">Start drücken</button><p class="game-status" id="st">Drücke Start und warte auf das Signal.</p><div class="rx-result" id="rxResult"><div class="rx-ms"><b id="rxMs">—</b><span>Millisekunden</span></div><div class="rx-rank" id="rxRank">Noch kein Rang</div><div class="rx-points"><b id="rxPoints">0</b><span>Punkte</span></div><p id="rxDetail">Dein Ergebnis erscheint hier.</p></div><div class="rx-ranking"><b>REAKTIONS-RANKING</b><div class="rx-rank-row"><span>⚡ Lichtgeschwindigkeit</span><strong>unter 150 ms · 1.000 P</strong></div><div class="rx-rank-row"><span>🥇 Ausnahme</span><strong>150–199 ms · 850 P</strong></div><div class="rx-rank-row"><span>🥈 Blitzschnell</span><strong>200–249 ms · 700 P</strong></div><div class="rx-rank-row"><span>🥉 Sehr gut</span><strong>250–299 ms · 550 P</strong></div><div class="rx-rank-row"><span>👍 Gut</span><strong>300–349 ms · 400 P</strong></div><div class="rx-rank-row"><span>🙂 Durchschnitt</span><strong>350–449 ms · 250 P</strong></div><div class="rx-rank-row"><span>🐢 Langsam</span><strong>ab 450 ms · 100 P</strong></div></div><button class="primary" id="go">Nächster Versuch</button>');
 let phase="idle",timer=0,start=0,best=Number(localStorage.getItem("denkspiel_reaction_best")||0),lastPoints=0;
 const box=root.querySelector("#box"),status=root.querySelector("#st"),go=root.querySelector("#go"),result=root.querySelector("#rxResult");
 const ranks=[
  {max:149,name:"⚡ Lichtgeschwindigkeit",points:1000,detail:"Außergewöhnlich schnell!"},
  {max:199,name:"🥇 Ausnahme",points:850,detail:"Eine herausragende Reaktionszeit."},
  {max:249,name:"🥈 Blitzschnell",points:700,detail:"Schneller als die meisten."},
  {max:299,name:"🥉 Sehr gut",points:550,detail:"Eine starke Reaktion."},
  {max:349,name:"👍 Gut",points:400,detail:"Gute Reaktionsfähigkeit."},
  {max:449,name:"🙂 Durchschnitt",points:250,detail:"Solide – da geht noch mehr."},
  {max:Infinity,name:"🐢 Langsam",points:100,detail:"Versuch es gleich noch einmal."}
 ];
 function begin(){
  clearTimeout(timer);phase="wait";result.classList.remove("show");
  box.className="reaction-box ready";box.textContent="Warte auf GRÜN …";
  status.textContent="Nicht zu früh tippen!";
  go.disabled=true;
  timer=setTimeout(()=>{if(!root.isConnected)return;phase="go";start=performance.now();box.className="reaction-box go";box.textContent="JETZT TIPPEN!";status.textContent="JETZT!";},1200+Math.random()*3000);
 }
 function showResult(ms){
  const rank=ranks.find(r=>ms<=r.max),newBest=!best||ms<best;
  lastPoints=rank.points;
  if(newBest){best=ms;localStorage.setItem("denkspiel_reaction_best",String(best));}
  root.querySelector("#rxBest").textContent=best+" ms";
  root.querySelector("#rxMs").textContent=ms;
  root.querySelector("#rxRank").textContent=rank.name;
  root.querySelector("#rxPoints").textContent=rank.points;
  root.querySelector("#rxDetail").textContent=rank.detail+(newBest?" · Neuer persönlicher Bestwert!":" · Bestwert: "+best+" ms");
  result.classList.add("show");
  status.textContent="Ergebnis: "+ms+" ms · "+rank.name+" · "+rank.points+" Punkte.";
  box.className="reaction-box";box.textContent=ms+" ms";
  go.disabled=false;go.textContent="Nochmal testen";
  finish(rank.points);
 }
 root.querySelector("#rxBest").textContent=best?best+" ms":"– ms";
 go.onclick=begin;
 box.onclick=()=>{
  if(phase==="wait"){clearTimeout(timer);phase="idle";box.className="reaction-box";box.textContent="Zu früh!";status.textContent="Zu früh reagiert – starte einen neuen Versuch.";go.disabled=false;go.textContent="Erneut versuchen";}
  else if(phase==="go"){const ms=Math.round(performance.now()-start);phase="idle";showResult(ms);}
 };
});
const math=make("math","Kopfrechnen","Mathematik","➗","#24483f","45 Sekunden Kopfrechnen.",(root,{finish})=>{
 shell(root,"Kopfrechnen","Löse so viele Aufgaben wie möglich in 45 Sekunden. Gib dein Ergebnis über das Zahlenfeld ein.",'<div class="scoreline">Zeit <b id="time">45</b> · Punkte <b id="score">0</b></div><h2 id="q">Bereit?</h2><div class="math-display" id="ans" aria-live="polite">—</div><div class="math-keypad" id="mathPad"><button type="button" data-digit="1">1</button><button type="button" data-digit="2">2</button><button type="button" data-digit="3">3</button><button type="button" data-digit="4">4</button><button type="button" data-digit="5">5</button><button type="button" data-digit="6">6</button><button type="button" data-digit="7">7</button><button type="button" data-digit="8">8</button><button type="button" data-digit="9">9</button><button type="button" data-action="clear" class="math-clear">C</button><button type="button" data-digit="0">0</button><button type="button" data-action="back" class="math-back">⌫</button><button type="button" data-action="submit" class="math-enter">OK</button></div><p class="game-status" id="st"></p><button class="primary" id="go">Start</button>');
 let active=false,left=45,score=0,correct=0,timer=0,answer="",ans=root.querySelector("#ans"),q=root.querySelector("#q"),st=root.querySelector("#st"),pad=root.querySelector("#mathPad");
 const showAnswer=()=>{ans.textContent=answer||"—";};
 const ask=()=>{const a=2+Math.floor(Math.random()*15),b=2+Math.floor(Math.random()*12),mul=Math.random()<.5;correct=mul?a*b:a+b;q.textContent=a+(mul?" × ":" + ")+b+" = ?";answer="";showAnswer();};
 const submit=()=>{if(!active||answer==="")return;if(Number(answer)===correct){score++;root.querySelector("#score").textContent=score;st.textContent="Richtig!";ask();}else{st.textContent="Leider falsch – versuche es noch einmal.";answer="";showAnswer();}};
 pad.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!active)return;if(b.dataset.digit!==undefined){if(answer.length<5)answer+=b.dataset.digit;showAnswer();}else if(b.dataset.action==="clear"){answer="";showAnswer();}else if(b.dataset.action==="back"){answer=answer.slice(0,-1);showAnswer();}else if(b.dataset.action==="submit")submit();});
 root.querySelector("#go").onclick=()=>{clearInterval(timer);active=true;pad.querySelectorAll("button").forEach(b=>b.disabled=false);left=45;score=0;root.querySelector("#time").textContent=45;root.querySelector("#score").textContent=0;st.textContent="Tippe dein Ergebnis ein.";ask();timer=setInterval(()=>{left--;root.querySelector("#time").textContent=left;if(left<=0){clearInterval(timer);active=false;pad.querySelectorAll("button").forEach(b=>b.disabled=true);q.textContent=score+" Punkte · Neue Runde startet …";finish(score*10);setTimeout(()=>root.querySelector("#go").click(),900);}},1000);};
});
const pattern=make("pattern","Muster merken","Gedächtnis","🟪","#3d3158","Präge dir ein Feldmuster ein und bilde es anschließend nach.",(root,{finish})=>{
 const size=5,total=25;
 shell(root,"Muster merken","Präge dir das komplette Muster auf dem 5×5-Feld ein. Sobald es ausgeblendet wird, tippe alle zuvor markierten Felder an.",'<div class="scoreline">Runde <b id="patternRound">0</b> · Musterfelder <b id="patternCount">0</b></div><div class="pattern-board" id="patternBoard" aria-label="Musterfeld"></div><p class="game-status" id="patternStatus">Drücke Start, um das Muster zu sehen.</p><div class="pattern-actions"><button class="secondary" id="patternReset" disabled>Auswahl zurücksetzen</button><button class="primary" id="patternStart">Start</button></div>');
 const board=root.querySelector("#patternBoard"),status=root.querySelector("#patternStatus"),roundEl=root.querySelector("#patternRound"),countEl=root.querySelector("#patternCount"),start=root.querySelector("#patternStart"),reset=root.querySelector("#patternReset");
 let target=new Set(),chosen=new Set(),round=0,phase="idle";
 function draw(){
  board.innerHTML="";
  for(let i=0;i<total;i++){
   const b=document.createElement("button");b.type="button";b.className="pattern-cell";b.dataset.i=String(i);
   if(phase==="show"&&target.has(i))b.classList.add("lit");
   if(phase==="input"&&chosen.has(i))b.classList.add("chosen");
   if(phase==="result"&&target.has(i))b.classList.add("lit");
   if(phase==="result"&&chosen.has(i)&&!target.has(i))b.classList.add("wrong");
   b.disabled=phase!=="input";b.setAttribute("aria-label","Feld "+(i+1));b.addEventListener("click",()=>toggle(i));board.appendChild(b);
  }
 }
 function toggle(i){
  if(phase!=="input")return;
  if(chosen.has(i))chosen.delete(i);else chosen.add(i);
  draw();status.textContent=chosen.size+" von "+target.size+" Feldern ausgewählt.";
  if(chosen.size===target.size)check();
 }
 function check(){
  phase="result";draw();
  const correct=chosen.size===target.size&&[...target].every(i=>chosen.has(i));
  if(correct){const points=round*60;status.textContent="Exakt getroffen! +"+points+" Punkte. Nächstes Muster kommt gleich.";finish(points);start.disabled=true;reset.disabled=true;setTimeout(()=>{if(!root.isConnected)return;start.disabled=false;next();},1000);}
  else{const missed=[...target].filter(i=>!chosen.has(i)).length,extra=[...chosen].filter(i=>!target.has(i)).length;status.textContent="Noch nicht richtig: "+missed+" fehlen, "+extra+" sind zu viel. Sieh dir die Lösung an und starte eine neue Runde.";start.textContent="Nächste Runde";start.disabled=false;reset.disabled=true;}
 }
 function next(){
  round++;roundEl.textContent=round;const amount=Math.min(4+Math.floor((round-1)*1.5),15);
  target=new Set();while(target.size<amount)target.add(Math.floor(Math.random()*total));
  chosen=new Set();phase="show";countEl.textContent=amount;start.disabled=true;start.textContent="Muster wird gezeigt …";reset.disabled=true;draw();status.textContent="Einprägen! Das Muster verschwindet in 2,5 Sekunden.";
  setTimeout(()=>{if(!root.isConnected||phase!=="show")return;phase="input";draw();status.textContent="Jetzt nachbauen: Tippe genau die "+amount+" Felder an.";start.textContent="Muster prüfen";start.disabled=false;reset.disabled=false;},2500);
 }
 start.addEventListener("click",()=>{if(phase==="idle"){next();return;}if(phase==="input"){if(chosen.size!==target.size){status.textContent="Wähle noch "+(target.size-chosen.size)+" Feld(er) aus.";return;}check();return;}if(phase==="result")next();});
 reset.addEventListener("click",()=>{if(phase!=="input")return;chosen.clear();draw();status.textContent="Auswahl zurückgesetzt. Baue das Muster erneut nach.";});
 draw();
});const sliding=make("sliding","Schiebepuzzle","Logik & Rätsel","🧩","#34465a","Sortiere die Zahlen von 1 bis 8.",(root,{finish})=>{
 shell(root,"Schiebepuzzle","Verschiebe die Zahlen in die richtige Reihenfolge.",'<div class="scoreline">Züge <b id="moves">0</b></div><div class="slide-grid" id="board"></div><p class="game-status" id="st">Los geht’s!</p><button class="primary" id="go">Neues Puzzle</button>');
 let arr=[],moves=0,board=root.querySelector("#board"),st=root.querySelector("#st");
 const near=i=>[i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(n=>n>=0&&n<9);
 const draw=()=>{board.innerHTML=arr.map((v,i)=>'<button class="slide-tile '+(!v?'empty':'')+'" data-i="'+i+'" '+(!v?'disabled':'')+'>'+(v||"")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>move(Number(b.dataset.i)));};
 const move=i=>{const z=arr.indexOf(0);if(!near(z).includes(i))return;[arr[z],arr[i]]=[arr[i],arr[z]];moves++;root.querySelector("#moves").textContent=moves;draw();if(arr.every((v,i)=>v===(i+1)%9)){st.textContent="Geschafft in "+moves+" Zügen! Neues Puzzle folgt …";finish(Math.max(1,500-moves));setTimeout(()=>root.querySelector("#go").click(),900);}};
 root.querySelector("#go").onclick=()=>{arr=[1,2,3,4,5,6,7,8,0];for(let n=0;n<120;n++){const z=arr.indexOf(0),opts=near(z),i=opts[Math.floor(Math.random()*opts.length)];[arr[z],arr[i]]=[arr[i],arr[z]];}moves=0;root.querySelector("#moves").textContent=0;draw();st.textContent="Viel Erfolg!";};
 root.querySelector("#go").click();
});

const sudoku=make("sudoku","Sudoku","Logik & Rätsel","🔢","#34465a","Fülle das Zahlenquadrat logisch aus.",(root,{finish})=>{
 shell(root,"Sudoku","Wähle zuerst den Schwierigkeitsgrad. Je schwieriger das Rätsel, desto mehr Punkte gibt es.",'<div class="puzzle-controls"><label>Komplexität <select id="sudokuDifficulty"><option value="easy">Leicht · 32 Felder · 250 Punkte</option><option value="normal" selected>Normal · 42 Felder · 450 Punkte</option><option value="hard">Schwer · 52 Felder · 700 Punkte</option></select></label><button class="secondary" id="sudokuNew">Neues Rätsel</button></div><div class="sudoku-tools"><span class="game-status" id="sudokuStatus\">Fülle die leeren Felder aus.</span></div><div class="sudoku-board" id="sudokuBoard" aria-label="Sudoku Spielfeld"></div><div class="sudoku-numbers" id="sudokuNumbers"></div><div class="sudoku-actions"><button class="secondary" id="sudokuHint">Tipp nutzen (3)</button><button class="primary" id="sudokuCheck">Lösung prüfen</button></div>');
 let solution=[],puzzle=[],givens=[],selected=null,ended=false,holes=42,hints=0,wrongCells=new Set();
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
  givens=puzzle.map(row=>row.map(v=>v!==0));selected=null;ended=false;hints=0;wrongCells.clear();root.querySelector("#sudokuHint").disabled=false;root.querySelector("#sudokuHint").textContent="Tipp nutzen (3)";draw();
  root.querySelector("#sudokuStatus").textContent=holes+" Felder fehlen. Viel Erfolg!";
 }
 function draw(){
  const board=root.querySelector("#sudokuBoard");board.innerHTML="";
  puzzle.forEach((row,r)=>row.forEach((v,c)=>{
   const b=document.createElement("button");b.type="button";b.className="sudoku-cell"+(givens[r][c]?" given":v?" user-entry":"")+(selected&&selected[0]===r&&selected[1]===c?" selected":"")+(wrongCells.has(r*9+c)?" wrong":"")+(r%3===2&&r!==8?" block-bottom":"")+(c%3===2&&c!==8?" block-right":"");
   b.textContent=v||"";b.setAttribute("aria-label","Zeile "+(r+1)+", Spalte "+(c+1)+", "+(v||"leer"));
   b.disabled=givens[r][c]||ended;b.onclick=()=>{selected=[r,c];draw();};board.appendChild(b);
  }));
 }
 const keys=root.querySelector("#sudokuNumbers");
 const clear=document.createElement("button");clear.type="button";clear.className="number-tile sudoku-clear";clear.textContent="⌫";clear.setAttribute("aria-label","Eigene Zahl entfernen");clear.onclick=()=>{if(!selected||ended)return;const [r,c]=selected;if(!givens[r][c]){puzzle[r][c]=0;wrongCells.delete(r*9+c);draw();}};keys.appendChild(clear);
 for(let n=1;n<=9;n++){const b=document.createElement("button");b.type="button";b.className="number-tile";b.textContent=n;b.onclick=()=>{if(!selected||ended)return;const [r,c]=selected;if(givens[r][c])return;puzzle[r][c]=n;wrongCells.delete(r*9+c);draw();};keys.appendChild(b);}
 root.querySelector("#sudokuNew").onclick=generate;root.querySelector("#sudokuDifficulty").onchange=generate;
 root.querySelector("#sudokuHint").onclick=()=>{
  if(ended||hints>=3)return;
  const empty=[];for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(!puzzle[r][c])empty.push([r,c]);
  if(!empty.length){root.querySelector("#sudokuStatus").textContent="Es gibt kein leeres Feld mehr für einen Tipp.";return;}
  let cell=selected&&!puzzle[selected[0]][selected[1]]?selected:empty[Math.floor(Math.random()*empty.length)];
  const [r,c]=cell;puzzle[r][c]=solution[r][c];wrongCells.delete(r*9+c);hints++;
  const left=3-hints;root.querySelector("#sudokuHint").textContent=left?"Tipp nutzen ("+left+")":"Alle Tipps genutzt";root.querySelector("#sudokuHint").disabled=!left;
  draw();root.querySelector("#sudokuStatus").textContent="Tipp "+hints+"/3: Die richtige Zahl wurde in Zeile "+(r+1)+", Spalte "+(c+1)+" eingesetzt. Pro Tipp 50 Punkte Abzug.";
 };
 root.querySelector("#sudokuCheck").onclick=()=>{
  if(ended)return;
  let empty=0;wrongCells.clear();
  for(let r=0;r<9;r++)for(let c=0;c<9;c++){if(!puzzle[r][c])empty++;else if(puzzle[r][c]!==solution[r][c])wrongCells.add(r*9+c);}
  const status=root.querySelector("#sudokuStatus");draw();
  if(wrongCells.size){status.textContent=wrongCells.size+" falsche Zahl(en) sind rot markiert. Du kannst sie direkt korrigieren.";return;}
  if(empty){status.textContent=empty+" Felder sind noch leer.";return;}
  ended=true;draw();root.querySelector("#sudokuHint").disabled=true;
  const points=Math.max(50,levels[root.querySelector("#sudokuDifficulty").value].points-hints*50);
  status.textContent="Perfekt! Sudoku gelöst · "+points+" Punkte"+(hints?" · "+hints+" Tipp(s) genutzt":"")+".";
  finish(points);setTimeout(generate,900);
 };
 generate();
});
const crossword=make("crossword","Kreuzworträtsel","Sprache","📝","#493b55","Ein echtes Kreuzworträtsel: Wörter kreuzen sich in einem gemeinsamen Gitter.",(root,{finish})=>{
 shell(root,"Kreuzworträtsel","Fülle das gemeinsame Rätselgitter. Waagerechte und senkrechte Wörter teilen sich Buchstaben.",'<div class="puzzle-controls"><label>Komplexität <select id="crosswordDifficulty"><option value="easy">Leicht · 5 Wörter</option><option value="normal" selected>Normal · 7 Wörter</option><option value="hard">Schwer · 9 Wörter</option></select></label><button class="secondary" id="crosswordNew">Neues Rätsel</button></div><div class="cw-layout"><div class="crossword-board" id="crosswordBoard" role="group" aria-label="Kreuzworträtselgitter"></div><div class="cw-clues"><section><h3>Waagerecht</h3><div id="crosswordAcross"></div></section><section><h3>Senkrecht</h3><div id="crosswordDown"></div></section></div></div><p class="game-status" id="crosswordStatus">Wähle einen Hinweis oder ein Feld und trage die Buchstaben ein.</p><div class="cw-actions"><button class="secondary" id="crosswordReveal">1 Buchstabe als Hinweis</button><button class="primary" id="crosswordCheck">Lösung prüfen</button></div>');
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
  const activeCells=active?cells.filter(c=>active.word.split("").some((_,k)=>c.x===active.x+(active.dir==="across"?k:0)&&c.y===active.y+(active.dir==="down"?k:0))):[];
  const blanks=activeCells.filter(c=>!c.input.value);
  const candidates=blanks.length?blanks:cells.filter(c=>!c.input.value);
  if(!candidates.length){
   root.querySelector("#crosswordStatus").textContent="Alle Buchstaben sind bereits eingetragen. Prüfe jetzt deine Lösung.";
   return;
  }
  const chosen=candidates[Math.floor(Math.random()*candidates.length)];
  chosen.input.value=chosen.data.letter;
  chosen.input.parentElement.classList.add("cw-hint");
  chosen.input.focus();
  root.querySelector("#crosswordStatus").textContent="Ein Buchstabe als Hinweis: Feld "+(chosen.x+1)+", "+(chosen.y+1)+" wurde ergänzt.";
 };
 start();
});
const pairs=make("pairs","Memory","Gedächtnis","🃏","#3c3458","Finde alle zusammengehörenden Kartenpaare.",(root,{finish})=>{
 shell(root,"Memory","Decke immer zwei Karten auf und finde alle acht Paare.",'<div class="scoreline">Züge <b id="pairMoves">0</b> · Paare <b id="pairFound">0 / 8</b></div><div class="pair-grid" id="pairGrid"></div><p class="game-status" id="pairStatus">Finde die passenden Paare.</p><button class="primary" id="pairStart">Neu mischen</button>');
 const symbols=["🍋","🚀","🐙","🎸","🌻","🍕","🦊","⚽"];
 let deck=[],first=null,lock=false,moves=0,found=0;
 const board=root.querySelector("#pairGrid"),status=root.querySelector("#pairStatus");
 function draw(){board.innerHTML=deck.map((v,i)=>'<button class="pair-card '+(v.open?"open ":"")+(v.done?"done":"")+'" data-i="'+i+'" aria-label="Karte '+(i+1)+'">'+(v.open||v.done?v.symbol:"?")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>flip(Number(b.dataset.i)));}
 function start(){deck=[...symbols,...symbols].sort(()=>Math.random()-.5).map(symbol=>({symbol,open:false,done:false}));first=null;lock=false;moves=0;found=0;root.querySelector("#pairMoves").textContent="0";root.querySelector("#pairFound").textContent="0 / 8";status.textContent="Los geht's!";draw();}
 function flip(i){if(lock||deck[i].open||deck[i].done)return;deck[i].open=true;draw();if(first===null){first=i;return;}moves++;root.querySelector("#pairMoves").textContent=moves;if(deck[first].symbol===deck[i].symbol){deck[first].done=true;deck[i].done=true;found++;root.querySelector("#pairFound").textContent=found+" / 8";first=null;draw();if(found===8){status.textContent="Alle Paare gefunden! Neues Deck folgt …";finish(Math.max(100,900-moves*25));setTimeout(start,900);}}else{lock=true;const old=first;first=null;setTimeout(()=>{deck[old].open=false;deck[i].open=false;lock=false;draw();},750);}}
 root.querySelector("#pairStart").onclick=start;start();
});
const wordmix=make("wordmix","Wortsalat","Sprache","🔤","#493b55","Setze die Buchstaben per Fingertipp zum gesuchten Begriff zusammen.",(root,{finish})=>{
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
  {w:"MOSAIK",c:"Ein Bild oder Muster aus vielen einzelnen Teilen."},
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
  {w:"OZONSPHAERE",c:"Ein Bereich der Atmosphäre mit erhöhter Konzentration eines bestimmten Gases."},
  {w:"KRYPTOGRAFIE",c:"Verfahren zum Verschlüsseln und geschützten Übertragen von Informationen."},
  {w:"THERMODYNAMIK",c:"Ein Teilgebiet der Physik rund um Wärme, Arbeit und Energie."},
  {w:"PHAENOMENOLOGIE",c:"Ein philosophischer Ansatz, der die Erscheinungen selbst untersucht."},
  {w:"SIGNAL",c:"Eine übertragene Information, die einen Zustand oder eine Nachricht kenntlich macht."},
  {w:"VEKTOR",c:"Eine mathematische Größe mit Betrag und Richtung."},
  {w:"MODUL",c:"Eine in sich geschlossene Funktionseinheit eines größeren Systems."},
  {w:"RELATIVITAET",c:"Einsteins Theorie beschreibt damit Raum, Zeit und Gravitation."}
 ];
 const rounds=[6,7,8,9,10,11];
 let chosen=[],index=0,score=0,attempts=0,solved=false,ended=false,tiles=[],slots=[];
 shell(root,"Wortsalat","Sechs Runden – tippe die Buchstaben unten an, um sie einzusetzen. Tippe einen eingesetzten Buchstaben erneut an, um ihn zu entfernen.",'<div class="scoreline">Wort <b id="wordRound">1 / 6</b> · Treffer <b id="wordScore">0</b> · Versuche <b id="wordAttempts">3</b></div><p class="word-clue" id="wordClue"></p><div class="wm-answer" id="wmAnswer" aria-label="Dein Wort"></div><p class="wm-instruction" id="wmInstruction">Tippe die Buchstaben in der richtigen Reihenfolge an.</p><div class="wm-tiles" id="wmTiles" aria-label="Verfügbare Buchstaben"></div><div class="wm-tools"><button class="secondary" id="wmUndo">Letzten Buchstaben entfernen</button><button class="secondary" id="wmClear">Alles löschen</button></div><p class="game-status" id="wordStatus">Entwirre die Buchstaben.</p><button class="primary" id="wordSubmit">Wort prüfen</button>');
 const answer=root.querySelector("#wmAnswer"),tileBox=root.querySelector("#wmTiles"),status=root.querySelector("#wordStatus"),submit=root.querySelector("#wordSubmit");
 function selectWords(){
  const pool=bank.filter(q=>rounds.includes(q.w.length));
  chosen=rounds.map(len=>{
   const opts=pool.filter(q=>q.w.length===len);
   const pick=opts[Math.floor(Math.random()*opts.length)];
   pool.splice(pool.indexOf(pick),1);
   return pick;
  });
 }
 function draw(){
  answer.innerHTML=slots.map((tileId,pos)=>'<button type="button" class="wm-slot filled" data-pos="'+pos+'" aria-label="Buchstabe '+tiles[tileId]+' entfernen">'+tiles[tileId]+'</button>').join("")+
   Array.from({length:chosen[index].w.length-slots.length},(_,n)=>'<span class="wm-slot empty" aria-hidden="true">·</span>').join("");
  tileBox.innerHTML=tiles.map((ch,id)=>'<button type="button" class="wm-tile '+(slots.includes(id)?"used":"")+'" data-id="'+id+'" '+(slots.includes(id)||solved?"disabled":"")+'>'+ch+'</button>').join("");
  tileBox.querySelectorAll(".wm-tile").forEach(b=>b.onclick=()=>addTile(Number(b.dataset.id)));
  answer.querySelectorAll(".wm-slot.filled").forEach(b=>b.onclick=()=>removeSlot(Number(b.dataset.pos)));
  root.querySelector("#wmUndo").disabled=!slots.length||solved;
  root.querySelector("#wmClear").disabled=!slots.length||solved;
  submit.disabled=solved||slots.length!==chosen[index].w.length;
 }
 function addTile(id){
  if(solved||slots.includes(id)||slots.length>=chosen[index].w.length)return;
  slots.push(id);draw();
  if(slots.length===chosen[index].w.length)status.textContent="Alle Buchstaben eingesetzt – prüfe dein Wort.";
 }
 function removeSlot(pos){
  if(solved||pos<0||pos>=slots.length)return;
  slots.splice(pos,1);draw();status.textContent="Buchstabe entfernt. Du kannst weiterbauen.";
 }
 function resetTiles(){
  slots=[];const word=chosen[index].w;
  tiles=word.split("");
  for(let n=tiles.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[tiles[n],tiles[j]]=[tiles[j],tiles[n]];}
  if(tiles.join("")===word){[tiles[0],tiles[1]]=[tiles[1],tiles[0]];}
  draw();
 }
 function show(){
  attempts=0;solved=false;
  root.querySelector("#wordRound").textContent=(index+1)+" / 6";
  root.querySelector("#wordScore").textContent=score;
  root.querySelector("#wordAttempts").textContent="3";
  root.querySelector("#wordClue").textContent="Hinweis: "+chosen[index].c;
  root.querySelector("#wmInstruction").textContent="Tippe die Buchstaben in der richtigen Reihenfolge an.";
  status.textContent="Setze die Buchstaben zum gesuchten Begriff zusammen.";
  submit.textContent="Wort prüfen";submit.disabled=true;
  resetTiles();
 }
 function next(){
  if(ended)return;
  index++;
  if(index>=6){
   ended=true;status.textContent="Runde abgeschlossen: "+score+" von 6 richtig.";
   submit.disabled=true;root.querySelector("#wmUndo").disabled=true;root.querySelector("#wmClear").disabled=true;
   finish(score*150);
   setTimeout(()=>{if(!root.isConnected)return;index=0;score=0;ended=false;selectWords();show();},1100);
   return;
  }
  show();
 }
 function check(){
  if(ended||solved||slots.length!==chosen[index].w.length)return;
  const answerWord=slots.map(id=>tiles[id]).join("");
  if(answerWord===chosen[index].w){
   solved=true;score++;root.querySelector("#wordScore").textContent=score;
   status.textContent="Richtig! +1 Treffer.";
   root.querySelector("#wmInstruction").textContent="Sehr gut – alle Buchstaben sitzen.";
   submit.disabled=false;submit.textContent=index===5?"Auswertung":"Nächstes Wort";
   submit.onclick=next;draw();submit.disabled=false;return;
  }
  attempts++;root.querySelector("#wordAttempts").textContent=String(3-attempts);
  if(attempts>=3){
   solved=true;status.textContent="Keine Versuche mehr. Gesucht war: "+chosen[index].w;
   root.querySelector("#wmInstruction").textContent="Die richtige Lösung ist oben nicht eingesetzt.";
   submit.disabled=false;submit.textContent=index===5?"Auswertung":"Weiter";
   submit.onclick=next;draw();submit.disabled=false;
  }else{
   status.textContent="Noch nicht richtig – "+(3-attempts)+" Versuche übrig. Du kannst Buchstaben wieder entfernen.";
  }
 }
 root.querySelector("#wmUndo").onclick=()=>removeSlot(slots.length-1);
 root.querySelector("#wmClear").onclick=()=>{if(!solved){slots=[];draw();status.textContent="Alle Buchstaben entfernt."; }};
 submit.onclick=check;
 selectWords();show();
});
const game2048=make("game2048","2048","Strategie","🔢","#34465a","Kombiniere gleiche Zahlen durch Wischen und sammle möglichst hohe Feldwerte.",(root,{finish})=>{
 shell(root,"2048","Wische direkt über das Spielfeld. Gleiche Zahlen verschmelzen. Je höher der Gesamtwert am Rundenende, desto mehr Punkte erhältst du.",'<div class="g2048-stats"><div><small>FELDWERT</small><b id="g2048Score">0</b></div><div><small>BESTWERT</small><b id="g2048Best">0</b></div></div><div class="board2048" id="board2048" aria-label="2048 Spielfeld"><div class="g2048-bg" id="g2048Bg"></div><div class="g2048-tiles" id="g2048Tiles"></div></div><p class="game-status" id="g2048Status">Wische nach oben, unten, links oder rechts.</p><div class="g2048-footer"><span>↕ ↔ Wischen zum Bewegen</span><button class="primary" id="g2048New">Neues Spiel</button></div><div class="g2048-end" id="g2048End" hidden></div>');
 let board=[],nextId=1,ended=false,roundValue=0,gesture=null,animating=false;
 const el=root.querySelector("#board2048"),tilesEl=root.querySelector("#g2048Tiles"),status=root.querySelector("#g2048Status"),scoreEl=root.querySelector("#g2048Score"),bestEl=root.querySelector("#g2048Best"),bestKey="denkspiel_2048_best";
 const total=()=>board.reduce((sum,t)=>sum+(t?.value||0),0);
 const best=()=>Number(localStorage.getItem(bestKey)||0);
 function addTile(){const empty=[];board.forEach((t,i)=>{if(!t)empty.push(i);});if(!empty.length)return;const at=empty[Math.floor(Math.random()*empty.length)];board[at]={id:nextId++,value:Math.random()<.9?2:4};}
 function syncStats(){const value=total();scoreEl.textContent=value;bestEl.textContent=Math.max(value,best());if(value>best())localStorage.setItem(bestKey,String(value));}
 function renderBackground(){root.querySelector("#g2048Bg").innerHTML=Array.from({length:16},()=>'<i></i>').join("");}
 const tileNodes=new Map();
 function draw(animate=true,spawnId=null,mergedIds=[]){
  const live=new Set(board.filter(Boolean).map(t=>t.id));
  for(const [id,node] of tileNodes){if(!live.has(id)){node.remove();tileNodes.delete(id);}}
  board.forEach((t,i)=>{
   if(!t)return;
   const r=Math.floor(i/4),col=i%4;
   let node=tileNodes.get(t.id);
   if(!node){
    node=document.createElement("div");
    node.className="tile2048 v"+Math.min(t.value,2048)+(t.value>2048?" vbig":"")+(t.id===spawnId?" spawned":"")+(mergedIds.includes(t.id)?" merged":"");
    node.dataset.tile=String(t.id);
    node.innerHTML="<span>"+t.value+"</span>";
    if(mergedIds.includes(t.id))node.addEventListener("animationend",()=>node.classList.remove("merged"),{once:true});
    tilesEl.appendChild(node);tileNodes.set(t.id,node);
   }else{
    node.className="tile2048 v"+Math.min(t.value,2048)+(t.value>2048?" vbig":"");
    node.querySelector("span").textContent=String(t.value);
   }
   node.style.setProperty("--r",r);node.style.setProperty("--c",col);
  });
  syncStats();
 }
 function start(){board=Array(16).fill(null);nextId=1;ended=false;roundValue=0;animating=false;gesture=null;addTile();addTile();root.querySelector("#g2048End").hidden=true;root.querySelector("#g2048New").textContent="Neues Spiel";status.textContent="Wische nach oben, unten, links oder rechts.";draw(false);}
 function lineIds(dir,n){const ids=[];for(let k=0;k<4;k++){if(dir==="left")ids.push(n*4+k);if(dir==="right")ids.push(n*4+3-k);if(dir==="up")ids.push(k*4+n);if(dir==="down")ids.push((3-k)*4+n);}return ids;}
 function canMove(){for(let r=0;r<4;r++)for(let c=0;c<4;c++){const i=r*4+c;if(!board[i])return true;if(c<3&&board[i].value===board[i+1]?.value||r<3&&board[i].value===board[i+4]?.value)return true;}return false;}
 function move(dir){
  if(ended||animating)return;
  const before=board.map(t=>t?{...t}:null),next=Array(16).fill(null);let changed=false,merged=[],mergedIds=[];
  for(let n=0;n<4;n++){
   const ids=lineIds(dir,n),items=ids.map(i=>board[i]).filter(Boolean),out=[];
   for(let j=0;j<items.length;j++){
    if(items[j+1]&&items[j].value===items[j+1].value){
     const value=items[j].value*2,id=nextId++;out.push({id,value});merged.push(value);mergedIds.push(id);j++;
    }else out.push(items[j]);
   }
   ids.forEach((id,k)=>{next[id]=out[k]||null;});
  }
  if(next.every((t,i)=>(t?.id||0)===(board[i]?.id||0)))return;
  changed=true;board=next;animating=true;
  draw(true,null,mergedIds);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(ended)return;
   addTile();const spawned=board.find(t=>t&&!before.some(old=>old?.id===t.id)&&!mergedIds.includes(t.id));draw(true,spawned?.id||null);
   if(merged.length)status.textContent="+"+merged.reduce((a,b)=>a+b,0)+" durch Verschmelzungen!";
   else status.textContent="Gut geschoben – weiter!";
   animating=false;
   if(!canMove())endRound();
  }));
 }
 function endRound(){
  if(ended)return;ended=true;roundValue=total();
  const points=roundValue;
  status.textContent="Keine Züge mehr – Runde beendet!";
  const panel=root.querySelector("#g2048End");panel.hidden=false;
  panel.innerHTML='<b>Runde beendet</b><strong>'+roundValue.toLocaleString("de-DE")+' Feldwert</strong><span>Du erhältst '+points.toLocaleString("de-DE")+' Punkte.</span><button class="primary" id="g2048Again">Noch eine Runde</button>';
  root.querySelector("#g2048Again").onclick=start;
  finish(points);
 }
 el.addEventListener("pointerdown",e=>{if(ended||animating)return;gesture={x:e.clientX,y:e.clientY,id:e.pointerId};try{el.setPointerCapture(e.pointerId);}catch{};});
 el.addEventListener("pointerup",e=>{
  if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  if(Math.abs(dx)>Math.abs(dy))move(dx>0?"right":"left");else move(dy>0?"down":"up");
 });
 el.addEventListener("pointercancel",()=>gesture=null);
 root.querySelector("#g2048New").onclick=start;
 renderBackground();start();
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


const schaltkreis=make("schaltkreis","Zahlenlogik","Logik & Rätsel","🔢","#254d58","Fülle das Zahlenquadrat ohne Wiederholungen.",(root,{finish})=>{
 shell(root,"Zahlenlogik","Fülle das 5×5-Raster mit den Zahlen 1 bis 5. In jeder Zeile und Spalte darf jede Zahl genau einmal vorkommen. Tippe ein leeres Feld und anschließend die gewünschte Zahl.",'<div class="fl-top"><label>Schwierigkeit <select id="flDifficulty"><option value="easy">Leicht</option><option value="normal" selected>Normal</option><option value="hard">Schwer</option></select></label><button class="secondary" id="flNew">Neues Rätsel</button></div><div class="fl-progress"><span>FELDER AUSGEFÜLLT</span><b id="flProgress">0 / 25</b></div><div class="fl-board-wrap"><div class="logic-grid" id="flBoard" role="group" aria-label="Zahlenlogik Spielfeld"></div></div><div class="fl-keypad" id="flKeys"><button type="button" data-num="1">1</button><button type="button" data-num="2">2</button><button type="button" data-num="3">3</button><button type="button" data-num="4">4</button><button type="button" data-num="5">5</button><button type="button" data-clear="1" class="fl-clear">⌫</button></div><p class="game-status fl-status" id="flStatus">Wähle ein leeres Feld und tippe eine Zahl.</p><div class="fl-actions"><button class="secondary" id="flHint">Hinweis</button><button class="primary" id="flCheck">Lösung prüfen</button></div>');
 const N=5,nums=[1,2,3,4,5],board=root.querySelector("#flBoard"),keys=root.querySelector("#flKeys"),status=root.querySelector("#flStatus");
 const levels={easy:{givens:16,points:250},normal:{givens:12,points:450},hard:{givens:9,points:700}};
 const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
 let solution=[],puzzle=[],givens=[],selected=-1,ended=false,hints=0;
 function makeGame(){
  const rows=shuffle(nums),cols=shuffle(nums),values=shuffle(nums);
  solution=rows.map(r=>cols.map(c=>values[(r+c-2)%N]));puzzle=solution.map(row=>row.slice());
  const target=levels[root.querySelector("#flDifficulty").value].givens,indices=shuffle(Array.from({length:25},(_,i)=>i));
  for(let i=0;i<25-target;i++){const n=indices[i];puzzle[Math.floor(n/N)][n%N]=0;}
  givens=puzzle.map(row=>row.map(Boolean));selected=-1;ended=false;hints=0;
  keys.querySelectorAll("button").forEach(b=>b.disabled=false);root.querySelector("#flHint").disabled=false;root.querySelector("#flCheck").disabled=false;draw();status.textContent="Wähle ein leeres Feld und tippe eine Zahl.";
 }
 function draw(){
  board.innerHTML="";
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
   const i=r*N+c,b=document.createElement("button");b.type="button";b.className="fl-cell logic-cell"+(givens[r][c]?" given":"")+(selected===i?" selected":"");
   b.textContent=puzzle[r][c]||"";b.disabled=ended||givens[r][c];b.setAttribute("aria-label","Zeile "+(r+1)+", Spalte "+(c+1)+", "+(puzzle[r][c]||"leer"));
   b.addEventListener("click",()=>{selected=i;draw();status.textContent="Feld Zeile "+(r+1)+", Spalte "+(c+1)+" ausgewählt. Tippe unten eine Zahl.";});board.appendChild(b);
  }
  root.querySelector("#flProgress").textContent=puzzle.flat().filter(Boolean).length+" / 25";
 }
 function enter(value){
  if(ended||selected<0){status.textContent="Bitte zuerst ein leeres Feld auswählen.";return;}
  const r=Math.floor(selected/N),c=selected%N;if(givens[r][c])return;
  puzzle[r][c]=value;draw();status.textContent=value?"Zahl "+value+" eingetragen. Du kannst sie jederzeit ändern.":"Eintrag entfernt.";
 }
 keys.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.num)enter(Number(b.dataset.num));else if(b.dataset.clear)enter(0);});
 function check(){
  if(ended)return;
  for(let r=0;r<N;r++)if(puzzle[r].some(x=>!x)){status.textContent="In Zeile "+(r+1)+" fehlen noch Zahlen.";return;}
  for(let r=0;r<N;r++)if(new Set(puzzle[r]).size!==N){status.textContent="In Zeile "+(r+1)+" ist eine Zahl doppelt.";return;}
  for(let c=0;c<N;c++)if(new Set(puzzle.map(row=>row[c])).size!==N){status.textContent="In Spalte "+(c+1)+" ist eine Zahl doppelt.";return;}
  ended=true;const points=Math.max(50,levels[root.querySelector("#flDifficulty").value].points-hints*35);
  draw();keys.querySelectorAll("button").forEach(b=>b.disabled=true);root.querySelector("#flHint").disabled=true;root.querySelector("#flCheck").disabled=true;status.textContent="Richtig gelöst! +"+points+" Punkte.";finish(points);
 }
 root.querySelector("#flCheck").addEventListener("click",check);
 root.querySelector("#flHint").addEventListener("click",()=>{
  if(ended)return;const empty=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!puzzle[r][c])empty.push(r*N+c);
  if(!empty.length){status.textContent="Alle Felder sind gefüllt. Prüfe deine Lösung.";return;}
  const i=selected>=0&&!puzzle[Math.floor(selected/N)][selected%N]?selected:empty[Math.floor(Math.random()*empty.length)];
  const r=Math.floor(i/N),c=i%N;puzzle[r][c]=solution[r][c];givens[r][c]=true;selected=i;hints++;draw();status.textContent="Hinweis eingesetzt: Zeile "+(r+1)+", Spalte "+(c+1)+".";
 });
 root.querySelector("#flNew").addEventListener("click",makeGame);root.querySelector("#flDifficulty").addEventListener("change",makeGame);makeGame();
});const terminalHacking=make("terminalHacking","Ödland-Terminal","Abenteuer","▣","#28533d","Hacke RobCo-Terminals mit Passwortversuchen, Zeichenrastern und Klammerpaaren.",(root,{finish})=>{
 shell(root,"Ödland-Terminal","Wie im klassischen Ödland-Terminal: Suche das richtige Passwort im Zeichenraster. Die Ähnlichkeit zeigt passende Zeichen an derselben Position. Klammerpaare können Duds entfernen oder Versuche auffüllen.",'<div class="wasteland-terminal"><div class="wt-top"><span>ROBCO INDUSTRIES (TM)</span><span id="wtRound">TERMINAL 01</span></div><div class="wt-screen"><div class="wt-banner">WELCOME TO ROBCO INDUSTRIES (TM) TERMLINK</div><div class="wt-meta">PASSWORT-SICHERHEITSPROTOKOLL · LEVEL <b id="wtLevel">1</b></div><div class="wt-log" id="wtLog" aria-live="polite"></div><div class="wt-grid" id="wtGrid"></div><div class="wt-feedback" id="wtFeedback">Wähle ein Passwort oder untersuche ein Klammerpaar.</div><div class="wt-lockout hidden" id="wtLockout" aria-live="assertive"><div class="wt-lockout-panel"><div class="wt-lockout-icon">▣</div><strong>TERMINAL GESPERRT</strong><span>SICHERHEITSPROTOKOLL AKTIVIERT</span><p id="wtLockoutText">Zugriff verweigert. Verbindung wird getrennt.</p><small>NEUES TERMINAL WIRD INITIALISIERT …</small></div></div></div><div class="wt-stats"><span>VERSUCHE <b id="wtTries">4</b></span><span>GEKNACKT <b id="wtSolved">0</b></span><span>PUNKTE <b id="wtScore">0</b></span></div><div class="wt-actions"><button class="secondary" id="wtStop">Sitzung beenden</button><button class="primary" id="wtNext" disabled>Nächstes Terminal →</button></div></div>');
 const bank=["ATOM","BUNKER","GECKO","RADIO","LASER","POWER","VAULT","WATER","STEEL","NIGHT","ROBOT","MUTANT","SHELTER","WASTELAND","RADIATION","CARAVAN","CAPITAL","BROTHER","OUTPOST","REACTOR","TUNNEL","PLASMA","CRATER","HUNTER","SURVIVE","SECURITY","TERMINAL","OVERSEER","WANDERER","SCAVENGER","PROTECTOR","COMPUTER","ENCLAVE","CITADEL","MACHINE","DANGER","SUPPLIES","MISSION","EXPLORE","FREEDOM","ARMOR","ENERGY","CIRCUIT","CONTROL","SENTRY","BARRACKS","COMMAND","ARCHIVE","GENERATOR","ACCESS","ABANDON","ABILITY","ABSOLUTE","ACCOUNT","ACCURATE","ACHIEVED","ACOUSTIC","ADVENTURE","AGENT","ALERT","ALGORITHM","ALLIANCE","AMBIENT","ANALYSIS","ANCIENT","ANOMALY","ANTENNA","AQUATIC","ARCTIC","ARTIFACT","ASSAULT","ASTEROID","ATLANTIC","ATOMIC","AURORA","AUTOMATE","AVALANCHE","BACKUP","BANDAGE","BARRICADE","BATTERY","BEACON","BIOHAZARD","BLAST","BLIZZARD","BLUEPRINT","BORDER","BREAKER","BRIDGE","BRONZE","BUNKERED","CALIBRATE","CAPSULE","CATALYST","CAUTION","CENTRAL","CHAMBER","CHANNEL","CIPHER","CLEANSE","CLIMATE","COLLAPSE","COLONY","COMBAT","COMMANDER","COMPASS","CONCRETE","CONDITION","CONDUIT","CONFIDENT","CONFLICT","CONSOLE","CONSTRUCT","CONTACT","CONTAIN","CONTRACT","CRITICAL","CRYSTAL","DATALINK","DECODE","DEFENDER","DELTA","DENSITY","DEPLOY","DESCENT","DETECTOR","DIAMOND","DIGITAL","DISASTER","DORMANT","DYNAMO","ECLIPSE","ELECTRIC","EMERGENCY","EMISSARY","ENCRYPT","ENGINEER","EQUIPMENT","ESCAPE","EVIDENCE","EXCHANGE","EXPERIMENT","EXTREME","FALLOUT","FISSION","FLUX","FORTRESS","FRAGMENT","FRONTIER","FUSION","GALAXY","GATEWAY","GENESIS","GRAVITY","HABITAT","HARMONY","HARVEST","HORIZON","IDENTITY","IGNITION","IMPACT","INCOMING","INDUSTRY","INFINITE","INFRARED","INSPECT","INSULATE","INTERFACE","ISOLATION","JUNCTION","KEYSTONE","KINETIC","LANDMARK","LEGACY","LIFELINE","LIGHTNING","LOCATION","MAGNETIC","MAINFRAME","MAINTAIN","MANIFEST","MECHANIC","MEMORY","MERIDIAN","METAL","MIDNIGHT","MILESTONE","MINERAL","MIRACLE","MIRROR","MONITOR","MONOLITH","NETWORK","NEUTRON","NOMAD","NUCLEAR","OBSERVER","OBSIDIAN","OPERATOR","OPTICAL","ORBITAL","ORIGIN","PACKAGE","PARAGON","PATTERN","PERIMETER","PHANTOM","PHOENIX","PIONEER","PLATFORM","POLARIS","PORTAL","POTENTIAL","PREDATOR","PRESERVE","PRIME","PROCESS","PROGRAM","PROTOCOL","PULSE","QUANTUM","RADIANT","RANGER","REACTOR","REALITY","REBUILD","RECORD","RECOVER","REFUGE","RELAY","RELIC","REMOTE","REPAIR","RESEARCH","RESCUE","RESIST","RESOURCE","RESTORE","RETREAT","REVIVAL","ROVER","RUPTURE","SAMPLE","SANCTUARY","SCANNER","SCHEMATIC","SCIENCE","SCOUT","SECTOR","SENSOR","SEQUENCE","SERIES","SIGNAL","SILENCE","SILICON","SHELTERED","SHIELD","SILVER","SITUATION","SOLAR","SOLUTION","SOURCE","STATION","STORAGE","STRATEGY","SUBJECT","SURVIVOR","SYSTEM","TACTICAL","TARGET","TECHNIC","TEMPEST","THUNDER","TITANIUM","TRACKER","TRANSFER","TRANSMIT","TRIGGER","TURBINE","UNKNOWN","UPLINK","UTILITY","VECTOR","VEHICLE","VENTURE","VERDICT","VERTICAL","VIRTUAL","VISION","VOLTAGE","WARNING","WARRIOR","WEAPON","WILDLIFE","WIRELESS","WORKSHOP"];
 const symbols="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}<>?/\\|;:.,~";
 let round=0,score=0,solved=0,tries=4,secret="",ended=false,waiting=false,advanceTimer=0,words=[],duds=[],usedPairs=new Set(),usedPasswords=new Set();
 const log=root.querySelector("#wtLog"),grid=root.querySelector("#wtGrid"),feedback=root.querySelector("#wtFeedback"),next=root.querySelector("#wtNext"),lockout=root.querySelector("#wtLockout"),lockoutText=root.querySelector("#wtLockoutText");
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function updateStats(){root.querySelector("#wtTries").textContent=tries;root.querySelector("#wtSolved").textContent=solved;root.querySelector("#wtScore").textContent=score;const counter=[...log.querySelectorAll("div")].find(el=>el.textContent.startsWith("VERSUCHE VERBLEIBEND:"));if(counter)counter.textContent="VERSUCHE VERBLEIBEND: "+tries;}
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
  root.querySelector("#wtRound").textContent="TERMINAL "+String(round).padStart(2,"0");root.querySelector("#wtLevel").textContent=Math.ceil(round/2);updateStats();
  log.innerHTML='<div>ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL</div><div>PASSWORTLÄNGE: '+secret.length+' ZEICHEN</div><div>VERSUCHE VERBLEIBEND: '+tries+'</div><div>BITTE PASSWORT EINGEBEN:</div>';
  updateStats();
  const rows=Array.from({length:18},(_,i)=>({address:(0xF000+i*16).toString(16).toUpperCase(),cells:Array.from({length:24},()=>pick([...symbols])),items:[]}));
  words.forEach((word,i)=>{const row=rows[i];const start=Math.floor(Math.random()*(24-word.length+1));row.items.push({start,end:start+word.length,type:"word",value:word});});
  const brackets=["()","[]","{}","<>"];
  const pairRows=[8,10,12,14,16,17],pairLengths=[0,1,2,4,19,22];
  pairRows.forEach((rowIndex,i)=>{const row=rows[rowIndex],pair=brackets[i%brackets.length],inside=Array.from({length:pairLengths[i]},()=>pick([...symbols])).join(""),token=pair[0]+inside+pair[1],start=Math.floor(Math.random()*(25-token.length));row.items.push({start,end:start+token.length,type:"pair",value:token});});
  grid.innerHTML=rows.map(row=>{let html="",cursor=0;row.items.sort((a,b)=>a.start-b.start).forEach(item=>{while(cursor<item.start)html+='<span class="wt-char">'+row.cells[cursor++]+'</span>';if(item.type==="word")html+='<button class="wt-word" data-word="'+item.value+'" type="button">'+item.value+'</button>';else{const id=round+"-"+row.address+"-"+item.start;html+='<button class="wt-pair" data-pair="'+id+'" type="button">'+item.value+'</button>';}cursor=item.end;});while(cursor<24)html+='<span class="wt-char">'+row.cells[cursor++]+'</span>';return '<div class="wt-row"><span class="wt-address">'+row.address+'</span><span class="wt-data">'+html+'</span></div>';}).join("");
  grid.querySelectorAll("[data-word]").forEach(b=>b.onclick=()=>guess(b.dataset.word,b));
  grid.querySelectorAll("[data-pair]").forEach(b=>b.onclick=()=>usePair(b));
  feedback.textContent="Wähle eines der 8 Passwörter oder aktiviere ein Klammerpaar.";
 }
 function guess(word,button){
  if(ended||waiting||tries<=0||!words.includes(word)||!duds.includes(word)&&word!==secret)return;
  const match=likeness(word,secret);tries--;updateStats();
  const line=document.createElement("div");line.className="wt-line";line.textContent="> "+word+"  // LIKENESS: "+match;log.appendChild(line);button.disabled=true;
  if(word===secret){solved++;const earned=180+round*35+tries*45;score+=earned;finish(earned);updateStats();feedback.textContent="ZUGRIFF GEWÄHRT · +"+earned+" PUNKTE · NEUES TERMINAL IN 1 SEKUNDE …";waiting=true;next.disabled=true;log.insertAdjacentHTML("beforeend","<div class='wt-success'>> PASSWORD ACCEPTED. WELCOME BACK.</div>");advanceTimer=setTimeout(()=>{if(!ended&&waiting)newTerminal();},1000);}
  else if(tries===0){log.insertAdjacentHTML("beforeend","<div class='wt-fail'>> TERMINAL LOCKOUT. PASSWORT: "+secret+"</div>");feedback.textContent="Zugriff verweigert.";waiting=true;grid.classList.add("wt-disabled");grid.querySelectorAll("button").forEach(b=>b.disabled=true);lockoutText.textContent="Passwort falsch: "+secret+" · Alle Zugriffe wurden gesperrt.";lockout.classList.remove("hidden");finish(0);setTimeout(()=>{if(!ended)newTerminal();},2100);}
  else feedback.textContent=match+" Zeichen an der richtigen Position. Noch "+tries+" Versuche.";
 }
 function usePair(button){
  if(ended||waiting||button.disabled||usedPairs.has(button.dataset.pair))return;
  usedPairs.add(button.dataset.pair);button.classList.add("wt-used");button.disabled=true;button.setAttribute("aria-label","Klammerpaar bereits verwendet");
  const action=Math.random()<.62?"dud":"tries";
  if(action==="dud"&&duds.length){const removed=pick(duds);duds=duds.filter(w=>w!==removed);const dudButton=grid.querySelector('[data-word="'+removed+'"]');if(dudButton){dudButton.remove();}feedback.textContent="WORT ENTFERNT: "+removed+" wurde aus der Passwortliste gelöscht.";}
  else{tries=Math.min(4,tries+1);updateStats();feedback.textContent="VERSUCH WIEDERHERGESTELLT · Ein zusätzlicher Versuch steht bereit.";}
  updateStats();const line=document.createElement("div");line.className="wt-line";line.textContent="> "+button.textContent+"  // BRACKET SEQUENCE DISSOLVED";log.appendChild(line);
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
});const nonogram=make("nonogram","Pixel-Logik","Logik","▦","#315b55","Löse eindeutige Nonogramm-Rätsel anhand der Zahlenhinweise.",(root,{finish})=>{
 shell(root,"Pixel-Logik","Die Zahlen zeigen, wie viele Felder direkt hintereinander gefüllt sind. Tippe ein Feld für gefüllt, zweimal für ein Kreuz. Markiere alle Felder und prüfe dann deine Lösung.",'<div class="ng-wrap"><div class="ng-meta">RÄTSEL <b id="ngRound">1</b> · GRÖSSE <b>5 × 5</b></div><div class="ng-board" id="ngBoard"></div><p class="game-status" id="ngStatus">Finde das verborgene Pixelbild.</p><div class="ng-actions"><button class="secondary" id="ngReset" type="button">Zurücksetzen</button><button class="primary" id="ngCheck" type="button">Lösung prüfen</button></div></div>');
 const puzzles=[[".##..","##.#.","#....","..#.#","#.#.#"],["#..#.",".#.##","###..",".#.#.","...##"],[".#..#","###.#","#.##.","..#..",".#..#"],[".###.",".###.","#..#.","###.#","....#"],["##.#.",".###.","....#",".#..#",".####"],["#####",".#.#.","#.###","##.##",".#.#."],["##.##","#..#.","##...","#...#","..###"],["####.","###..","#####","#....","#.###"],["##.#.",".#...",".#..#","#.###","#..##"],["#####","#.##.","..#.#",".##.#","#.###"]];
 let round=0,target=[],marks=[];
 const board=root.querySelector("#ngBoard"),status=root.querySelector("#ngStatus");
 const clues=line=>{let out=[],count=0;line.forEach(v=>{if(v)count++;else if(count){out.push(count);count=0;}});if(count)out.push(count);return out.length?out:[0];};
 function start(){
  target=puzzles[round%puzzles.length].map(row=>row.split("").map(v=>v==="#"));
  round++;marks=Array.from({length:5},()=>Array(5).fill(0));
  root.querySelector("#ngRound").textContent=round;
  board.style.setProperty("--ng-n",5);
  let html='<div class="ng-corner"></div>';
  for(let x=0;x<5;x++)html+='<div class="ng-colclue">'+clues(target.map(row=>row[x])).join("<br>")+'</div>';
  for(let y=0;y<5;y++){html+='<div class="ng-rowclue">'+clues(target[y]).join(" ")+'</div>';for(let x=0;x<5;x++)html+='<button type="button" class="ng-cell" data-x="'+x+'" data-y="'+y+'" aria-label="Zeile '+(y+1)+', Spalte '+(x+1)+', leer"></button>';}
  board.innerHTML=html;board.querySelectorAll(".ng-cell").forEach(b=>b.onclick=()=>mark(b));
  status.textContent="Rätsel "+round+": Markiere gefüllte und leere Felder.";
 }
 function mark(button){
  const x=+button.dataset.x,y=+button.dataset.y;
  marks[y][x]=(marks[y][x]+1)%3;
  button.classList.toggle("filled",marks[y][x]===1);
  button.classList.toggle("crossed",marks[y][x]===2);
  button.setAttribute("aria-label","Zeile "+(y+1)+", Spalte "+(x+1)+", "+(marks[y][x]===1?"gefüllt":marks[y][x]===2?"leer markiert":"nicht markiert"));
 }
 root.querySelector("#ngCheck").onclick=()=>{
  const unfinished=marks.flat().filter(v=>v===0).length;
  if(unfinished){status.textContent="Es fehlen noch "+unfinished+" Markierungen. Nutze × für leere Felder.";return;}
  const correct=target.every((row,y)=>row.every((v,x)=>v?marks[y][x]===1:marks[y][x]===2));
  if(!correct){status.textContent="Noch nicht richtig. Vergleiche deine Reihen und Spalten mit den Zahlenhinweisen.";return;}
  const pts=150+round*35;status.textContent="Richtig gelöst! +"+pts+" Punkte · Das nächste Rätsel wartet.";finish(pts);
  root.querySelector("#ngCheck").disabled=true;
  setTimeout(()=>{if(!root.isConnected)return;root.querySelector("#ngCheck").disabled=false;start();},1100);
 };
 root.querySelector("#ngReset").onclick=()=>{marks=Array.from({length:5},()=>Array(5).fill(0));board.querySelectorAll(".ng-cell").forEach(b=>{b.classList.remove("filled","crossed");b.setAttribute("aria-label","Nicht markiert");});root.querySelector("#ngCheck").disabled=false;status.textContent="Alle Markierungen zurückgesetzt.";};
 start();
});
const waterSort=make("waterSort","Farbfluss","Logik","🧪","#426078","Sortiere die Flüssigkeiten, bis jede Farbe in einem eigenen Reagenzglas ist.",(root,{finish})=>{
 shell(root,"Farbfluss","Wähle ein gefülltes Glas und tippe anschließend auf ein markiertes Zielglas. Du bewegst immer nur eine einzelne oberste Farbschicht pro Zug.",'<div class="ws-top"><div class="ws-stat"><small>LEVEL</small><b id="wsRound">1</b></div><div class="ws-stat"><small>ZÜGE</small><b id="wsMoves">0</b></div><div class="ws-stat"><small>FARBEN</small><b id="wsColors">3</b></div></div><div class="ws-legend"><span><i class="ws-dot source"></i>Ausgewählt</span><span><i class="ws-dot target"></i>Mögliches Ziel</span></div><div class="ws-tubes" id="wsTubes" aria-label="Reagenzgläser"></div><p class="game-status ws-status" id="wsStatus" aria-live="polite">Tippe auf ein gefülltes Glas, um es auszuwählen.</p><div class="ws-actions"><button class="secondary" id="wsUndo" type="button">↶ Rückgängig</button><button class="secondary" id="wsRestart" type="button">↻ Rätsel neu starten</button></div>');
 const palette=["#f07855","#f0c45e","#55a7e8","#65c38e","#b58be8","#ed8db4"];
 let level=1,tubes=[],initial=[],selected=-1,moves=0,history=[],locked=false;
 const area=root.querySelector("#wsTubes"),status=root.querySelector("#wsStatus");
 const clone=a=>a.map(t=>t.slice());
 const capacity=4;
 function pour(state,a,b){
  const src=state[a],dst=state[b];
  if(a===b||!src.length||dst.length>=capacity)return false;
  const color=src[src.length-1];
  if(dst.length&&dst[dst.length-1]!==color)return false;
  dst.push(src.pop());
  return true;
 }
 function legalTarget(a,b,state=tubes){
  return a!==b&&state[a]?.length>0&&state[b]?.length<capacity&&(!state[b].length||state[b][state[b].length-1]===state[a][state[a].length-1]);
 }
 function solved(){
  return tubes.every(t=>t.length===0||(t.length===capacity&&t.every(c=>c===t[0])));
 }
 function render(){
  root.querySelector("#wsMoves").textContent=moves;
  root.querySelector("#wsUndo").disabled=!history.length||locked;
  area.innerHTML=tubes.map((tube,i)=>{
   const source=selected===i,can=selected>=0&&legalTarget(selected,i);
   const segments=tube.map((color,n)=>'<i class="ws-segment" style="--liquid:'+color+'"><span></span></i>').join("");
   return '<button type="button" class="ws-tube '+(source?"selected":"")+(can?" can-target":"")+(tube.length?"":" empty")+'" data-tube="'+i+'" aria-label="Glas '+(i+1)+', '+tube.length+' von 4 Schichten'+(source?", ausgewählt":can?", mögliches Ziel":"")+'" aria-pressed="'+source+'"><span class="ws-glass"><span class="ws-liquid">'+segments+'</span></span><b class="ws-tube-label">'+(i+1)+'</b></button>';
  }).join("");
  area.querySelectorAll(".ws-tube").forEach(b=>b.onclick=()=>tap(Number(b.dataset.tube)));
 }
 function tap(i){
  if(locked)return;
  if(selected<0){
   if(!tubes[i].length){status.textContent="Dieses Glas ist leer. Wähle zuerst ein gefülltes Glas.";return;}
   selected=i;status.textContent="Glas "+(i+1)+" ausgewählt. Die möglichen Zielgläser sind markiert.";render();return;
  }
  if(i===selected){selected=-1;status.textContent="Auswahl aufgehoben. Wähle ein gefülltes Glas.";render();return;}
  if(legalTarget(selected,i)){
   history.push(clone(tubes));pour(tubes,selected,i);moves++;selected=-1;
   if(solved()){
    locked=true;render();const points=Math.max(150,300+level*55-Math.max(0,moves-level*5)*4);
    status.textContent="Geschafft! Alle Farben sind sortiert. +"+points+" Punkte.";
    finish(points);setTimeout(()=>{if(!root.isConnected)return;level++;startLevel();},1500);
   }else{status.textContent="Gut! Wähle das nächste Glas.";render();}
   return;
  }
  if(tubes[i].length){selected=i;status.textContent="Glas "+(i+1)+" ausgewählt. Markierte Gläser sind mögliche Ziele.";}
  else status.textContent="Hier kannst du nicht hineingießen. Wähle ein markiertes Zielglas.";
  render();
 }
 function startLevel(){
  const colorCount=Math.min(3+Math.floor((level-1)/2),6);
  const colors=palette.slice(0,colorCount);
  // Jede Farbe liegt viermal vor; die einzelnen Schichten werden gemischt verteilt.
  // So startet das Rätsel mit echten gemischten Gläsern statt ganzen Farbblöcken.
  const bag=colors.flatMap(c=>Array(capacity).fill(c));
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  let mixed=false;
  for(let attempt=0;attempt<100&&!mixed;attempt++){
   const shuffled=shuffle(bag.slice());
   tubes=Array.from({length:colorCount},(_,i)=>shuffled.slice(i*capacity,(i+1)*capacity));
   mixed=tubes.every(t=>!t.every(c=>c===t[0]));
  }
  tubes.push([],[]);
  initial=clone(tubes);moves=0;history=[];selected=-1;locked=false;
  root.querySelector("#wsRound").textContent=level;
  root.querySelector("#wsColors").textContent=colorCount;
  status.textContent="Tippe ein gefülltes Glas an. Danach werden passende Zielgläser deutlich markiert.";
  render();
 }
 root.querySelector("#wsUndo").onclick=()=>{
  if(locked||!history.length)return;
  tubes=history.pop();moves=Math.max(0,moves-1);selected=-1;
  status.textContent="Letzter Zug wurde zurückgenommen.";render();
 };
 root.querySelector("#wsRestart").onclick=()=>{
  if(locked)return;
  tubes=clone(initial);moves=0;history=[];selected=-1;
  status.textContent="Rätsel zurückgesetzt. Du kannst es erneut versuchen.";render();
 };
 startLevel();
});
const blockPuzzle=make("blockPuzzle","Blockwerk","Logik","▦","#526044","Greife eine Form und ziehe sie auf das Raster.",(root,{finish})=>{
 shell(root,"Blockwerk","Ziehe die Formen direkt auf das Spielfeld. Die markierten Felder zeigen vor dem Ablegen die Vorschau. Volle Reihen und Spalten verschwinden.",'<div class="bp-meta">PUNKTE <b id="bpScore">0</b> · RUNDE <b id="bpRound">1</b></div><div class="bp-board-wrap"><div class="bp-board" id="bpBoard" role="grid" aria-label="8 mal 8 Spielfeld"></div></div><div class="bp-tray-label">FORMEN GREIFEN UND ZIEHEN</div><div class="bp-pieces" id="bpPieces"></div><p class="game-status" id="bpStatus">Greife eine Form und ziehe sie auf ein freies Feld.</p><button class="secondary" id="bpCancel" type="button">Auswahl aufheben</button>');
 const N=8;
 const shapes=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[1,1]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,1],[1,0],[1,1],[1,2]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[1,1],[1,2]]];
 let cells=Array.from({length:N},()=>Array(N).fill(0)),pieces=[],score=0,round=1,locked=false,drag=null,ghost=null;
 const board=root.querySelector("#bpBoard"),tray=root.querySelector("#bpPieces"),status=root.querySelector("#bpStatus");
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const dims=shape=>({h:Math.max(...shape.map(p=>p[0]))+1,w:Math.max(...shape.map(p=>p[1]))+1});
 function newPieces(){pieces=Array.from({length:3},()=>pick(shapes).map(p=>[...p]));renderPieces();}
 function canPlace(shape,y,x){return shape.every(([dy,dx])=>y+dy>=0&&x+dx>=0&&y+dy<N&&x+dx<N&&!cells[y+dy][x+dx]);}
 function fitsAny(){return pieces.some(shape=>shape&&shape.some(([dy,dx])=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(canPlace(shape,y,x))return true;return false;}));}
 function render(){
  board.innerHTML="";
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const cell=document.createElement("div");cell.className="bp-cell"+(cells[y][x]?" occupied":"");cell.dataset.y=y;cell.dataset.x=x;cell.setAttribute("role","gridcell");board.appendChild(cell);
  }
  root.querySelector("#bpScore").textContent=score;root.querySelector("#bpRound").textContent=round;
 }
 function renderPieces(){
  tray.innerHTML="";
  pieces.forEach((shape,i)=>{
   const b=document.createElement("button");b.type="button";b.className="bp-piece";b.dataset.piece=i;b.disabled=!shape;
   if(shape){
    const d=dims(shape),mini=document.createElement("span");mini.className="bp-mini";mini.style.setProperty("--piece-w",d.w);mini.style.setProperty("--piece-h",d.h);
    for(let y=0;y<d.h;y++)for(let x=0;x<d.w;x++){const block=document.createElement("i");if(shape.some(p=>p[0]===y&&p[1]===x))block.className="filled";mini.appendChild(block);}
    b.appendChild(mini);const hint=document.createElement("small");hint.textContent="Halten & ziehen";b.appendChild(hint);
   }else{b.classList.add("used");b.textContent="Eingesetzt";}
   tray.appendChild(b);
  });
 }
 function clearPreview(){board.querySelectorAll(".bp-cell.preview,.bp-cell.invalid").forEach(c=>c.classList.remove("preview","invalid"));}
 function cellAtPoint(x,y){const el=document.elementFromPoint(x,y);const cell=el&&el.closest?el.closest(".bp-cell"):null;return cell&&board.contains(cell)?cell:null;}
 function showPreview(y,x,shape){
  clearPreview();if(!shape)return;const valid=canPlace(shape,y,x);
  shape.forEach(([dy,dx])=>{const cell=board.querySelector('.bp-cell[data-y="'+(y+dy)+'"][data-x="'+(x+dx)+'"]');if(cell)cell.classList.add(valid?"preview":"invalid");});
 }
 function makeGhost(index,x,y){
  if(ghost)ghost.remove();const shape=pieces[index];if(!shape)return;const d=dims(shape);
  ghost=document.createElement("div");ghost.className="bp-drag-ghost";ghost.style.setProperty("--piece-w",d.w);ghost.style.setProperty("--piece-h",d.h);
  for(let yy=0;yy<d.h;yy++)for(let xx=0;xx<d.w;xx++){const block=document.createElement("i");if(shape.some(p=>p[0]===yy&&p[1]===xx))block.className="filled";ghost.appendChild(block);}
  document.body.appendChild(ghost);moveGhost(x,y);
 }
 function moveGhost(x,y){if(ghost){ghost.style.left=x+"px";ghost.style.top=y+"px";}}
 function finishDrag(x,y){
  if(!drag)return;const current=drag;drag=null;if(ghost){ghost.remove();ghost=null;}
  tray.querySelectorAll(".bp-piece").forEach(b=>b.classList.remove("dragging"));clearPreview();
  const cell=cellAtPoint(x,y);
  if(cell){const top=Number(cell.dataset.y)-current.offsetY,left=Number(cell.dataset.x)-current.offsetX;place(current.index,top,left);}
  else{status.textContent="Nicht abgelegt – ziehe die Form auf das Spielfeld.";renderPieces();}
 }
 tray.addEventListener("pointerdown",e=>{
  const button=e.target.closest(".bp-piece");if(!button||button.disabled||locked)return;
  const index=Number(button.dataset.piece),shape=pieces[index];if(!shape)return;
  e.preventDefault();const mini=button.querySelector(".bp-mini"),rect=mini.getBoundingClientRect(),d=dims(shape);
  const cx=Math.max(0,Math.min(d.w-1,Math.floor((e.clientX-rect.left)/(rect.width/d.w))));
  const cy=Math.max(0,Math.min(d.h-1,Math.floor((e.clientY-rect.top)/(rect.height/d.h))));
  const nearest=shape.reduce((best,p)=>Math.abs(p[0]-cy)+Math.abs(p[1]-cx)<Math.abs(best[0]-cy)+Math.abs(best[1]-cx)?p:best,shape[0]);
  drag={index,offsetY:nearest[0],offsetX:nearest[1]};button.classList.add("dragging");makeGhost(index,e.clientX,e.clientY);
  status.textContent="Weiterziehen und über dem gewünschten Feld loslassen.";
 });
 document.addEventListener("pointermove",e=>{
  if(!drag)return;e.preventDefault();moveGhost(e.clientX,e.clientY);
  const cell=cellAtPoint(e.clientX,e.clientY);
  if(cell)showPreview(Number(cell.dataset.y)-drag.offsetY,Number(cell.dataset.x)-drag.offsetX,pieces[drag.index]);else clearPreview();
 },{passive:false});
 document.addEventListener("pointerup",e=>{if(drag)finishDrag(e.clientX,e.clientY);});
 document.addEventListener("pointercancel",()=>{if(drag){drag=null;if(ghost){ghost.remove();ghost=null;}clearPreview();renderPieces();status.textContent="Ziehen abgebrochen."; }});
 function place(index,y,x){
  if(locked||!pieces[index])return;const shape=pieces[index];
  if(!canPlace(shape,y,x)){status.textContent="Dort passt die Form nicht hin. Probiere ein anderes Feld.";renderPieces();return;}
  shape.forEach(([dy,dx])=>cells[y+dy][x+dx]=1);score+=shape.length*5;pieces[index]=null;
  const rows=[];for(let r=0;r<N;r++)if(cells[r].every(Boolean))rows.push(r);
  const cols=[];for(let c=0;c<N;c++)if(cells.every(row=>row[c]))cols.push(c);
  rows.forEach(r=>cells[r].fill(0));cols.forEach(c=>cells.forEach(row=>row[c]=0));
  const cleared=rows.length+cols.length;score+=cleared*N*10;
  status.textContent=cleared?"Linien entfernt: "+cleared+" · Stark!":"Form eingesetzt.";
  if(pieces.every(p=>!p))newPieces();render();renderPieces();
  if(!fitsAny()){
   locked=true;status.textContent="Kein Zug mehr möglich · "+score+" Punkte. Neues Feld folgt …";finish(score);
   setTimeout(()=>{cells=Array.from({length:N},()=>Array(N).fill(0));score=0;round++;locked=false;newPieces();render();status.textContent="Neues Spielfeld – weiter geht's!";},1100);
  }
 }
 root.querySelector("#bpCancel").onclick=()=>{if(drag){drag=null;if(ghost){ghost.remove();ghost=null;}clearPreview();}renderPieces();status.textContent="Ziehen abgebrochen."};
 function init(){newPieces();render();}
 init();
});

export const games=[simon,numbers,reaction,math,pattern,sliding,sudoku,crossword,pairs,wordmix,game2048,quiz,mastermind,schaltkreis,terminalHacking,lockpicking,nonogram,waterSort,blockPuzzle];