const make=(id,title,category,icon,tint,description,run)=>({id,title,category,icon,tint,description,mount:run});
const shell=(root,title,desc,html)=>{root.innerHTML='<div class="game-shell"><div class="eyebrow">DENKSPIEL</div><h2>'+title+'</h2><p class="game-desc">'+desc+'</p>'+html+'</div>';};
const simon=make("simon","Memory","MERKEN","🎨","#49354d","Merke dir die Farbfolge.",(root,{finish,sound})=>{
 shell(root,"Memory","Wiederhole die Farbfolge.",'<div class="scoreline">Runde <b id="lv">0</b></div><div class="simon-grid"><button class="simon-pad red" data-i="0"></button><button class="simon-pad green" data-i="1"></button><button class="simon-pad blue" data-i="2"></button><button class="simon-pad yellow" data-i="3"></button></div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
 let seq=[],pos=0,level=0,lock=true,pads=[...root.querySelectorAll(".simon-pad")],st=root.querySelector("#st");
 const flash=i=>{pads[i].classList.add("active");setTimeout(()=>pads[i].classList.remove("active"),300);if(sound())try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=260+i*90;o.start();o.stop(a.currentTime+.12);o.onended=()=>a.close();}catch(e){}};
 const next=()=>{level++;root.querySelector("#lv").textContent=level;seq.push(Math.floor(Math.random()*4));lock=true;seq.forEach((v,n)=>setTimeout(()=>flash(v),450+n*600));setTimeout(()=>{pos=0;lock=false;st.textContent="Du bist dran!";},450+seq.length*600);};
 root.querySelector("#go").onclick=()=>{seq=[];level=0;next();};
 pads.forEach(p=>p.onclick=()=>{if(lock||!seq.length)return;const i=Number(p.dataset.i);flash(i);if(seq[pos]!==i){lock=true;st.textContent="Vorbei – Runde "+level;finish(level);}else if(++pos===seq.length){lock=true;st.textContent="Richtig!";setTimeout(next,650);}});
});
const numbers=make("numbers","Zahlenfolge","GEDÄCHTNIS","🔢","#283f60","Merke dir die Zahlen.",(root,{finish})=>{
 shell(root,"Zahlenfolge","Merke dir die Zahlen und tippe sie anschließend nach.",'<div class="game-status" id="st">Bereit?</div><div id="show" class="number-row"></div><div id="keys" class="number-row"></div><button class="primary" id="go">Start</button>');
 let seq=[],ans=[],round=0,phase="idle",show=root.querySelector("#show"),keys=root.querySelector("#keys"),st=root.querySelector("#st");
 for(let n=0;n<10;n++){const b=document.createElement("button");b.className="number-tile";b.textContent=n;b.onclick=()=>{if(phase!=="input")return;ans.push(n);if(ans.length===seq.length){if(ans.every((v,i)=>v===seq[i])){st.textContent="Richtig!";phase="wait";setTimeout(next,650);}else{st.textContent="Falsch – "+round+" Runden";phase="over";finish(round);}}};keys.appendChild(b);}
 function next(){round++;seq=Array.from({length:Math.min(3+round,9)},()=>Math.floor(Math.random()*10));ans=[];phase="show";show.textContent=seq.join("  ");st.textContent="Einprägen!";setTimeout(()=>{show.textContent="";phase="input";st.textContent="Jetzt eingeben.";},1400+seq.length*180);}
 root.querySelector("#go").onclick=()=>{round=0;next();};
});
const reaction=make("reaction","Reaktionstest","REAKTION","⚡","#493b2c","Tippe erst, wenn das Feld grün wird.",(root,{finish})=>{
 shell(root,"Reaktionstest","Warte auf Grün und tippe so schnell du kannst.",'<button class="reaction-box" id="box">Start drücken</button><p class="game-status" id="st">Bereit?</p><button class="primary" id="go">Start</button>');
 let phase="idle",timer=0,start=0,box=root.querySelector("#box"),st=root.querySelector("#st");
 root.querySelector("#go").onclick=()=>{clearTimeout(timer);phase="wait";box.className="reaction-box ready";box.textContent="Warte …";timer=setTimeout(()=>{phase="go";start=performance.now();box.className="reaction-box go";box.textContent="JETZT!";},1000+Math.random()*2500);};
 box.onclick=()=>{if(phase==="wait"){clearTimeout(timer);phase="idle";st.textContent="Zu früh!";box.textContent="Nochmal versuchen";box.className="reaction-box";}else if(phase==="go"){const ms=Math.round(performance.now()-start);phase="idle";box.className="reaction-box";box.textContent=ms+" ms";st.textContent="Deine Reaktionszeit";finish(Math.max(1,1000-ms));}};
});
const math=make("math","Kopfrechnen","KONZENTRATION","➗","#24483f","45 Sekunden Kopfrechnen.",(root,{finish})=>{
 shell(root,"Kopfrechnen","Löse so viele Aufgaben wie möglich in 45 Sekunden.",'<div class="scoreline">Zeit <b id="time">45</b> · Punkte <b id="score">0</b></div><h2 id="q">Bereit?</h2><input class="answer-input" id="ans" type="number" inputmode="numeric" placeholder="Ergebnis"><p class="game-status" id="st"></p><button class="primary" id="go">Start</button>');
 let active=false,left=45,score=0,correct=0,timer=0,ans=root.querySelector("#ans"),q=root.querySelector("#q"),st=root.querySelector("#st");
 const ask=()=>{const a=2+Math.floor(Math.random()*15),b=2+Math.floor(Math.random()*12),mul=Math.random()<.5;correct=mul?a*b:a+b;q.textContent=a+(mul?" × ":" + ")+b+" = ?";ans.value="";};
 const submit=()=>{if(!active||ans.value==="")return;if(Number(ans.value)===correct){score++;root.querySelector("#score").textContent=score;st.textContent="Richtig!";ask();}};
 ans.addEventListener("keydown",e=>{if(e.key==="Enter")submit();});
 root.querySelector("#go").onclick=()=>{clearInterval(timer);active=true;left=45;score=0;root.querySelector("#time").textContent=45;root.querySelector("#score").textContent=0;ask();timer=setInterval(()=>{left--;root.querySelector("#time").textContent=left;if(left<=0){clearInterval(timer);active=false;q.textContent=score+" Punkte";finish(score);}},1000);};
});
const pattern=make("pattern","Muster merken","MUSTER","🟪","#3d3158","Merke dir die leuchtenden Felder.",(root,{finish})=>{
 shell(root,"Muster merken","Wiederhole die aufleuchtenden Felder.",'<div class="pattern-grid">'+Array.from({length:9},(_,i)=>'<button class="pattern-cell" data-i="'+i+'"></button>').join("")+'</div><p class="game-status" id="st">Drücke Start.</p><button class="primary" id="go">Start</button>');
 let seq=[],pos=0,round=0,phase="idle",cells=[...root.querySelectorAll(".pattern-cell")],st=root.querySelector("#st");
 const light=i=>{cells[i].classList.add("lit");setTimeout(()=>cells[i].classList.remove("lit"),350);};
 const next=()=>{round++;seq.push(Math.floor(Math.random()*9));phase="show";seq.forEach((v,n)=>setTimeout(()=>light(v),400+n*500));setTimeout(()=>{phase="input";pos=0;st.textContent="Jetzt du!";},400+seq.length*500);};
 root.querySelector("#go").onclick=()=>{seq=[];round=0;next();};
 cells.forEach(c=>c.onclick=()=>{if(phase!=="input")return;const i=Number(c.dataset.i);if(seq[pos]!==i){phase="over";st.textContent="Vorbei – "+round+" Runden";finish(round);}else if(++pos===seq.length){phase="wait";st.textContent="Richtig!";setTimeout(next,600);}});
});
const sliding=make("sliding","Schiebepuzzle","LOGIK","🧩","#34465a","Sortiere die Zahlen von 1 bis 8.",(root,{finish})=>{
 shell(root,"Schiebepuzzle","Verschiebe die Zahlen in die richtige Reihenfolge.",'<div class="scoreline">Züge <b id="moves">0</b></div><div class="slide-grid" id="board"></div><p class="game-status" id="st">Los geht’s!</p><button class="primary" id="go">Neues Puzzle</button>');
 let arr=[],moves=0,board=root.querySelector("#board"),st=root.querySelector("#st");
 const near=i=>[i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(n=>n>=0&&n<9);
 const draw=()=>{board.innerHTML=arr.map((v,i)=>'<button class="slide-tile '+(!v?'empty':'')+'" data-i="'+i+'" '+(!v?'disabled':'')+'>'+(v||"")+'</button>').join("");board.querySelectorAll("button").forEach(b=>b.onclick=()=>move(Number(b.dataset.i)));};
 const move=i=>{const z=arr.indexOf(0);if(!near(z).includes(i))return;[arr[z],arr[i]]=[arr[i],arr[z]];moves++;root.querySelector("#moves").textContent=moves;draw();if(arr.every((v,i)=>v===(i+1)%9)){st.textContent="Geschafft in "+moves+" Zügen!";finish(Math.max(1,500-moves));}};
 root.querySelector("#go").onclick=()=>{arr=[1,2,3,4,5,6,7,8,0];for(let n=0;n<120;n++){const z=arr.indexOf(0),opts=near(z),i=opts[Math.floor(Math.random()*opts.length)];[arr[z],arr[i]]=[arr[i],arr[z]];}moves=0;root.querySelector("#moves").textContent=0;draw();st.textContent="Viel Erfolg!";};
 root.querySelector("#go").click();
});
export const games=[simon,numbers,reaction,math,pattern,sliding];