import { games } from "./games/registry.js";
const $=s=>document.querySelector(s),home=$("#homeView"),gameView=$("#gameView"),grid=$("#gameGrid"),mount=$("#gameMount");
let sound=true,activeCategory="Alle",dailyMode=false;
const get=k=>Number(localStorage.getItem("denkspiel_"+k)||0),set=(k,v)=>localStorage.setItem("denkspiel_"+k,v);
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const categories=["Alle",...new Set(games.map(g=>g.category))];
const dailyIndex=()=>{const d=new Date();const start=new Date(d.getFullYear(),0,0);const day=Math.floor((d-start)/86400000);return day%games.length;};
const dailyGame=()=>games[dailyIndex()];
function renderFilters(){const el=$("#categoryFilters");el.innerHTML=categories.map(c=>'<button class="filter-chip '+(c===activeCategory?'active':'')+'" data-category="'+c+'">'+c+'</button>').join("");}
function render(){
 const shown=games.filter(g=>activeCategory==="Alle"||g.category===activeCategory);
 grid.innerHTML=shown.map(g=>'<button class="game-card" data-game="'+g.id+'" style="--tint:'+g.tint+'"><div class="game-icon">'+g.icon+'</div><h3>'+g.title+'</h3><p>'+g.description+'</p><div class="card-bottom"><span>JETZT SPIELEN ↗</span><span class="card-best">★ '+(get("best_"+g.id)||"–")+'</span></div></button>').join("");
 $("#gameCount").textContent=shown.length+" / "+games.length+" SPIELE";
 $("#availableCount").textContent=games.length;$("#playedCount").textContent=get("played");
 $("#totalPlayed").textContent=get("played")+" Runden";$("#bestCount").textContent=games.filter(g=>get("best_"+g.id)>0).length;
 $("#totalPoints").textContent=get("total_points").toLocaleString("de-DE");
 const dg=dailyGame(),done=localStorage.getItem("denkspiel_daily_"+today())==="1";
 $("#dailyTitle").textContent=dg.title+" wartet auf dich";
 $("#dailyText").textContent="Heute ist "+dg.category+" gefragt. Spiele die Tageschallenge und sichere dir "+(done?"deinen Tagesbonus erneut nicht":"50 Extrapunkte")+"!";
 $("#dailyStatus").textContent=done?"✓ Heute bereits abgeschlossen":"Noch nicht gespielt";
 $("#dailyBtn").textContent=done?"Nochmal spielen ↗":"Challenge starten ↗";
}
function openGame(id,isDaily=false){
 const g=games.find(x=>x.id===id);if(!g)return;dailyMode=isDaily;
 home.classList.add("hidden");gameView.classList.remove("hidden");$("#gameTag").textContent=g.category;mount.innerHTML="";
 let finished=false;
 g.mount(mount,{finish:rawScore=>{
  if(finished)return;finished=true;
  const factor={easy:.8,normal:1,hard:1.5}[$("#difficulty").value]||1;
  let points=Math.max(0,Math.round(Number(rawScore||0)*factor));
  let bonus=0;
  if(dailyMode&&localStorage.getItem("denkspiel_daily_"+today())!=="1"){bonus=50;localStorage.setItem("denkspiel_daily_"+today(),"1");}
  points+=bonus;
  set("played",get("played")+1);set("total_points",get("total_points")+points);
  if(points>get("best_"+id))set("best_"+id,points);
  render();
  const result=document.createElement("p");result.className="result-points";result.textContent="+"+points.toLocaleString("de-DE")+" Punkte"+(bonus?" (inkl. 50 Tagesbonus)":"");
  mount.querySelector(".game-shell")?.appendChild(result);
 },sound:()=>sound,difficulty:$("#difficulty").value});
 window.scrollTo(0,0);
}
function homePage(){mount.innerHTML="";gameView.classList.add("hidden");home.classList.remove("hidden");render();window.scrollTo(0,0);}
grid.addEventListener("click",e=>{const b=e.target.closest("[data-game]");if(b)openGame(b.dataset.game,false);});
$("#categoryFilters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;renderFilters();render();});
$("#dailyBtn").onclick=()=>openGame(dailyGame().id,true);
$("#backBtn").onclick=homePage;
$("#soundToggle").onclick=()=>{$("#soundToggle").textContent=(sound=!sound)?"🔊":"🔇"};
renderFilters();render();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
