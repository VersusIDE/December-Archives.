(() => {
  const $=id=>document.getElementById(id);
  const grid=$("fileGrid"),layer=$("windowLayer"),previewKey="december-preview",openedKey="december-opened",userKey="december-user",ADMIN_USER="admin_user";
  const isAdminUser=()=>localStorage.getItem(userKey)===ADMIN_USER;
  let preview=isAdminUser()&&localStorage.getItem(previewKey)==="1",z=10,starWindows=0;
  function syncStarTheme(){document.body.classList.toggle("star-theme",starWindows>0);window.ArchiveStars?.sync?.()}
  const opened=new Set(JSON.parse(localStorage.getItem(openedKey)||"[]"));
  const today=()=>new Date();
  const pad=n=>String(n).padStart(2,"0");
  function dateAllowed(f){if(preview&&isAdminUser())return true;const now=today(),d=new Date(f.date+"T00:00:00");return now>=d}
  function fmtDate(s){const d=new Date(s+"T00:00:00");return d.toLocaleDateString("fr-FR",{day:"2-digit",month:"short"}).toUpperCase()}
  function renderGrid(){
    grid.innerHTML="";
    window.ARCHIVE_FILES.forEach(f=>{
      const b=document.createElement("button"),locked=!dateAllowed(f),name=locked?"???":f.title;
      b.className="file-icon"+(locked?" locked":"");b.disabled=locked;
      b.innerHTML=`<span class="file-glyph">${f.glyph}</span><span class="file-name">${name}</span><span class="file-date">${locked?"LOCKED":opened.has(f.id)?"✓ READ":fmtDate(f.date)}</span>`;
      b.title=locked?`Available ${fmtDate(f.date)}`:`Open ${f.title}`;b.addEventListener("click",()=>openFile(f));grid.appendChild(b);
    });
    $("dateLabel").textContent=`${opened.size}/24 FILES OPENED`;
    const admin=isAdminUser(),btn=$("previewButton");
    btn.hidden=!admin;
    btn.innerHTML=`<span>◉</span> PREVIEW: ${preview&&admin?"ON":"OFF"}`;
    window.ArchiveCompanions?.refresh();
  }
  const STAR_KINDS=new Set(["space","galaxy","moon","earth","cosmos","orbits","milkyway"]);
  function openWindow(title,content,wide=false,fileKind=""){
    const win=document.createElement("section");win.className="app-window"+(wide?" wide":"");win.style.zIndex=++z;
    win.innerHTML=`<div class="window-bar"><span>W.I.R.E.D. // ${title}</span><button class="window-close" aria-label="Close window">×</button></div><div class="window-content">${content}</div>`;
    layer.appendChild(win);
    // Star-themed artistic direction (ref-counted: closing one star window
    // must not remove the theme while another one is still open).
    const isStar=STAR_KINDS.has(fileKind);
    if(isStar){win.dataset.star="1";starWindows++;syncStarTheme()}
    win.querySelector(".window-close").onclick=()=>{if(win.dataset.star){win.dataset.star="";starWindows=Math.max(0,starWindows-1);syncStarTheme()}win.remove();if(fileKind==="poem"||fileKind==="lovegamble"){window.ArchiveAudio.stopTrack()}};
    win.addEventListener("pointerdown",()=>win.style.zIndex=++z);
    const bar=win.querySelector(".window-bar");let drag=null;
    bar.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;const r=win.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};bar.setPointerCapture(e.pointerId)});
    bar.addEventListener("pointermove",e=>{if(!drag)return;const x=Math.max(0,Math.min(innerWidth-win.offsetWidth,e.clientX-drag.x)),y=Math.max(0,Math.min(innerHeight-80,e.clientY-drag.y));win.style.left=x+"px";win.style.top=y+"px";win.style.transform="none"});
    bar.addEventListener("pointerup",()=>drag=null);bar.addEventListener("pointercancel",()=>drag=null);
    return win;
  }
  let countdownLocked=false,lastFileRunning=false;
  function animateCountdownToZero(done){
    const el=$("countdownDays"),title=$("countdownTitle");
    countdownLocked=true;
    if(!el){done&&done();return}
    if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.textContent="0 jour";done&&done();return}
    el.textContent="1 jour";
    el.classList.remove("countdown-done","countdown-final");
    el.classList.add("countdown-roll");
    title?.classList.add("countdown-pulse");
    window.ArchiveAudio?.sfx?.("click");
    setTimeout(()=>{el.textContent="0 jour";el.classList.remove("countdown-roll");el.classList.add("countdown-final");window.ArchiveAudio?.sfx?.("chime")},900);
    setTimeout(()=>title?.classList.remove("countdown-pulse"),1700);
    setTimeout(()=>{el.classList.remove("countdown-final");el.classList.add("countdown-done");done&&done()},2100);
  }
  function revealLastFile(f){
    lastFileRunning=true;
    animateCountdownToZero(()=>{
      window.ArchivePaper.ritual(()=>{
        const content=window.ArchiveGames.render(f);
        const win=openWindow(`${pad(f.id)} / ${f.title}`,content,false,f.kind);
        opened.add(f.id);localStorage.setItem(openedKey,JSON.stringify([...opened]));renderGrid();
        window.ArchiveGames.init(win,f);
        window.ArchiveEnvelope.open(()=>{
          lastFileRunning=false;
          const vLine=window.ArchiveV?.line?.(f.id);if(vLine)window.ArchiveV.say(vLine);
        });
      });
    });
  }
  function openFile(f){
    if(!dateAllowed(f)){toast("FILE LOCKED // WAIT FOR ITS DATE");return}
    if(f.id===24){
      if(lastFileRunning)return;
      window.ArchiveAudio.sfx("open");if(f.kind!=="asmr")window.ArchiveAudio.scene(f.kind);
      revealLastFile(f);
      return;
    }
    window.ArchiveAudio.sfx("open");if(f.kind!=="asmr")window.ArchiveAudio.scene(f.kind);
    opened.add(f.id);localStorage.setItem(openedKey,JSON.stringify([...opened]));renderGrid();
    const content=window.ArchiveGames.render(f),win=openWindow(`${pad(f.id)} / ${f.title}`,content,["backrooms","token","cosmos","moon","galaxy","space","earth","orbits","milkyway"].includes(f.kind),f.kind);
    window.ArchiveGames.init(win,f);
    const vLine=window.ArchiveV?.line?.(f.id);if(vLine)window.ArchiveV.say(vLine);
  }
  function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),1800)}
  function info(){openWindow("ABOUT",`<h2>The calendar countdown</h2><p>Une archive personnelle, construite comme un vieux bureau connecté au W.I.R.E.D.</p><p>Ouvre un fichier chaque jour. Certains contiennent des mini-jeux, d'autres des souvenirs, des sons ou des messages.</p><p class="micro">PROGRESS IS STORED LOCALLY ON THIS DEVICE.</p>`)}
  function resetArchive(){
    opened.clear();localStorage.removeItem(openedKey);
    window.dispatchEvent(new Event("december:cosmos-reset"));
    localStorage.removeItem("december-cosmos-v2");localStorage.removeItem("december-cosmos-stars");localStorage.removeItem("december-cosmos-hint");
    renderGrid();
    if(isAdminUser()){window.ArchivePaper?.reset?.();toast("PREVIEW RESET // BASE DIRECTION RESTORED")}else{toast("LOCAL PROGRESS RESET")}
  }
  function progress(){
    const n=opened.size;
    const win=openWindow("PROGRESS",`<h2>ARCHIVE STATUS</h2><p>${n} / 24 fichiers consultés.</p><div class="progress-track"><span style="width:${n/24*100}%"></span></div><p class="micro">${Math.round(n/24*100)}% COMPLETE</p><button id="resetProgress">RESET LOCAL PROGRESS</button><div class="reset-confirm" id="resetConfirm" hidden role="alert"><p class="micro">CETTE ACTION EFFACE LA PROGRESSION ET LE CIEL DU JOUR 10.</p><div class="reset-confirm-actions"><button type="button" id="resetConfirmYes">TOUT EFFACER</button><button type="button" id="resetConfirmNo">ANNULER</button></div></div>`);
    const trigger=win.querySelector("#resetProgress"),confirm=win.querySelector("#resetConfirm");
    const confirmYes=win.querySelector("#resetConfirmYes"),confirmNo=win.querySelector("#resetConfirmNo");
    trigger.onclick=()=>{trigger.hidden=true;confirm.hidden=false;confirmYes.focus()};
    confirmNo.onclick=()=>{confirm.hidden=true;trigger.hidden=false;trigger.focus()};
    confirmYes.onclick=()=>{resetArchive();win.remove()};
  }
  $("aboutButton").onclick=info;$("progressButton").onclick=progress;
  $("previewButton").onclick=()=>{if(!isAdminUser())return;preview=!preview;localStorage.setItem(previewKey,preview?"1":"0");renderGrid();toast(preview?"PREVIEW MODE ENABLED":"PREVIEW MODE DISABLED")};
  $("audioButton").onclick=()=>{window.ArchiveAudio.setEnabled(!window.ArchiveAudio.enabled);toast(window.ArchiveAudio.enabled?"AUDIO ENABLED":"AUDIO DISABLED")};
  $("enterButton").onclick=()=>{
    $("bootInitStep").classList.add("boot-init-hidden");
    $("bootNameStep").classList.remove("hidden");
    const saved=localStorage.getItem(userKey)||"";
    const input=$("visitorNameInput");
    if(saved)input.value=saved;
    setTimeout(()=>input.focus(),40);
  };
  const savedUser=localStorage.getItem(userKey);
  if(savedUser)$("userNameLabel").textContent=savedUser.toUpperCase();
  $("bootNameStep").onsubmit=e=>{
    e.preventDefault();
    const raw=$("visitorNameInput").value.trim();
    if(raw){
      localStorage.setItem(userKey,raw);
      $("userNameLabel").textContent=raw.toUpperCase();
    }else{
      localStorage.removeItem(userKey);
      $("userNameLabel").textContent="UNKNOWN VISITOR";
    }
    if(isAdminUser()){
      preview=localStorage.getItem(previewKey)==="1";
    }else{
      preview=false;
      localStorage.removeItem(previewKey);
    }
    renderGrid();
    window.ArchiveAudio.sfx("open");
    $("bootOverlay").classList.add("hidden");
  };
  function getDaysUntilChristmas(now=today()){
    const startOfToday=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    let christmas=new Date(now.getFullYear(),11,25);
    if(startOfToday>christmas)christmas=new Date(now.getFullYear()+1,11,25);
    return Math.round((christmas-startOfToday)/86400000);
  }
  function updateCountdown(now=today()){
    const el=$("countdownDays");
    if(!el||countdownLocked)return;
    const days=opened.has(24)?0:getDaysUntilChristmas(now);
    const label=`${days} ${days<=1?"jour":"jours"}`;
    if(el.textContent!==label)el.textContent=label;
  }
  function clock(){const d=today();$("clock").textContent=`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;updateCountdown(d)}
  setInterval(clock,1000);clock();renderGrid();
  // Keyboard shortcut: Escape closes the topmost open window.
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){const wins=[...layer.querySelectorAll(".app-window")].sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex));const top=wins[0];if(top){if(top.dataset.star){top.dataset.star="";starWindows=Math.max(0,starWindows-1);syncStarTheme()}top.remove();if(top.querySelector(".poem-container")){window.ArchiveAudio.stopTrack()}}}});
  // Enable audio by default on archive enter
  $("enterButton").addEventListener("click",()=>{setTimeout(()=>{if(!window.ArchiveAudio.enabled){window.ArchiveAudio.setEnabled(true)}},200)},{once:true});
})();