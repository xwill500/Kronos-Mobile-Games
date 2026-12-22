// UI state integration checks with a minimal DOM/storage harness (no browser required).
const fs=require('node:fs'),vm=require('node:vm');
const src=['sprites.js','engine.js','ui.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const storage=new Map(),elements={};
function el(){return {innerHTML:'',textContent:'',hidden:false,addEventListener(){},querySelectorAll(){return []},insertAdjacentHTML(){},classList:{toggle(){}},click(){}}}
const document={querySelector(k){if(k==='#proposal'){let m=elements['#app']?.innerHTML.match(/id="proposal" value="([^"]*)"/);return m?{value:globalThis.proposalValue??m[1]}:null}return elements[k]??=el()},querySelectorAll(){return []}};
const context=vm.createContext({console,document,navigator:{},window:{scrollTo(){}},location:{protocol:'file:'},confirm:()=>true,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},setProposal:v=>globalThis.proposalValue=v});
const run=code=>vm.runInContext(code,context);
run(src);
run(`
function check(c,m){if(!c)throw Error(m)}
action("new:campaign");
s.gold=10000;s.home={Diamond:1,Rope:3};s.queue=[makeEncounter(s,merchants.findIndex(m=>m[0]==="Beatrice"))];s.pointer=0;current(s).gold=10000;current(s).bid.Diamond=800;current(s).ask.Diamond=1000;resetOffer(s);render();
let diamond=catalogue.findIndex(g=>g[1]==="Diamond"), rope=catalogue.findIndex(g=>g[1]==="Rope");
action("item:sell:"+diamond+":1");check(app.innerHTML.includes('id="proposal" value="800"')&&app.innerHTML.includes('class="active" data-action="direction:receive"'),"sale defaults to receive");
setProposal("801");action("counter");check(s.home.Diamond===1&&s.gold===10000&&s.offer.quote===-801&&s.proposal==="801","counter does not execute prematurely");check(app.innerHTML.includes('id="proposal" value="801"'),"retained counteroffer");action("accept");check(s.gold===10801&&s.ledger[0].net===-801&&s.proposal===null,"accepted price and reset");
action("item:sell:"+rope+":1");action("direction:pay");check(s.proposalDirection==="pay","direction override");action("clearoffer");setProposal(undefined);
action("view:travel");action("travel:2");check(view==="pack"&&app.innerHTML.includes("Pack caravan"),"packing flow");action("packitem:"+rope+":1");action("depart");check(s.town===2&&s.caravan.Rope===1&&s.day===2,"packed departure");
action("view:menu");action("suspend");check(!s&&runs.campaign.day===2&&app.innerHTML.includes("Continue 30-day campaign"),"suspend");action("resume:campaign");check(s.day===2,"resume");
s.day=30;s.town=0;s.queue=[makeFool()];s.pointer=0;s.fool={day:30,spawned:true,appearedDay:30,appearedTown:0};render();action("advance");check(meta.records[0].detail.fool.seenDay===30&&meta.endless,"record Barnaby");check(meta.records[0].detail.days.some(r=>r[0]===30&&r[2].includes(-1)),"daily archive");
action("clear");action("view:scores");action("record:0");check(app.innerHTML.includes("Barnaby: Seen Day 30"),"record view");action("view:scores");action("backscore");action("new:campaign");action("suspend");action("new:endless");action("suspend");check(runs.campaign&&runs.endless&&app.innerHTML.includes("Continue endless career"),"dual slots");action("resume:endless");check(s.mode==="endless","resume endless");action("suspend");
`);
const data=JSON.parse(storage.get('kronos-barterers-fortune-v01-v04'));if(!data.runs.campaign||!data.runs.endless||data.active!==null)throw Error('persisted slots');
run(`
seededEntry=true;seedInput="";render();check(app.innerHTML.includes("Seeded runs are not counted towards the leaderboard.")&&app.innerHTML.includes('id="seedinput"'),"seed entry displays warning");
let threw=false;try{action("new:campaign")}catch(e){threw=true}check(threw,"blank seed prevented");
seedInput="charity";action("new:campaign");check(s.seed==="CHARITY"&&s.seeded,"seeded starts");s.pointer=s.queue.length;charityVisit(s);render();check(app.innerHTML.includes("Accept the King’s favor and loan"),"charity UI");action("charity");check(s.gold===5250&&s.trophies[FAVOR]===1,"claim UI");action("suspend");check(runs.campaign.seed==="CHARITY","seed persisted");action("resume:campaign");s.gold=FORTUNE_LIMIT;render();check(app.innerHTML.includes("A Fortune for the Ages")&&app.innerHTML.includes("CHARITY"),"wealth ending");check(meta.records[0].seeded===true,"seed archived");action("clear");action("view:scores");let parts=app.innerHTML.split("Seeded run history · unranked");check(!parts[0].includes("CHARITY")&&parts[1].includes("CHARITY"),"seeded excluded from ranks");action("backscore");
seededEntry=true;seedInput="nomad";action("new:campaign");action("view:inventory");check(!app.innerHTML.includes('data-action="inventory:home"')&&app.innerHTML.includes("caravan holds all your merchandise"),"nomad inventory UI");action("suspend");
seededEntry=true;seedInput="tradition";action("new:campaign");s.queue=[s.queue.find(m=>!m.fool)];s.pointer=0;current(s).stock.Rope=1;current(s).ask.Rope=14;current(s).bid.Wheat=4;action("item:buy:"+rope+":1");action("item:sell:"+catalogue.findIndex(g=>g[1]==="Wheat")+":1");check(app.innerHTML.includes("Accept barter")&&!app.innerHTML.includes('id="proposal"'),"tradition UI");action("accept");check(s.home.Rope===1,"tradition UI trade");action("suspend");
seededEntry=true;seedInput="countryfool";action("new:campaign");s.queue=[s.queue.find(m=>!m.fool)];s.pointer=0;s.home={Rope:1};action("item:sell:"+rope+":1");check(app.innerHTML.includes("countryanswer:"),"country question UI");action("countryanswer:"+rope+":"+current(s).answers.Rope.correct);action("item:sell:"+rope+":1");check(s.offer.sell.Rope===1,"country approval UI");action("suspend");
seededEntry=true;seedInput="qualitycontrol";action("new:campaign");s.queue=[s.queue.find(m=>!m.fool)];s.pointer=0;s.home={Rope:1};action("item:sell:"+rope+":1");check(app.innerHTML.includes("countryanswer:"),"quality control question UI");action("suspend");
seededEntry=true;seedInput="touristtrap";action("new:campaign");s.queue=[s.queue.find(m=>!m.fool)];s.pointer=0;s.home={Rope:2};current(s).gold=500;action("item:sell:"+rope+":1");check(app.innerHTML.includes("Special offer:")&&app.innerHTML.includes("500g"),"tourist promotion UI");setProposal("500");action("counter");check(s.home.Rope===2&&s.offer.quote===-500,"tourist counter not executed");action("accept");check(s.home.Rope===1&&current(s).touristUsed,"tourist confirmed");setProposal(undefined);action("view:handbook");action("book:Commerce");check(app.innerHTML.includes("Know your merchant")&&app.innerHTML.includes("Winemaker")&&app.innerHTML.includes("Usually selling"),"profession handbook");action("suspend");
console.log("Seeded menu, charity, wealth ending, leaderboard exclusion, Nomad, Tradition and CountryFool UI passed");
`);
storage.delete('kronos-barterers-fortune-v01-v04');
const old=run('newRun("campaign")');old.day=16;delete old.history;delete old.fool;delete old.startedDay;storage.set('kronos-barterers-fortune-v01',JSON.stringify(old));storage.set('kronos-barterers-fortune-v01-meta',JSON.stringify({endless:true,records:[{mode:"campaign",days:30,liquid:105,total:2391,prestige:"Commoner",trophyValue:0,ended:"2026-12-22T15:03:00Z"}]}));
const context2=vm.createContext({...context});vm.runInContext(src,context2);
const migrated=JSON.parse(storage.get('kronos-barterers-fortune-v01-v04'));
if(migrated.runs.campaign.startedDay!==16||migrated.meta.records[0].total!==2391||migrated.runs.campaign.fool.day<17)throw Error('legacy migration');
console.log('UI state: negotiation, packing, archive, dual resume, migration passed');
