const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
async function setup(version='0.1.11',saved={},deployed='0.1.11',viewport={}){
 const nodes={},store={...saved},timers=[],styles={};let replaced='',manifestVersion=version;
 function node(id){return nodes[id]??={hidden:false,textContent:'',innerHTML:'',disabled:false,addEventListener(){},dataset:{},classList:{add(){},remove(){}}}}
 node('updateNotice').hidden=true;
 const context={document:{documentElement:{dataset:{},style:{setProperty:(k,v)=>styles[k]=v}},getElementById:node,querySelector:selector=>node(selector),addEventListener(){}},window:{addEventListener(){},innerHeight:viewport.innerHeight,screen:{height:viewport.screenHeight},matchMedia:()=>({matches:Boolean(viewport.standalone)})},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)},navigator:{},location:{href:'https://example.test/Varvstabben/',replace:u=>replaced=u},URL,Date,Math,Number,setTimeout:f=>timers.push(f),setInterval(){},fetch:async u=>({ok:true,json:async()=>({version:manifestVersion}),text:async()=>`const VERSION='${deployed}'`})};
 vm.createContext(context);vm.runInContext(code,context);await new Promise(setImmediate);return {nodes,node,store,timers,context,styles,setManifest:v=>manifestVersion=v,replaced:()=>replaced};
}
(async()=>{
 let t=await setup('0.1.11',{},'0.1.11',{standalone:true,innerHeight:798,screenHeight:852});assert.equal(t.styles['--app-height'],'852px','standalone covers physical screen when iOS viewport is short');t=await setup('0.1.11',{},'0.1.11',{innerHeight:720,screenHeight:852});assert.equal(t.styles['--app-height'],'720px','browser uses its visible viewport');t=await setup();assert(t.node('updateNotice').hidden,'same release stays hidden');
 t.node('start').onclick();assert.equal(t.node('start').disabled,true);t.node('start').onclick();assert.equal(t.timers.length,1,'one start per press');t.timers.shift()();assert.equal(t.node('start').disabled,false);assert.equal(t.node('score').textContent,0);assert.equal(t.node('main').dataset.screen,'game');assert.equal(t.context.document.documentElement.dataset.screen,'game');
 assert.equal((t.node('holes').innerHTML.match(/<circle/g)||[]).length,28,'eight holes on each long side, six on each short side');let previous=t.node('marks').innerHTML;
 for(let i=1;i<=100;i++){
  t.node('right').onclick();assert.equal(t.node('score').textContent,i);assert.notEqual(t.node('marks').innerHTML,previous);
  assert.equal((t.node('marks').innerHTML.match(/class="mark"/g)||[]).length,2);
  t.node('right').onclick();assert.equal(t.node('score').textContent,i,'double taps do not double count');
  previous=t.node('marks').innerHTML;t.timers.splice(0).forEach(f=>f());
 }
 assert.equal(t.store.best,'100');t.node('wrong').onclick();assert.equal(t.node('final').textContent,100);assert.equal(t.node('finalBest').textContent,100);assert.equal(t.node('over').hidden,false);
 t.node('retry').onclick();assert.equal(t.node('score').textContent,0);assert.equal(t.node('best').textContent,100);t.node('back').onclick();assert.equal(t.node('main').dataset.screen,'home');
 t=await setup('0.0.8');assert(t.node('updateNotice').hidden,'old manifest stays hidden');
 t=await setup('0.2.0');assert.equal(t.node('updateNotice').hidden,false);t.node('updateLater').onclick();assert.equal(t.store.dismissedUpdate,'0.2.0');await vm.runInContext('checkVersion()',t.context);assert(t.node('updateNotice').hidden);
 t=await setup('0.2.0',{notifiedUpdate:'0.2.0'});assert(t.node('updateNotice').hidden,'seen update is not offered again on relaunch');await vm.runInContext('checkVersion(true)',t.context);assert.equal(t.node('updateNotice').hidden,false,'explicit version check can show a seen update');
 t=await setup();t.node('start').onclick();t.timers.shift()();t.setManifest('0.2.0');await vm.runInContext('checkVersion(true)',t.context);assert(t.node('updateNotice').hidden,'never interrupt an active game');assert.equal(t.store.notifiedUpdate,undefined);t.node('back').onclick();assert.equal(t.node('updateNotice').hidden,false,'defer update until home');assert.equal(t.store.notifiedUpdate,'0.2.0');
 t=await setup('0.2.0',{dismissedUpdate:'0.2.0'});assert(t.node('updateNotice').hidden,'dismissal survives relaunch');
 t=await setup('0.2.0',{},'0.1.11');await t.node('updateNow').onclick();assert.equal(t.replaced(),'');assert.equal(t.node('updateStatus').hidden,false,'wait for matching deployed HTML');
 t=await setup('0.2.0',{},'0.2.0');await t.node('updateNow').onclick();assert(t.replaced().includes('v=0.2.0'));assert.equal(t.store.acceptedUpdate,'0.2.0','remember accepted update before navigation');
 t=await setup('0.2.0',{acceptedUpdate:'0.2.0'});assert(t.node('updateNotice').hidden,'stale HTML after an update cannot repeat its prompt');await vm.runInContext('checkVersion(true)',t.context);assert.equal(t.node('updateNotice').hidden,false,'manual retry remains available after stale navigation');
 t=await setup('0.2.0',{},'0.2.1');await t.node('updateNow').onclick();assert(t.replaced().includes('v=0.2.1'),'allow an even newer fully deployed page');
 assert.equal(JSON.parse(fs.readFileSync('version.json')).version,'0.1.11');
 console.log('PASS: 100 rounds, mark movement, double tap protection, record, restart, version comparison, saved dismissal, incomplete deployment and update navigation.');
})().catch(e=>{console.error(e);process.exit(1)});
