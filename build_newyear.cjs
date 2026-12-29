const fs=require('fs'),path=require('path');
const out=path.resolve('outputs/newyear');fs.mkdirSync(out,{recursive:true});
const presets=[
{name:'朋友',text:'愿新的一年，你有好心情，也有好收获。愿每一次努力都有回响，每一个平凡的日子都有惊喜。新年快乐！',sign:'Sender',theme:'gold',intro:'fire'},
{name:'好友',text:'很高兴这一年的故事里有你。愿我们继续保持热爱，也继续分享生活里的好消息。',sign:'Sender',theme:'violet',intro:'letter'},
{name:'同门',text:'愿新岁实验顺利，灵感常在，付出皆有回响。愿我们在探索未知的路上保持好奇。',sign:'Sender',theme:'gold',intro:'fire'},
{name:'老师',text:'感谢您这一年来的关心与指导。祝您新的一年身体健康，工作顺利，阖家幸福。',sign:'Sender',theme:'red',intro:'fire'},
{name:'珍惜的人',text:'新年的第一场烟花，想留给你。愿你自在明亮，心有所爱，行有所向。',sign:'Sender',theme:'violet',intro:'letter'}];
let css='*{box-sizing:border-box}body{margin:0;background:#080d20;color:#e6dfd4;font-family:system-ui,"Microsoft YaHei",sans-serif}button,input,textarea,select{font:inherit}button{cursor:pointer;color:#eee;background:#192842;border:1px solid #667fa9;border-radius:24px;padding:10px 15px}button.primary{background:#f2d39a;color:#171b2a;border:0}canvas{position:fixed;inset:0;width:100%;height:100%;touch-action:manipulation}#brand{position:fixed;top:16px;left:18px;color:#b1c3e4;font-size:11px;letter-spacing:.18em}#content{position:fixed;inset:0;display:grid;place-items:center;padding:55px 16px 80px;pointer-events:none}#card{pointer-events:auto;text-align:center;width:min(560px,100%);max-height:100%;overflow:auto;padding:15px;text-shadow:0 2px 14px #080d20}.eyebrow,.sub{color:#b2c3e5;font-size:13px;line-height:1.7}.eyebrow{letter-spacing:.2em}.year{font-size:clamp(70px,22vw,160px);color:var(--gold);line-height:1.2;text-shadow:0 0 28px #e8bd6860}.headline{font-size:clamp(26px,7vw,48px);color:var(--gold);font-weight:500;overflow-wrap:anywhere;margin:15px 0}.copy{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(16px,4.2vw,22px);line-height:1.85}.clock{font-size:clamp(28px,8vw,52px);font-variant-numeric:tabular-nums;color:var(--gold)}.actions,#toolbar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px}#toolbar{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:0;width:100%;padding:0 10px}#toolbar button{font-size:13px;background:#111d34}dialog,.box{background:#121c33;color:#e6dfd4;border:1px solid #53698c;border-radius:16px;padding:16px}dialog{width:min(440px,92vw)}dialog::backdrop{background:#0009}textarea,input,select{background:#0b1327;color:#eee;border:1px solid #53698c;border-radius:9px;padding:10px;width:100%}label{display:block;margin:10px 0 5px;font-size:14px}.editor{max-width:1100px;margin:auto;padding:18px}.editor h1{color:#f2d39a;font-weight:500}.layout{display:grid;grid-template-columns:1fr 2fr 1.5fr;gap:14px}.box{min-width:0}.entry{display:block;width:100%;margin:5px 0;text-align:left}.selected{border-color:#f2d39a}.editor iframe{width:100%;height:540px;border:1px solid #53698c;border-radius:14px}.editor h2{font-size:18px}@media(max-width:850px){.layout{grid-template-columns:1fr}.editor iframe{height:500px}}';
// Shared by the editor preview and every exported card.
css+=' .year{animation:yearGlow 4s ease-in-out infinite alternate}.headline{letter-spacing:.07em}#card .eyebrow{letter-spacing:.23em}@keyframes yearGlow{from{text-shadow:0 0 18px #e8bd6840}to{text-shadow:0 0 38px #e8bd6870}}@media(prefers-reduced-motion:reduce){.year{animation:none!important}}';
css+=' @keyframes wishReveal{from{opacity:0;transform:translateY(10px);filter:blur(3px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}@media(prefers-reduced-motion:reduce){#card *{animation:none!important}}';
css+=' .clock.last-ten{position:relative;display:grid;place-items:center;width:clamp(140px,38vw,210px);aspect-ratio:1;margin:12px auto;font-variant-numeric:tabular-nums}.clock.last-ten::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--gold) var(--progress,100%),#a6b9dd25 0);mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 0);pointer-events:none}.clock.last-ten::after{content:"秒";position:absolute;bottom:15%;font-size:12px;letter-spacing:.2em;color:#b2c3e5}';
function gift(config){
const $=id=>document.getElementById(id),c=$('scene'),ctx=c.getContext('2d'),card=$('card');
const target=Date.parse('2027-01-01T00:00:00+08:00');
const wishKey='starwish2027-wish:'+config.cardId;
let isPreview=false,showStarted=0,rehearsalEnd=0,autoCountdown=Date.now()<target;
const colors=({gold:['#F2D39A','#8EBBFF'],violet:['#C59AFF','#F2D39A'],red:['#FF9D89','#F2D39A']})[config.theme]||['#F2D39A','#8EBBFF'];
document.documentElement.style.setProperty('--gold',colors[0]);
let backdrop,reflections=[],w,h,stars=[],city=[],rockets=[],sparks=[],glints=[],sprites={},cue=0,last=0,mode='intro',timers=[],muted=true,ac,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fireAt=0,lastSec=-1;
function resize(){w=innerWidth;h=innerHeight;let d=Math.min(devicePixelRatio||1,1.6);c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:Math.min(400,Math.round(w*h/2400))},()=>[Math.random()*w,Math.random()*h*.85,.4+Math.random()*1.2,Math.random()*6]);city=[];for(let x=0;x<w;){let b=14+Math.random()*28;city.push([x,b,h*(.03+Math.random()*.09)]);x+=b+2;}paintBackdrop(d);}
// Cache the detailed scenery once per resize to keep the animation responsive.
function paintBackdrop(d){
  backdrop=document.createElement('canvas');backdrop.width=Math.round(w*d);backdrop.height=Math.round(h*d);
  const g=backdrop.getContext('2d');g.scale(d,d);
  let seed=87431;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  function rect(col,x,y,b,c){g.fillStyle=col;g.fillRect(x,y,b,c);}
  function radial(x,y,r,stops){let a=g.createRadialGradient(x,y,0,x,y,r);for(let [p,c] of stops)a.addColorStop(p,c);return a;}
  let sky=g.createLinearGradient(0,0,0,h*.84);
  for(let [p,c] of [[0,'#05091a'],[.48,'#101b38'],[.8,'#29334d'],[1,'#84605a']])sky.addColorStop(p,c);
  rect(sky,0,0,w,h);
  rect(radial(w*.23,h*.32,Math.max(w,h)*.48,[[0,'#555b9b38'],[.55,'#303d721a'],[1,'#111b3300']]),0,0,w,h*.8);
  // Thin high clouds and a softly illuminated moon.
  let mx=w*.83,my=h*.15,mr=Math.min(w,h)*.028;
  rect(radial(mx,my,mr*5,[[0,'#f5dfac65'],[.25,'#e0c99d32'],[1,'#e0c99d00']]),mx-mr*5,my-mr*5,mr*10,mr*10);
  g.fillStyle='#e5d8bb';g.beginPath();g.arc(mx,my,mr,0,Math.PI*2);g.fill();
  g.save();g.clip();for(let i=0;i<24;i++){g.fillStyle='#938e7e28';g.beginPath();g.arc(mx+(rnd()*2-1)*mr,my+(rnd()*2-1)*mr,rnd()*mr*.24,0,Math.PI*2);g.fill();}g.restore();
  g.save();g.globalAlpha=.055;
  for(let i=0;i<26;i++){let x=rnd()*w,y=h*(.12+rnd()*.48),r=w*(.08+rnd()*.18);
    g.save();g.translate(x,y);g.scale(1,.055);rect(radial(0,0,r,[[0,'#9a9eb9'],[1,'#9a9eb900']]),-r,-r,r*2,r*2);g.restore();}
  g.restore();
  // Distant hills fade into the light over the waterfront.
  for(let layer=0;layer<3;layer++){
    g.fillStyle=['#424259','#31364d','#232d42'][layer];g.beginPath();g.moveTo(0,h);
    for(let x=0;x<=w+8;x+=8){let y=h*(.68+layer*.035)+Math.sin(x/(48+layer*15)+layer)*h*.014+Math.sin(x/23+layer)*h*.006;g.lineTo(x,y);}
    g.lineTo(w,h);g.closePath();g.fill();
  }
  // Several staggered building rows, with lit windows and shaded side walls.
  for(let layer=0;layer<3;layer++){
    let base=h*(.77+layer*.035),x=-12;
    while(x<w){let bw=(11+rnd()*23)*(1+layer*.24),bh=h*(.018+rnd()*.065)*(1+layer*.12);
      if(rnd()<.10)bh*=1.45;
      let y=base-bh,side=Math.max(2,bw*.19);
      rect(['#34394d','#252d41','#151f32'][layer],x,y,bw,bh);
      rect(['#292f43','#1b2436','#10192a'][layer],x+bw-side,y,side,bh);
      rect(['#555269','#41465a','#30384b'][layer],x,y,bw,1);
      if(rnd()<.34){rect('#252b3e',x+bw*.25,y-3,bw*.42,3);if(rnd()<.4){rect('#343b50',x+bw*.46,y-10,1,8);rect('#e49b82',x+bw*.46,y-11,2,2);}}
      for(let yy=y+4;yy<base-3;yy+=5+layer)for(let xx=x+3;xx<x+bw-side-2;xx+=4+layer){
        if(rnd()<.43){let col=rnd()<.16?'#9bb9d1':rnd()<.5?'#d7ae78':'#a68462';rect(col,xx,yy,1.5+layer*.25,2+layer*.25);}
      }
      x+=bw+2+rnd()*5;
    }
  }
  // Distinct waterfront towers with perspective faces and illuminated crowns.
  for(let [pos,size,kind] of (w<650?[[.12,.085,0],[.88,.10,1]]:[[.10,.12,0],[.26,.085,1],[.76,.10,1],[.92,.14,0]])){
    let x=w*pos,bw=Math.min(w*.07,h*.045),base=h*.842,top=base-h*size,side=bw*.26;
    rect('#192438',x-bw/2,top,bw,base-top);
    rect('#101b2d',x+bw/2-side,top,side,base-top);
    rect('#667087',x-bw/2,top,bw,1);
    if(kind===0){
      rect('#233047',x-bw*.32,top-7,bw*.64,7);
      rect('#8293a4',x-.6,top-20,1.2,14);
      rect('#f0a18d',x-1.2,top-21,2.4,2.4);
    }else{
      rect('#776b60',x-bw*.42,top-3,bw*.78,2);
    }
    for(let yy=top+5;yy<base-3;yy+=5)for(let xx=x-bw/2+3;xx<x+bw/2-side-2;xx+=4){
      if(rnd()<.63)rect(rnd()<.22?'#91afca':'#c7a47a',xx,yy,1.4,2);
    }
  }
  let shore=h*.842,water=g.createLinearGradient(0,shore,0,h);
  water.addColorStop(0,'#26344a');water.addColorStop(.38,'#15253b');water.addColorStop(1,'#0a1426');
  rect(water,0,shore,w,h-shore);
  for(let i=0;i<Math.min(1800,w*2);i++){
    let y=shore+rnd()*(h-shore),x=rnd()*w,depth=(y-shore)/(h-shore);
    rect(rnd()<.35?'#a48a6745':'#63779735',x,y,2+rnd()*(4+depth*24),.6+depth*.5);
  }
  rect('#121b2b',0,h*.983,w,h*.017);
}
function sound(){if(muted||!ac)return;try{let n=ac.currentTime,b=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.11));let s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=450;g.gain.value=.12;s.connect(f);f.connect(g);g.connect(ac.destination);s.start(n);}catch(e){}}
function glowSprite(col){if(sprites[col])return sprites[col];let a=document.createElement('canvas');a.width=a.height=32;let g=a.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff9e8');r.addColorStop(.18,col);r.addColorStop(1,'transparent');g.fillStyle=r;g.fillRect(0,0,32,32);sprites[col]=a;return a;}
function burst(x,y,type){if(reduce)return;reflections.push({x,y,life:1,col:colors[type>=2?1:0]});if(reflections.length>8)reflections.shift();let scale=Math.min(1.15,Math.max(.82,w/850)),count=type===0?200:160,tilt=(Math.random()-.5)*.7;if(w<650&&type===2){x=w*.5;y=Math.min(y,h*.20);scale=.45;}if(w<650&&type===3){x=w*.70;y=h*.22;scale=.28;}if(type===4)scale*=w<650?.30:.52;
for(let i=0;i<count;i++){let a=i*2.3999632297,depth=1-2*(i+.5)/count,rad=Math.sqrt(1-depth*depth),v=(4.2+Math.random()*2.8)*scale,dx,dy;
if(type===3){a=i*Math.PI*2/count;dx=16*Math.pow(Math.sin(a),3)*.40*scale;dy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.40*scale;tilt=0;}
else if(type===2){a=i*Math.PI*2/count;dx=Math.cos(a)*5.8*scale;dy=Math.sin(a)*2.5*scale;}else{dx=Math.cos(a)*rad*v;dy=Math.sin(a)*rad*v;}
let col=type===2||type===3?colors[1]:colors[0];sparks.push({x,y,vx:dx*Math.cos(tilt)-dy*Math.sin(tilt),vy:dx*Math.sin(tilt)+dy*Math.cos(tilt),life:1,decay:type===0?.0075:.009,col,trail:type===0,glint:Math.random()*6.28,shine:i%5===0});}
if(sparks.length>2200)sparks.splice(0,sparks.length-2200);sound();}
function launch(x,y,type=0){if(!reduce){if(w<650){x=Math.max(w*.23,Math.min(w*.77,x));y=Math.max(h*.22,y);}rockets.push({x,y:h*.84,ty:y,type});}}
function frame(t){let dt=Math.min(2,(t-last)/16.67||1);last=t;
ctx.drawImage(backdrop,0,0,w,h);
// A slow boat crosses the near water. Its light breaks across the ripples.
if(!reduce){
  let bx=((t*.012)%(w+100))-50,by=h*.929,bw=Math.min(42,w*.075);
  ctx.save();ctx.fillStyle='#0b1220';ctx.beginPath();ctx.moveTo(bx-bw*.55,by);ctx.lineTo(bx+bw*.55,by);ctx.lineTo(bx+bw*.36,by+4);ctx.lineTo(bx-bw*.4,by+4);ctx.closePath();ctx.fill();
  ctx.fillStyle='#394258';ctx.fillRect(bx-bw*.23,by-5,bw*.48,5);
  ctx.fillStyle='#f2cf8e';ctx.fillRect(bx-bw*.18,by-4,bw*.28,2);
  ctx.fillStyle='#f2cf8e';ctx.drawImage(glowSprite(colors[0]),bx-5,by-10,10,10);
  ctx.globalAlpha=.4;for(let i=0;i<8;i++){let yy=by+6+i*2.5,xx=bx+Math.sin(t*.003+i*2)*i;ctx.fillRect(xx-3-i*.5,yy,6+i,1);}ctx.restore();
  // An occasional faint meteor crosses the upper sky.
  let phase=(t%17000)/1100;
  if(phase<1){let sx=w*(.12+phase*.65),sy=h*(.08+phase*.18);
    ctx.save();ctx.globalAlpha=Math.sin(phase*Math.PI)*.65;let trail=ctx.createLinearGradient(sx-45,sy-15,sx,sy);
    trail.addColorStop(0,'transparent');trail.addColorStop(1,'#dceaff');ctx.strokeStyle=trail;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(sx-45,sy-15);ctx.lineTo(sx,sy);ctx.stroke();ctx.restore();}
}
for(let i=0;i<stars.length;i+=3){let s=stars[i];ctx.globalAlpha=reduce?.5:.35+.25*Math.sin(t*.001+s[3]);ctx.fillStyle='#d5dfff';ctx.fillRect(s[0],s[1],s[2],s[2]);}ctx.globalAlpha=1;
// Light from the bursts briefly illuminates the haze and ripples on the water.
ctx.save();ctx.globalCompositeOperation='screen';
for(let f of reflections){f.life-=.012*dt;if(f.life<=0)continue;
  ctx.globalAlpha=f.life*.16;let r=Math.max(w,h)*.27,glow=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,r);
  glow.addColorStop(0,f.col);glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(f.x-r,f.y-r,r*2,r*2);
  ctx.globalAlpha=f.life*.45;
  for(let i=0;i<18;i++){let depth=i/18,y=h*(.845+depth*.135),spread=(.12+depth*.8)*w*.23;
    let x=f.x+Math.sin(i*8.7+t*.002)*spread*.55,len=spread*(.2+.15*Math.cos(i*3+t*.001));
    ctx.fillStyle=f.col;ctx.fillRect(x-len/2,y,len,1+depth*.5);}
}reflections=reflections.filter(f=>f.life>0);ctx.restore();ctx.globalAlpha=1;
for(let r of rockets){ctx.strokeStyle=colors[0];ctx.beginPath();ctx.moveTo(r.x,r.y+13);r.y-=(4+Math.abs(r.y-r.ty)*.025)*dt;ctx.lineTo(r.x,r.y);ctx.stroke();if(r.y<=r.ty){burst(r.x,r.ty,r.type);r.done=true;}}rockets=rockets.filter(r=>!r.done);
ctx.save();ctx.globalCompositeOperation='lighter';let dust=[];
for(let p of sparks){let x=p.x,y=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.985,dt);p.vy+=.034*dt;p.life-=p.decay*dt;let alpha=Math.max(0,p.life)*(.72+.28*Math.sin(t*.018+p.glint));ctx.globalAlpha=alpha;ctx.strokeStyle=p.col;ctx.lineWidth=p.trail?2:2.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(p.x+p.vx*(p.trail?2.8:1),p.y+p.vy*(p.trail?2.8:1));ctx.stroke();
if(p.shine&&p.life>.15){ctx.globalAlpha=alpha*.65;ctx.drawImage(glowSprite(p.col),p.x-7,p.y-7,14,14);if(p.trail&&Math.random()<.045*dt)dust.push({x:p.x,y:p.y,vx:p.vx*.16,vy:p.vy*.16,life:1,col:p.col});}}
sparks=sparks.filter(p=>p.life>0);glints.push(...dust);if(glints.length>650)glints.splice(0,glints.length-650);for(let q of glints){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=.018*dt;q.life-=.025*dt;ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.col;ctx.fillRect(q.x,q.y,1.6,1.6);}glints=glints.filter(q=>q.life>0);ctx.restore();ctx.globalAlpha=1;
if(mode==='show'&&!reduce){let elapsed=t-showStarted;const cues=[[900,.76,.27,0],[1800,.24,.29,1],[3000,.5,.20,2],[4000,.78,.25,3],[5700,.22,.24,0],[7300,.72,.23,1],[9200,.27,.24,2],[11000,.77,.29,0],[14500,.23,.27,3],[17200,.76,.26,2]];
while(cue<cues.length&&elapsed>=cues[cue][0]){let q=cues[cue++];if(elapsed-q[0]<500)launch(w*q[1],h*q[2],q[3]);}}requestAnimationFrame(frame);}
function el(tag,txt,cls,parent=card){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;parent.append(e);return e;}
function btn(txt,fn,p,primary){let b=el('button',txt,primary?'primary':'',p);b.onclick=fn;return b;}
function reset(m){timers.forEach(clearTimeout);timers=[];mode=m;card.replaceChildren();}
function actions(){return el('div',undefined,'actions');}
function intro(){reset('intro');el('div','STARWISH · NEW YEAR 2027','eyebrow');if(config.intro==='letter')el('div','✉','year');el('h1',config.intro==='letter'?'星空来信':'星河予你','headline');el('p',config.intro==='letter'?'新年的第一封来信，想在星光里交给你。':'旧岁将尽，星火将启。','copy');let a=actions();btn(config.intro==='letter'?'打开来信':'开启祝福',()=>Date.now()>=target?show(false):wait(),a,true);btn('跳过开场',()=>Date.now()>=target?show(false):wait(),a);if(config.intro!=='letter')launch(w*.22,h*.18);}
function wait(){reset('wait');el('div','BEIJING TIME · UTC+08','eyebrow');el('h1','走向新岁','headline');el('div','','clock').id='clock';el('p','北京时间 2027 年 1 月 1 日 00:00','sub');let a=actions();btn('提前欣赏烟火',()=>show(true),a,true);btn('十秒彩排',rehearse,a);update();}
function rehearse(){reset('rehearsal');rehearsalEnd=Date.now()+10000;lastSec=-1;el('div','COUNTDOWN · 预演','eyebrow');el('h1','走向新岁','headline');let clock=el('div','10','clock');clock.id='rehearsalClock';clock.style.fontSize='clamp(56px,16vw,100px)';let a=actions();btn('退出彩排',wait,a);update();}
function show(preview,immediate=false,elapsed=0){if(!preview)autoCountdown=false;reset('show');reflections=[];isPreview=preview;fireAt=0;cue=0;glints=[];if(!immediate&&!reduce){burst(w*.16,h*.24,4);burst(w*.84,h*.22,4);}launch(w*.17,h*.21);launch(w*.83,h*.18);el('div',preview?'FIREWORKS · PREVIEW':'HAPPY NEW YEAR','eyebrow');el('div','2027','year');let title=el('h1','新年快乐，'+config.name,'headline'),copy=el('p',config.text,'copy'),sign=el('p',config.sign?'—— '+config.sign:'','sub'),a=actions();btn('重播烟火',()=>show(Date.now()<target),a);btn('写下愿望',()=>{let d=$('wish');$('wishText').value='';$('wishStatus').textContent='';try{$('wishText').value=localStorage.getItem(wishKey)||'';}catch(e){}d.showModal();},a);btn('返回',()=>Date.now()<target?wait():intro(),a);
showStarted=performance.now()-elapsed;
// The complete greeting settles within 2.3 seconds of midnight.
if(!reduce&&!immediate){
  for(const [element,delay,duration] of [[title,100,650],[copy,450,800],[sign,850,650],[a,1550,650]]){
    if(elapsed<delay+duration)element.style.animation='wishReveal '+duration+'ms cubic-bezier(.22,.61,.36,1) '+(delay-elapsed)+'ms both';
  }
}
}
function tickClock(e,n){
  e.className='clock last-ten';e.style.fontSize='clamp(56px,16vw,100px)';
  e.style.setProperty('--progress',Math.max(0,Math.min(100,n*10))+'%');
  if(!reduce&&e.animate)e.animate([{opacity:.55,transform:'scale(1.08)'},{opacity:1,transform:'scale(1)'}],{duration:320,easing:'ease-out'});
}
function update(){let ms=target-Date.now();
if(mode==='intro'&&autoCountdown&&ms<=10000){if(ms<=0)show(false,ms<=-3000,Math.max(0,-ms));else wait();return;}if((mode==='show'&&isPreview||mode==='rehearsal')&&ms<=0){show(false,ms<=-3000,Math.max(0,-ms));return;}if(mode==='rehearsal'){let s=Math.ceil((rehearsalEnd-Date.now())/1000);if(s<=0){show(true);return;}$('rehearsalClock').textContent=String(s);if(s!==lastSec){tickClock($('rehearsalClock'),s);lastSec=s;launch(w*(s%2?.17:.83),h*.22,1);}return;}if(mode!=='wait')return;if(ms<=0){show(false,ms<=-3000,Math.max(0,-ms));return;}let s=Math.ceil(ms/1000),d=Math.floor(s/86400);$('clock').textContent=(d?d+' 天  ':'')+[Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(' : ');if(s<=10){if(s!==lastSec){tickClock($('clock'),s);lastSec=s;launch(w*(s%2?.17:.83),h*.22,1);}}}
$('mute').onclick=async()=>{muted=!muted;if(!muted){try{ac=ac||new AudioContext();await ac.resume();}catch(e){muted=true;}}$('mute').textContent='声音：'+(muted?'关':'开');};
$('skip').onclick=()=>{if(mode==='show'){timers.forEach(clearTimeout);for(let e of card.children){e.style.visibility='visible';e.style.animation='none';}}else if(mode==='intro')Date.now()>=target?show(false):wait();else show(true);};
$('saveWish').onclick=()=>{try{localStorage.setItem(wishKey,$('wishText').value);$('wishStatus').textContent='已保存在本机。';}catch(e){$('wishStatus').textContent='无法保存，请自行复制。';}};
$('deleteWish').onclick=()=>{try{localStorage.removeItem(wishKey);}catch(e){}$('wishText').value='';$('wishStatus').textContent='已删除。';};
$('closeWish').onclick=()=>$('wish').close();
c.addEventListener('pointerdown',e=>burst(e.clientX,e.clientY,1));addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;if(mode==='show'&&!isPreview&&Date.now()>=target&&Date.now()-target>=3000)$('skip').click();update();}});
let mq=matchMedia('(prefers-reduced-motion: reduce)');mq.addEventListener('change',()=>{reduce=mq.matches;if(reduce){sparks=[];rockets=[];glints=[];if(mode==='show')$('skip').click();}});
resize();intro();requestAnimationFrame(frame);setInterval(update,50);
}
function safe(o){return JSON.stringify(o).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
function makeGift(r){return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>星河予你 · 2027</title><style>'+css+'</style></head><body><canvas id="scene" aria-label="城市夜空"></canvas><div id="brand">STARWISH · 2027</div><main id="content"><section id="card"></section></main><nav id="toolbar"><button id="mute">声音：关</button><button id="skip">跳过 / 预览</button></nav><dialog id="wish"><h2>新年愿望</h2><p class="sub">自愿记录，仅保存在当前浏览器。</p><textarea id="wishText" rows="4"></textarea><p id="wishStatus"></p><button id="saveWish">保存</button><button id="deleteWish">删除</button><button id="closeWish">关闭</button></dialog><script>('+gift.toString()+')('+safe(r)+');</scr'+'ipt></body></html>';}
function editor(){
const $=id=>document.getElementById(id);function newId(){if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID();if(globalThis.crypto?.getRandomValues)return Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);}
let list=presets.map(r=>({...r,cardId:newId()})),i=0,timer;
function load(){let r=list[i];for(let k of ['name','text','sign','theme','intro'])$(k).value=r[k];draw();}
function draw(){let l=$('list');l.replaceChildren();list.forEach((r,j)=>{let b=document.createElement('button');b.className='entry'+(j===i?' selected':'');b.textContent=r.name;b.onclick=()=>{i=j;load();};l.append(b);});clearTimeout(timer);timer=setTimeout(()=>$('preview').srcdoc=makeGift(list[i]),300);}
for(let k of ['name','text','sign','theme','intro'])$(k).oninput=()=>{list[i][k]=$(k).value;draw();};
$('add').onclick=()=>{list.push({...presets[0],name:'新收件人',cardId:newId()});i=list.length-1;load();};
$('copy').onclick=()=>{list.push({...list[i],name:list[i].name+'（副本）',cardId:newId()});i=list.length-1;load();};
$('remove').onclick=()=>{if(list.length>1&&confirm('删除当前收件人？')){list.splice(i,1);i=Math.min(i,list.length-1);load();}};
$('template').onchange=()=>{let p=presets[+$('template').value];for(let k of ['text','theme','intro'])list[i][k]=p[k];load();};
function download(data,type,name){let u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
$('export').onclick=()=>{let r=list[i];if(!r.name.trim()||!r.text.trim()){$('notice').textContent='请填写称呼和正文。';return;}download(makeGift(r),'text/html;charset=utf-8','Starwish2027_'+r.name.replace(/[\\/:*?"<>|]/g,'_')+'.html');$('notice').textContent='已导出当前收件人的独立页面。';};
$('save').onclick=()=>download(JSON.stringify(list,null,2),'application/json','Starwish-config.json');
$('import').onchange=async e=>{try{let a=JSON.parse(await e.target.files[0].text());if(!Array.isArray(a)||!a.length||a.some(r=>!r||['name','text','sign','theme','intro'].some(k=>typeof r[k]!=='string')||!['gold','violet','red'].includes(r.theme)||!['fire','letter'].includes(r.intro)))throw Error();const seen=new Set();list=a.map(r=>{let id=typeof r.cardId==='string'&&/^[a-zA-Z0-9-]{8,128}$/.test(r.cardId)&&!seen.has(r.cardId)?r.cardId:newId();seen.add(id);return {...Object.fromEntries(['name','text','sign','theme','intro'].map(k=>[k,r[k]])),cardId:id};});i=0;load();}catch(e){$('notice').textContent='配置格式无效。';}e.target.value='';};load();
}
const body='<main class="editor"><h1>星河予你 · 2027 编辑器</h1><p class="sub">编辑、预览并导出单人祝福。请勿公开多人配置。</p><div class="layout"><section class="box"><h2>收件人</h2><div id="list"></div><button id="add">新增</button><button id="copy">复制</button><button id="remove">删除</button><hr><button id="save">备份配置</button><label>导入配置<input id="import" type="file" accept=".json"></label></section><section class="box"><h2>祝福内容</h2><label>模板<select id="template"><option value="0">普通朋友</option><option value="1">好友</option><option value="2">同门</option><option value="3">师长</option><option value="4">珍惜的人</option></select></label><label>称呼<input id="name" maxlength="100"></label><label>正文<textarea id="text" rows="7" maxlength="5000"></textarea></label><label>落款<input id="sign" maxlength="100"></label><label>配色<select id="theme"><option value="gold">金蓝</option><option value="violet">金紫</option><option value="red">红金</option></select></label><label>开场<select id="intro"><option value="fire">烟花直达</option><option value="letter">星空来信</option></select></label><p><button class="primary" id="export">导出当前祝福</button></p><p id="notice" role="status"></p></section><section class="box"><h2>手机预览</h2><iframe id="preview" title="手机预览" sandbox="allow-scripts allow-modals allow-downloads"></iframe></section></div></main>';
let ed='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>星河予你编辑器</title><style>'+css+'</style></head><body>'+body+'<script>const css='+safe(css)+';const presets='+safe(presets)+';const gift='+gift.toString()+';const safe='+safe.toString()+';const makeGift='+makeGift.toString()+';('+editor.toString()+')();</scr'+'ipt></body></html>';
fs.writeFileSync(path.join(out,'editor.html'),ed);fs.writeFileSync(path.join(out,'sample.html'),makeGift({...presets[0],cardId:'sample2027'}));
fs.writeFileSync(path.join(out,'README.txt'),'星河予你 · 2027 使用说明\n\n1. 打开 editor.html，新增或选择收件人，修改称呼、正文、落款、配色和开场。\n2. 点击导出当前祝福，得到仅含当前收件人信息的 HTML。sample.html 为示例。\n3. 可备份和导入多人 JSON 配置。请将编辑器和备份保存在私人位置。\n4. 倒计时使用设备时钟，目标为北京时间 2027 年 1 月 1 日 00:00。提前预览不改变真实时间。声音默认关闭。\n5. 上传单人 HTML 至 HTTPS 静态托管，分享对应链接。不要公开编辑器或多人配置。\n6. 愿望按独立贺卡编号保存于当前浏览器，可在许愿窗口删除。旧版通用键不再读取；请用新版编辑器重新导出尚未发出的贺卡。不同浏览器的本地存储可能受限。\n7. 微信访问、声音及分享封面需在实际托管环境和手机上验证。部分手机无法直接打开 HTML 附件，请使用网页链接。\n');


