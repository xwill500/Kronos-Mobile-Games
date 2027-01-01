const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const bridge=fs.readFileSync(require('path').join(__dirname,'../ios/MarketNative/Web/native-bridge.js'),'utf8');
function setup(native=true){const sent=[],status={textContent:''},window=native?{webkit:{messageHandlers:{kronos:{postMessage:x=>sent.push(x)}}}}:{};vm.runInNewContext(bridge,{window,document:{getElementById:()=>status}});return {window,sent,status,b:window.KronosNative}}
const snapshot=t=>JSON.stringify({schema:11,owned:Array(50).fill(1),last:t});
test('restores newest valid copy and transfers exact save and schedule',()=>{const {b,window,sent}=setup();window.__kronosSavedGame=snapshot(200);assert.equal(b.restore(snapshot(100)),snapshot(200));assert.equal(b.restore(snapshot(300)),snapshot(300));assert.equal(b.restore(null),snapshot(200));const items=[{id:'business-0',label:'Corner Store',due:123456}];b.save(snapshot(400),items);assert.equal(sent[0].action,'save');assert.equal(sent[0].snapshot,snapshot(400));assert.equal(sent[0].reminders,items);b.command('test');assert.equal(sent[1].action,'test')});
test('browser fallback never claims a native notification was scheduled',()=>{const {b,status}=setup(false);assert.equal(b.available,false);b.command('test');assert.match(status.textContent,/require the installed iOS application/)});
test('game schedules manual cycle only and removes it after cycle completion',()=>{
  const html=fs.readFileSync(require('path').join(__dirname,'../ios/MarketNative/Web/index.html'),'utf8');
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];let last;const elements=new Map(),node=id=>{if(!elements.has(id))elements.set(id,{style:{},classList:{toggle(){},add(){},remove(){}},textContent:'',innerHTML:'',disabled:false});return elements.get(id)};
  const context=vm.createContext({console,document:{getElementById:node,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){},scrollTo(){},KronosNative:{restore:x=>x,save:(snapshot,reminders)=>last={snapshot,reminders}}},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout(){},clearTimeout(){},Date,Math});
  vm.runInContext(script,context);vm.runInContext('start(0)',context);assert.equal(last.reminders.length,1);assert.equal(last.reminders[0].id,'business-0');assert(last.reminders[0].due>Date.now());
  vm.runInContext('accrue(0,5000);save()',context);assert.equal(last.reminders.length,0);
  vm.runInContext('s.cash=1000;automate(0);save()',context);assert.equal(last.reminders.length,0);
});
