const $=s=>document.querySelector(s), app=$("#app"), dock=$("#dock");
const KEY="kronos-barterers-fortune-v01",META=KEY+"-meta";
const STORAGE=KEY+"-v04", MODES=["campaign","endless"];
let s=null,meta={endless:false,records:[]},runs={campaign:null,endless:null},view="desk",invTab="home",bookTab="Rules",regionTab=0,commodityFilter="",toastTimer,quantityDialog=null,packDest=null,recordIndex=null;
try{
 let raw=localStorage.getItem(STORAGE);
 if(raw){let data=JSON.parse(raw);meta=data.meta||meta;runs=data.runs||runs;s=data.active&&runs[data.active]||null}
 else{meta=JSON.parse(localStorage.getItem(META))||meta;s=JSON.parse(localStorage.getItem(KEY))||null;if(s?.v===1){runs[s.mode]=s;if(!s.history){s.startedDay=s.day;s.history={};s.proposal=null;s.proposalDirection=null}}else s=null}
}catch(e){console.warn("Save not readable",e)}
const escapeHtml=str=>String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const esc=escapeHtml;const money=n=>n.toLocaleString()+"g";const description=o=>Object.entries(o||{}).map(([k,n])=>n+" × "+k).join(", ")||"—";
function compactRecords(){
 // Keep all retained scores, special-event summaries and transaction totals; reduce old daily detail before dropping it.
 const limit=1200000;let bytes=0;
 for(let r of meta.records){
  if(!r.detail)continue;
  let size=JSON.stringify(r.detail).length;
  if(bytes+size>limit){
   const d=r.detail;r.detailSummary={transactions:d.transactions,fool:d.fool,royal:d.royal};
   if(d.days?.length){d.days=d.days.map(([day,town,seen,queued,count,net])=>[day,town,seen,[],count,net,{}, {},0]);d.reduced=true;delete d.notes;size=JSON.stringify(d).length}
   if(bytes+size>limit){delete r.detail;continue}
  }
  bytes+=size
 }
}
function save(){try{if(s)runs[s.mode]=s;compactRecords();let data=JSON.stringify({schema:2,active:s?.mode||null,runs,meta});localStorage.setItem(STORAGE,data);localStorage.removeItem(KEY);localStorage.removeItem(META)}catch(e){notify("Local save unavailable. Export a backup; storage may be full.")}}
function archive(s){let r={...scores(s),ended:new Date().toISOString(),detail:summarizeRun(s)};s.recordEnded=r.ended;meta.records.unshift(r);meta.records=meta.records.slice(0,100);if(s.mode==="campaign")meta.endless=true;return r}
function downloadJSON(data,name){let b=new Blob([JSON.stringify(data)],{type:"application/json"}),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}
function leaveRun(){if(s?.finished)runs[s.mode]=null;else if(s)runs[s.mode]=s;s=null;view="desk";packDest=null;quantityDialog=null}
function validRun(q){return !!(q&&q.v===1&&MODES.includes(q.mode)&&Number.isInteger(q.day)&&q.day>=1&&Number.isInteger(q.gold)&&q.gold>=0&&Number.isInteger(q.town)&&q.town>=0&&q.town<6&&fits(q.home,"home")&&fits(q.caravan,"caravan")&&Array.isArray(q.queue)&&q.offer&&q.trophies&&q.loyalty&&Array.isArray(q.ledger)&&Number.isInteger(q.pointer)&&q.pointer>=0&&q.pointer<=q.queue.length)}
function notify(t){let e=$("#toast");e.textContent=t;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{e.hidden=true},3000)}
function button(label,action,cls="",disabled=false){return '<button class="'+cls+'" data-action="'+esc(action)+'" '+(disabled?"disabled":"")+'>'+esc(label)+'</button>'}
function canvas(k){return '<canvas width="32" height="32" data-good="'+esc(k)+'" aria-hidden="true"></canvas>'}
function finalize(){if(s.finished&&!s.recorded){s.recorded=true;archive(s)}save()}
function draw(){document.querySelectorAll("[data-good]").forEach(c=>commodity(c,c.dataset.good));document.querySelectorAll("[data-person]").forEach(c=>character(c,merchants[+c.dataset.person]));document.querySelectorAll("[data-region]").forEach(c=>backdrop(c,REGIONS[+c.dataset.region]));document.querySelectorAll("[data-king]").forEach(c=>kingSprite(c));document.querySelectorAll("[data-fool]").forEach(c=>foolSprite(c))}
function render(){
 let prevScroll=[...document.querySelectorAll(".scroll-list")].map(x=>x.scrollTop);if(s&&!s.finished){if(!s.history){s.history={};s.startedDay=s.day;s.proposal=null;s.proposalDirection=null}if(!s.fool||!s.fool.spawned&&s.day>=s.fool.day)ensureFool(s,true);dayHistory(s);if(view==="desk"&&!royal(s).encounter)recordEncounter(s);}
 if(s?.finished)finalize();dock.hidden=!s||s.finished||royal(s).encounter;$("#gold").textContent=s?money(s.gold):"";$("#location").textContent=s?"Day "+s.day+(s.mode==="campaign"?" / 30":"")+" · "+REGIONS[s.town]+" · v0.4":"V0.4 · Kronos Mobile Games";$("#capacity").textContent=s?qty(s[activeKey(s)])+"/"+cap[activeKey(s)][0]+" units · "+slots(s[activeKey(s)])+"/"+cap[activeKey(s)][1]+" slots":"";
 dock.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 if(!s){app.innerHTML=view==="scores"?scoreScreen():view==="record"?recordScreen():titleScreen()}else if(royal(s).encounter&&!s.finished){app.innerHTML=kingScreen()}else if(s.finished&&!["scores","record"].includes(view)){app.innerHTML=endScreen()}else{let f={desk:deskScreen,inventory:inventoryScreen,travel:travelScreen,pack:packingScreen,record:recordScreen,trophies:trophyScreen,menu:menuScreen,handbook:handbookScreen,notes:notesScreen,ledger:ledgerScreen,scores:scoreScreen};app.innerHTML=(f[view]||deskScreen)()}
 if(quantityDialog)app.insertAdjacentHTML("beforeend",quantityScreen());draw();document.querySelectorAll(".scroll-list").forEach((el,i)=>{el.scrollTop=prevScroll[i]||0});save()
}
function kingScreen(){return '<div class="scene"><canvas class="region" width="160" height="80" data-region="'+s.town+'"></canvas><canvas class="person" width="48" height="60" data-king></canvas><div class="label">The King</div></div><div class="speech">“That egg is mine. What do you intend to do with it?”</div><div class="card"><div class="offer-actions">'+button("Return the egg","royal:return","primary")+button("Keep the egg","royal:keep")+'</div></div>'}
function quantityScreen(){let d=quantityDialog,n=d.n,max=d.max;return '<div class="quantity-overlay"><div class="quantity-box" role="dialog" aria-modal="true" aria-label="'+esc(d.label)+'"><div class="dialog-title"><h2>'+esc(d.label)+'</h2>'+button("Cancel","qtycancel")+'</div>'+(d.k?'<div class="item">'+canvas(d.k)+'<div class="details"><strong>'+esc(d.k)+'</strong><small>'+esc(d.detail)+'</small></div></div>':'<p>'+esc(d.detail)+'</p>')+'<div class="quantity-step">'+button("−","qtyminus","",n<=d.step)+'<strong>'+n+(d.kind==="loan"?"g":"")+'</strong>'+button("+","qtyplus","",n>=max)+'</div><div class="offer-actions">'+button("Min","qtymin","",n<=d.step)+button("Max","qtymax","",n>=max)+'</div><p class="muted">'+(d.kind==="transfer"?"Destination after transfer: "+(qty(s[d.to])+n)+"/"+cap[d.to][0]+" units":d.kind==="trophy"?"This action is permanent.":"0% interest · due by Day "+(s.mode==="campaign"?Math.min(30,s.day+30):s.day+30))+'</p>'+button(d.kind==="transfer"?"Transfer "+n+" units":d.kind==="trophy"?"Display "+n+" permanently":"Borrow "+money(n),"qtyconfirm","primary")+'</div></div>'}
function openQuantity(kind,key,k){let to=key==="home"?"caravan":"home",max=kind==="transfer"?transferMax(s,k,key,to):s[key][k]||0;if(max<1)throw Error("No available storage capacity");quantityDialog={kind,key,k,to,n:1,max,step:1,label:kind==="transfer"?"Transfer goods":"Display trophy",detail:kind==="transfer"?(key==="home"?"Stall → Caravan":"Caravan → Stall"):"Trophy display · cannot be reclaimed"}}
function loanPanel(){let r=royal(s);if(!r.favor)return "";let l=r.loan;return '<div class="card"><h3>Royal treasury</h3>'+(l?'<p>Outstanding: '+money(l.amount)+' · '+(l.defaulted?"Defaulted":"Due Day "+l.due)+'</p>'+button("Repay royal loan","repayroyal","primary",l.defaulted||s.gold<l.amount):'<p>0% interest. One loan at a time.</p>'+button("Request royal loan","loanqty","primary"))+'</div>'}
function modeButtons(mode){let q=runs[mode],name=mode==="campaign"?"30-day campaign":"endless career";if(mode==="endless"&&!meta.endless&&!q)return button("Endless · Complete a campaign first","new:endless","",true);return q&&!q.finished?'<div class="card"><small>'+esc(name)+' · Day '+q.day+' · '+REGIONS[q.town]+' · '+money(q.gold)+'</small>'+button("Continue "+name,"resume:"+mode,"primary")+button("Start over","new:"+mode,"danger")+'</div>':button("Begin "+name,"new:"+mode,mode==="campaign"?"primary":"")}
function titleScreen(){return '<div class="title-screen"><canvas width="32" height="32" data-good="Jeweled Crown"></canvas><h1>The Barterer’s Fortune</h1><p class="muted">Make your fortune through commerce.</p>'+modeButtons("campaign")+modeButtons("endless")+button("Retirement & campaign records","view:scores")+button("Export backup","exportall")+button("Import save","import")+'<input type="file" id="importfile" accept=".json,application/json" hidden><p><a href="../">Return to Kronos Mobile Games</a></p></div>'}
function endScreen(){let a=scores(s);return '<div class="card title-screen"><canvas width="32" height="32" data-good="Jeweled Crown"></canvas><h1>'+(s.mode==="campaign"?"Campaign complete":"Career complete")+'</h1><p>Day '+s.day+' · '+a.prestige+'</p><div class="summary"><div><small>Liquid wealth</small><div class="big">'+money(a.liquid)+'</div></div><div><small>Total wealth</small><div class="big">'+money(a.total)+'</div></div></div>'+(a.debt?'<p class="danger-text">Outstanding loan deducted: '+money(a.debt)+'</p>':'')+'<p>Social class: <strong>'+a.prestige+'</strong> · '+money(a.trophyValue)+' in '+a.trophies+' trophies</p>'+(s.mode==="campaign"?'<p class="good-text">Endless mode unlocked</p>':'')+button("View records","view:scores")+button("Export completed run","exportcompleted")+button("Return to main menu","clear","primary")+'</div>'}
function books(){return '<div class="books">'+button("Handbook","view:handbook","book hand")+button("Notebook","view:notes","book note")+button("Ledger","view:ledger","book ledg")+'</div>'}
function itemRow(k,n,price,side){const chosen=s.offer[side][k]||0,idx=catalogue.findIndex(g=>g[1]===k);return '<div class="item">'+canvas(k)+'<div class="details"><strong>'+esc(k)+'</strong><small>'+money(price)+' each · '+n+' available</small></div><div class="buttons">'+button("−","item:"+side+":"+idx+":-1","small",!chosen)+'<span>'+chosen+'</span>'+button("+","item:"+side+":"+idx+":1","small",chosen>=n)+'</div></div>'}
function merchantScene(m){return '<div class="scene"><canvas class="region" width="160" height="80" data-region="'+s.town+'"></canvas>'+(m&&!m.walked?(m.fool?'<canvas class="person" width="48" height="60" data-fool></canvas><div class="label">Barnaby · Village Fool</div>':'<canvas class="person" width="48" height="60" data-person="'+m.id+'"></canvas><div class="label">'+esc(merchants[m.id][0])+' · '+esc(merchants[m.id][1])+'</div>'):'<div class="label">'+(m?"Merchant has departed":"Market closed for today")+'</div>')+'</div>'}
function deskActions(){return '<div class="offer-actions">'+button("Dismiss merchant","dismiss")+button(s.mode==="campaign"&&s.day===30?"Finish campaign":"End day","advance")+'</div>'}
function foolScreen(m){let out=merchantScene(m)+'<div class="speech">'+esc(m.message)+'</div><div class="counter">';let k=m.selected,a=k?m.answers[k]:null,inv=s[activeKey(s)];
 if(k&&a?.result==="pending"){let line=FOOL_LINES[k],choices=a.correct===0?[line[1],line[2]]:[line[2],line[1]];out+='<div class="net"><div class="item">'+canvas(k)+'<strong>'+esc(k)+'</strong></div><div class="fool-answers">'+choices.map((v,i)=>button(v,"foolanswer:"+catalogue.findIndex(g=>g[1]===k)+":"+i)).join("")+'</div></div>'}
 else if(k&&a?.result==="correct"&&foolMax(s,k)>0){let max=foolMax(s,k),d=Math.min(max,m.quantity||1);m.quantity=d;out+='<div class="net"><div class="row"><strong>'+esc(k)+'</strong><div class="total">'+money(Math.min(m.gold,m.bid[k]*d))+'</div></div><div class="quantity-step fool-step">'+button("−","foolminus","small",d<=1)+'<strong>'+d+'</strong>'+button("+","foolplus","small",d>=max)+button("Max","foolmax","small",d>=max)+'</div>'+button("Sell "+d+" for "+money(Math.min(m.gold,m.bid[k]*d)),"foolsell","primary")+'</div>'}
 else out+='<div class="net"><small>'+(m.gold?"Choose a commodity to offer.":"No more purchases today.")+'</small></div>';
 out+='<div class="tradegrid"><div class="panel"><h3>Buy</h3><div class="list"><small>No stock</small></div></div><div class="panel"><h3>Sell</h3><div class="scroll-list list">'+(Object.entries(inv).map(([key,n])=>{let status=m.answers[key]?.result,disabled=m.gold<=0||status==="wrong";return '<div class="item">'+canvas(key)+'<div class="details"><strong>'+esc(key)+'</strong><small>'+n+' available'+(status==="wrong"?" · refused":status==="correct"?" · approved":"")+'</small></div>'+button(status==="wrong"?"Refused":"Offer","foolquestion:"+catalogue.findIndex(g=>g[1]===key),"small",disabled)+'</div>'}).join("")||"<small>Inventory empty</small>")+'</div></div></div>'+deskActions()+'</div>'+books();return out}
function deskScreen(){let m=current(s);if(m?.fool&&!m.walked)return foolScreen(m);let out=merchantScene(m);
 if(!m||m.walked)return out+'<div class="speech">'+(m?esc(s.offer.message):"No more merchants today.")+'</div>'+books()+button(m?"Next merchant":s.mode==="campaign"&&s.day===30?"Finish campaign":"End day",m?"dismiss":"advance","primary")+' '+button("Travel","view:travel");
 let who=merchants[m.id], t=terms(s), key=activeKey(s), travelling=who[2]!==REGIONS[s.town];
 let initial=s.offer.message||(travelling?"I've come all the way from "+who[2]+". Have a look.":(s.loyalty[m.id]||0)>35?"Good to see you again, friend.":"What can I do for you today?");
 out+='<div class="speech">'+esc(initial)+'</div><div class="counter">';
 let net=t.quote||0;out+='<div class="net"><div class="row"><div><small>'+(net>=0?"You pay":"You receive")+'</small><div class="total">'+money(Math.abs(net))+'</div></div><div class="tiny">'+(t.has?esc(description(s.offer.buy))+"<br>"+esc(description(s.offer.sell)):"Select goods to trade")+'</div></div>';
 if(t.has){let valid=true;try{validateTrade(s,net)}catch(e){valid=false;out+='<div class="danger-text tiny">'+esc(e.message)+'</div>'}let direction=s.proposalDirection|| (net<0?"receive":"pay"),amount=s.proposal==null?Math.abs(net):Math.abs(Number(s.proposal)||0);
 out+='<div class="field"><label for="proposal"><small>Counteroffer</small></label><div class="offer-actions direction">'+button("You pay","direction:pay",direction==="pay"?"active":"")+button("You receive","direction:receive",direction==="receive"?"active":"")+'</div><input type="number" min="0" step="1" inputmode="numeric" id="proposal" value="'+esc(s.proposal===""?"":amount)+'"></div>'+button("Submit counteroffer","counter")+'<div class="offer-actions">'+button("Accept deal","accept","primary",!valid)+button("Clear offer","clearoffer")+'</div>' };out+='</div>';
 out+='<div class="tradegrid"><div class="panel"><h3>Buy</h3><div class="scroll-list list">'+(Object.entries(m.stock).sort((a,b)=>GOODS[a[0]].value-GOODS[b[0]].value).map(([k,n])=>itemRow(k,n,m.ask[k],"buy")).join("")||'<small>No stock</small>')+'</div></div><div class="panel"><h3>Sell</h3><div class="scroll-list list">'+(Object.entries(s[key]).map(([k,n])=>itemRow(k,n,m.bid[k],"sell")).join("")||'<small>Inventory empty</small>')+'</div></div></div>';
 if(m.eggOffer&&!royal(s).egg)out+='<div class="recipe"><div class="item">'+canvas(EGG)+'<div class="details"><strong>'+EGG+'</strong><small>5,000g · one available</small></div>'+button("Purchase","buyegg","primary",s.gold<5000)+'</div></div>';
 for(let rec of RECIPES.filter(r=>r.roles.includes(who[1]))){let okay=!m.used&&s.gold>=commissionFee(s,rec)&&Object.entries(rec.inputs).every(([k,n])=>(s[key][k]||0)>=n);out+='<div class="recipe"><div class="row"><h3>Commission '+esc(rec.output)+'</h3>'+canvas(rec.output).replace("<canvas","<canvas style='width:38px;height:38px;image-rendering:pixelated'")+'</div><p>'+esc(description(rec.inputs))+' · Fee '+money(commissionFee(s,rec))+'</p>'+button(m.used?"Commission used today":"Commission","commission:"+RECIPES.indexOf(rec),"",!okay)+'</div>'}
 out+=deskActions()+'</div>'+books();return out
}
function capacityBar(inv,key){return '<div class="row"><small>Units '+qty(inv)+' / '+cap[key][0]+'</small><small>Unique '+slots(inv)+' / '+cap[key][1]+'</small></div><div class="meter"><b style="width:'+qty(inv)/cap[key][0]*100+'%"></b></div><div class="meter"><b style="width:'+slots(inv)/cap[key][1]*100+'%"></b></div>'}
function inventoryScreen(){let key=s.town===0?invTab:"caravan",inv=s[key],other=key==="home"?"caravan":"home";let out='<h2>Inventory</h2><div class="inventory-tabs">'+button("Stall","inventory:home",key==="home"?"active":"",s.town!==0)+button("Caravan","inventory:caravan",key==="caravan"?"active":"")+'</div><div class="card">'+capacityBar(inv,key)+'<small>Assessed value: '+money(worth(inv))+'</small>';
 for(let [k,n] of Object.entries(inv)){let i=catalogue.findIndex(g=>g[1]===k);out+='<div class="item">'+canvas(k)+'<div class="details"><strong>'+esc(k)+'</strong><small>'+n+' × '+money(GOODS[k].value)+'</small></div>'+(s.town===0?button("Move","move:"+key+":"+i,"small")+button("Trophy","trophy:"+key+":"+i,"small"):"")+'</div>'}return out+(qty(inv)?"":"<p class='muted'>No goods stored.</p>")+'</div>'+(s.town===0?'<div class="card"><small>Move goods between your stall and caravan. Displayed trophies are permanent.</small><div class="spacer"></div>'+button("Plan journey","view:travel")+'</div>':'<p class="muted">Your stall is safe at Oakbridge.</p>')
}
function travelScreen(){let out='<h2>Travel</h2><div class="card"><div class="row"><h3>'+REGIONS[s.town]+'</h3><small>Day '+s.day+'</small></div>'+capacityBar(s.caravan,"caravan")+'<small>Caravan: '+esc(description(s.caravan))+'</small>'+(s.town===0?'<div class="spacer"></div>'+button("Pack caravan","pack:manual"):'')+'</div>';
 for(let i=0;i<REGIONS.length;i++){let price=i===s.town?0:s.town===0?25:i===0?0:10;out+='<div class="card"><div class="row"><h3>'+REGIONS[i]+'</h3>'+button(i===s.town?"Here":("Travel · "+money(price)),"travel:"+i,"",i===s.town||s.gold<price||s.mode==="campaign"&&s.day===30)+'</div><small>'+(i===0?"Home stall":esc(exportsByTown[i].slice(0,5).join(", ")))+'</small></div>'}return out+button(s.mode==="campaign"&&s.day===30?"Finish campaign":"Remain here · next day","advance","primary")
}
function packingScreen(){
 let dest=packDest, out='<div class="dialog-title"><h2>Pack caravan</h2>'+button("Back","packback")+'</div><div class="card">'+(dest!=null?'<h3>'+REGIONS[dest]+' · Arrive Day '+(s.day+1)+'</h3><p>25g · return fare included</p>':'')+capacityBar(s.caravan,"caravan")+'</div><div class="card"><h3>Load merchandise</h3><small>Transfers take effect immediately.</small>';
 let keys=[...new Set([...Object.keys(s.home),...Object.keys(s.caravan)])].sort();
 for(let k of keys){let i=catalogue.findIndex(g=>g[1]===k),n=s.caravan[k]||0;out+='<div class="item">'+canvas(k)+'<div class="details"><strong>'+esc(k)+'</strong><small>Stall '+(s.home[k]||0)+' · Caravan '+n+'</small></div><div class="buttons">'+button("−","packitem:"+i+":-1","small",!n||transferMax(s,k,"caravan","home")===0)+'<span>'+n+'</span>'+button("+","packitem:"+i+":1","small",transferMax(s,k,"home","caravan")===0)+'</div></div>'}
 return out+(keys.length?"":"<p>No goods to pack.</p>")+'</div>'+(dest!=null?button("Depart for "+REGIONS[dest],"depart","primary",s.gold<25):button("Choose destination","packback","primary"));
}
function trophyScreen(){let value=worth(s.trophies),out='<h2>Trophy collection</h2><div class="card"><small>Social class</small><div class="big">'+classOf(value)+'</div><p>'+money(value)+' assessed value · '+qty(s.trophies)+' items</p></div><p class="trophy-note">Trophies cannot be sold, traded or reclaimed. Display items from your inventory at home.</p><div class="card">';for(let [k,n] of Object.entries(s.trophies))out+='<div class="item">'+canvas(k)+'<div class="details">'+esc(k)+'<small>'+n+' × '+money(itemValue(k))+'</small></div></div>';return out+(qty(s.trophies)?"":"<small>Nothing displayed yet.</small>")+'</div>'
}
function handbookScreen(){let out='<div class="dialog-title"><h2>Merchant’s Handbook</h2>'+button("Back to desk","view:desk")+'</div><div class="booktabs">'+["Rules","Commerce","Regions","Goods","Commissions","Class"].map(t=>button(t,"book:"+t,t===bookTab?"active":"")).join("")+'</div><div class="bookpage">';
 if(bookTab==="Rules")out+='<h2>General rules</h2><p>Start with 250g. Campaigns last 30 days; completing one unlocks Endless. Retire from the menu when ready.</p><p>Each location has 4–7 sequential daily encounters, weighted 40%, 30%, 20%, 10%. Sometimes a merchant visits from another town. Dismissed merchants cannot be revisited that day.</p><p>Travel from Oakbridge costs 25g including return; foreign town to foreign town is 10g. Every journey takes a day. Remain in any town freely.</p><p>Stall: 50 units, 20 unique slots. Caravan: 20 units, 10 unique slots. Gold travels with you. Goods never spoil. Move goods and display permanent trophies at home.</p>';
 if(bookTab==="Commerce")out+='<h2>The Art of Commerce</h2><p>Every merchant values goods differently. Prices vary by region, specialization, supply and relationship. At home the spread is generally wider; travel may yield better terms.</p><p>Select goods from each side of the counter. Gold settles the difference. Select You pay or You receive to set the direction of your counteroffer. Confirm the agreed deal separately. Propose any number of counteroffers; merchants may concede, accept, stand firm or walk away.</p><p>Merchants have finite funds and stock. Persistent relationships can improve prices and artisan fees. Learn their personalities through repeated transactions and maintain your notebook.</p><p>Commissions require all materials plus gold, and are fulfilled instantly. Each artisan makes only one commission per day.</p>';
 if(bookTab==="Regions"){out+='<h2>Regional trade</h2><div class="booktabs">'+REGIONS.map((r,i)=>button(r,"region:"+i,i===regionTab?"active":"")).join("")+'</div><canvas width="160" height="80" data-region="'+regionTab+'" style="width:100%;max-height:190px;object-fit:cover;image-rendering:pixelated"></canvas><h3>'+REGIONS[regionTab]+'</h3><p><strong>Primary exports:</strong> '+(exportsByTown[regionTab].join(", ")||"General merchandise")+'</p><p><strong>Common imports:</strong> '+(importsByTown[regionTab].join(", ")||"General merchandise")+'</p>'}
 if(bookTab==="Goods"){out+='<h2>Commodity catalogue</h2><p>Standard assessed values, not live prices.</p><div class="booktabs">'+["All",...new Set(catalogue.map(g=>g[0]))].map(c=>button(c,"filter:"+c,commodityFilter===c||!commodityFilter&&c==="All"?"active":"")).join("")+'</div>';for(let g of catalogue.filter(g=>!commodityFilter||commodityFilter==="All"||g[0]===commodityFilter))out+='<div class="item">'+canvas(g[1])+'<div class="details">'+esc(g[1])+'<small>'+g[0]+'</small></div><strong>'+money(g[2])+'</strong></div>'}
 if(bookTab==="Commissions"){out+='<h2>Artisan commissions</h2><p>Bring the materials to a listed artisan. One commission per artisan per day; loyalty can lower the standard fee.</p>';for(let r of RECIPES){let artisans=merchants.filter(m=>r.roles.includes(m[1]));out+='<div class="item">'+canvas(r.output)+'<div class="details"><strong>'+r.output+' · '+money(GOODS[r.output].value)+'</strong><p>'+esc(description(r.inputs))+' · Standard fee '+money(r.fee)+'</p><small>Find: '+artisans.map(m=>esc(m[0]+" ("+m[2]+")")).join("; ")+'</small></div></div>'}}
 if(bookTab==="Class")out+='<h2>Wealth & standing</h2><p>Liquid wealth is your gold. Total wealth includes all assets at standard values, even trophies. Social class depends only on permanent trophies.</p>'+CLASSES.map(([v,n])=>'<div class="item"><div class="details">'+n+'</div>'+money(v)+'</div>').join("");
 return out+'</div>'
}
function notesScreen(){return '<div class="dialog-title"><h2>Merchant’s Notebook</h2>'+button("Back to desk","view:desk")+'</div><p class="muted">Private notes, saved automatically.</p><textarea id="notes" placeholder="Record prices, locations, and merchant observations here.">'+esc(s.notes)+'</textarea>'}
function ledgerScreen(){return '<div class="dialog-title"><h2>Transaction Ledger</h2>'+button("Back to desk","view:desk")+'</div><div class="card">'+(s.ledger.map(e=>'<div class="log"><div class="row"><strong>Day '+e.day+' · '+esc(e.merchant)+'</strong><span class="'+(e.net>0?"danger-text":"good-text")+'">'+(e.net>0?"−":"+")+money(Math.abs(e.net))+'</span></div><small>'+esc(e.town)+'</small><div>'+ (e.note?esc(e.note):"Bought: "+esc(description(e.buy))+"<br>Sold: "+esc(description(e.sell)))+'</div></div>').join("")||"<small>No transactions yet.</small>")+'</div>'}
function menuScreen(){let a=scores(s);return '<h2>Merchant’s menu</h2><div class="card"><div class="summary"><div><small>Liquid wealth</small><div class="big">'+money(a.liquid)+'</div></div><div><small>Total wealth</small><div class="big">'+money(a.total)+'</div></div></div><p>Class: '+a.prestige+' · Trophies: '+money(a.trophyValue)+'</p></div>'+loanPanel()+books()+ '<div class="card">'+button("View records","view:scores")+' '+button("Export save","export")+' '+button("Import save","import")+'<input type="file" id="importfile" accept=".json,application/json" hidden></div><div class="card">'+(s.mode==="endless"?button("Retire career","retire","primary"):button("End campaign on Day 30","advance","",s.day!==30))+' '+button("Save & return to main menu","suspend","primary")+'<p><a href="../">Return to Kronos Mobile Games</a></p></div>'}
function scoreScreen(){return '<div class="dialog-title"><h2>Campaign & career records</h2>'+button("Back","backscore")+'</div>'+MODES.map(mode=>'<div class="card"><h3>'+ (mode==="campaign"?"30-day campaigns":"Endless careers")+'</h3>'+ (meta.records.filter(x=>x.mode===mode).sort((a,b)=>b.total-a.total).map((r,i)=>'<div class="log"><strong>'+ (i+1)+'. '+esc(r.prestige)+'</strong><small> · '+r.days+' days</small><div>Liquid '+money(r.liquid)+' · Total '+money(r.total)+'</div><small>Trophies '+money(r.trophyValue)+'</small><div class="offer-actions">'+button("Run details","record:"+meta.records.indexOf(r))+button("Export run","exportrecord:"+meta.records.indexOf(r))+'</div></div>').join("")||"<p class='muted'>No completed runs.</p>")+'</div>').join("")}
function recordScreen(){let r=meta.records[recordIndex];if(!r)return scoreScreen();let d=r.detail,summary=d||r.detailSummary;
 let out='<div class="dialog-title"><h2>Run details</h2>'+button("Back","view:scores")+'</div><div class="card"><h3>'+esc(r.mode)+' · '+r.days+' days</h3><p>Liquid '+money(r.liquid)+' · Total '+money(r.total)+'</p><p>'+esc(r.prestige)+' · '+money(r.trophyValue)+' trophies</p>'+button("Export run","exportrecord:"+recordIndex)+'</div>';
 if(!summary)return out+'<p>Only scores are available for this older run.</p>';
 let b=summary.fool||{};out+='<div class="card"><p>Transactions: '+summary.transactions+'</p><p>Barnaby: '+(b.seenDay?"Seen Day "+b.seenDay+" · "+REGIONS[b.seenTown]:b.appearedDay?"Scheduled Day "+b.appearedDay+" · not recorded as seen":b.spawned?"Appeared before detailed tracking":"Not recorded")+'</p></div>';
 if(!d)return out+'<p>Daily details compacted to preserve storage.</p>';
 out+=(d.reduced?'<p>Older archive reduced to daily visitor and gold totals.</p>':'')+'<p class="muted">Encounter tracking from Day '+d.trackedFrom+'. Daily totals include recorded trades; skipped merchants are not marked as seen.</p>';
 let nm=id=>id===FOOL_ID?"Barnaby":merchants[id]?.[0]||"Unknown", goods=o=>Object.entries(o||{}).map(([i,n])=>n+" × "+(catalogue[i]?.[1]||"?")).join(", ")||"—";
 for(let [day,town,seen,queued,count,net,buy,sell,other] of d.days.slice().reverse()){out+='<details class="card"><summary>Day '+day+' · '+(REGIONS[town]||"Unknown")+' · '+count+' trades</summary><p>Met: '+esc(seen.map(nm).join(", ")||"None recorded")+'</p><p>Skipped: '+esc(queued.filter(id=>!seen.includes(id)).map(nm).join(", ")||"None recorded")+'</p><p>Net gold: '+(net>0?"−":"+")+money(Math.abs(net))+' · Other ledger events: '+other+'</p><p>Bought: '+esc(goods(buy))+'<br>Sold: '+esc(goods(sell))+'</p></details>'}
 return out;
}
function setView(v){view=v;render();window.scrollTo(0,0)}
function confirmAdvance(dest){if(s.mode==="campaign"&&s.day===30){if(!confirm("Finish this campaign and record your scores?"))return}else if(dest===undefined&&current(s)&&!confirm("End the day? Remaining encounters will be skipped."))return;advance(s,dest??s.town);view="desk"}
function action(a){let [act,p,q,r]=a.split(":");switch(act){
 case "new":if(!MODES.includes(p)||p==="endless"&&!meta.endless)return;if(runs[p]&&!runs[p].finished&&!confirm("Replace your saved "+p+" run? Progress will be lost."))return;s=newRun(p);runs[p]=s;view="desk";invTab="home";break;
 case "resume":if(!runs[p]||runs[p].finished)return;s=runs[p];view="desk";invTab="home";break;
 case "record":recordIndex=+p;view="record";break;
 case "exportcompleted":{let rec=meta.records.find(r=>r.ended===s.recordEnded)||{...scores(s),ended:new Date().toISOString(),detail:summarizeRun(s)};downloadJSON({schema:2,record:rec},"barterers-fortune-completed-run.json");return}
 case "exportrecord":{let rec=meta.records[+p];if(!rec)throw Error("No record");downloadJSON({schema:2,record:rec},"barterers-fortune-completed-run.json");return}
 case "exportall":downloadJSON({schema:2,runs,meta,active:s?.mode||null},"barterers-fortune-backup.json");return;
 case "suspend":leaveRun();break;
 case "view":view=p;if(p!=="pack")packDest=null;break;
 case "backscore":view=s?"menu":"desk";break;
 case "clear":leaveRun();break;
 case "dismiss":dismiss(s);break;
 case "advance":confirmAdvance();break;
 case "travel":if(s.town===0){packDest=+p;view="pack"}else if(confirm("Travel to "+REGIONS[+p]+"? This advances one day."))confirmAdvance(+p);break;
 case "pack":packDest=null;view="pack";break;
 case "packback":packDest=null;view="travel";break;
 case "packitem":{let k=catalogue[+p][1];transfer(s,k,1,+q===1?"home":"caravan",+q===1?"caravan":"home");break}
 case "depart":if(packDest==null||s.town!==0)return;if(!qty(s.caravan)&&!confirm("Depart without any merchandise?"))return;confirmAdvance(packDest);packDest=null;break;
 case "inventory":view="inventory";invTab=p;break;
 case "item":selectItem(s,p,catalogue[+q][1],+r);break;
 case "clearoffer":resetOffer(s);break;
 case "accept":trade(s);break;
 case "direction":{let t=terms(s);if(s.proposal==null)s.proposal=String(Math.abs(t.quote));s.proposalDirection=p;break}
 case "counter":{let v=$("#proposal").value;if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v)))throw Error("Enter a whole gold amount");s.proposal=v;s.proposalDirection??=terms(s).quote<0?"receive":"pay";counter(s,Number(v)*(s.proposalDirection==="receive"?-1:1));break}
 case "foolquestion":{let m=foolCurrent(s);foolQuestion(s,catalogue[+p][1]);m.quantity=1;break}
 case "foolanswer":foolAnswer(s,catalogue[+p][1],+q);break;
 case "foolminus":{let m=foolCurrent(s);m.quantity=Math.max(1,(m.quantity||1)-1);break}
 case "foolplus":{let m=foolCurrent(s);m.quantity=Math.min(foolMax(s,m.selected),(m.quantity||1)+1);break}
 case "foolmax":{let m=foolCurrent(s);m.quantity=foolMax(s,m.selected);break}
 case "foolsell":{let m=foolCurrent(s);foolSell(s,m.selected,m.quantity||1);break}
 case "commission":commission(s,RECIPES[+p].output);break;
 case "move":openQuantity("transfer",p,catalogue[+q][1]);break;
 case "trophy":openQuantity("trophy",p,catalogue[+q][1]);break;
 case "qtyminus":quantityDialog.n=Math.max(quantityDialog.step,quantityDialog.n-quantityDialog.step);break;
 case "qtyplus":quantityDialog.n=Math.min(quantityDialog.max,quantityDialog.n+quantityDialog.step);break;
 case "qtymin":quantityDialog.n=quantityDialog.step;break;
 case "qtymax":quantityDialog.n=quantityDialog.max;break;
 case "qtycancel":quantityDialog=null;break;
 case "qtyconfirm":{let d=quantityDialog;if(d.kind==="transfer")transfer(s,d.k,d.n,d.key,d.to);else if(d.kind==="trophy")displayTrophy(s,d.k,d.n,d.key);else royalLoan(s,d.n);quantityDialog=null;break}
 case "buyegg":if(confirm("Purchase "+EGG+" for 5,000g?"))buyEgg(s);break;
 case "royal":chooseRoyal(s,p);view="desk";notify(p==="return"?"“You have my gratitude.”":"“So be it.”");break;
 case "loanqty":quantityDialog={kind:"loan",label:"Royal loan",detail:"Choose the amount to borrow.",step:100,n:500,max:ROYAL_LIMIT};break;
 case "repayroyal":repayRoyal(s);break;
 case "book":bookTab=p;break;
 case "region":regionTab=+p;break;
 case "filter":commodityFilter=p;break;
 case "retire":if(s.mode==="endless"&&confirm("Retire permanently and record your scores?")){tickRoyal(s,true);if(!royal(s).encounter)s.finished=true;else view="desk"}break;
 case "abandon":if(confirm("Abandon this run? Its score will not be recorded.")){runs[s.mode]=null;s=null;view="desk"}break;
 case "export":downloadJSON({s,meta:{endless:meta.endless,records:[]}},"barterers-fortune-save.json");return;
 case "import":$("#importfile").click();return;
 default:return}
 render();if(["view","travel","advance","new","resume","suspend","clear","backscore","depart","packback","record"].includes(act))window.scrollTo(0,0);else if(["counter","foolanswer","foolquestion","foolsell"].includes(act))document.querySelector(".speech")?.scrollIntoView?.({block:"nearest"})}
app.addEventListener("click",e=>{let b=e.target.closest("[data-action]");if(b&&!b.disabled){try{action(b.dataset.action)}catch(err){notify(err.message)}}});
dock.addEventListener("click",e=>{let b=e.target.closest("[data-view]");if(b&&!quantityDialog)setView(b.dataset.view)});
app.addEventListener("input",e=>{if(e.target.id==="notes"){s.notes=e.target.value;save()}if(e.target.id==="proposal"){s.proposalDirection??=terms(s).quote<0?"receive":"pay";s.proposal=e.target.value;save()}});
app.addEventListener("change",async e=>{if(e.target.id!=="importfile"||!e.target.files[0])return;try{
 let data=JSON.parse(await e.target.files[0].text()),incoming=data.runs|| (data.s?{[data.s.mode]:data.s}:{}),recs=data.record?[data.record]:data.meta?.records||[];
 if(!Object.keys(incoming).length&&!recs.length)throw Error("No run or records found");
 for(let [mode,q] of Object.entries(incoming)){if(!MODES.includes(mode)||q&&(!validRun(q)||q.mode!==mode))throw Error("Invalid save")}
 if(!Array.isArray(recs)||recs.some(r=>!r||!MODES.includes(r.mode)||!Number.isFinite(r.total)||typeof r.ended!=="string"))throw Error("Invalid records");
 if(!confirm("Import records and replace any matching saved run types? Other saved runs are kept."))return;
 for(let [mode,q] of Object.entries(incoming)){if(q)runs[mode]=q}
 meta.endless=!!(meta.endless||data.meta?.endless||recs.some(r=>r.mode==="campaign")||runs.endless);
 meta.records=[...meta.records,...recs].filter((r,i,a)=>a.findIndex(x=>x.ended===r.ended)===i).sort((a,b)=>b.ended.localeCompare(a.ended)).slice(0,100);
 s=data.s|| (data.active&&runs[data.active])||null;view="desk";render()
 }catch(err){notify(err.message)}});
render();if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").then(reg=>reg.update()).catch(console.warn);

