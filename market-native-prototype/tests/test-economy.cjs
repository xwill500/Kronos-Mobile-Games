const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'../ios/MarketNative/Web/index.html'),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function context(old=false){let elements=new Map,storage=old?{'mem-idle-v1':'{"cash":1e25,"points":481}'}:{};const node=id=>{if(!elements.has(id))elements.set(id,{style:{},classList:{toggle(){},add(){},remove(){}},textContent:'',innerHTML:'',disabled:false});return elements.get(id)};
const ctx=vm.createContext({console,document:{getElementById:node,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},setInterval(){},setTimeout(){},clearTimeout(){},assert,Date,Math});vm.runInContext(script,ctx);return ctx}
vm.runInContext(`
assert.equal(B.length,50);assert.equal(B[49][4],3600);assert.equal(A.length,64);assert.equal(s.cash,25);assert.equal(s.points,0);assert.equal(s.schema,11);assert.equal(s.owned.length,50);assert.equal(s.owned[0],1);assert(s.owned.slice(1).every(n=>n===0));
start(0);accrue(0,2000);assert.equal(s.cash,27);assert.equal(s.active[0],false);
buy(0);assert.equal(s.owned[0],2);assert(s.cash>=0);s.cash=1000;automate(0);let before=s.cash;accrue(0,60000);assert(s.cash>before);assert(passive()>0);
tier=4;update(true);assert($('content').innerHTML.includes('Interstellar Holdings'));assert(!$('content').innerHTML.includes('Corner Store'));assert.equal($('cytext49').textContent,'Acquire · 1h 00m');s.cash=1e100;bulk='MAX';let n=qty(49),c=cost(49,n);assert(n>0&&c<=s.cash&&cost(49,n+1)>s.cash);buy(49);assert(s.owned[49]===n);assert(s.cash>=0);assert(duration(49)>0);
s.owned[0]=100;check();assert(s.ach.includes('monopoly'));assert.equal(share(0),100);s.lifetime=1e10;s.run=1e8;check();assert(s.ach.includes('tooBig'));assert(prestigeGain()>0);s.points=prestigeGain();assert.equal(prestigeGain(),0);assert(shareholder()<2);
s.nextBailout=Date.now()+2000;let now=Date.now(),bank=s.cash,bc=s.bailouts;s.cash=0;accrue(now,now+BAIL_INTERVAL+3000);assert(s.cash>=5e7);assert.equal(s.bailouts,bc+2);
assert.equal(safe({cash:1e25,owned:[1],points:481}).cash,25);save();let restored=safe(JSON.parse(localStorage.getItem(KEY)));assert(restored.owned.length===50&&restored.points===s.points);
tab='achievements';update(true);assert($('content').innerHTML.includes('Secret achievement'));tab='hq';update(true);assert($('content').innerHTML.includes('Executive headquarters'));console.log('PASS: 50 businesses, 64 achievements, v1.0 reset, manual/auto, purchases, offline accrual, all pages, monopoly, capped prestige, bailout, save restore')
`,context(true));
let sim=context();vm.runInContext(`
s=fresh();s.nextEvent=Infinity;let seconds=0,report=[900,3600,86400,7*86400,30*86400],rIndex=0;
// Optimistic active investor: use actual cycle accrual, continually reinvest for strongest marginal passive-income ROI; automates as soon as affordable.
function invest(){
 let base=passive(0);let best=null;
 for(let i=0;i<N;i++){
  if(s.owned[i]&&!s.auto[i]&&s.cash>=B[i][5]){let v=reward(i)/duration(i)/B[i][5];if(!best||v>best.v)best={i,auto:true,v,c:B[i][5]}}
  if(s.owned[i]>=CAP)continue;
  const c=cost(i,1)+(s.auto[i]?0:s.owned[i]?B[i][5]:B[i][5]);if(c>s.cash)continue;
  let was=s.auto[i],own=s.owned[i];s.owned[i]++;s.auto[i]=true;let v=(passive(0)-base)/c;s.owned[i]=own;s.auto[i]=was;
  if(!best||v>best.v)best={i,c,v};
 }
 for(let u of U){if(s.up.includes(u[0])||u[2]>s.cash)continue;s.up.push(u[0]);let v=(passive(0)-base)/u[2];s.up.pop();if(v>0&&(!best||v>best.v))best={u,c:u[2],v}}
 if(!best)return false;
 if(best.u){s.up.push(best.u[0]);s.cash-=best.c}else if(best.auto){s.auto[best.i]=true;s.cash-=best.c}else{s.cash-=best.c;s.owned[best.i]++;s.auto[best.i]=true}
 return true;
}
while(seconds<report.at(-1)){
 let dt=seconds<300?2:seconds<3600?10:seconds<86400?60:600;dt=Math.min(dt,report[rIndex]-seconds);
 if(!s.auto[0]&&!s.active[0]){s.active[0]=true;s.prog[0]=0}accrue(seconds*1000,(seconds+dt)*1000);seconds+=dt;
 for(let count=0;count<25&&invest();count++){}
 if(seconds===report[rIndex]){console.log('SIM',seconds/3600+'h','lifetime',money(s.lifetime),'bank',money(s.cash),'passive/s',money(passive(0)),'businesses',s.owned.filter(n=>n>0).length);rIndex++}
}
`,sim);

