const fs=require('fs'),vm=require('vm'),path=require('path');
// Pass the generated replay code to reproduce the ordinary campaign.
const code=process.argv[2]||null;
const src=['sprites','engine'].map(x=>fs.readFileSync(path.join(__dirname,'..',x+'.js'),'utf8')).join('\n');
const run=vm.runInNewContext(src+`
(()=>{
const s=newRun("campaign", replayCode),events=[],cost={},statsRun={trades:0,journeys:0,commissions:0,upgrades:0,merchants:0},seen=new Set();
s.seeded=false;
function snap(type,title,detail,m=current(s),extra={}){
 const sc=scores(s);events.push({type,title,detail,day:s.day,town:REGIONS[s.town],merchant:m?.fool?-1:m?.id??null,gold:s.gold,total:sc.total,rank:sc.prestige,home:copy(s.home),caravan:copy(s.caravan),trophies:copy(s.trophies),capacity:capacity(s,activeKey(s)),active:activeKey(s),...extra});
}
function fmt(o){return Object.entries(o||{}).map(([k,n])=>n+" × "+k).join(", ")}
function transaction(side,k,n){
 let m=current(s),inv=s[activeKey(s)];resetOffer(s);selectItem(s,side,k,n);let t=terms(s);let initial=t.initial;
 let goal=Math.round(initial-Math.abs(initial)*.10); if(side==="sell")goal=Math.max(goal,-m.gold);
 if(goal<t.quote){for(let i=0;i<3;i++){let result=counter(s,goal);if(result==="accepted"||result==="firm"||result==="walked")break}}
 let net=terms(s).quote;
 if(m.walked||net>s.gold||-net>m.gold){resetOffer(s);return false}
 try{trade(s)}catch(e){resetOffer(s);return false}
 statsRun.trades++;
 if(side==="buy"){let prior=(inv[k]||0);cost[k]=((cost[k]||itemValue(k))*prior+net)/(prior+n)}
 snap(side,(side==="buy"?"Bought ":"Sold ")+n+" × "+k,(side==="buy"?"Paid ":"Received ")+Math.abs(net)+"g"+(net!==initial?" (initial "+Math.abs(initial)+"g)":""),m,{item:k,net,initial,quantity:n});
 return true;
}
function bestDest(){
 const inv=s[activeKey(s)];
 const options=REGIONS.map((t,i)=>({i,score:Object.entries(inv).reduce((a,[k,n])=>a+n*itemValue(k)*(importsByTown[i].includes(k)?1.45:exportsByTown[i].includes(k)?.55:1),0)-travelFare(s,i)*2+(i===s.town?25:0)}));
 if(qty(inv)<3)return s.town===3?3:3;
 options.sort((a,b)=>b.score-a.score);
 return options[0].i;
}
snap("start","A merchant opens for business","250g, empty stall, 30 days to build a fortune.",null);
while(!s.finished){
 if(s.day===1){let from=s.town;advance(s,3);statsRun.journeys++;snap("travel","Journey to Port Meridian","Departed "+REGIONS[from]+" · 25g round-trip fare",null);continue}
 snap("day","Day "+s.day+" begins","Visit the merchants of "+REGIONS[s.town]+".",null);
 while(current(s)&&!s.finished){
  let m=current(s),key=activeKey(s);statsRun.merchants++;seen.add(m.id);
  snap("encounter",m.fool?"Barnaby arrives":merchants[m.id][0]+" arrives",m.fool?"Village Fool":merchants[m.id][1]+" · "+merchants[m.id][2],m,{stock:copy(m.stock||{}),ask:copy(m.ask||{}),bid:copy(m.bid||{})});
  if(m.fool){
    for(let k of Object.keys(s[key]).sort((a,b)=>itemValue(b)-itemValue(a))){if(m.gold<=0)break;let a=foolQuestion(s,k);foolAnswer(s,k,a.correct);let n=foolMax(s,k);if(n){let price=foolSell(s,k,n);statsRun.trades++;snap("sell","Barnaby bought "+n+" × "+k,"Correct answer · received "+price+"g",m,{item:k,net:-price,quantity:n})}}
  }else{
    const sellKeys=Object.keys(s[key]).sort((a,b)=>(m.bid[b]-(cost[b]||itemValue(b)))-(m.bid[a]-(cost[a]||itemValue(a))));
    for(let k of sellKeys){let p=m.bid[k],base=cost[k]||itemValue(k);if(p<base*(s.day===30?.75:1.08))continue;let n=Math.min(s[key][k]||0,Math.floor(m.gold/Math.max(1,Math.ceil(p*1.1))));if(n)transaction("sell",k,n)}
    if(s.day<29){
      let choices=Object.keys(m.stock).filter(k=>m.ask[k]<=itemValue(k)*.78&&(!s[key][k]||qty(s[key])<capacity(s,key)[0])).sort((a,b)=>(itemValue(b)*1.22-m.ask[b])-(itemValue(a)*1.22-m.ask[a]));
      for(let k of choices){let p=m.ask[k],reserve=s.day<5?15:30;let n=Math.min(m.stock[k],Math.floor((s.gold-reserve)/p),capacity(s,key)[0]-qty(s[key]));if(!s[key][k]&&slots(s[key])>=capacity(s,key)[1])continue;if(n>0)transaction("buy",k,n);if(qty(s[key])>=capacity(s,key)[0])break}
      for(let r of RECIPES){if(!r.roles.includes(merchants[m.id][1])||m.used||!Object.entries(r.inputs).every(([k,n])=>(s[key][k]||0)>=n)||s.gold<commissionFee(s,r))continue;let fee=commissionFee(s,r);if(itemValue(r.output)<fee+Object.entries(r.inputs).reduce((a,[k,n])=>a+itemValue(k)*n,0))continue;commission(s,r.output);cost[r.output]=fee+Object.entries(r.inputs).reduce((a,[k,n])=>a+(cost[k]||itemValue(k))*n,0);statsRun.commissions++;snap("commission","Commissioned "+r.output,"Materials: "+fmt(r.inputs)+" · fee "+fee+"g",m,{item:r.output,net:fee});break}
    }
  }
  if(s.finished)break;
  dismiss(s);
  if(royal(s).encounter){chooseRoyal(s,"keep");snap("royal","Royal visitor","Kept the Gemstone Egg.",null)}
 }
 if(s.finished)break;
 if(s.day===30){advance(s);snap("finish","Campaign complete","Thirty days of commerce.",null);break}
 let dest=bestDest();if(s.day===29)dest=0;
 if(s.town===0){
  if(s.gold>2500&&storageTier(s,"caravan")<1){upgradeStorage(s,"caravan");statsRun.upgrades++;snap("upgrade","Upgraded caravan","Paid 1,000g for Tier 1 caravan.",null)}
  if(dest!==0){let result=transferAll(s,"home","caravan");if(result.moved)snap("pack","Packed the caravan",result.moved+" units loaded.",null)}
 }
 if(dest!==s.town&&s.gold>=travelFare(s,dest)){let from=s.town,fare=travelFare(s,dest);advance(s,dest);statsRun.journeys++;snap("travel","Journey to "+REGIONS[dest],"Departed "+REGIONS[from]+" · "+fare+"g fare",null);if(dest===0){let result=transferAll(s,"caravan","home");if(result.moved)snap("pack","Unpacked the caravan",result.moved+" units moved to stall.",null)}}else advance(s)
}
return {version:"0.7",seed:s.seed,results:scores(s),stats:statsRun,events};
})()`,{replayCode:code});
for(const e of run.events){if(e.type==='encounter'){e.ask=Object.fromEntries(Object.keys(e.stock).filter(k=>k in e.ask).map(k=>[k,e.ask[k]]));e.bid=Object.fromEntries(Object.keys(e[e.active]).filter(k=>k in e.bid).map(k=>[k,e.bid[k]]));}}
const target=process.argv[3]||path.join(__dirname,'replay-generated.json');fs.writeFileSync(target,JSON.stringify(run));
console.log(JSON.stringify({results:run.results,stats:run.stats,events:run.events.length,size:fs.statSync(target).size}));
