/* Reusable web-to-iOS bridge. Browser fallback deliberately does not simulate native features. */
(()=> {
  'use strict';
  const handler=window.webkit?.messageHandlers?.kronos;
  const send=(action,value={})=>{
    if(!handler)return false;
    try{handler.postMessage({action,...value});return true}catch{return false}
  };
  window.KronosNative={
    available:!!handler,
    restore(local){
      let native=window.__kronosSavedGame;
      try{
        const valid=x=>{let s=JSON.parse(x);return s.schema===11&&Array.isArray(s.owned)&&s.owned.length===50&&Number.isFinite(s.last)?s:null};
        const a=valid(native),b=valid(local);return a&&(!b||a.last>=b.last)?native:local;
      }catch{
        try{const a=JSON.parse(native);if(a.schema===11&&a.owned?.length===50)return native}catch{}
        return local;
      }
    },
    save(snapshot,reminders){send('save',{snapshot,reminders})},
    command(action){if(!send(action))window.kronosNativeStatus('Native features require the installed iOS application.')},
    status(){this.command('status')}
  };
  window.kronosNativeStatus=message=>{const node=document.getElementById('native-status');if(node)node.textContent=String(message)};
})();
