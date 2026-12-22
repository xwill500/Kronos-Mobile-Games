// The Barterer's Fortune 0.2 — pure game engine. Sprites and catalogue are defined first.
const REGIONS=["Oakbridge","Ashford","Ironhaven","Port Meridian","Eldergrove","Crownsgate"];
const exportsByTown=[[],["Wheat","Apples","Grapes","Cheese","Honey","Wool","Linen","Cotton"],["Coal","Copper","Iron","Tin","Silver","Iron Tools","Fine Sword","Armor"],["Saffron","Coffee","Olive Oil","Silk","Pearls","Incense","Fine Wine"],["Timber","Honey","Clay","Leather","Amber","Wool"],["Velvet","Golden Brocade","Porcelain","Perfume","Ruby","Diamond","Tapestry","Jeweled Crown","Royal Scepter"]];
const importsByTown=[[],["Iron","Iron Tools","Copper","Pottery"],["Wheat","Apples","Grapes","Cheese","Leather","Wool","Silk"],["Iron","Timber","Copper","Iron Tools"],["Iron Tools","Textiles","Pottery","Dyed Cloth"],["Perfume","Fine Wine","Silk","Tapestry","Ruby","Diamond","Antiquities"]];
const GOODS=Object.fromEntries(catalogue.map(([cat,name,value])=>[name,{cat,value}]));
const RECIPES=[
{output:"Pottery",inputs:{"Clay":2},fee:3,roles:["Potter"]},
{output:"Fine Wine",inputs:{"Grapes":3},fee:5,roles:["Winemaker","Vintner"]},
{output:"Fine Sword",inputs:{"Timber":1,"Iron":2},fee:14,roles:["Blacksmith"]},
{output:"Tapestry",inputs:{"Dyed Cloth":2,"Silk":1},fee:50,roles:["Weaver","Clothier","Silk merchant"]},
{output:"Jeweled Crown",inputs:{"Gold Ingot":1,"Ruby":1},fee:100,roles:["Jeweler"]},
{output:"Royal Scepter",inputs:{"Gold Ingot":2,"Diamond":1},fee:175,roles:["Jeweler"]}];
const CLASSES=[[0,"Commoner"],[100,"Tradesman"],[500,"Burgher"],[1500,"Esteemed Merchant"],[4000,"Patrician"],[10000,"Aristocrat"],[25000,"Nobility"],[50000,"Magnate"]];
const cap={home:[50,20],caravan:[20,10]},clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rand(0,a.length-1)],copy=o=>JSON.parse(JSON.stringify(o));
function hash(str){let h=2166136261;for(let c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function qty(inv){return Object.values(inv).reduce((a,b)=>a+b,0)}
function slots(inv){return Object.keys(inv).filter(k=>inv[k]>0).length}
const EGG="The Gemstone Egg",FAVOR="The King's Favor",ROYAL_LIMIT=5000;
const specialValues={[EGG]:5000,[FAVOR]:1000};
function itemValue(k){return GOODS[k]?.value||specialValues[k]||0}
function worth(inv){return Object.entries(inv).reduce((a,[k,n])=>a+itemValue(k)*n,0)}
function royal(s){return s.royal??=( {egg:false,remaining:0,encounter:false,resolved:false,favor:false,loan:null} )}
function debt(s){return royal(s).loan?.amount||0}
function checkLoan(s){let l=royal(s).loan;if(l&&s.day>l.due)l.defaulted=true}
function buyEgg(s){let m=current(s),r=royal(s);if(s.finished||!m||m.walked||!m.eggOffer||r.egg)throw Error("Offer unavailable");if(s.gold<5000)throw Error("Not enough gold");s.gold-=5000;m.gold+=5000;s.trophies[EGG]=1;r.egg=true;r.remaining=rand(1,3);m.eggOffer=false;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:merchants[m.id][0],note:EGG,net:5000});resetOffer(s);s.offer.message="An extraordinary acquisition."}
function tickRoyal(s,force=false){let r=royal(s);if(r.egg&&!r.resolved&&!r.encounter){r.remaining--;if(force||r.remaining<=0)r.encounter=true}}
function chooseRoyal(s,choice){let r=royal(s);if(!r.encounter||r.resolved||s.finished||!["return","keep"].includes(choice))throw Error("No royal encounter");r.encounter=false;r.resolved=true;r.choice=choice;if(choice==="return"){delete s.trophies[EGG];s.trophies[FAVOR]=1;r.favor=true;}}
function royalLoan(s,n){let r=royal(s);if(s.finished||!r.favor||r.loan||!Number.isInteger(n)||n<100||n>ROYAL_LIMIT||n%100)throw Error("Loan unavailable");r.loan={amount:n,due:s.mode==="campaign"?Math.min(30,s.day+30):s.day+30,defaulted:false};s.gold+=n;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Royal treasury",note:"Royal loan · due Day "+r.loan.due,net:-n})}
function repayRoyal(s){let r=royal(s),l=r.loan;checkLoan(s);if(!l||l.defaulted||s.finished)throw Error("No payable loan");if(s.gold<l.amount)throw Error("Not enough gold");s.gold-=l.amount;s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:"Royal treasury",note:"Royal loan repaid",net:l.amount});r.loan=null}
function transferMax(s,k,from,to){if(!s[from]||!s[to]||(!s[to][k]&&slots(s[to])>=cap[to][1]))return 0;return Math.max(0,Math.min(s[from][k]||0,cap[to][0]-qty(s[to])))}

function fits(inv,key){return qty(inv)<=cap[key][0]&&slots(inv)<=cap[key][1]&&Object.values(inv).every(n=>Number.isInteger(n)&&n>=0)}
function add(inv,k,n){if(!GOODS[k])throw Error("Unknown item");let v=(inv[k]||0)+n;if(v<0)throw Error("Not enough "+k);if(v)inv[k]=v;else delete inv[k]}
function classOf(v){return CLASSES.filter(([n])=>v>=n).at(-1)[1]}
function scores(s){return {liquid:s.gold,total:s.gold+worth(s.home)+worth(s.caravan)+worth(s.trophies)-debt(s),debt:debt(s),prestige:classOf(worth(s.trophies)),trophyValue:worth(s.trophies),days:s.day,mode:s.mode,trophies:qty(s.trophies)}}
function stats(id){let h=hash(merchants[id][0]);return {flex:20+h%76,persist:15+(h>>>8)%81}}
function roleCategories(role){if(/cloth|weav|silk|fur|wool/i.test(role))return ["Textiles"];if(/smith|iron|miner|metal|tool|armor|stone/i.test(role))return ["Raw materials","Manufactured goods"];if(/jewel|luxury|gem|royal|art collector|antiqu|curio/i.test(role))return ["Luxury goods","Antiquities"];if(/potter|household/i.test(role))return ["Manufactured goods","Raw materials"];if(/spice|farm|grain|dairy|honey|herbal|provision|wine|vintner|forag/i.test(role))return ["Agriculture","Luxury goods"];if(/wood/i.test(role))return ["Raw materials"];return ["Agriculture","Raw materials","Textiles","Manufactured goods","Luxury goods","Antiquities"]}
function selectWeighted(items,weights){let n=Math.random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<items.length;i++){n-=weights[i];if(n<0)return items[i]}return items.at(-1)}
function dayCount(){return selectWeighted([4,5,6,7],[40,30,20,10])}
function activeKey(s){return s.town===0?"home":"caravan"}
function makeEncounter(s,id){let m=merchants[id],orig=REGIONS.indexOf(m[2]),cats=roleCategories(m[1]),exported=exportsByTown[orig],demand=importsByTown[s.town],stock={},ask={},bid={},loyal=s.loyalty[id]||0;let names=Object.keys(GOODS);let sw=names.map(k=>{let v=GOODS[k].value;return (cats.includes(GOODS[k].cat)?5:0.6)*(exported.includes(k)?5:1)*Math.max(.15,Math.min(3,70/v))});
 let stockCount=rand(5,8);for(let i=0;i<stockCount;i++){let k=selectWeighted(names,sw);let v=GOODS[k].value;stock[k]=(stock[k]||0)+(exported.includes(k)?(v>200?1:v>65?rand(2,4):rand(4,10)):(v>200?1:v>65?rand(1,2):rand(2,7)))}
 // Guarantee specialization-relevant regional stock without guaranteeing any particular item.
 let core=exported.filter(k=>cats.includes(GOODS[k].cat));if(core.length&&!core.some(k=>stock[k])){let k=selectWeighted(core,core.map(k=>Math.max(.15,Math.min(3,70/GOODS[k].value))));stock[k]=GOODS[k].value>200?1:GOODS[k].value>65?rand(2,4):rand(4,10)}
 // Artisans may offer their outputs, and have a chance to stock one input.
 for(let rec of RECIPES.filter(x=>x.roles.includes(m[1])))if(Math.random()<.55)stock[rec.output]=(stock[rec.output]||0)+1;
 let gold=rand(180,420)+Math.round(s.day*5)+(orig===5?rand(450,1500):0)+(cats.includes("Antiquities")?rand(350,1700):0);
 for(let k of names){let v=GOODS[k].value;let abundant=exportsByTown[s.town].includes(k)||exported.includes(k);let wanted=demand.includes(k)||demand.includes(GOODS[k].cat);let regional=abundant?rand(45,65)/100:wanted?rand(135,175)/100:rand(85,115)/100;let prof=cats.includes(GOODS[k].cat)?rand(90,112)/100:rand(85,108)/100;let base=v*regional*prof;let spread=s.town===0?.15:.08;ask[k]=Math.max(2,Math.ceil(base*(1+spread-loyal*.0018)));bid[k]=Math.max(1,Math.min(ask[k]-1,Math.floor(base*(1-spread+loyal*.0015))));}
 return {id,stock,gold,ask,bid,used:false,walked:false,trades:0,loyalEarned:0,eggOffer:orig===5&&!royal(s).egg&&Math.random()<.005}}
function startDay(s){let n=dayCount(),pool=merchants.map((m,i)=>i).filter(i=>merchants[i][2]===REGIONS[s.town]),outside=merchants.map((m,i)=>i).filter(i=>!pool.includes(i));s.queue=[];for(let j=0;j<n;j++){let pool2=Math.random()<.10&&outside.length?outside:pool;if(!pool2.length)pool2=outside;let id=pick(pool2);pool2.splice(pool2.indexOf(id),1);s.queue.push(makeEncounter(s,id))}s.pointer=0;s.offer={buy:{},sell:{},quote:null,round:0,message:""}}
function newRun(mode){let s={v:1,mode,day:1,town:0,gold:250,home:{},caravan:{},trophies:{},loyalty:{},notes:"",ledger:[],queue:[],pointer:0,offer:{},finished:false};royal(s);startDay(s);return s}
function current(s){return s.queue[s.pointer]}
function resetOffer(s){s.offer={buy:{},sell:{},quote:null,round:0,message:""}}
function dismiss(s){if(s.finished)return;if(royal(s).encounter)throw Error("Respond to the visitor first");s.pointer=Math.min(s.pointer+1,s.queue.length);tickRoyal(s);resetOffer(s)}
function advance(s,dest=s.town){if(s.finished)throw Error("Run ended");if(royal(s).encounter)throw Error("Respond to the visitor first");if(s.mode==="campaign"&&s.day===30){if(dest!==s.town)throw Error("No travel beyond Day 30");tickRoyal(s,true);if(royal(s).encounter)return;s.finished=true;return}if(dest!==s.town){let cost=s.town===0?25:dest===0?0:10;if(s.gold<cost)throw Error("Not enough gold");s.gold-=cost;s.town=dest;s.ledger.unshift({day:s.day,town:REGIONS[dest],merchant:"Travel",note:"Travel fare "+cost+"g",net:cost})}s.day++;checkLoan(s);tickRoyal(s);startDay(s)}
function transfer(s,k,n,from,to){if(s.town!==0||s.finished)throw Error("Transfer only at home");if(from===to||!["home","caravan"].includes(from)||!["home","caravan"].includes(to)||!Number.isInteger(n)||n<1)throw Error("Invalid transfer");let a=copy(s[from]),b=copy(s[to]);add(a,k,-n);add(b,k,n);if(!fits(b,to))throw Error("Storage capacity exceeded");s[from]=a;s[to]=b;resetOffer(s)}
function displayTrophy(s,k,n,from="home"){if(s.town!==0||s.finished)throw Error("Display trophies at home");if(!["home","caravan"].includes(from)||!Number.isInteger(n)||n<1)throw Error("Invalid trophy");add(s[from],k,-n);add(s.trophies,k,n);resetOffer(s)}
function selectItem(s,side,k,delta){let m=current(s);if(!m||m.walked||s.finished)return;let o=s.offer[side],other=s.offer[side==="buy"?"sell":"buy"];let max=side==="buy"?m.stock[k]||0:s[activeKey(s)][k]||0;if(other[k])throw Error("Remove this item from the other side first");let n=clamp((o[k]||0)+delta,0,max);if(n)o[k]=n;else delete o[k];s.offer.quote=null;s.offer.round=0;s.offer.message=""}
function terms(s){let m=current(s),o=s.offer;if(!m)return {initial:0,min:0,has:false};let initial=0,min=0,has=false,st=stats(m.id);let factor=(st.flex/100)*.29*1.2+(s.loyalty[m.id]||0)*.0006;
 for(let [k,n] of Object.entries(o.buy)){let a=m.ask[k];initial+=a*n;min+=Math.max(m.bid[k]+1,Math.round(a*(1-factor)))*n;has=true}
 for(let [k,n] of Object.entries(o.sell)){let b=m.bid[k];initial-=b*n;min-=Math.min(m.ask[k]-1,Math.ceil(b*(1+factor)))*n;has=true}
 return {initial,min,has,quote:o.quote??initial}}
function validateTrade(s,net){let m=current(s),t=terms(s);if(s.finished||!m||m.walked||!t.has)throw Error("No active deal");if(!Number.isInteger(net)||net<t.min||net>t.quote)throw Error("Invalid price");if(net>s.gold)throw Error("Not enough gold");if(-net>m.gold)throw Error("Merchant cannot afford this offer");let key=activeKey(s),inv=copy(s[key]),stock=copy(m.stock);for(let [k,n] of Object.entries(s.offer.sell)){add(inv,k,-n);add(stock,k,n)}for(let [k,n] of Object.entries(s.offer.buy)){add(stock,k,-n);add(inv,k,n)}if(!fits(inv,key))throw Error("Storage capacity exceeded");return {key,inv,stock}}
function trade(s,net=terms(s).quote){let m=current(s),{key,inv,stock}=validateTrade(s,net);let o=copy(s.offer),volume=worth(o.buy)+worth(o.sell);s[key]=inv;m.stock=stock;s.gold-=net;m.gold+=net;m.trades++;let earn=Math.min(6-m.loyalEarned,Math.floor(volume/20)+1);m.loyalEarned+=earn;s.loyalty[m.id]=Math.min(100,(s.loyalty[m.id]||0)+earn);s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:merchants[m.id][0],buy:o.buy,sell:o.sell,net});resetOffer(s);s.offer.message="A pleasure doing business."}
function counter(s,n){let m=current(s),o=s.offer,t=terms(s);if(!m||m.walked||!t.has||!Number.isInteger(n))throw Error("Enter a valid gold offer");if(n>=t.quote){trade(s,t.quote);return "accepted"}let st=stats(m.id);o.round++;if(n>=t.min&&n>=t.quote-Math.max(1,Math.ceil((t.quote-t.min)*(.20+st.flex/180)))){trade(s,n);return "accepted"}
 let patience=2+Math.floor(st.persist/12)+Math.floor((s.loyalty[m.id]||0)/25),gap=t.quote-t.min;let step=gap?Math.max(1,Math.floor(gap*(.10+st.flex/190))):0;
 if(n<t.min-Math.max(2,Math.abs(t.initial)*.25)&&o.round>patience||o.round>patience+3&&st.persist<70){m.walked=true;o.message="We are done here. Perhaps another day.";return "walked"}
 if(!step||o.round>patience&&st.persist<45){o.quote=t.quote;o.message="That is my price. Take it or leave it.";return "firm"}
 o.quote=Math.max(t.min,t.quote-step,n);o.message=st.persist>65?"I would rather make a deal. How about this?":"I can make a small concession.";return "concession"}
function commissionFee(s,rec){return Math.max(1,Math.ceil(rec.fee*(1-(s.loyalty[current(s)?.id]||0)/500)))}
function commission(s,output){let m=current(s),rec=RECIPES.find(r=>r.output===output);if(s.finished||!m||m.walked||!rec||!rec.roles.includes(merchants[m.id][1]))throw Error("Artisan unavailable");if(m.used)throw Error("One commission per day");let fee=commissionFee(s,rec);if(s.gold<fee)throw Error("Not enough gold");let key=activeKey(s),inv=copy(s[key]);for(let [k,n] of Object.entries(rec.inputs))add(inv,k,-n);add(inv,rec.output,1);if(!fits(inv,key))throw Error("Storage capacity exceeded");s[key]=inv;s.gold-=fee;m.gold+=fee;m.used=true;let earned=Math.min(6-m.loyalEarned,3);m.loyalEarned+=earned;s.loyalty[m.id]=Math.min(100,(s.loyalty[m.id]||0)+earned);s.ledger.unshift({day:s.day,town:REGIONS[s.town],merchant:merchants[m.id][0],note:"Commission: "+rec.output+" ( "+Object.entries(rec.inputs).map(([k,n])=>n+"× "+k).join(", ")+" )",net:fee});resetOffer(s);s.offer.message="Your commission is ready."}
