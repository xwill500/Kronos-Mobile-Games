// The Barterer's Fortune 0.7 — pure game engine. Sprites and catalogue are defined first.
const REGIONS=["Oakbridge","Ashford","Ironhaven","Port Meridian","Eldergrove","Crownsgate"];
const exportsByTown=[[],["Wheat","Apples","Grapes","Cheese","Wool","Cotton"],["Coal","Copper","Iron","Tin","Silver","Gold Ingot","Iron Tools"],["Coffee","Saffron","Olive Oil","Silk","Pearls","Fine Wine","Incense"],["Timber","Honey","Clay","Leather","Amber","Fossil"],["Velvet","Golden Brocade","Perfume","Ruby","Diamond","Porcelain"]];
const importsByTown=[[],["Copper","Iron","Iron Tools","Olive Oil","Leather","Perfume","Porcelain"],["Wheat","Apples","Cheese","Wool","Timber"],["Grapes","Cotton","Coal","Tin","Honey","Clay","Ruby","Diamond"],["Coffee","Silk","Incense","Velvet","Golden Brocade"],["Silver","Gold Ingot","Saffron","Pearls","Fine Wine","Amber","Fossil"]];
const GOODS=Object.fromEntries(catalogue.map(([cat,name,value])=>[name,{cat,value}]));
const RECIPES=[
{output:"Pottery",inputs:{"Clay":2},fee:3,roles:["Potter"]},
{output:"Fine Wine",inputs:{"Grapes":3},fee:5,roles:["Winemaker"]},
{output:"Fine Sword",inputs:{"Timber":1,"Iron":2},fee:14,roles:["Blacksmith"]},
{output:"Tapestry",inputs:{"Dyed Cloth":2,"Silk":1},fee:50,roles:["Weaver","Silk merchant"]},
{output:"Jeweled Crown",inputs:{"Gold Ingot":1,"Ruby":1},fee:100,roles:["Jeweler"]},
{output:"Royal Scepter",inputs:{"Gold Ingot":2,"Diamond":1},fee:175,roles:["Jeweler"]}];
const CLASSES=[[0,"Commoner"],[100,"Tradesman"],[500,"Burgher"],[1500,"Esteemed Merchant"],[4000,"Patrician"],[10000,"Aristocrat"],[25000,"Nobility"],[50000,"Magnate"]];
const cap={home:[50,20],caravan:[20,10]},clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),rand=(a,b)=>a+Math.floor(random()*(b-a+1)),pick=a=>a[rand(0,a.length-1)],copy=o=>JSON.parse(JSON.stringify(o));
function hash(str){let h=2166136261;for(let c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
// An isolated RNG stream for each day/location, merchant, and dialogue.
const SPECIAL_SEEDS=new Set(("GOLDRUSH RICHGIRL SHOPAHOLIC INHERITANCE PICKPOCKET ROYALDEBT INFLATION BLACKFRIDAY PENNYPINCHER WINDOWSHOPPER BARNABY BARNABYVERSE COUNTRYFOOL EGGSBENEDICT ROYALUP MONOPOLY MERCANTILISM TRADITION TRUSTISSUES FAMILYDISCOUNT ARTISAN HOARDER MINIMALIST NOMAD GROUNDED ROADTRIP DRUNKARD OAKBRIDGE ASHFORD IRONHAVEN PORTMERIDIAN ELDERGROVE CROWNSGATE SMARTICLES HAGGLERS CHARITY QUALITYCONTROL TOURISTTRAP").split(" "));
const normalizeSeed=v=>String(v??"").trim().toUpperCase().slice(0,64);
const rule=(s,name)=>s?.seeded===true&&s.seed===name;
const seedCode=()=>("R-"+Math.floor(Math.random()*0x100000000).toString(36)+"-"+Math.floor(Math.random()*0x100000000).toString(36)).toUpperCase();
let randomSource=null;
function random(){return randomSource?randomSource():Math.random()}
function seededRandom(seed){let a=hash(seed);return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
function withRandom(s,key,fn){let prior=randomSource;try{if(s?.seed)randomSource=seededRandom(s.seed+"|"+key);return fn()}finally{randomSource=prior}}
const STORAGE_TIERS={home:[[50,20],[75,25],[100,30],[200,40],[300,48],[400,48]],caravan:[[20,10],[25,15],[30,20],[50,30],[75,40],[100,48]]};
const STORAGE_PRICES=[0,1000,2000,5000,10000,20000];
function storageTier(s,key){const t=s?.storageTiers?.[key];return Number.isInteger(t)&&t>=0&&t<=5?t:0}
function capacity(s,key){if(rule(s,"HOARDER"))return key==="home"?[250,48]:[100,48];if(rule(s,"MINIMALIST"))return [5,5];if(rule(s,"NOMAD")&&key==="home")return [0,0];return STORAGE_TIERS[key][storageTier(s,key)]}
function storageEligible(s,key){return !!STORAGE_TIERS[key]&&!rule(s,"HOARDER")&&!rule(s,"MINIMALIST")&&!(rule(s,"NOMAD")&&key==="home")}
function upgradeStorage(s,key){if(s.finished||s.town!==0||!storageEligible(s,key))throw Error("Storage upgrade unavailable");let tier=storageTier(s,key);if(tier>=5)throw Error("Maximum storage tier");let cost=STORAGE_PRICES[tier+1];if(s.gold<cost)throw Error("Not enough gold");s.storageTiers??={home:0,caravan:0};s.gold-=cost;s.storageTiers[key]=tier+1;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Storage workshop",note:(key==="home"?"Stall":"Caravan")+" storage upgrade · Tier "+(tier+1),net:cost});resetOffer(s)}
function transferAll(s,from,to){if(s.town!==0||s.finished||rule(s,"NOMAD")||from===to||!["home","caravan"].includes(from)||!["home","caravan"].includes(to))throw Error("Transfer unavailable");let moved=0;
 // Existing destination stacks first, then remaining inventory in display order; respect both capacity limits.
 const items=Object.keys(s[from]).sort((a,b)=>Number(!!s[to][b])-Number(!!s[to][a]));
 for(const k of items){let n=transferMax(s,k,from,to);if(n){transfer(s,k,n,from,to);moved+=n}}
 return {moved,remaining:qty(s[from])}
}
function travelFare(s,dest){if(dest===s.town||rule(s,"ROADTRIP"))return 0;if(rule(s,"GROUNDED"))return 5000;return s.town===0?25:dest===0?0:10}
const FORTUNE_LIMIT=1000000000,PRICE_LIMIT=1000000000;
function checkFortune(s){if(!s.finished&&s.gold>=FORTUNE_LIMIT){s.finished=true;s.ending="fortune";return true}return false}
function qty(inv){return Object.values(inv).reduce((a,b)=>a+b,0)}
function slots(inv){return Object.keys(inv).filter(k=>inv[k]>0).length}
const EGG="The Gemstone Egg",FAVOR="The King's Favor",ROYAL_LIMIT=5000;
const specialValues={[EGG]:5000,[FAVOR]:1000};
function itemValue(k){return GOODS[k]?.value||specialValues[k]||0}
function worth(inv){return Object.entries(inv).reduce((a,[k,n])=>a+itemValue(k)*n,0)}
function royal(s){return s.royal??=( {egg:false,remaining:0,encounter:false,resolved:false,favor:false,loan:null} )}
function debt(s){return royal(s).loan?.amount||0}
function checkLoan(s){let l=royal(s).loan;if(l&&s.day>l.due)l.defaulted=true}
function buyEgg(s){let m=current(s),r=royal(s);if(s.finished||!m||m.walked||!m.eggOffer||r.egg||rule(s,"CHARITY"))throw Error("Offer unavailable");if(s.gold<5000)throw Error("Not enough gold");s.gold-=5000;m.gold+=5000;s.trophies[EGG]=1;r.egg=true;r.eggDay=s.day;r.remaining=withRandom(s,"royal|"+s.day+"|"+s.town+"|"+m.id,()=>rand(1,3));m.eggOffer=false;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:merchants[m.id][0],note:EGG,net:5000});resetOffer(s);s.offer.message="An extraordinary acquisition."}
function tickRoyal(s,force=false){let r=royal(s);if(r.egg&&!r.resolved&&!r.encounter){r.remaining--;if(force||r.remaining<=0){r.encounter=true;r.encounterDay=s.day;r.encounterTown=s.town}}}
function chooseRoyal(s,choice){let r=royal(s);if(!r.encounter||r.resolved||s.finished||!["return","keep"].includes(choice))throw Error("No royal encounter");r.encounter=false;r.resolved=true;r.choice=choice;r.choiceDay=s.day;if(choice==="return"){delete s.trophies[EGG];s.trophies[FAVOR]=1;r.favor=true;}}
function royalLoan(s,n){let r=royal(s);if(s.finished||!r.favor||r.loan||!Number.isInteger(n)||n<100||n>ROYAL_LIMIT||n%100)throw Error("Loan unavailable");r.loan={amount:n,due:s.mode==="campaign"?Math.min(30,s.day+30):s.day+30,defaulted:false};s.gold+=n;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Royal treasury",note:"Royal loan · due Day "+r.loan.due,net:-n});checkFortune(s)}
function repayRoyal(s){let r=royal(s),l=r.loan;checkLoan(s);if(!l||l.defaulted||s.finished)throw Error("No payable loan");if(s.gold<l.amount)throw Error("Not enough gold");s.gold-=l.amount;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Royal treasury",note:"Royal loan repaid",net:l.amount});r.loan=null}
function transferMax(s,k,from,to){if(!s[from]||!s[to]||(!s[to][k]&&slots(s[to])>=capacity(s,to)[1]))return 0;return Math.max(0,Math.min(s[from][k]||0,capacity(s,to)[0]-qty(s[to])))}

function fits(inv,key,s){return !!inv&&qty(inv)<=capacity(s,key)[0]&&slots(inv)<=capacity(s,key)[1]&&Object.values(inv).every(n=>Number.isInteger(n)&&n>=0)}
function add(inv,k,n){if(!GOODS[k])throw Error("Unknown item");let v=(inv[k]||0)+n;if(v<0)throw Error("Not enough "+k);if(v)inv[k]=v;else delete inv[k]}
function classOf(v){return CLASSES.filter(([n])=>v>=n).at(-1)[1]}
function scores(s){return {liquid:s.gold,total:s.gold+worth(s.home)+worth(s.caravan)+worth(s.trophies)-debt(s),debt:debt(s),prestige:classOf(worth(s.trophies)),trophyValue:worth(s.trophies),days:s.day,mode:s.mode,trophies:qty(s.trophies),seed:s.seed||null,seeded:s.seeded===true,ending:s.ending||null}}
function stats(id){let h=hash(merchants[id][0]);return {flex:20+h%76,persist:15+(h>>>8)%81}}
function roleCategories(role){if(/cloth|weav|silk|fur|wool/i.test(role))return ["Textiles"];if(/smith|iron|miner|metal|tool|armor|stone/i.test(role))return ["Raw materials","Manufactured goods"];if(/jewel|luxury|gem|royal|art collector|antiqu|curio/i.test(role))return ["Luxury goods","Antiquities"];if(/potter|household/i.test(role))return ["Manufactured goods","Raw materials"];if(/spice|farm|grain|dairy|honey|herbal|provision|wine|vintner|forag/i.test(role))return ["Agriculture","Luxury goods"];if(/wood/i.test(role))return ["Raw materials"];return ["Agriculture","Raw materials","Textiles","Manufactured goods","Luxury goods","Antiquities"]}
// Profession profiles: goods supplied at a discount, and goods sought for use or resale.
const PROFESSION_TRADE={
 "Weaver":[["Linen","Dyed Cloth","Tapestry"],["Wool","Cotton","Silk"]],
 "Antiquarian":[["Ancient Coin","Fossil","Ancient Scroll","Ancient Statuette"],["Diamond","Ruby","Ornate Chalice","Ceremonial Dagger","Jeweled Crown","Royal Scepter"]],
 "General trader":[[],[]],
 "Household merchant":[["Pottery","Glassware","Rope","Linen"],["Cheese","Honey","Olive Oil","Iron Tools"]],
 "Potter":[["Pottery","Porcelain"],["Clay","Coal","Timber"]],
 "Dairy merchant":[["Cheese"],["Wheat","Pottery","Rope"]],
 "Farmer":[["Wheat","Apples","Grapes"],["Iron Tools","Rope","Leather"]],
 "Grain dealer":[["Wheat"],["Rope","Linen","Iron Tools"]],
 "Wool merchant":[["Wool","Linen"],["Rope","Iron Tools","Pottery"]],
 "Blacksmith":[["Iron Tools","Fine Sword"],["Iron","Coal","Timber"]],
 "Miner":[["Coal","Copper","Iron","Tin","Silver","Gold Ingot"],["Iron Tools","Rope","Wheat","Cheese"]],
 "Metals broker":[["Copper","Iron","Tin","Silver","Gold Ingot"],["Coal","Rope","Iron Tools"]],
 "Toolmaker":[["Iron Tools","Rope"],["Iron","Timber","Leather"]],
 "Armorer":[["Armor","Fine Sword"],["Iron","Leather","Coal"]],
 "Maritime importer":[["Coffee","Saffron","Olive Oil","Silk","Pearls"],["Timber","Rope","Iron Tools"]],
 "Spice trader":[["Coffee","Saffron","Incense"],["Pottery","Glassware","Silk"]],
 "Gem dealer":[["Amber","Pearls","Ruby","Diamond"],["Gold Ingot","Silver","Ivory Carving"]],
 "Silk merchant":[["Silk","Velvet","Golden Brocade"],["Dyed Cloth","Cotton","Tapestry"]],
 "Ship supplier":[["Rope","Timber","Iron Tools"],["Iron","Leather","Linen","Cheese"]],
 "Herbalist":[["Honey","Incense","Olive Oil"],["Pottery","Glassware","Saffron"]],
 "Wood merchant":[["Timber"],["Iron Tools","Rope","Iron"]],
 "Winemaker":[["Fine Wine"],["Grapes","Pottery","Timber"]],
 "Forager":[["Honey","Amber","Apples","Fossil"],["Rope","Iron Tools","Leather"]],
 "Luxury broker":[["Velvet","Golden Brocade","Perfume","Jeweled Crown","Royal Scepter"],["Silk","Fine Wine","Diamond","Ruby","Gold Ingot"]],
 "Jeweler":[["Jeweled Crown","Royal Scepter","Ornate Chalice"],["Gold Ingot","Silver","Ruby","Diamond","Pearls"]],
 "Perfumer":[["Perfume"],["Olive Oil","Incense","Saffron","Glassware"]],
 "Art collector":[["Ivory Carving","Tapestry","Ancient Statuette"],["Ancient Scroll","Fossil","Ancient Coin","Diamond","Ruby","Golden Brocade","Royal Scepter","Jeweled Crown"]],
 "Fur merchant":[["Leather","Wool"],["Iron Tools","Rope","Dyed Cloth"]]
};
function professionTrade(id){return PROFESSION_TRADE[merchants[id][1]]||[[],[]]}
// A merchant has four stable, hidden preferences per run. Independent of day and market RNG.
function preferences(s,id){return withRandom(s,"preferences|"+id,()=>{let pool=Object.keys(GOODS),out={};for(let v of [.25,.15,-.15,-.25]){let k=pool.splice(rand(0,pool.length-1),1)[0];out[k]=v}return out})}
function questionRule(s){return rule(s,"COUNTRYFOOL")||rule(s,"QUALITYCONTROL")}
function noBuyback(s){return rule(s,"SHOPAHOLIC")||rule(s,"COUNTRYFOOL")}
function touristEligible(s,m=current(s)){return rule(s,"TOURISTTRAP")&&m&&!m.fool&&!m.touristUsed&&!qty(s.offer.buy)&&qty(s.offer.sell)===1}
function selectWeighted(items,weights){let n=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<items.length;i++){n-=weights[i];if(n<0)return items[i]}return items.at(-1)}
function dayCount(){return selectWeighted([4,5,6,7],[40,30,20,10])}
function activeKey(s){return s.town===0&&!rule(s,"NOMAD")?"home":"caravan"}
function makeEncounter(s,id){let m=merchants[id],orig=REGIONS.indexOf(m[2]),cats=roleCategories(m[1]),exported=exportsByTown[orig],demand=importsByTown[s.town],stock={},ask={},bid={},loyal=s.loyalty[id]||0;let names=Object.keys(GOODS),[supply,interest]=professionTrade(id),prefs=preferences(s,id);let sw=names.map(k=>{let v=GOODS[k].value;return k==="Gold Ingot"?0:(supply.includes(k)?10:cats.includes(GOODS[k].cat)?2:0.6)*(exported.includes(k)?5:1)*Math.max(.15,Math.min(3,70/v))});
 let stockCount=rand(5,8);for(let i=0;i<stockCount;i++){let k=selectWeighted(names,sw);let v=GOODS[k].value;stock[k]=(stock[k]||0)+(exported.includes(k)?(v>200?1:v>65?rand(2,4):rand(4,10)):(v>200?1:v>65?rand(1,2):rand(2,7)))}
 // Guarantee specialization-relevant regional stock without guaranteeing any particular item.
 let core=(supply.length?supply:exported.filter(k=>cats.includes(GOODS[k].cat))).filter(k=>k!=="Gold Ingot");if(core.length&&!core.some(k=>stock[k])){let k=selectWeighted(core,core.map(k=>Math.max(.15,Math.min(3,70/GOODS[k].value))));stock[k]=GOODS[k].value>200?1:GOODS[k].value>65?rand(2,4):rand(4,10)}
 // Gold is deliberately rare even in its source region; at most one ingot.
 let goldChance=orig===2&&cats.includes("Raw materials")?.10:m[1]==="Jeweler"?.05:.005;
 if(random()<goldChance)stock["Gold Ingot"]=1;
 // Artisans may offer their outputs, and have a chance to stock one input.
 for(let rec of RECIPES.filter(x=>x.roles.includes(m[1])))if(random()<.55)stock[rec.output]=(stock[rec.output]||0)+1;
 let gold=rand(180,420)+Math.round(s.day*5)+(orig===5?rand(450,1500):0)+(cats.includes("Antiquities")?rand(350,1700):0);
 // A few specialist buyers have sufficient cash for exceptional pieces.
 if(cats.includes("Antiquities")&&/antiqu|art collector|curio|jewel|luxury|gem|royal/i.test(m[1]))gold=Math.max(gold,rand(1400,3200));
 for(let k of names){let v=GOODS[k].value;
 let abundant=exportsByTown[s.town].includes(k),wanted=demand.includes(k);
 let regional=abundant?rand(50,70)/100:wanted?rand(135,165)/100:(rand(90,110)/100);if(s.town===0)regional=1;
 let occupational=supply.includes(k)?rand(80,90)/100:interest.includes(k)?rand(110,120)/100:1;
 // Especially wealthy specialists remain viable buyers of expensive collectibles.
 if(interest.includes(k)&&["Diamond","Ruby","Jeweled Crown","Royal Scepter"].includes(k)&&!abundant)occupational*=1.20;
 let base=v*regional*occupational,spread=s.town===0?.15:.08,pref=prefs[k]||0;
 bid[k]=Math.max(1,Math.floor(base*(1-spread+loyal*.0015)*(1+pref)));
 ask[k]=Math.max(2,bid[k]+1,Math.ceil(base*(1+spread-loyal*.0018)));
 }
 let result={id,stock,gold,ask,bid,used:false,walked:false,trades:0,loyalEarned:0,eggOffer:!rule(s,"CHARITY")&&orig===5&&!royal(s).egg&&random()<.005};
 applySeedMarket(s,result,orig,cats);return result}
function applySeedMarket(s,m,orig,cats){
 let list=exportsByTown[orig].length?exportsByTown[orig]:Object.keys(GOODS).filter(k=>cats.includes(GOODS[k].cat));
 if(rule(s,"MONOPOLY")){let choices=orig===5?[...list,"Gold Ingot","Silver"]:list;m.stock={[pick(choices.length?choices:Object.keys(GOODS))]:100}}
 if(rule(s,"MERCANTILISM")&&orig!==0){m.stock=Object.fromEntries(Object.entries(m.stock).filter(([k])=>list.includes(k)));if(!Object.keys(m.stock).length)m.stock[pick(list)]=1}
 if(rule(s,"GOLDRUSH")){
  let local=[...exportsByTown[s.town]];if(s.town===5)local.push("Silk","Gold Ingot");
  if(local.length){let k=s.town===3?"Fine Wine":pick(local);m.stock[k]=Math.max(m.stock[k]||0,GOODS[k].value>200?1:rand(3,7));for(let k of local){m.ask[k]=Math.max(1,Math.round(GOODS[k].value*rand(5,15)/100));m.bid[k]=Math.max(1,Math.min(m.ask[k],Math.round(m.ask[k]*.8)))}}
 }
 if(rule(s,"RICHGIRL")){m.stock.Diamond=1;m.ask.Diamond=rand(25,75);m.bid.Diamond=Math.min(m.ask.Diamond-1,rand(10,25))}
 if(rule(s,"SHOPAHOLIC")){m.gold=10000;m.purchased={};for(let k of Object.keys(GOODS))m.bid[k]=m.ask[k]*3}
 if(rule(s,"COUNTRYFOOL")){m.purchased={};for(let k of Object.keys(GOODS))m.bid[k]=Math.round(GOODS[k].value*rand(200,300)/100)}
 if(rule(s,"WINDOWSHOPPER")){m.gold=25;for(let k of Object.keys(m.stock))m.stock[k]=Math.max(m.stock[k],GOODS[k].value>200?2:5)}
 if(rule(s,"INFLATION")){let mul=Math.min(PRICE_LIMIT,Math.pow(1.1,s.day-1));m.gold=Math.min(PRICE_LIMIT,Math.round(m.gold*mul));for(let k of Object.keys(GOODS)){m.ask[k]=Math.min(PRICE_LIMIT,Math.round(m.ask[k]*mul));m.bid[k]=Math.min(Math.max(1,m.ask[k]-1),Math.round(m.bid[k]*mul))}}
 if(rule(s,"BLACKFRIDAY")&&s.day%5===0){for(let k of Object.keys(GOODS)){m.ask[k]=Math.max(1,Math.round(m.ask[k]*.25));m.bid[k]=Math.max(1,Math.min(m.ask[k],Math.round(m.bid[k]*.25)))}}
 if(rule(s,"HAGGLERS"))for(let k of Object.keys(GOODS)){m.ask[k]=Math.ceil(m.ask[k]*1.05);m.bid[k]=Math.max(1,Math.floor(m.bid[k]*.95))}
 if(rule(s,"ROYALUP")){let k=pick(["Golden Brocade","Velvet","Silk","Gold Ingot","Ruby","Diamond","Ornate Chalice","Ceremonial Dagger","Jeweled Crown","Royal Scepter"]);m.stock[k]=Math.max(1,m.stock[k]||0)}
}

// Secret encounter data: [question, accepted answer, rejected answer, acceptance, rejection].
const FOOL_LINES={
"Wheat":["What do I want with all this wheat?","You could have it milled into flour.","You could feed it to your chickens.","Bread! I can smell it already.","My chickens have a better diet than I do."],
"Apples":["These apples look rather ordinary. Why should I buy them?","They're perfect for a fresh apple pie.","You could press them into cider.","Pie? Say no more, good merchant.","Cider takes far too much patience."],
"Grapes":["What shall I do with these little things?","Make yourself a fine batch of wine.","Put them in a fruit salad.","Wine! A drink worthy of my reputation.","Salad sounds suspiciously healthy."],
"Cheese":["Why does this smell like that?","It's been aged to improve its flavor.","The previous owner wore it as a shoe.","Ah, vintage cheese. Very distinguished.","I have shoes already, thank you."],
"Honey":["What's so special about honey?","It sweetens your food.","It attracts bees.","My porridge shall be magnificent.","I've enough things chasing me."],
"Olive Oil":["What am I supposed to do with this oil?","To lather your body in it.","To cook your supper.","Finally! Someone understands skincare.","My supper can stay dry."],
"Coffee":["Why would I want these bitter beans?","They'll help you stay awake.","You could use them to flavor a dessert.","Good! I've been missing half my mornings.","I prefer my desserts sweet."],
"Saffron":["What am I ever going to use this for?","Give your meals the flavor of royalty.","Use it to give your stew a little color.","Royalty! My favorite flavor.","I can barely see my stew in the dark."],
"Clay":["Why would I pay for a lump of earth?","You could turn it into a sturdy pot.","Use it to seal a gap in your wall.","A pot of my own! What luxury.","The draft keeps me alert."],
"Timber":["What should I do with these logs?","Build yourself a house.","Burn them for warmth.","A house! I shall name it Barnaby Hall.","Burn it? After I've paid for it?!"],
"Coal":["Why are these stones so filthy?","They'll keep your hearth burning hot.","You could sell them to the blacksmith.","A warm hearth beats another blanket.","Why should he get all the warmth?"],
"Copper":["What would I do with this metal?","Make fine cookware.","Trade it for other metals.","A copper pot will impress my neighbors.","I've only just acquired the copper."],
"Iron":["Why is this so heavy?","It's a sturdy metal for making tools.","You could use it to reinforce a door.","Sturdy tools! For sturdy men like me.","My door is mostly a curtain."],
"Tin":["What good is tin to a man like me?","Use it to make bronze with copper.","Use it to coat a cooking pot.","Bronze sounds like the beginning of a fortune.","I've barely got one cooking pot."],
"Silver":["What makes this special?","It can be made into handsome jewelry.","It could become a set of cutlery.","I shall sparkle in the village square.","I haven't mastered forks yet."],
"Gold Ingot":["What should a wealthy fellow do with gold?","Make a magnificent piece of jewelry.","Keep it safely as savings.","Something magnificent, naturally!","Saving it sounds dreadful."],
"Linen":["What's the advantage of linen?","It makes cool, comfortable summer clothing.","It makes good curtains.","At last, a summer without sweating.","My windows are shutters."],
"Wool":["Why would I need wool?","It makes a warm winter coat.","It makes a cozy rug.","My toes can wait; my chest cannot.","The floor is already quite content."],
"Cotton":["What makes this cloth useful?","It's light and comfortable to wear.","It can be made into cleaning cloths.","Comfort suits a gentleman.","I'm not buying something to clean with."],
"Leather":["What shall I make from this leather?","A durable pair of boots.","A sturdy satchel.","Boots that last! A novel idea.","I've already lost two satchels."],
"Dyed Cloth":["Why is this fabric more expensive?","Its beautiful color will make fine clothing.","It could brighten a tablecloth.","Imagine me in that color!","Nobody visits my table."],
"Silk":["Why would I want something this soft?","To dress like a nobleman.","To make comfortable bed sheets.","A nobleman! Someone recognizes my standing.","Nobody important sees my bed."],
"Velvet":["What makes this fabric so grand?","It makes a fine ceremonial coat.","It would upholster a chair.","I'll look magnificent standing up.","I prefer not to spend all day sitting."],
"Golden Brocade":["Why is gold woven into this cloth?","It is fit for a royal outfit.","It would make an ornate curtain.","A royal outfit for a royal personality.","My curtains don't need a title."],
"Rope":["What would I do with all this rope?","Tie things together.","Play jump rope.","Splendid. I'll finally secure my bundles.","I trip over my own feet already."],
"Pottery":["Why would I buy this pot?","Store your grain safely.","Display flowers in it.","My grain deserves a good home.","Flowers never fill my stomach."],
"Glassware":["Why is this so much nicer than my wooden cup?","You can see the fine drink inside.","It is easy to wash.","Everyone shall see how well I drink!","Washing is not a hobby of mine."],
"Iron Tools":["What's the use of these tools?","Repair things around your house.","Make them available to your neighbors.","At last, I can fix that shelf.","My neighbors can buy their own."],
"Porcelain":["Why is this so delicate?","It's finely crafted pottery.","It hasn't finished growing yet.","Finely crafted! Like my manners.","I haven't room for a growing pot."],
"Fine Sword":["What would I do with such a fine sword?","Carry it proudly like a gentleman.","Use it for fencing practice.","The village will finally salute me.","Practice sounds like hard work."],
"Armor":["What sort of man wears this?","A man who wants protection in battle.","You could be a brave knight who dies in a crusade.","Protection is exactly what a hero needs!","Dies? I had hoped to remain alive."],
"Tapestry":["What should I do with this beautiful cloth?","Hang it on your wall to impress guests.","Use it as a blanket.","My hall shall have a masterpiece.","I'd be asleep through all the admiration."],
"Incense":["What good is this fragrant smoke?","Make your room smell pleasant.","Use it during a quiet ceremony.","My room has needed intervention for years.","I rarely manage to sit quietly."],
"Fine Wine":["When should I drink this?","At a banquet worthy of your stature.","With breakfast.","At last, a proper occasion!","Breakfast is for facing the day."],
"Perfume":["Why would a gentleman need this?","To impress the ladies.","To freshen his bedroom.","The ladies shall smell me coming!","I'm hardly trying to impress my bedroom."],
"Ivory Carving":["Why would I want this carving?","Something to decorate your home with.","Something to compare your wife to.","A distinguished piece for the mantel.","You've clearly never met my wife."],
"Amber":["What makes this golden stone special?","It is beautiful preserved tree resin.","Use it as a decorative paperweight.","A treasure from a tree! How marvelous.","I don't own enough papers."],
"Pearls":["What shall I do with these lovely pearls?","Give them as a magnificent present.","Make a plain string of beads.","Imagine their face when I present them!","Plain beads don't sound very magnificent."],
"Ruby":["What makes this red gem worth so much?","It can adorn a royal jewel.","It can decorate a fine drinking cup.","A royal jewel! That's more like it.","My cup already looks expensive enough."],
"Diamond":["Why is it so shiny?","Its facets reflect the light brilliantly.","Its hardness makes it useful for cutting glass.","I shall dazzle every room I enter.","I don't want to cut it on a window."],
"Ancient Coin":["Can I buy lunch with this?","It's worth more as a collectible.","Trade it for a normal coin to buy food.","A collector, that's what I am!","I can find lunch without selling treasure."],
"Fossil":["What use is this old thing?","A piece of natural history.","Something that reminds you of how old you are.","An ancient treasure! Wonderful.","I'm not THAT old, thank you."],
"Ancient Scroll":["Why is this old writing important?","It preserves knowledge from the past.","It would make an interesting wall decoration.","People will think I am learned!","I have pictures for the walls."],
"Ornate Chalice":["When should I use such a fancy cup?","For a celebration worthy of a king.","As an everyday water cup.","Every celebration henceforth is royal!","I can drink water from a mug."],
"Ceremonial Dagger":["Why would anyone decorate a dagger?","To display rank at a ceremony.","To keep it sharp for everyday cutting.","Rank! My favorite form of decoration.","A plain knife can cut my bread."],
"Ancient Statuette":["What does a fellow do with this little figure?","Display it as a rare antique.","Use it to decorate your garden.","A rare antique for a rare fellow.","The birds would have rather too much fun."],
"Jeweled Crown":["Would I look good in this crown?","You'd look positively regal.","It would keep your head warm.","I knew you'd finally see my potential!","I've a perfectly good wool cap."],
"Royal Scepter":["What authority would this grant me?","Declare yourself king of your kitchen.","It symbolizes royal authority.","My first decree: supper shall be served twice!","What good is a symbol if I can't issue a decree?"]
};
const FOOL_EXTRA={
 "Wheat": [
  "What happens when you grind these grains?",
  "You get flour for bread.",
  "You get a coarse meal for brewing ale.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Apples": [
  "Which fruit would keep a pie from being too sour?",
  "A sweet ripe apple.",
  "An unripe cooking apple.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Grapes": [
  "How could I keep these grapes through winter?",
  "Dry them into raisins.",
  "Leave them in a damp cellar.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Cheese": [
  "Would this cheese be good on a banquet table?",
  "Pair it with bread and fruit.",
  "Serve it in a bowl of hot water.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Honey": [
  "Why buy honey instead of another sack of flour?",
  "It will sweeten the bread.",
  "It will make the bread rise on its own.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Olive Oil": [
  "Why does my lantern keep going out?",
  "Fill it with oil and trim the wick.",
  "Pour water over the wick.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Coffee": [
  "How would I turn these beans into a drink?",
  "Roast, grind and brew them.",
  "Steep the raw beans whole in cold water.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Saffron": [
  "Why does a little of this spice cost so much?",
  "The flowers yield very few usable threads.",
  "The threads must be imported from a distant port.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Clay": [
  "What happens to shaped clay in a kiln?",
  "It hardens into pottery.",
  "It melts into glass.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Timber": [
  "How do I keep these beams from rotting?",
  "Keep them dry and away from damp soil.",
  "Leave them exposed to rain to season them.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Coal": [
  "Would coal or wet wood make a hotter forge?",
  "Coal, once it is properly burning.",
  "Wet wood, because it burns more slowly.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Copper": [
  "What metal goes with tin to make bronze?",
  "Copper.",
  "Iron.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Iron": [
  "What would an iron bar be useful for at a forge?",
  "Making strong hinges and nails.",
  "Casting delicate glass cups.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Tin": [
  "Why might a smith want this metal?",
  "To alloy it with copper.",
  "To alloy it with silver for steel.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Silver": [
  "How can I keep my silver ornaments attractive?",
  "Polish away the tarnish.",
  "Wash them in salt water and leave them wet.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Gold Ingot": [
  "Why does gold make such a fine ornament?",
  "It is malleable and resists tarnishing.",
  "It is harder than every other metal.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Linen": [
  "What makes linen a good summer shirt?",
  "It is breathable and lightweight.",
  "It traps heat like thick wool.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Wool": [
  "Why is wool useful in the cold?",
  "Its fibers trap insulating air.",
  "It dries by absorbing every drop of water.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Cotton": [
  "What garment would suit this soft cotton?",
  "A light everyday shirt.",
  "A heavy waterproof coat.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Leather": [
  "How do I stop leather boots becoming stiff?",
  "Condition them and let them dry gently.",
  "Soak them overnight and dry them at the fire.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Dyed Cloth": [
  "Why is the color of this fabric worth paying for?",
  "It is evenly dyed and ready for tailoring.",
  "The cloth is twice as durable as undyed cloth.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Silk": [
  "What gives silk its luxurious sheen?",
  "Its smooth fine fibers.",
  "A coating of natural wax.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Velvet": [
  "Why does velvet change color as I brush it?",
  "Its raised pile reflects light differently.",
  "The dye rubs off from one side.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Golden Brocade": [
  "Why would a noble pay extra for this brocade?",
  "The metallic pattern is woven into the fabric.",
  "The pattern was embroidered after weaving.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Rope": [
  "How might I secure a crate to my cart?",
  "Tie it down with a firm knot.",
  "Lay the rope over the crate without anchoring it.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Pottery": [
  "How can I tell whether a pot is fit to store water?",
  "Look for cracks or a sound glazed surface.",
  "Choose the heaviest pot regardless of cracks.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Glassware": [
  "What should I avoid doing to a cold glass cup?",
  "Pouring boiling water straight into it.",
  "Filling it with wine at room temperature.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Iron Tools": [
  "Why would I oil these tools?",
  "To help prevent rust.",
  "To make their cutting edges softer.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Porcelain": [
  "What makes fine porcelain prized at a feast?",
  "Its smooth, delicate finish.",
  "Its ability to bend without breaking.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Fine Sword": [
  "What makes a fine sword more valuable than scrap iron?",
  "The skill and finish of the blade.",
  "The size of the wooden scabbard alone.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Armor": [
  "Why should armor fit its wearer?",
  "So it protects without restricting movement.",
  "So it makes the wearer look considerably taller.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Tapestry": [
  "Where would a grand tapestry be most admired?",
  "On the wall of a reception hall.",
  "Under the table as a floor covering.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Incense": [
  "How should I use a stick of incense?",
  "Light its tip and let it smolder safely.",
  "Dip it in a cup of water and wait.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Fine Wine": [
  "How should I keep a fine bottle for a future feast?",
  "Store it in a cool, dark place.",
  "Leave it near the hearth to keep it warm.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Perfume": [
  "How would I make this scent last through a banquet?",
  "Apply a little before putting on your finery.",
  "Pour the entire bottle into a washbasin.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ivory Carving": [
  "Why is a detailed carving more valuable than a plain one?",
  "The craftsmanship takes time and skill.",
  "The size of the carving matters more than the detail.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Amber": [
  "Why might a collector prize amber with an insect inside?",
  "It preserves a small glimpse of ancient life.",
  "The insect improves the stone's hardness.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Pearls": [
  "What makes a strand of pearls especially fine?",
  "A pleasing luster and matching shapes.",
  "The length of string alone.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ruby": [
  "What quality makes this ruby desirable?",
  "Its rich red color and clarity.",
  "Its weight alone determines its quality.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Diamond": [
  "Why is this little stone so valuable?",
  "Its rarity, brilliance and quality.",
  "Its usefulness as a cutting tool.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ancient Coin": [
  "Should I melt this old coin down?",
  "No, its history adds to its collector value.",
  "Yes, its age makes the metal heavier.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Fossil": [
  "Why are those strange patterns in the stone interesting?",
  "They preserve traces of ancient life.",
  "They are decorative marks made by a mason.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ancient Scroll": [
  "How should I preserve this old writing?",
  "Keep it dry and handle it carefully.",
  "Wash the parchment to brighten the ink.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ornate Chalice": [
  "Why would one use a chalice at a grand ceremony?",
  "Its elaborate design makes the occasion special.",
  "It keeps the wine colder than a wooden cup.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ceremonial Dagger": [
  "Why is this blade covered in ornament?",
  "It was made to signify status.",
  "The ornament makes it better for chopping vegetables.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Ancient Statuette": [
  "What makes this tiny statue worth collecting?",
  "Its age, rarity and craftsmanship.",
  "Its resemblance to any modern garden ornament.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Jeweled Crown": [
  "Why would this crown impress a visiting dignitary?",
  "Its precious stones and craftsmanship signify rank.",
  "It is a practical piece of everyday clothing.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ],
 "Royal Scepter": [
  "Where would your Majesty issue today's decree?",
  "In the kitchen, naturally.",
  "In the royal court under actual authority.",
  "Splendid! That sounds useful.",
  "No, that is not quite what I had in mind."
 ]
};
function questionLine(k,a){return a?.variant===1?FOOL_EXTRA[k]:FOOL_LINES[k]}
const FOOL_ID=-1;
function foolState(s){return s.fool??={day:withRandom(s,"fool-schedule",()=>rand(Math.min(30,s.day+1),30)),spawned:false}}
function makeFool(){return {id:FOOL_ID,fool:true,gold:200,stock:{},ask:{},bid:Object.fromEntries(catalogue.map(([,k,v])=>[k,Math.round(v*rand(200,300)/100)])),answers:{},selected:null,message:"Good day! I've some money and absolutely no idea what to do with it.",walked:false}}
function ensureFool(s,migration=false){
 if(s.finished||rule(s,"SMARTICLES"))return;let b=foolState(s),daily=rule(s,"BARNABYVERSE");
 if(daily&&!migration||!daily&&!b.spawned&&s.day>=b.day){
 const m=withRandom(s,"fool|"+s.day+"|"+s.town,makeFool);
 if(migration)s.queue.splice(Math.min(s.pointer+1,s.queue.length),0,m);
 else if(daily)s.queue[s.queue.length-1]=m;else s.queue[0]=m;
 b.spawned=true;b.appearedDay??=s.day;b.appearedTown??=s.town;
 }}
function answerState(s,m,k){m.answers??={};return m.answers[k]??=withRandom(s,"question|"+s.day+"|"+s.town+"|"+m.id+"|"+k,()=>({result:"pending",correct:rand(0,1),variant:rand(0,1)}))}
function countryQuestion(s,k){let m=current(s);if(!questionRule(s)||!m||m.fool||m.walked||!s[activeKey(s)][k])throw Error("Item unavailable");let a=answerState(s,m,k);if(a.result!=="pending")return;m.question=k;s.offer.message=questionLine(k,a)[0]}
function countryAnswer(s,k,i){let m=current(s),a=m?.answers?.[k];if(!m||m.question!==k||a?.result!=="pending"||![0,1].includes(i))throw Error("No unanswered question");a.result=i===a.correct?"correct":"wrong";s.offer.message=questionLine(k,a)[a.result==="correct"?3:4];m.question=null;return a.result}

function foolCurrent(s){let m=current(s);if(!m?.fool||m.walked||s.finished)throw Error("Encounter unavailable");return m}
function foolQuestion(s,k){let m=foolCurrent(s);if(!FOOL_LINES[k]||!s[activeKey(s)][k]||m.gold<=0||m.answers[k]?.result==="wrong")throw Error("Item unavailable");m.selected=k;let a=answerState(s,m,k);let q=questionLine(k,a);m.message=a.result==="correct"?q[3]:q[0];return a}
function foolAnswer(s,k,i){let m=foolCurrent(s),a=m.answers[k];if(m.selected!==k||a?.result!=="pending"||![0,1].includes(i))throw Error("No unanswered question");a.result=i===a.correct?"correct":"wrong";m.message=questionLine(k,a)[a.result==="correct"?3:4];return a.result}
function foolMax(s,k){let m=current(s);if(!m?.fool||m.answers[k]?.result!=="correct"||m.gold<=0)return 0;return Math.min(s[activeKey(s)][k]||0,Math.ceil(m.gold/m.bid[k]))}
function foolSell(s,k,n){let m=foolCurrent(s);if(m.selected!==k||!Number.isInteger(n)||n<1||n>foolMax(s,k))throw Error("Sale unavailable");let price=Math.min(m.gold,m.bid[k]*n);add(s[activeKey(s)],k,-n);s.gold+=price;m.gold-=price;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Barnaby",buy:{},sell:{[k]:n},net:-price});m.message=m.gold===0?"My wife is going to be absolutely furious.":questionLine(k,m.answers[k])[3];m.selected=null;checkFortune(s);return price}

function startDay(s){
 s.proposal=null;s.proposalDirection=null;
 let ids=withRandom(s,"roster|"+s.day+"|"+s.town,()=>{let n=dayCount(),pool=merchants.map((m,i)=>i).filter(i=>merchants[i][2]===REGIONS[s.town]),outside=merchants.map((m,i)=>i).filter(i=>!pool.includes(i)),out=[];for(let j=0;j<n;j++){let p=random()<.10&&outside.length?outside:pool;if(!p.length)p=outside;let id=pick(p);p.splice(p.indexOf(id),1);out.push(id)}return out});
 s.queue=ids.map(id=>withRandom(s,"merchant|"+s.day+"|"+s.town+"|"+id,()=>makeEncounter(s,id)));
 s.pointer=0;s.offer={buy:{},sell:{},quote:null,round:0,message:""};ensureFool(s);
 let regular=s.queue.filter(m=>!m.fool);
 if(rule(s,"EGGSBENEDICT")&&!royal(s).egg&&regular.length)withRandom(s,"egg|"+s.day+"|"+s.town,()=>{pick(regular).eggOffer=true});
 if(rule(s,"ROYALUP")&&regular.length>1){regular[0].stock["Jeweled Crown"]=Math.max(1,regular[0].stock["Jeweled Crown"]||0);regular[1].stock["Royal Scepter"]=Math.max(1,regular[1].stock["Royal Scepter"]||0)}
 if(rule(s,"PICKPOCKET")){s.gold+=100;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Morning purse",note:"Unexpected income",net:-100});checkFortune(s)}
}
function newRun(mode,seed=null){
 let entered=normalizeSeed(seed),s={v:1,mode,day:1,town:0,gold:250,storageTiers:{home:0,caravan:0},home:{},caravan:{},trophies:{},loyalty:{},notes:"",ledger:[],queue:[],pointer:0,offer:{},finished:false,seed:entered||seedCode(),seeded:!!entered,proposal:null,history:{},startedDay:1};
 let r=royal(s);
 s.fool={day:rule(s,"BARNABY")||rule(s,"BARNABYVERSE")?1:withRandom(s,"fool-schedule",()=>rand(1,30)),spawned:false};
 if(rule(s,"SMARTICLES"))s.fool.disabled=true;
 if(rule(s,"INHERITANCE"))s.gold=1000;
 if(rule(s,"PENNYPINCHER")){s.gold=1;s.home.Wheat=1}
 if(rule(s,"ROYALDEBT")){s.gold=5000;r.loan={amount:5000,due:30,defaulted:false};s.ledger.unshift({day:1,town:REGIONS[s.town],merchant:"Royal treasury",note:"Initial royal loan · due Day 30",net:-5000})}
 if(rule(s,"CHARITY"))r.charityPending=true;
 if(rule(s,"TRADITION"))s.home={Wheat:5,Grapes:4,Timber:4,Leather:3,"Fine Wine":2,Copper:2};
 if(rule(s,"FAMILYDISCOUNT"))s.loyalty=Object.fromEntries(merchants.map((_,i)=>[i,100]));
 let start=REGIONS.findIndex(t=>normalizeSeed(t.replace(/ /g,""))===entered);if(start>=0)s.town=start;
 startDay(s);return s
}
function charityVisit(s){let r=royal(s);if(!rule(s,"CHARITY")||s.day!==1||!r.charityPending)return false;r.charityPending=false;r.charityVisit=true;r.encounter=true;r.encounterDay=s.day;r.encounterTown=s.town;return true}
function claimCharity(s){let r=royal(s);if(!r.charityVisit||!r.encounter||s.finished)throw Error("No royal visitor");r.encounter=false;r.charityVisit=false;r.resolved=true;r.favor=true;r.choice="charity";r.choiceDay=s.day;s.trophies[FAVOR]=1;royalLoan(s,5000)}
function current(s){return s.queue[s.pointer]}
function resetOffer(s){s.proposal=null;s.proposalDirection=null;s.offer={buy:{},sell:{},quote:null,round:0,message:""}}
function dismiss(s){if(s.finished)return;recordEncounter(s);if(royal(s).encounter)throw Error("Respond to the visitor first");s.pointer=Math.min(s.pointer+1,s.queue.length);tickRoyal(s);if(s.pointer>=s.queue.length)charityVisit(s);resetOffer(s)}
function advance(s,dest){
 if(!s.finished)dayHistory(s);if(s.finished)throw Error("Run ended");if(royal(s).encounter)throw Error("Respond to the visitor first");
 if(charityVisit(s)){s.pointer=s.queue.length;resetOffer(s);return}
 let manual=dest!==undefined&&dest!==s.town;if(dest!==undefined&&(!Number.isInteger(dest)||dest<0||dest>=REGIONS.length))throw Error("Invalid destination");
 if(s.mode==="campaign"&&s.day===30){if(manual)throw Error("No travel beyond Day 30");tickRoyal(s,true);if(royal(s).encounter)return;s.finished=true;return}
 if(manual){let cost=travelFare(s,dest);if(s.gold<cost)throw Error("Not enough gold");s.gold-=cost;s.town=dest;s.ledger.unshift({day:s.day,town:REGIONS[dest],merchant:"Travel",note:"Travel fare "+cost+"g",net:cost})}
 else if(rule(s,"DRUNKARD")){s.town=withRandom(s,"drunkard|"+(s.day+1),()=>rand(0,REGIONS.length-1));s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Travel",note:"Unremembered journey · 0g",net:0})}
 s.day++;checkLoan(s);tickRoyal(s);startDay(s)
}
function transfer(s,k,n,from,to){if(s.town!==0||s.finished||rule(s,"NOMAD"))throw Error("Transfer unavailable");if(from===to||!["home","caravan"].includes(from)||!["home","caravan"].includes(to)||!Number.isInteger(n)||n<1)throw Error("Invalid transfer");let a=copy(s[from]),b=copy(s[to]);add(a,k,-n);add(b,k,n);if(!fits(b,to,s))throw Error("Storage capacity exceeded");s[from]=a;s[to]=b;resetOffer(s)}
function displayTrophy(s,k,n,from="home"){if(s.town!==0||s.finished)throw Error("Display trophies at home");if(!["home","caravan"].includes(from)||!Number.isInteger(n)||n<1)throw Error("Invalid trophy");add(s[from],k,-n);add(s.trophies,k,n);resetOffer(s)}
function selectItem(s,side,k,delta){let m=current(s);if(!m||m.fool||m.walked||s.finished)return;if(side==="sell"&&delta>0){
 if(noBuyback(s)&&m.purchased?.[k]){s.offer.message=withRandom(s,"refusal|"+s.day+"|"+m.id+"|"+k,()=>pick(["I just sold you that, you imbecile.","What sort of merchant do you take me for?","My memory isn't that bloody short.","Find another fool."]));return}
 if(questionRule(s)&&m.answers?.[k]?.result!=="correct"){if(m.answers?.[k]?.result==="wrong"){s.offer.message="No, I have no use for that.";return}countryQuestion(s,k);return}
 }let o=s.offer[side],other=s.offer[side==="buy"?"sell":"buy"];let max=side==="buy"?m.stock[k]||0:s[activeKey(s)][k]||0;if(other[k])throw Error("Remove this item from the other side first");let n=clamp((o[k]||0)+delta,0,max);if(n)o[k]=n;else delete o[k];s.proposal=null;s.proposalDirection=null;s.offer.quote=null;s.offer.round=0;s.offer.message=""}
function terms(s){let m=current(s),o=s.offer;if(!m||m.fool)return {initial:0,min:0,has:false};let initial=0,min=0,has=false,st=stats(m.id),prefs=s.seed?preferences(s,m.id):{};let factor=(st.flex/100)*.29*1.2+(s.loyalty[m.id]||0)*.0006;
 if(rule(s,"TRUSTISSUES")||rule(s,"SHOPAHOLIC"))factor=0;if(rule(s,"HAGGLERS"))factor*=.95;
 for(let [k,n] of Object.entries(o.buy)){let a=m.ask[k],f=factor*(1-(prefs[k]||0));initial+=a*n;min+=Math.min(a,Math.max(noBuyback(s)?1:Math.floor((a+m.bid[k])/2)+1,Math.round(a*(1-f))))*n;has=true}
 for(let [k,n] of Object.entries(o.sell)){let b=m.bid[k],f=factor*(1+(prefs[k]||0));initial-=b*n;let ceiling=noBuyback(s)?b:Math.max(b,Math.min(Math.floor((m.ask[k]+b)/2),Math.ceil(b*(1+f))));if(rule(s,"RICHGIRL")&&k==="Diamond")ceiling=Math.min(25,ceiling);min-=ceiling*n;has=true}
 if(rule(s,"TRADITION"))return {initial,min:0,quote:0,has,barter:!!Object.keys(o.buy).length&&!!Object.keys(o.sell).length&&Math.abs(initial)<=10};
 if(touristEligible(s,m))return {initial,min:-m.gold,has,quote:o.quote??-Math.min(m.gold,-initial),tourist:true};
 return {initial,min,has,quote:o.quote??initial}}
function validateTrade(s,net){let m=current(s),t=terms(s);if(s.finished||!m||m.fool||m.walked||!t.has)throw Error("No active deal");if(rule(s,"TRADITION")&&(!t.barter||net!==0))throw Error("Both sides required; values must be within 10g");
 if(!Number.isSafeInteger(net)||net<t.min||net>t.quote)throw Error("Invalid price");
 for(let k of Object.keys(s.offer.sell)){if(noBuyback(s)&&m.purchased?.[k])throw Error("I just sold you that!");if(questionRule(s)&&m.answers?.[k]?.result!=="correct")throw Error("Merchant has not approved "+k)}
if(net>s.gold)throw Error("Not enough gold");if(-net>m.gold)throw Error("Merchant cannot afford this offer");let key=activeKey(s),inv=copy(s[key]),stock=copy(m.stock);for(let [k,n] of Object.entries(s.offer.sell)){add(inv,k,-n);add(stock,k,n)}for(let [k,n] of Object.entries(s.offer.buy)){add(stock,k,-n);add(inv,k,n)}if(!fits(inv,key,s))throw Error("Storage capacity exceeded");return {key,inv,stock}}
function trade(s,net=terms(s).quote){let m=current(s),{key,inv,stock}=validateTrade(s,net);let o=copy(s.offer),volume=worth(o.buy)+worth(o.sell);s[key]=inv;m.stock=stock;s.gold-=net;m.gold+=net;m.trades++;if(touristEligible(s,m))m.touristUsed=true;if(noBuyback(s)){m.purchased??={};for(let k of Object.keys(o.buy))m.purchased[k]=true}let earn=Math.min(6-m.loyalEarned,Math.floor(volume/20)+1);m.loyalEarned+=earn;s.loyalty[m.id]=Math.min(100,(s.loyalty[m.id]||0)+earn);s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:merchants[m.id][0],buy:o.buy,sell:o.sell,net});resetOffer(s);s.offer.message="A pleasure doing business.";checkFortune(s)}
function counter(s,n){if(rule(s,"TRADITION"))throw Error("Pure barter only");let m=current(s),o=s.offer,t=terms(s);if(!m||m.fool||m.walked||!t.has||!Number.isSafeInteger(n))throw Error("Enter a valid gold offer");if(t.tourist){if(n>0||-n>m.gold){o.message="I can offer at most "+m.gold+"g for this item.";return "firm"}o.quote=n;o.message="It is a deal! Confirm when ready.";return "accepted"}
 if(!noBuyback(s)){let give=0,receive=0;for(let [k,q] of Object.entries(o.buy))give+=m.ask[k]*q;for(let [k,q] of Object.entries(o.sell))receive+=m.bid[k]*q;
 if(2*(receive+Math.max(n,0))<give+Math.max(-n,0)){m.walked=true;o.message=withRandom(s,"offended|"+s.day+"|"+m.id,()=>pick(["That is an insult. Good day.","Do I look like Barnaby to you?","I will not be insulted at my own trade desk."]));return "walked"}}
 if(n>=t.quote){o.quote=t.quote;o.message=n===t.quote?"Agreed. Confirm the deal when ready.":"My current price is better for you. Confirm when ready.";return "accepted"}let st=stats(m.id);o.round++;if(n>=t.min&&n>=t.quote-Math.max(1,Math.ceil((t.quote-t.min)*(.20+st.flex/180)))){o.quote=n;o.message="Agreed. Confirm the deal when ready.";return "accepted"}
 let patience=2+Math.floor(st.persist/12)+Math.floor((s.loyalty[m.id]||0)/25),gap=t.quote-t.min;let step=gap?Math.max(1,Math.floor(gap*(.10+st.flex/190))):0;
 if(n<t.min-Math.max(2,Math.abs(t.initial)*.25)&&o.round>patience||o.round>patience+3&&st.persist<70){m.walked=true;o.message="We are done here. Perhaps another day.";return "walked"}
 if(!step||o.round>patience&&st.persist<45){o.quote=t.quote;o.message="That is my price. Take it or leave it.";return "firm"}
 o.quote=Math.max(t.min,t.quote-step,n);o.message=st.persist>65?"I would rather make a deal. How about this?":"I can make a small concession.";return "concession"}
function commissionFee(s,rec){if(rule(s,"ARTISAN"))return 0;return Math.max(1,Math.ceil(rec.fee*(1-(s.loyalty[current(s)?.id]||0)/500)))}
function commission(s,output){let m=current(s),rec=RECIPES.find(r=>r.output===output);if(s.finished||!m||m.fool||m.walked||!rec||!rec.roles.includes(merchants[m.id][1]))throw Error("Artisan unavailable");if(m.used&&!rule(s,"ARTISAN"))throw Error("One commission per day");let fee=commissionFee(s,rec);if(s.gold<fee)throw Error("Not enough gold");let key=activeKey(s),inv=copy(s[key]);for(let [k,n] of Object.entries(rec.inputs))add(inv,k,-n);add(inv,rec.output,1);if(!fits(inv,key,s))throw Error("Storage capacity exceeded");s[key]=inv;s.gold-=fee;m.gold+=fee;m.used=true;let earned=Math.min(6-m.loyalEarned,3);m.loyalEarned+=earned;s.loyalty[m.id]=Math.min(100,(s.loyalty[m.id]||0)+earned);s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:merchants[m.id][0],note:"Commission: "+rec.output+" ( "+Object.entries(rec.inputs).map(([k,n])=>n+"× "+k).join(", ")+" )",net:fee});resetOffer(s);s.offer.message="Your commission is ready."}


// Compact visit history: each day stores the town, actual desk visitors, and queued visitors.
function dayHistory(s){
 if(!s.history){s.history={};s.startedDay=s.day}
 return s.history[s.day]??={town:s.town,seen:[],queued:s.queue.map(m=>m.id)};
}
function recordEncounter(s){
 if(s.finished)return;
 let h=dayHistory(s),m=current(s);
 if(m&&!h.seen.includes(m.id))h.seen.push(m.id);
 if(m?.fool){let b=foolState(s);b.seenDay??=s.day;b.seenTown??=s.town}
}
function summarizeRun(s){
 const days={}, row=(d,t)=>days[d]??=[Number(d),t,[],[],0,0,{}, {},0];
 for(let [d,h] of Object.entries(s.history||{})){let r=row(d,h.town);r[2]=h.seen;r[3]=h.queued}
 const goodId=k=>catalogue.findIndex(g=>g[1]===k);
 for(let e of s.ledger){let r=row(e.day,REGIONS.indexOf(e.town));r[5]+=e.net||0;if(e.buy||e.sell||e.note?.startsWith("Commission:"))r[4]++;else r[8]++;
 for(let [k,n] of Object.entries(e.buy||{})){let id=goodId(k);if(id>=0)r[6][id]=(r[6][id]||0)+n}
 for(let [k,n] of Object.entries(e.sell||{})){let id=goodId(k);if(id>=0)r[7][id]=(r[7][id]||0)+n}}
 return {schema:1,trackedFrom:s.startedDay??s.day,days:Object.values(days),transactions:s.ledger.filter(e=>e.buy||e.sell||e.note?.startsWith("Commission:")).length,final:{home:s.home,caravan:s.caravan,trophies:s.trophies,loyalty:s.loyalty},fool:copy(s.fool||{}),royal:copy(royal(s)),notes:s.notes};
}

