import { supabase, isConfigured } from "./supabase.js";
import { games } from "./games/registry.js?v=73";

// Google-Login direkt verbinden. Dieses Modul wird wegen des Supabase-Imports
// möglicherweise erst NACH DOMContentLoaded ausgeführt; daher keinen
// DOMContentLoaded-Listener verwenden.
const googleButton=document.querySelector("#cloudGoogle");
if(googleButton){
 googleButton.addEventListener("click",async()=>{
  const status=document.querySelector("#cloudStatus");
  googleButton.disabled=true;
  if(status)status.textContent="Google-Anmeldung wird vorbereitet …";
  try{
   if(!supabase)throw new Error("Supabase ist nicht konfiguriert.");
   const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:"https://cmanwnd.github.io/denksport-launcher/"}});
   if(error)throw error;
   if(status)status.textContent="Weiterleitung zu Google …";
  }catch(error){
   if(status)status.textContent="Google-Login-Fehler: "+(error?.message||String(error));
   googleButton.disabled=false;
  }
 });
}else{
 console.error("Google-Login-Button #cloudGoogle nicht gefunden.");
}
const $=s=>document.querySelector(s),home=$("#homeView"),gameView=$("#gameView"),grid=$("#gameGrid"),mount=$("#gameMount");
let accountEntryRequired=false;
function setAccountMode(mode){$("#accountChoice").classList.add("hidden");$("#accountLogged").classList.add("hidden");$("#accountForm").classList.remove("hidden");$("#accountFormTitle").textContent=mode==="register"?"Konto erstellen":"Einloggen";$("#cloudUsername").classList.toggle("hidden",mode!=="register");$("#cloudLogin").classList.toggle("hidden",mode!=="login");$("#cloudRegister").classList.toggle("hidden",mode!=="register");$("#cloudStatus").textContent=mode==="register"?"Erstelle dein kostenloses Konto.":"Melde dich mit deinem Konto an.";}
function showAccountModal(mode="choice",required=false){if(required)accountEntryRequired=true;$("#accountModal").classList.remove("hidden");$("#accountClose").classList.toggle("hidden",accountEntryRequired);if(cloudUser){$("#accountChoice").classList.add("hidden");$("#accountForm").classList.add("hidden");$("#accountLogged").classList.remove("hidden");$("#cloudLoggedStatus").textContent="Angemeldet als "+cloudUser.email+" · Dein Spielstand wird synchronisiert.";}else if(mode==="login"||mode==="register")setAccountMode(mode);else{$("#accountChoice").classList.remove("hidden");$("#accountForm").classList.add("hidden");$("#accountLogged").classList.add("hidden");}}
function closeAccountModal(){if(accountEntryRequired&&!cloudUser)return;$("#accountModal").classList.add("hidden");}
function chooseGuest(){localStorage.setItem("denkspiel_entry_choice","guest");accountEntryRequired=false;$("#accountModal").classList.add("hidden");}
let sound=localStorage.getItem("denkspiel_sound")!=="off",activeCategory="Alle",gameSearch="",dailyMode=false,activeChallenge=null,activeGameCleanup=null;
const get=k=>Number(localStorage.getItem("denkspiel_"+k)||0),set=(k,v)=>localStorage.setItem("denkspiel_"+k,v);
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
const categories=["Alle",...new Set(games.map(g=>g.category))];
const challenges=[
 {id:"memory-profi",title:"Memory-Profi",game:"simon",level:2,target:8,desc:"Erreiche mindestens Runde 8.",reward:100,icon:"🎨"},
 {id:"zahlenmeister",title:"Zahlenmeister",game:"numbers",level:2,target:6,desc:"Schaffe mindestens 6 Zahlenfolgen.",reward:100,icon:"🔢"},
 {id:"reaktionsblitz",title:"Reaktionsblitz",game:"reaction",level:3,target:500,desc:"Erreiche mindestens 500 Reaktionspunkte.",reward:100,icon:"⚡"},
 {id:"rechenkönig",title:"Rechenkönig",game:"math",level:3,target:15,desc:"Löse mindestens 15 Aufgaben in einer Runde.",reward:150,icon:"➗"},
 {id:"musterprofi",title:"Musterprofi",game:"pattern",level:4,target:8,desc:"Schaffe mindestens 8 Musterrunden.",reward:150,icon:"🟪"},
 {id:"puzzle-champion",title:"Puzzle-Champion",game:"sliding",level:5,target:400,desc:"Löse das Puzzle mit mindestens 400 Punkten.",reward:200,icon:"🧩"}
];
const badges=[
 {id:"first",icon:"🌱",name:"Erster Schritt",desc:"Schließe dein erstes Spiel ab.",test:()=>get("played")>=1},
 {id:"five",icon:"🎮",name:"Spieltrieb",desc:"Schließe 5 Spiele ab.",test:()=>get("played")>=5},
 {id:"ten",icon:"🔥",name:"Dauerbrenner",desc:"Schließe 10 Spiele ab.",test:()=>get("played")>=10},
 {id:"points",icon:"⭐",name:"Punktejäger",desc:"Sammle 1.000 Gesamtpunkte.",test:()=>get("total_points")>=1000},
 {id:"collector",icon:"🧩",name:"Spiele-Sammler",desc:"Spiele alle verfügbaren Spiele mindestens einmal.",test:()=>games.every(g=>get("played_"+g.id)>=1)},
 {id:"daily",icon:"📅",name:"Tagesstarter",desc:"Schließe eine Tageschallenge ab.",test:()=>get("daily_count")>=1},
 {id:"level5",icon:"🏅",name:"Aufsteiger",desc:"Erreiche Level 5.",test:()=>levelInfo().level>=5}
];
function levelInfo(){const xp=get("xp"),level=Math.floor(xp/500)+1,within=xp%500;return {xp,level,within,next:500};}
const dailyIndex=()=>{const d=new Date(),start=new Date(d.getFullYear(),0,0);return Math.floor((d-start)/86400000)%games.length;};
const dailyGame=()=>games[dailyIndex()];
function renderFilters(){const el=$("#categoryFilters");el.innerHTML=categories.map(c=>'<button class="filter-chip '+(c===activeCategory?'active':'')+'" data-category="'+c+'">'+c+'</button>').join("");}
function recentGames(){try{return JSON.parse(localStorage.getItem("denkspiel_recent")||"[]")}catch{return [];}}
function renderRecent(){const el=$("#recentGames");if(!el)return;const ids=recentGames().filter(id=>games.some(g=>g.id===id)).slice(0,5);el.innerHTML=ids.length?'<div class="recent-title">ZULETZT GESPIELT</div>'+ids.map(id=>{const g=games.find(x=>x.id===id);return '<button class="recent-chip" data-recent-game="'+g.id+'">'+g.icon+' <span>'+g.title+'</span> ↗</button>';}).join(""):"";}
function renderProfile(){
 const info=levelInfo(),name=localStorage.getItem("denkspiel_profile_name")||"Spieler";
 $("#profileName").textContent=name;$("#levelLabel").textContent="Level "+info.level+" · "+(info.level>=10?"Gehirnlegende":info.level>=7?"Taktik-Ass":info.level>=5?"Denkprofi":info.level>=3?"Kopffuchs":"Anfänger");
 $("#xpLabel").textContent=info.within+" / 500 XP";$("#xpFill").style.width=(info.within/5)+"%";
 const unlocked=badges.filter(b=>b.test());$("#badgeCount").textContent=unlocked.length;$("#badgeSummary").textContent=unlocked.length+" von "+badges.length+" freigeschaltet";
 $("#badgeGrid").innerHTML=badges.map(b=>{const ok=b.test();return '<div class="badge-item '+(ok?"earned":"locked")+'"><span class="badge-icon">'+(ok?b.icon:"🔒")+'</span><div><strong>'+b.name+'</strong><small>'+b.desc+'</small></div></div>';}).join("");
 const completed=challenges.filter(c=>localStorage.getItem("denkspiel_challenge_"+c.id)==="1").length;
 $("#challengeCount").textContent=completed;$("#profileStreak").textContent=get("daily_count");
 $("#challengeGrid").innerHTML=challenges.map(c=>{const open=info.level>=c.level,done=localStorage.getItem("denkspiel_challenge_"+c.id)==="1",g=games.find(x=>x.id===c.game);return '<article class="challenge-card '+(!open?"locked":"")+'"><div class="challenge-icon">'+(open?c.icon:"🔒")+'</div><div class="challenge-info"><strong>'+c.title+'</strong><small>'+c.desc+'</small><span>Freischaltung: Level '+c.level+' · Belohnung: '+c.reward+' Punkte</span></div><button class="challenge-btn" data-challenge="'+c.id+'" '+(!open||done?"disabled":"")+'>'+(done?"✓ Geschafft":open?"Starten":"Gesperrt")+'</button></article>';}).join("");
}
function render(){
 const q=gameSearch.trim().toLocaleLowerCase("de");const shown=games.filter(g=>(activeCategory==="Alle"||g.category===activeCategory)&&(!q||(g.title+" "+g.description+" "+g.category).toLocaleLowerCase("de").includes(q)));
 const groups=[...new Set(shown.map(g=>g.category))];
 grid.innerHTML=shown.length?groups.map(category=>'<section class="game-group"><h3 class="game-group-title">'+category+'</h3><div class="game-group-grid">'+shown.filter(g=>g.category===category).map(g=>'<button class="game-card" data-game="'+g.id+'" style="--tint:'+g.tint+'"><div class="game-icon">'+g.icon+'</div><h3>'+g.title+'</h3><p>'+g.description+'</p><div class="card-bottom"><span>JETZT SPIELEN ↗</span><span class="card-best">★ '+(get("best_"+g.id)||"–")+'</span></div></button>').join("")+'</div></section>').join(""):'<p class="empty-games">Keine passenden Spiele gefunden. Ändere deinen Suchbegriff oder Genre-Filter.</p>';
 $("#gameCount").textContent=shown.length+" / "+games.length+" SPIELE";$("#availableCount").textContent=games.length;$("#playedCount").textContent=get("played");
 $("#totalPlayed").textContent=get("played")+" Runden";$("#bestCount").textContent=games.filter(g=>get("best_"+g.id)>0).length;
 $("#totalPoints").textContent=get("total_points").toLocaleString("de-DE");
 const dg=dailyGame(),done=localStorage.getItem("denkspiel_daily_"+today())==="1";
 $("#dailyTitle").textContent=dg.title+" wartet auf dich";$("#dailyText").textContent="Heute ist "+dg.category+" gefragt. Spiele die Tageschallenge und sichere dir "+(done?"heute keine weiteren Tagesbonus-Punkte":"50 Extrapunkte")+"!";
 $("#dailyStatus").textContent=done?"✓ Heute bereits abgeschlossen":"Noch nicht gespielt";$("#dailyBtn").textContent=done?"Nochmal spielen ↗":"Challenge starten ↗";
 renderProfile();renderRecent();
}
function openGame(id,mode=null){
 const g=games.find(x=>x.id===id);if(!g)return;const recent=recentGames().filter(x=>x!==id);recent.unshift(id);localStorage.setItem("denkspiel_recent",JSON.stringify(recent.slice(0,5)));dailyMode=mode==="daily";activeChallenge=mode&&mode!=="daily"?challenges.find(c=>c.id===mode):null;
 home.classList.add("hidden");gameView.classList.remove("hidden");$("#gameTag").textContent=g.category;mount.innerHTML="";
 let scoredRounds=0;
 activeGameCleanup=g.mount(mount,{finish:rawScore=>{
  scoredRounds++;
  const factor={easy:.8,normal:1,hard:1.5}[$("#difficulty").value]||1;
  const oldLevel=levelInfo().level;
  let points=Math.max(0,Math.round(Number(rawScore||0)*factor)),bonus=0;
  if(dailyMode&&localStorage.getItem("denkspiel_daily_"+today())!=="1"){bonus+=50;localStorage.setItem("denkspiel_daily_"+today(),"1");set("daily_count",get("daily_count")+1);}
  if(activeChallenge&&Number(rawScore)>=activeChallenge.target&&localStorage.getItem("denkspiel_challenge_"+activeChallenge.id)!=="1"){
   bonus+=activeChallenge.reward;localStorage.setItem("denkspiel_challenge_"+activeChallenge.id,"1");
  }
  points+=bonus;const xpEarned=Math.max(10,Math.round(points*.5));
  set("played",get("played")+1);set("played_"+id,get("played_"+id)+1);
  set("total_points",get("total_points")+points);set("xp",get("xp")+xpEarned);
  if(points>get("best_"+id))set("best_"+id,points);
  render();queueCloudRun(id,points,xpEarned);const newLevel=levelInfo().level;
  const result=document.createElement("p");result.className="result-points";
  result.textContent="Runde "+scoredRounds+": +"+points.toLocaleString("de-DE")+" Punkte · +"+xpEarned+" XP"+(bonus?" · Bonus: "+bonus+" Punkte":"")+(newLevel>oldLevel?" · LEVELAUFSTIEG! Level "+newLevel:"");
  result.id="roundResult";
  const gameShell=mount.querySelector(".game-shell");const previous=gameShell?.querySelector("#roundResult");if(previous)previous.replaceWith(result);else gameShell?.appendChild(result);
 },sound:()=>sound,difficulty:$("#difficulty").value});
 window.scrollTo(0,0);
}
function homePage(){if(typeof activeGameCleanup==="function"){activeGameCleanup();activeGameCleanup=null;}mount.innerHTML="";gameView.classList.add("hidden");home.classList.remove("hidden");render();window.scrollTo(0,0);}
grid.addEventListener("click",e=>{const b=e.target.closest("[data-game]");if(b)openGame(b.dataset.game);});
$("#categoryFilters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;renderFilters();render();});
$("#gameSearch").addEventListener("input",e=>{gameSearch=e.target.value;render();});
const searchControl=$("#searchControl"),searchToggle=$("#toggleGameSearch"),searchInput=$("#gameSearch");
searchToggle.addEventListener("click",()=>{const open=searchInput.hidden;searchInput.hidden=!open;searchControl.classList.toggle("expanded",open);searchToggle.setAttribute("aria-expanded",String(open));searchToggle.setAttribute("aria-label",open?"Spielsuche schließen":"Spielsuche öffnen");if(open)searchInput.focus();});
searchInput.addEventListener("keydown",e=>{if(e.key==="Escape"){searchInput.value="";gameSearch="";render();searchInput.hidden=true;searchControl.classList.remove("expanded");searchToggle.setAttribute("aria-expanded","false");searchToggle.setAttribute("aria-label","Spielsuche öffnen");searchToggle.focus();}});
$("#recentGames").addEventListener("click",e=>{const b=e.target.closest("[data-recent-game]");if(b)openGame(b.dataset.recentGame);});
$("#difficulty").value=localStorage.getItem("denkspiel_difficulty")||"normal";$("#difficulty").addEventListener("change",e=>localStorage.setItem("denkspiel_difficulty",e.target.value));
$("#challengeGrid").addEventListener("click",e=>{const b=e.target.closest("[data-challenge]");if(!b||b.disabled)return;const c=challenges.find(x=>x.id===b.dataset.challenge);if(c)openGame(c.game,c.id);});
$("#dailyBtn").onclick=()=>openGame(dailyGame().id,"daily");$("#backBtn").onclick=homePage;
$("#editName").onclick=async()=>{const current=localStorage.getItem("denkspiel_profile_name")||"Spieler";const next=prompt("Wie möchtest du im DenkSport heißen?",current);if(next!==null){const clean=next.trim().slice(0,22);if(clean){localStorage.setItem("denkspiel_profile_name",clean);renderProfile();if(cloudUser){const {error}=await supabase.from("profiles").update({username:clean}).eq("id",cloudUser.id);if(error)cloudStatus("Name lokal geändert, Cloud-Speicherung fehlgeschlagen: "+error.message);else{cloudStatus("Spielername gespeichert.");await loadLeaderboard();}}}}};
$("#soundToggle").textContent=sound?"🔊":"🔇";$("#soundToggle").onclick=()=>{sound=!sound;localStorage.setItem("denkspiel_sound",sound?"on":"off");$("#soundToggle").textContent=sound?"🔊":"🔇"};
$("#accountButton").onclick=()=>showAccountModal(cloudUser?"logged":"choice");$("#accountClose").onclick=closeAccountModal;$("#chooseLogin").onclick=()=>setAccountMode("login");$("#chooseRegister").onclick=()=>setAccountMode("register");$("#chooseGuest").onclick=chooseGuest;$("#accountBack").onclick=()=>showAccountModal("choice");
renderFilters();render();
setupCloud();
if("serviceWorker"in navigator&&location.protocol.startsWith("http")){
 let refreshing=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{
  if(!refreshing){refreshing=true;location.reload();}
 });
 navigator.serviceWorker.register("./sw.js?v=73",{updateViaCache:"none"}).then(reg=>{
  reg.update().catch(()=>{});
  if(reg.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"});
  reg.addEventListener("updatefound",()=>{
   const worker=reg.installing;
   if(!worker)return;
   worker.addEventListener("statechange",()=>{
    if(worker.state==="installed"&&navigator.serviceWorker.controller&&reg.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"});
   });
  });
 }).catch(()=>{});
 }


/* Cloud account + leaderboard */
let cloudUser=null;
const pendingKey="denkspiel_pending_runs";
const pendingRuns=()=>{try{return JSON.parse(localStorage.getItem(pendingKey)||"[]")}catch{return []}};
function savePending(list){localStorage.setItem(pendingKey,JSON.stringify(list));}
function cloudStatus(message){const el=$("#cloudStatus");if(el)el.textContent=message;}
function setCloudLoggedIn(user){cloudUser=user;$("#accountChoice").classList.toggle("hidden",!!user);$("#accountForm").classList.add("hidden");$("#accountLogged").classList.toggle("hidden",!user);if(user)$("#cloudLoggedStatus").textContent="Angemeldet als "+user.email+" · Synchronisierung aktiv";}
async function syncPendingRuns(){if(!cloudUser)return;let queue=pendingRuns();if(!queue.length)return;const sent=[];for(const run of queue){const {error}=await supabase.from("game_runs").insert({id:run.id,user_id:cloudUser.id,game_id:run.game_id,points:run.points,xp:run.xp});if(!error||error.code==="23505")sent.push(run.id);else{cloudStatus("Synchronisierung wartet: "+error.message);break;}}savePending(queue.filter(r=>!sent.includes(r.id)));}
async function queueCloudRun(gameId,points,xp){const run={id:crypto.randomUUID(),game_id:gameId,points,xp};const q=pendingRuns();q.push(run);savePending(q);if(cloudUser){await syncPendingRuns();await loadCloudProfile();await loadLeaderboard();}}
async function loadCloudProfile(){if(!cloudUser)return;const {data,error}=await supabase.from("profiles").select("username,total_points,xp,played").eq("id",cloudUser.id).maybeSingle();if(error){console.error("DenkSport profile API error",error);cloudStatus("Profil konnte nicht geladen werden: "+error.message+" · Code: "+(error.code||"unbekannt"));return;}if(!data){cloudStatus("Cloud-Profil fehlt. Bitte SQL-Aktualisierung ausführen (siehe Hinweis zur Bestenliste).");return;}set("total_points",Math.max(get("total_points"),Number(data.total_points||0)));set("xp",Math.max(get("xp"),Number(data.xp||0)));set("played",Math.max(get("played"),Number(data.played||0)));if(data.username)localStorage.setItem("denkspiel_profile_name",data.username);render();cloudStatus("Angemeldet als "+cloudUser.email+" · Fortschritt synchronisiert");}
async function loadLeaderboard(){if(!isConfigured)return;const el=$("#leaderboardList");const [topResult,newResult]=await Promise.all([supabase.from("profiles").select("id,username,total_points,xp,created_at").order("total_points",{ascending:false}).limit(10),supabase.from("profiles").select("id,username,total_points,xp,created_at").order("created_at",{ascending:false}).limit(5)]);const error=topResult.error||newResult.error;if(error){el.textContent="Bestenliste nicht verfügbar: "+error.message;return;}const combined=[...(topResult.data||[]),...(newResult.data||[])];const unique=[...new Map(combined.map(p=>[p.id,p])).values()].sort((a,b)=>Number(b.total_points||0)-Number(a.total_points||0));if(!unique.length){el.textContent="Noch keine Spieler in der Bestenliste.";return;}el.innerHTML=unique.map((p,i)=>'<div class="leader-row"><span class="leader-rank">'+(i+1)+'</span><strong>'+escapeCloudText(p.username||"Spieler")+'</strong><span>'+Number(p.total_points||0).toLocaleString("de-DE")+' Pkt.</span><small>Level '+(Math.floor(Number(p.xp||0)/500)+1)+'</small></div>').join("");}
function escapeCloudText(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function activateCloudSession(user){setCloudLoggedIn(user);if(!user)return;localStorage.setItem("denkspiel_entry_choice","account");accountEntryRequired=false;const {data:existing,error:profileError}=await supabase.from("profiles").select("username,legacy_imported_at").eq("id",user.id).maybeSingle();if(profileError){cloudStatus("Cloud-Profil konnte nicht geprüft werden: "+profileError.message);return;}const metadata=user.user_metadata||{};const localName=(localStorage.getItem("denkspiel_profile_name")||"").trim();const metadataName=String(metadata.username||metadata.full_name||metadata.name||"").trim();const chosenName=String(existing?.username&&existing.username!=="Spieler"?existing.username:metadataName||((localName&&localName!=="Spieler")?localName:"Spieler")).slice(0,22);const q=pendingRuns();const pendingPoints=q.reduce((n,r)=>n+Number(r.points||0),0),pendingXp=q.reduce((n,r)=>n+Number(r.xp||0),0),pendingPlayed=q.length;const {error:importError}=await supabase.rpc("import_legacy_progress",{p_username:chosenName,p_total_points:Math.max(0,get("total_points")-pendingPoints),p_xp:Math.max(0,get("xp")-pendingXp),p_played:Math.max(0,get("played")-pendingPlayed)});if(importError){cloudStatus("Cloud-Verbindung: "+importError.message);return;}if(existing&&(!existing.username||existing.username==="Spieler")&&chosenName!=="Spieler"){const {error}=await supabase.from("profiles").update({username:chosenName}).eq("id",user.id);if(error)cloudStatus("Spielername konnte nicht aktualisiert werden: "+error.message);}await syncPendingRuns();await loadCloudProfile();await loadLeaderboard();}
async function setupCloud(){
 if(!isConfigured){
  cloudStatus("Cloud noch nicht verbunden: Anmeldung und Registrierung sind derzeit nicht verfügbar. Du kannst als Gast spielen.");
  $("#cloudLogin").disabled=true;$("#cloudRegister").disabled=true;$("#cloudGoogle").disabled=true;
  if(!localStorage.getItem("denkspiel_entry_choice"))showAccountModal("choice",true);
  return;
 }
 // Supabase-Bestätigungslinks können einen PKCE-Code, einen Token-Hash
 // oder (bei älteren Vorlagen) Tokens im URL-Fragment zurückgeben.
 const params=new URLSearchParams(location.search);
 const hashParams=new URLSearchParams(location.hash.replace(/^#/,""));
 let callbackResult=null;
 try{
  if(params.get("code")){
   cloudStatus("E-Mail-Bestätigung wird verarbeitet …");
   callbackResult=await supabase.auth.exchangeCodeForSession(params.get("code"));
  }else if(params.get("token_hash")){
   cloudStatus("E-Mail-Bestätigung wird verarbeitet …");
   callbackResult=await supabase.auth.verifyOtp({
    token_hash:params.get("token_hash"),
    type:params.get("type")||"signup"
   });
  }else if(hashParams.get("access_token")&&hashParams.get("refresh_token")){
   cloudStatus("E-Mail-Bestätigung wird verarbeitet …");
   callbackResult=await supabase.auth.setSession({
    access_token:hashParams.get("access_token"),
    refresh_token:hashParams.get("refresh_token")
   });
  }
  if(callbackResult?.error){
   cloudStatus("E-Mail-Bestätigung fehlgeschlagen: "+callbackResult.error.message);
  }else if(callbackResult?.data?.session){
   history.replaceState(null,document.title,location.pathname);
   await activateCloudSession(callbackResult.data.session.user);
   cloudStatus("E-Mail bestätigt! Du bist jetzt angemeldet.");
  }
 }catch(err){
  cloudStatus("Fehler bei der E-Mail-Bestätigung: "+(err?.message||String(err)));
 }
 const callbackError=params.get("error_description")||params.get("error");
 if(callbackError)cloudStatus("Supabase meldet: "+callbackError);
 $("#cloudLogin").onclick=async()=>{
  const {data,error}=await supabase.auth.signInWithPassword({email:$("#cloudEmail").value.trim(),password:$("#cloudPassword").value});
  if(error){cloudStatus(error.message);return;}
  await activateCloudSession(data.user);$("#accountModal").classList.add("hidden");
 };
 $("#cloudRegister").onclick=async()=>{
  const username=$("#cloudUsername").value.trim().slice(0,22)||"Spieler";
  const {data,error}=await supabase.auth.signUp({
   email:$("#cloudEmail").value.trim(),
   password:$("#cloudPassword").value,
   options:{data:{username},emailRedirectTo:"https://cmanwnd.github.io/denksport-launcher/"}
  });
  if(error){cloudStatus(error.message);return;}
  if(data.session){await activateCloudSession(data.user);$("#accountModal").classList.add("hidden");}
  else cloudStatus("Registrierung angelegt. Öffne den Link in der Bestätigungs-E-Mail – danach wird dein Konto hier aktiviert.");
 };
 $("#cloudLogout").onclick=async()=>{
  const {error}=await supabase.auth.signOut();if(error){$("#cloudLoggedStatus").textContent="Abmelden fehlgeschlagen: "+error.message;return;}
  setCloudLoggedIn(null);accountEntryRequired=false;$("#accountModal").classList.remove("hidden");showAccountModal("choice");
  $("#cloudStatus").textContent="Du bist abgemeldet. Deine lokalen Spielstände bleiben erhalten.";
 };
 $("#refreshLeaderboard").onclick=loadLeaderboard;
 const {data,error}=await supabase.auth.getSession();
 if(error)cloudStatus("Anmeldestatus konnte nicht geladen werden: "+error.message);
 if(data?.session&&!cloudUser){await activateCloudSession(data.session.user);$("#accountModal").classList.add("hidden");}
 else if(!data?.session){setCloudLoggedIn(null);if(!localStorage.getItem("denkspiel_entry_choice"))showAccountModal("choice",true);}
 await loadLeaderboard();
 // Auf anderen Geräten neu angelegte Konten und aktualisierte Punktestände regelmäßig nachladen.
 window.setInterval(()=>{if(document.visibilityState==="visible")loadLeaderboard();},20000);
}
