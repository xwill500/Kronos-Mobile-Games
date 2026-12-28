(()=>{
 const startup=document.getElementById('kronos-startup'),menu=document.querySelector('main'),cabinet=document.getElementById('kronos-cabinet');
 const enter=document.getElementById('kronos-enter'),canvas=document.getElementById('kronos-terminal'),previewCanvas=document.getElementById('kha-preview-canvas');
 const gameList=cabinet.querySelector('.kha-games'),bootList=cabinet.querySelector('.kha-boots'),previewBox=cabinet.querySelector('.kha-preview'),heading=cabinet.querySelector('.kha-menu-heading'),status=cabinet.querySelector('.kha-status'),hud=cabinet.querySelector('.kha-hud');
 const original={id:'original',name:'Original',duration:4,ending:'auto',neon:true};
 const engine=window.KronosBoot||{styles:[original],byId:()=>original,choose:()=>original,makeRenderer:()=>null};
 const prefKey='kronos-boot-style',sessionKey='kronos-cabinet-active',restartKey='kronos-boot-confirmed';
 function read(storage,key){try{return window[storage].getItem(key)}catch(_){return null}}
 function write(storage,key,value){try{if(value===null)window[storage].removeItem(key);else window[storage].setItem(key,value);return true}catch(_){return false}}
 function preference(){return engine.byId(read('localStorage',prefKey)||read('sessionStorage',prefKey)||'original')}
 function equip(id){if(!write('localStorage',prefKey,id))write('sessionStorage',prefKey,id)}
 function inCabinet(){return read('sessionStorage',sessionKey)==='1'}
 function saveCabinet(on){write('sessionStorage',sessionKey,on?'1':null)}
 const links=[...menu.querySelectorAll('nav a')],games=links.map(a=>{
  const b=document.createElement('button');b.type='button';b.textContent=a.textContent.trim().toUpperCase();b.dataset.href=a.href;gameList.append(b);return b;
 });
 const boots=engine.styles.map(s=>{
  const b=document.createElement('button');b.type='button';b.className='kha-boot-option';b.dataset.id=s.id;
  const label=document.createElement('span');label.textContent=s.name.toUpperCase();const tag=document.createElement('small');tag.textContent='EQUIPPED';tag.hidden=true;b.append(label,tag);bootList.append(b);return b;
 });
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let gameIndex=0,bootIndex=0,view='games',progress=0,previewFrame=0,previewRenderer=null,previewStarted=0,previewLast=-100,confirming=false;
 const secretCode=['up','up','down','down','left','right','left','right','b','a','start'];
 function syncSelection(list,items,i,scroll=true){
  items.forEach((b,j)=>{b.classList.toggle('selected',j===i);b.setAttribute('aria-pressed',String(j===i))});
  if(scroll&&!list.hidden&&items[i]){
   const a=items[i].getBoundingClientRect(),b=list.getBoundingClientRect();
   if(a.top<b.top)list.scrollTop-=b.top-a.top;
   else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;
  }
 }
 function selectGame(i,scroll=true){gameIndex=(i+games.length)%games.length;syncSelection(gameList,games,gameIndex,scroll);status.textContent='P1 • READY'}
 function selectBoot(i,scroll=true){bootIndex=(i+boots.length)%boots.length;syncSelection(bootList,boots,bootIndex,scroll);status.textContent='A PREVIEW • B BACK'}
 function updateEquipped(){const id=preference().id;boots.forEach(b=>{b.querySelector('small').hidden=b.dataset.id!==id})}
 function stopPreview(){cancelAnimationFrame(previewFrame);previewFrame=0;previewRenderer=null}
 function showGames(){stopPreview();view='games';progress=0;heading.textContent='SELECT GAME';hud.lastElementChild.textContent='FREE PLAY';gameList.hidden=false;bootList.hidden=true;previewBox.hidden=true;selectGame(gameIndex,false)}
 function showBoots(reset=true){stopPreview();view='boots';progress=0;heading.textContent='BOOT SELECTOR';hud.lastElementChild.textContent='SYSTEM ACCESS';gameList.hidden=true;bootList.hidden=false;previewBox.hidden=true;updateEquipped();if(reset)bootIndex=Math.max(0,engine.styles.findIndex(s=>s.id===preference().id));selectBoot(bootIndex)}
 function previewTick(now){
  if(view!=='preview'||!previewRenderer)return;
  if(now-previewLast>=30||previewLast<0){
   const style=engine.styles[bootIndex],cycle=style.duration+.7,t=((now-previewStarted)/1000)%cycle;
   try{previewRenderer.draw(Math.min(t,style.duration-.005))}catch(_){stopPreview();status.textContent='PREVIEW UNAVAILABLE • B BACK';return}
   previewLast=now;
  }
  previewFrame=requestAnimationFrame(previewTick);
 }
 function showPreview(){
  stopPreview();view='preview';gameList.hidden=true;bootList.hidden=true;previewBox.hidden=false;heading.textContent=engine.styles[bootIndex].name.toUpperCase();
  status.textContent='A CONFIRM • B CANCEL';
  const style=engine.styles[bootIndex],height=style.id==='wild'?300:style.id==='inferno'||style.id==='ancient'?260:240;
  try{previewRenderer=engine.makeRenderer(previewCanvas,style.id,{height});if(!previewRenderer){status.textContent='PREVIEW UNAVAILABLE • B BACK';return}
   previewStarted=performance.now();previewLast=-100;
   if(reduced)previewRenderer.draw(Math.max(0,style.duration-1.1));else previewFrame=requestAnimationFrame(previewTick);
  }catch(_){stopPreview();status.textContent='PREVIEW UNAVAILABLE • B BACK'}
 }
 function confirmBoot(){
  if(confirming)return;confirming=true;equip(engine.styles[bootIndex].id);write('sessionStorage',restartKey,'1');saveCabinet(false);stopPreview();location.reload();
 }
 function showCabinet(){menu.hidden=true;menu.inert=false;cabinet.hidden=false;saveCabinet(true);showGames()}
 function showMenu(){stopPreview();cabinet.hidden=true;menu.hidden=false;menu.inert=false;saveCabinet(false);progress=0}
 function launch(){if(games[gameIndex])location.assign(games[gameIndex].dataset.href)}
 function codeInput(key){
  // Retain the longest matching prefix when a key does not match the expected sequence.
  const attempt=secretCode.slice(0,progress).concat(key);
  if(attempt.length===secretCode.length&&attempt.every((v,i)=>v===secretCode[i])){progress=0;showBoots();return 'complete'}
  let len=Math.min(attempt.length,secretCode.length-1);
  while(len>0&&!attempt.slice(-len).every((v,i)=>v===secretCode[i]))len--;
  progress=len;return len?'prefix':'none';
 }
 function control(key){
  if(cabinet.hidden||confirming)return;
  if(key==='menu'){showMenu();return}
  if(view==='preview'){if(key==='a')confirmBoot();else if(key==='b')showBoots(false);return}
  if(view==='boots'){
   if(key==='up')selectBoot(bootIndex-1);else if(key==='down')selectBoot(bootIndex+1);
   else if(key==='left')selectBoot(bootIndex-6);else if(key==='right')selectBoot(bootIndex+6);
   else if(key==='a')showPreview();else if(key==='b')showGames();return;
  }
  const code=codeInput(key);if(code==='complete')return;
  if(key==='up')selectGame(gameIndex-1);else if(key==='down')selectGame(gameIndex+1);
  else if(key==='left')selectGame(gameIndex-5);else if(key==='right')selectGame(gameIndex+5);
  // Suppress the normal B/A/START action while these keys belong to the secret sequence.
  else if(code==='prefix')return;
  else if(key==='b')showMenu();else if(key==='a'||key==='start')launch();
 }
 games.forEach((b,i)=>b.addEventListener('click',()=>{selectGame(i);progress=0;launch()}));
 boots.forEach((b,i)=>b.addEventListener('click',()=>selectBoot(i)));
 cabinet.querySelectorAll('[data-key]').forEach(b=>b.addEventListener('click',()=>control(b.dataset.key)));
 cabinet.addEventListener('keydown',e=>{const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',A:'a',b:'b',B:'b',Enter:'start',Escape:'menu'};if(keys[e.key]&&!e.repeat){e.preventDefault();control(keys[e.key])}});
 window.addEventListener('pagehide',stopPreview);
 // Return from a game directly to the launcher without playing a cold-boot animation.
 const nav=performance.getEntriesByType('navigation')[0],forced=read('sessionStorage',restartKey)==='1';
 write('sessionStorage',restartKey,null);
 let returning=nav&&nav.type==='back_forward';
 if(document.referrer){try{const from=new URL(document.referrer),hub=new URL('./',location.href);returning=returning||(from.origin===hub.origin&&from.pathname.startsWith(hub.pathname)&&links.some(a=>from.pathname.startsWith(new URL(a.href).pathname)))}catch(_){}}
 if(returning&&!forced){if(inCabinet())showCabinet();return}
 saveCabinet(false);
 // Explicit confirmation always displays the chosen style once; ordinary cold boots may surprise the player.
 const chosen=forced?preference():engine.choose(preference().id);
 let mode='animating',timeout=0,holdTimer=0,holding=false,pointer=null,activeTouch=null,frame=0,renderer=null,lastRender=-100,bootStart=0,vibrated=false;
 function cancelHold(){clearTimeout(holdTimer);holdTimer=0;holding=false;pointer=null;startup.classList.remove('holding')}
 function stopAnimation(){clearTimeout(timeout);cancelAnimationFrame(frame);frame=0;renderer=null}
 function finish(){
  if(mode==='done')return;mode='done';cancelHold();stopAnimation();startup.hidden=true;menu.inert=false;
  startup.classList.remove('running','canvas-mode','unlocked','manual');document.removeEventListener('keydown',startupKey);
 }
 function unlock(){
  if(mode!=='animating')return;cancelHold();stopAnimation();mode='unlocked';
  canvas.hidden=true;startup.classList.remove('running','canvas-mode','manual','boot-blue','boot-pink','boot-yellow','boot-red');
  startup.getBoundingClientRect();
  requestAnimationFrame(()=>{if(mode==='unlocked'){startup.classList.add('unlocked');enter.hidden=false;startup.setAttribute('aria-label','Kronos startup');startup.removeAttribute('role');startup.removeAttribute('tabindex');enter.focus({preventScroll:true})}});
 }
 function timedFinish(){if(holding||mode!=='animating')return;if(chosen.ending==='enter')unlock();else finish()}
 function skip(){if(mode==='animating'){if(chosen.ending==='enter')unlock();else finish()}}
 function startupKey(e){if(e.key==='Escape'){if(mode==='unlocked')finish();else skip()}else if(e.target===startup&&(e.key==='Enter'||e.key===' ')){e.preventDefault();skip()}}
 function beginHold(){
  if(holding||mode!=='animating')return false;holding=true;startup.classList.add('holding');holdTimer=setTimeout(unlock,2500);return true;
 }
 // Native touch support prevents iOS from turning the gesture into a selection or callout.
 startup.addEventListener('touchstart',e=>{
  if(mode!=='animating'||enter.contains(e.target)||activeTouch!==null||!e.changedTouches.length)return;
  if(e.cancelable)e.preventDefault();if(beginHold())activeTouch=e.changedTouches[0].identifier;
 },{passive:false});
 startup.addEventListener('touchmove',e=>{if(activeTouch!==null&&e.cancelable)e.preventDefault()},{passive:false});
 function releaseTouch(e){
  if(activeTouch===null||!Array.from(e.changedTouches).some(t=>t.identifier===activeTouch))return;
  if(e.cancelable)e.preventDefault();activeTouch=null;if(holding){cancelHold();skip()}
 }
 startup.addEventListener('touchend',releaseTouch,{passive:false});startup.addEventListener('touchcancel',releaseTouch,{passive:false});
 startup.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||!e.isPrimary||e.button!==0||enter.contains(e.target)||!beginHold())return;
  pointer=e.pointerId;try{startup.setPointerCapture(pointer)}catch(_){}
 });
 const releasePointer=e=>{if(e.pointerType!=='touch'&&e.pointerId===pointer&&holding){cancelHold();skip()}};
 startup.addEventListener('pointerup',releasePointer);startup.addEventListener('pointercancel',releasePointer);startup.addEventListener('lostpointercapture',releasePointer);
 startup.addEventListener('contextmenu',e=>e.preventDefault());
 startup.addEventListener('click',e=>{if(!enter.contains(e.target))skip()});
 enter.addEventListener('click',e=>{e.stopPropagation();if(mode==='unlocked'){finish();showCabinet()}});
 window.addEventListener('pagehide',()=>{if(mode!=='done')finish()});
 document.addEventListener('keydown',startupKey);
 menu.inert=true;startup.hidden=false;
 function bootTick(now){
  if(mode!=='animating'||!renderer)return;
  const elapsed=(now-bootStart)/1000;
  if(chosen.id==='thud'&&!vibrated&&elapsed>=1.7){vibrated=true;try{navigator.vibrate?.(35)}catch(_){}}
  if(now-lastRender>=30||elapsed>=chosen.duration){
   try{renderer.draw(Math.min(elapsed,chosen.duration-.005))}catch(_){finish();return}
   lastRender=now;
  }
  if(elapsed<chosen.duration)frame=requestAnimationFrame(bootTick);
 }
 if(chosen.neon||chosen.id==='red'){
  startup.classList.add('running','boot-'+chosen.id);
  if(chosen.ending==='enter')startup.classList.add('manual');
  timeout=setTimeout(timedFinish,chosen.ending==='enter'?2700:4000);
 }else{
  startup.classList.add('canvas-mode');canvas.hidden=false;
  try{
   let ratio=(startup.clientHeight||window.innerHeight)/(startup.clientWidth||window.innerWidth||360);
   let height=Math.max(240,Math.min(900,Math.round(360*ratio)));
   renderer=engine.makeRenderer(canvas,chosen.id,{height});
   if(!renderer){finish();return}
   bootStart=performance.now();
   if(reduced)renderer.draw(Math.max(0,chosen.duration-1.1));else frame=requestAnimationFrame(bootTick);
  }catch(_){finish();return}
  timeout=setTimeout(timedFinish,Math.round(chosen.duration*1000));
 }
})();
