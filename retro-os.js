(() => {
 const body=document.getElementById("osBody"), boot=document.getElementById("osBoot"), bootLogo=document.getElementById("bootLogo");
 const appWindow=document.getElementById("appWindow"), title=document.getElementById("windowTitle"), content=document.getElementById("windowContent");
 const startMenu=document.getElementById("startMenu"), startButton=document.getElementById("startButton"), taskRunning=document.getElementById("taskRunning");
 let currentOS="xp";
 const templates={
  computer:{title:"Мой компьютер",html:'<div class="file-grid"><button data-open="games"><span>🎮</span>Игры</button><button data-open="paint"><span>🎨</span>Paint</button><button data-open="notepad"><span>📝</span>Блокнот</button><button data-open="recycle"><span>🗑️</span>Корзина</button></div>'},
  games:{title:"Мои игры",html:'<div class="file-grid"><button><span>💣</span>Сапёр <small>Скоро</small></button><button><span>🃏</span>Косынка <small>Скоро</small></button><button><span>🟦</span>Тетрис <small>Скоро</small></button><button><span>👾</span>Аркады <small>Скоро</small></button></div><p>Каталог ретро-игр будет расширяться.</p>'},
  paint:{title:"Paint",html:'<p>Microsoft Paint — ретро-редактор</p><div class="paint-board">Холст Paint</div><p>Интерактивный редактор можно подключить следующим этапом.</p>'},
  notepad:{title:"Блокнот",html:'<textarea spellcheck="false" placeholder="Начните вводить текст..."></textarea>'},
  recycle:{title:"Корзина",html:'<p>Корзина пуста.</p><p>Здесь можно будет найти секреты и пасхалки.</p>'}
 };
 function openApp(app){const item=templates[app]||templates.computer;title.textContent=item.title;content.innerHTML=item.html;appWindow.hidden=false;startMenu.hidden=true;taskRunning.textContent="▣ "+item.title;content.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openApp(b.dataset.open)));}
 document.querySelectorAll("[data-app]").forEach(b=>b.addEventListener("dblclick",()=>openApp(b.dataset.app)));
 document.querySelectorAll(".start-menu [data-app]").forEach(b=>b.addEventListener("click",()=>openApp(b.dataset.app)));
 startButton.addEventListener("click",()=>startMenu.hidden=!startMenu.hidden);
 document.getElementById("closeWindow").addEventListener("click",()=>{appWindow.hidden=true;taskRunning.textContent="";});
 document.getElementById("minWindow").addEventListener("click",()=>{appWindow.hidden=true;taskRunning.textContent="▣ "+title.textContent;});
 document.getElementById("maxWindow").addEventListener("click",()=>{appWindow.classList.toggle("maximized");const max=appWindow.classList.contains("maximized");appWindow.style.cssText=max?"inset:12px;width:auto;height:auto;transform:none;":" ";});
 document.getElementById("backRoom").addEventListener("click",()=>location.href="index.html");
 function switchOS(os){if(os===currentOS)return;currentOS=os;bootLogo.textContent=os==="xp"?"Microsoft Windows XP":"Starting Windows";boot.classList.add("show");setTimeout(()=>{body.classList.toggle("os-win7",os==="win7");body.classList.toggle("os-xp",os==="xp");document.getElementById("switchXP").classList.toggle("active",os==="xp");document.getElementById("switch7").classList.toggle("active",os==="win7");boot.classList.remove("show");appWindow.hidden=true;startMenu.hidden=true;taskRunning.textContent="";},1250);}
 document.getElementById("switchXP").addEventListener("click",()=>switchOS("xp"));
 document.getElementById("switch7").addEventListener("click",()=>switchOS("win7"));
 document.getElementById("fullScreen").addEventListener("click",async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch(e){}});
 const params=new URLSearchParams(location.search);if(params.get("os")==="win7")switchOS("win7");
 function clock(){const d=new Date();document.getElementById("clock").textContent=d.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});}clock();setInterval(clock,15000);
})();
