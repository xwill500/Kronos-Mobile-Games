const fs=require('node:fs'),vm=require('node:vm');
const src=['sprites.js','engine.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
vm.runInNewContext(src+`
function check(v,m){if(!v)throw Error(m)}
function fails(f,m){let ok=false;try{f()}catch{ok=true}check(ok,m)}
const roles=new Set(merchants.map(m=>m[1]));check(roles.size===28&&Object.keys(PROFESSION_TRADE).length===28,"28 professions");
for(let role of roles){let [a,b]=PROFESSION_TRADE[role];check([...a,...b].every(k=>GOODS[k])&&!a.some(k=>b.includes(k)),"valid disjoint specialties "+role)}
let x=newRun("campaign","ECONOMYTEST");
let farmer=merchants.findIndex(m=>m[1]==="Farmer"),miner=merchants.findIndex(m=>m[1]==="Miner"),weaver=merchants.findIndex(m=>m[1]==="Weaver");
let before=JSON.stringify(preferences(x,farmer));x.day=10;x.town=5;
check(JSON.stringify(preferences(JSON.parse(JSON.stringify(x)),farmer))===before,"stable across town day reload");
for(let i=0;i<42;i++)check(Object.values(preferences(x,i)).sort((a,b)=>a-b).join()===""+[-.25,-.15,.15,.25],"four preferences");
let comparison={};
for(let [id,k,exportTown,importTown] of [[farmer,"Wheat",1,2],[miner,"Iron",2,1],[weaver,"Linen",1,0]]){
 let averages=[];for(let town of [exportTown,0,importTown]){x.town=town;let a=0,b=0;for(let i=0;i<100;i++){let m=withRandom(x,"price"+i,()=>makeEncounter(x,id));a+=m.ask[k];b+=m.bid[k];check(m.ask[k]>m.bid[k],"spread")}averages.push([a/100,b/100])}check(averages[0][0]<averages[1][0]*.85,"regional exports discounted: "+k);if(importTown!==0)check(averages[2][1]>averages[1][1]*1.15,"regional import premium "+k);comparison[k]=averages;
}
function fixture(seed){let s=newRun("campaign",seed);s.queue=[s.queue.find(m=>!m.fool)];s.pointer=0;s.gold=100000;s.home={Rope:5,Clay:1};let m=current(s);m.gold=1000;m.stock.Wheat=3;m.ask.Wheat=100;m.bid.Wheat=60;m.ask.Rope=150;m.bid.Rope=100;return s}
let a=fixture("test-offense");selectItem(a,"buy","Wheat",1);check(counter(a,49)==="walked"&&current(a).walked,"below half immediate walk");fails(()=>trade(a),"walked rejects");
a=fixture("test-offense");selectItem(a,"buy","Wheat",1);check(counter(a,50)!=="walked","half permitted");
a=fixture("test-offense");selectItem(a,"sell","Rope",1);check(counter(a,-201)==="walked","over double selling bid");
a=fixture("test-offense");selectItem(a,"sell","Rope",1);check(counter(a,-200)!=="walked","exactly double not instant walk");
a=fixture("test-offense");selectItem(a,"buy","Wheat",1);selectItem(a,"sell","Rope",1);check(counter(a,-40)!=="walked","mixed barter not unfair based on net alone");check(counter(a,-101)==="walked","mixed unfair");
a=fixture("test-spread");selectItem(a,"buy","Wheat",1);let min=terms(a).min;resetOffer(a);a.home.Wheat=1;selectItem(a,"sell","Wheat",1);check(min> -terms(a).min,"no normal negotiation roundtrip profit");
let cf=newRun("campaign","COUNTRYFOOL");let qc=newRun("campaign","QUALITYCONTROL");
for(let m of cf.queue.filter(m=>!m.fool))for(let [k,g] of Object.entries(GOODS))check(m.bid[k]>=g.value*2&&m.bid[k]<=g.value*3,"fools premium");
for(let m of qc.queue.filter(m=>!m.fool))for(let k of Object.keys(GOODS))check(m.bid[k]<m.ask[k],"quality control normal price");
for(let s of [cf,qc]){s.queue=[s.queue.find(m=>!m.fool)];s.pointer=0;s.home={Rope:1};s.gold=10000;let m=current(s);selectItem(s,"sell","Rope",1);check(m.question==="Rope","question gate");countryAnswer(s,"Rope",m.answers.Rope.correct);selectItem(s,"sell","Rope",1);trade(s);let k=Object.keys(m.stock).find(k=>k!=="Rope");selectItem(s,"buy",k,1);trade(s);if(s===cf){selectItem(s,"sell",k,1);check(!s.offer.sell[k],"no country buyback");s.offer.sell[k]=1;fails(()=>trade(s),"no forged buyback")}}
let t=fixture("TOURISTTRAP");selectItem(t,"sell","Rope",1);check(terms(t).tourist&&counter(t,-1001)==="firm"&&!current(t).walked,"tourist purse cap");check(counter(t,-1000)==="accepted"&&t.home.Rope===5,"explicit confirm");trade(t);check(t.gold===101000&&current(t).gold===0&&current(t).touristUsed,"exact tourist sale and consumes offer");
t=fixture("TOURISTTRAP");selectItem(t,"sell","Rope",2);check(!terms(t).tourist,"only one unit");resetOffer(t);selectItem(t,"sell","Rope",1);selectItem(t,"buy","Wheat",1);check(!terms(t).tourist,"no mixed tourist deal");resetOffer(t);selectItem(t,"sell","Rope",1);counter(t,-500);trade(t);selectItem(t,"sell","Rope",1);check(!terms(t).tourist&&counter(t,-500)==="walked","second deal ordinary");
console.log("28 professions, personal taste stability, regional market averages [export, home, import], offense thresholds, no roundtrip profit, CountryFool, QualityControl, TouristTrap passed",JSON.stringify(comparison));
`,{console,Math});
