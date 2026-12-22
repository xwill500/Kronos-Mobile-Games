const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/sprites.js','utf8')+fs.readFileSync(__dirname+'/engine.js','utf8');
const check=`
function check(cond,msg){if(!cond)throw Error(msg)}
check(catalogue.length===48,"catalogue count");check(merchants.length===42,"roster count");
for(let town of REGIONS)check(merchants.filter(m=>m[2]===town).length===7,"region roster");
check(RECIPES.length===6,"recipes");
for(let rec of RECIPES){check(GOODS[rec.output]&&Object.keys(rec.inputs).every(k=>GOODS[k]),"recipe ids");check(merchants.some(m=>rec.roles.includes(m[1])),"artisan availability");check(GOODS[rec.output].value>worth(rec.inputs)+rec.fee,"profitable commission")}
let s=newRun("campaign");check(s.gold===250&&s.day===1,"new campaign");check(s.queue.length>=4&&s.queue.length<=7,"encounters");s.home={"Iron":25,"Grapes":25};check(fits(s.home,"home"),"home capacity");try{transfer(s,"Iron",21,"home","caravan");throw Error("overload accepted")}catch(e){check(e.message==="Storage capacity exceeded","transfer rejection")};transfer(s,"Iron",20,"home","caravan");check(s.caravan.Iron===20&&s.home.Iron===5,"pack");advance(s,2);check(s.gold===225&&s.day===2&&s.town===2,"travel outbound");advance(s,3);check(s.gold===215&&s.day===3,"foreign travel");advance(s,0);check(s.gold===215&&s.day===4,"free return");displayTrophy(s,"Iron",1,"caravan");check(s.trophies.Iron===1&&s.caravan.Iron===19,"permanent trophy");
let q=newRun("campaign");for(let i=0;i<29;i++)advance(q);check(q.day===30&&!q.finished,"day 30 playable");advance(q);check(q.finished&&q.day===30,"campaign ends after 30");
let e=newRun("endless");for(let i=0;i<50;i++)advance(e);check(!e.finished&&e.day===51,"endless");
for(let rec of RECIPES){let c=newRun("campaign");c.gold=5000;c.home=copy(rec.inputs);let id=merchants.findIndex(m=>rec.roles.includes(m[1]));c.queue=[makeEncounter(c,id)];c.pointer=0;let before=c.gold;commission(c,rec.output);check(c.home[rec.output]===1&&c.gold===before-rec.fee&&current(c).used,"commission "+rec.output);try{commission(c,rec.output);throw Error("duplicate accepted")}catch(e){check(e.message==="One commission per day","commission limit")}}
let f=newRun("campaign"),m=current(f),k=Object.keys(m.stock)[0];f.gold=10000;let initial=m.stock[k],mGold=m.gold;selectItem(f,"buy",k,1);let p=terms(f).quote;trade(f);check(f.home[k]===1&&(m.stock[k]||0)===initial-1&&m.gold===mGold+p,"purchase");selectItem(f,"sell",k,1);let sale=terms(f).quote;trade(f);check(!f.home[k]&&m.stock[k]===initial&&sale<0,"sale");selectItem(f,"buy",k,1);let prior=terms(f).quote;counter(f,prior-1);check(f.offer.round>=1||f.home[k]===1,"counter resolves");
// Force secret scenarios rather than waiting for a rare roll.
let secret=newRun("endless");secret.gold=6000;let crown=merchants.findIndex(m=>m[2]==="Crownsgate");secret.queue=[makeEncounter(secret,crown)];secret.pointer=0;current(secret).eggOffer=true;buyEgg(secret);check(secret.gold===1000&&secret.trophies[EGG]===1&&!GOODS[EGG],"egg purchase trophy only");try{buyEgg(secret);throw Error("duplicate egg")}catch(e){check(e.message==="Offer unavailable","one egg")}tickRoyal(secret,true);check(royal(secret).encounter,"king encounter");chooseRoyal(secret,"return");check(secret.trophies[FAVOR]===1&&!secret.trophies[EGG],"return outcome");let beforeLoan=scores(secret).total;royalLoan(secret,5000);check(scores(secret).total===beforeLoan&&secret.gold===6000,"debt does not inflate total");try{royalLoan(secret,100);throw Error("duplicate loan")}catch(e){check(e.message==="Loan unavailable","one loan")};repayRoyal(secret);check(secret.gold===1000&&!debt(secret),"repayment");royalLoan(secret,100);secret.day=royal(secret).loan.due+1;checkLoan(secret);check(royal(secret).loan.defaulted&&debt(secret)===100,"loan default");
let keep=newRun("campaign");keep.gold=6000;keep.queue=[makeEncounter(keep,crown)];keep.pointer=0;current(keep).eggOffer=true;buyEgg(keep);tickRoyal(keep,true);chooseRoyal(keep,"keep");check(keep.trophies[EGG]===1&&!royal(keep).favor&&royal(keep).resolved,"keep outcome");
let capTest=newRun("campaign");capTest.home={"Iron":10};capTest.caravan={"Clay":19};check(transferMax(capTest,"Iron","home","caravan")===1,"max quantity units");capTest.caravan=Object.fromEntries(Object.keys(GOODS).slice(0,10).map(k=>[k,1]));check(transferMax(capTest,"Iron","home","caravan")===0,"max quantity slots");
let counts={4:0,5:0,6:0,7:0};let visitors=0,encs=0,completed=0,totalTrades=0,wealth=[];
for(let run=0;run<100;run++){let a=newRun("campaign");for(let day=1;day<=30;day++){
 counts[a.queue.length]++;check(new Set(a.queue.map(m=>m.id)).size===a.queue.length,"duplicate NPC");for(let m of a.queue){encs++;if(merchants[m.id][2]!==REGIONS[a.town])visitors++}
 while(current(a)){let merchant=current(a);let inv=a[activeKey(a)];
 // A simple heuristic sells favorable holdings and buys goods below assessed value.
 for(let [k,n] of Object.entries(inv)){if(merchant.bid[k]>=GOODS[k].value&&merchant.gold>=merchant.bid[k]){selectItem(a,"sell",k,1);try{trade(a);totalTrades++}catch{resetOffer(a)}}}
 let good=Object.keys(merchant.stock).filter(k=>merchant.ask[k]<=GOODS[k].value*.85&&merchant.ask[k]<=a.gold).sort((x,y)=>GOODS[y].value/merchant.ask[y]-GOODS[x].value/merchant.ask[x])[0];if(good){selectItem(a,"buy",good,1);try{trade(a);totalTrades++}catch{resetOffer(a)}}
 check(a.gold>=0&&merchant.gold>=0&&fits(a.home,"home")&&fits(a.caravan,"caravan"),"state invariant");dismiss(a)}
 if(day<30&&a.town===0&&day%5===0&&a.gold>=25){for(let [k,n] of Object.entries(a.home)){try{transfer(a,k,Math.min(n,2),"home","caravan")}catch{}}advance(a,1+(day%5))}
 else if(day<30&&a.town!==0&&day%5===3){advance(a,0);for(let [k,n] of Object.entries(a.caravan)){try{transfer(a,k,n,"caravan","home")}catch{}}}
 else advance(a);
 }check(a.finished,"simulation campaign completion");completed++;wealth.push(scores(a).total)}
 console.log(JSON.stringify({completed,encounters:encs,trades:totalTrades,counts,visitorRate:visitors/encs,wealth:{min:Math.min(...wealth),max:Math.max(...wealth),average:wealth.reduce((a,b)=>a+b,0)/wealth.length}}));
`;
vm.runInNewContext(src+check,{console,Math});
