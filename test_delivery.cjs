const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto').webcrypto;
const pre=Date.parse('2026-12-31T15:59:48Z'),zero=Date.parse('2026-12-31T16:00:00Z');
function run(html,storage=new Map(),now=pre,{blocked=false}={}){
 const nodes={},intervals=[],timeouts=new Map(),events={},downloads=[];let id=0;
 class E{constructor(tag){this.tag=tag;this.children=[];this.style={setProperty(){}};this.value='';this.textContent='';this.open=false;}set id(v){nodes[v]=this;}append(x){this.children.push(x);}replaceChildren(){this.children=[];}addEventListener(){}getContext(){return new Proxy({}, {get:(o,k)=>o[k]??(k.toString().startsWith('create')?()=>({addColorStop(){}}):()=>{})});}showModal(){this.open=true;}close(){this.open=false;}click(){this.onclick?.();}}
 const doc={hidden:false,documentElement:{style:{setProperty(){}}},createElement:t=>new E(t),getElementById:id=>nodes[id]||(nodes[id]=new E(id)),addEventListener:(e,f)=>events[e]=f};
 class D extends Date{static now(){return now;}}
 const sandbox={document:doc,Date:D,Math,JSON,crypto,performance:{now:()=>0},innerWidth:390,innerHeight:844,devicePixelRatio:1,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){return 1;},setInterval:f=>intervals.push(f),setTimeout:f=>{timeouts.set(++id,f);return id;},clearTimeout:i=>timeouts.delete(i),localStorage:{getItem(k){if(blocked)throw Error();return storage.get(k)??null;},setItem(k,v){if(blocked)throw Error();storage.set(k,v);},removeItem(k){if(blocked)throw Error();storage.delete(k);}},Blob,URL:{createObjectURL(b){downloads.push(b);return 'dummy';},revokeObjectURL(){}},console};
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(script,sandbox);
 const buttons=()=>nodes.card.children.flatMap(x=>x.children).filter(x=>x.tag==='button');
 return {nodes,downloads,advance(t,run=true){now=t;if(run)intervals.forEach(f=>f());},returnAt(t){now=t;doc.hidden=false;events.visibilitychange();},click(txt){const b=buttons().find(b=>b.textContent===txt);assert(b,txt);b.click()},texts(){return nodes.card.children.map(x=>x.textContent)},finish(){for(const [k,f] of [...timeouts]){timeouts.delete(k);f();}}};
}
(async()=>{
 const sample=fs.readFileSync('outputs/newyear/sample.html','utf8'),editor=fs.readFileSync('outputs/newyear/editor.html','utf8'),storage=new Map();
 // Embedded photos survive backup import and are scoped to the exported card.
 const photoEditor=run(editor),photo='data:image/jpeg;base64,AA==';
 await photoEditor.nodes.import.onchange({target:{files:[{text:async()=>JSON.stringify([{name:'测试',text:'祝福',sign:'',theme:'gold',intro:'fire',cardId:'photo-test-123',photo}])}]}});
 photoEditor.nodes.export.click();assert((await photoEditor.downloads.at(-1).text()).includes(photo));
 photoEditor.nodes.clearPhoto.click();photoEditor.nodes.export.click();assert(!(await photoEditor.downloads.at(-1).text()).includes(photo));
 // export separate test cards through the new editor
 const ed=run(editor);ed.nodes.name.value='虚构A';ed.nodes.name.oninput();ed.nodes.text.value='这是一封测试A信';ed.nodes.text.oninput();ed.nodes.export.click();const htmlA=await ed.downloads.at(-1).text();
 ed.nodes.copy.click();ed.nodes.name.value='虚构B';ed.nodes.name.oninput();ed.nodes.text.value='这是一封测试B信';ed.nodes.text.oninput();ed.nodes.export.click();const htmlB=await ed.downloads.at(-1).text();
 assert(htmlA.includes('这是一封测试A信')&&!htmlA.includes('这是一封测试B信'));assert(htmlB.includes('这是一封测试B信')&&!htmlB.includes('这是一封测试A信'));
 storage.clear();const A=run(htmlA,storage,zero+1000),B=run(htmlB,storage,zero+1000);
 A.nodes.skip.click();A.nodes.skip.click();A.click('写下愿望');A.nodes.wishText.value='A-only';A.nodes.saveWish.click();
 B.nodes.skip.click();B.nodes.skip.click();B.click('写下愿望');assert.equal(B.nodes.wishText.value,'');B.nodes.wishText.value='B-only';B.nodes.saveWish.click();
 A.click('写下愿望');assert.equal(A.nodes.wishText.value,'A-only');B.nodes.deleteWish.click();assert.equal(storage.size,1);assert.equal([...storage.values()][0],'A-only');
 // real clock and interrupted rollover
 const idle=run(sample);idle.advance(zero-10000);
 assert.equal(idle.nodes.clock.className,'clock last-ten');
 assert.match(idle.nodes.clock.textContent,/10$/);
 idle.advance(zero-9000);assert.match(idle.nodes.clock.textContent,/09$/);
 idle.advance(zero);assert(idle.texts().includes('HAPPY NEW YEAR'));
 const suspended=run(sample);suspended.returnAt(zero+5000);
 assert(suspended.texts().includes('HAPPY NEW YEAR'));
 const p=run(sample);p.nodes.skip.click();assert.match(p.nodes.clock.textContent,/12$/);p.advance(zero-10000);assert.match(p.nodes.clock.textContent,/10$/);p.advance(zero-1000);assert.match(p.nodes.clock.textContent,/01$/);p.returnAt(zero+20000);assert(p.texts().includes('HAPPY NEW YEAR'));assert(p.texts().some(t=>t.includes('愿新的一年')));assert.notEqual(p.nodes.card.children.find(x=>x.className==='copy').style.visibility,'hidden');
 p.click('重播烟火');p.finish();assert(p.texts().includes('HAPPY NEW YEAR'));
 // Rehearsal uses its own clock and must yield to the real midnight.
 const r=run(sample);r.nodes.skip.click();r.click('十秒彩排');assert.equal(r.nodes.rehearsalClock.textContent,'10');r.advance(pre+5000);assert.equal(r.nodes.rehearsalClock.textContent,'5');r.advance(pre+10000);assert(r.texts().includes('FIREWORKS · PREVIEW'));
 const greeting=r.nodes.card.children;
 for(const [cls,delay,duration] of [['headline',100,650],['copy',450,800],['sub',850,650],['actions',1550,650]]){
   const item=greeting.find(x=>x.className===cls);
   assert(item&&item.style.animation.includes(duration+'ms')&&item.style.animation.includes(delay+'ms'),cls);
   assert(delay+duration<=3000,cls+' completes within three seconds');
 }
 r.nodes.skip.click();assert(greeting.every(x=>x.style.animation==='none'));
 const r2=run(sample,new Map(),zero-3000);r2.nodes.skip.click();r2.click('十秒彩排');r2.returnAt(zero+1000);assert(r2.texts().includes('HAPPY NEW YEAR'));
 // preview still separate before zero, real display once crossed
 const q=run(sample);q.nodes.skip.click();q.click('提前欣赏烟火');assert(q.texts().includes('FIREWORKS · PREVIEW'));q.advance(zero-1000);assert(q.texts().includes('FIREWORKS · PREVIEW'));q.returnAt(zero+20000);assert(q.texts().includes('HAPPY NEW YEAR'));
 const reload=run(sample,new Map(),zero+60000,{blocked:true});reload.nodes.skip.click();reload.nodes.skip.click();reload.click('写下愿望');reload.nodes.wishText.value='dummy';reload.nodes.saveWish.click();assert.match(reload.nodes.wishStatus.textContent,/无法保存/);assert(reload.texts().includes('HAPPY NEW YEAR'));
 console.log('Verified: independent export, wish isolation/deletion, clock, background rollover, preview rollover, replay, reload and blocked storage PASS (VM).');
})().catch(e=>{console.error(e);process.exitCode=1});
