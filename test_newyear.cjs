const fs=require('fs'),vm=require('vm'),assert=require('assert');
function run(html,editor=false,now=Date.now()){
 const nodes={}, intervals=[],timeouts=[];
 class E{constructor(tag){this.tag=tag;this.children=[];this.style={setProperty(){}};this.value='';this.textContent='';}set id(v){nodes[v]=this;}get id(){return '';}append(x){this.children.push(x);}replaceChildren(){this.children=[];}addEventListener(){}getContext(){return new Proxy({}, {get:(o,k)=>o[k]??(k.toString().startsWith('create')?()=>({addColorStop(){}}):()=>{})});}showModal(){}close(){}click(){if(this.onclick)this.onclick();}}
 const doc={documentElement:{style:{setProperty(){}}},createElement:t=>new E(t),getElementById:id=>nodes[id]||(nodes[id]=new E(id)),addEventListener(){}};
 class D extends Date{static now(){return now;}}
 const sandbox={document:doc,Date:D,Math,JSON,performance:{now:()=>0},innerWidth:390,innerHeight:844,devicePixelRatio:1,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},requestAnimationFrame(){return 1;},setInterval:f=>{intervals.push(f);},setTimeout:f=>{timeouts.push(f);return timeouts.length;},clearTimeout(){},localStorage:{getItem(){return null;},setItem(){},removeItem(){}},console};
 const m=html.match(/<script>([\s\S]*?)<\/script>/);assert(m);vm.runInNewContext(m[1],sandbox);return {nodes,doc,intervals,timeouts};
}
const dir='outputs/newyear/';
const ed=run(fs.readFileSync(dir+'editor.html','utf8'),true);ed.timeouts.forEach(f=>f());assert(ed.nodes.preview.srcdoc.includes('STARWISH'));run(ed.nodes.preview.srcdoc);
const sample=fs.readFileSync(dir+'sample.html','utf8');const pre=run(sample,false,Date.parse('2026-12-31T23:59:55+08:00'));pre.nodes.skip.click();assert(pre.nodes.clock.textContent.includes('05'));pre.nodes.skip.click();assert(pre.nodes.card.children.length>0);
const post=run(sample,false,Date.parse('2027-01-01T00:00:01+08:00'));post.nodes.skip.click();assert(post.nodes.card.children.some(x=>x.textContent==='2027'));console.log('Editor preview, generated script, countdown, preview and post-midnight entry OK');

