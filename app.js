const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=x=>Math.min(1,Math.max(0,x));
function watchScroll(fn){let frame=0;function update(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;fn()})}addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()}
function swipe(el,cb){let start;el.addEventListener("touchstart",e=>start=e.touches[0],{passive:true});el.addEventListener('touchend',e=>{if(!start)return;let dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>50&&Math.abs(dx)>1.3*Math.abs(dy))cb(dx>0?1:-1); start=null})}
function reveal(q){if(rm)return;let io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){gsap.from(e.target,{duration:1.05,clipPath:'inset(0 0 100% 0)',y:28,ease:'power3.out',clearProps:'clipPath,transform'});io.unobserve(e.target)}}),{threshold:.1});all(q).forEach(n=>io.observe(n))}

const cars=[
 {name:'LYKAN',ar:'لايكان هايبر سبورت',photo:'l14',road:'l5',t:2.9,fig:[780,960,395],story:'سبع سيارات فقط من لايكان. يفتح الباب بعكس اتجاه السير، ليرتفع فوق الهيكل المصنوع يدوياً من ألياف الكربون.',shots:[['l4','الأبواب'],['l12','المصابيح'],['l10','الهيكل'],['l6','المقدّمة'],['l13','النفق']]},
 {name:'FENYR',ar:'فينير سوبر سبورت',photo:'f5',road:'f16',t:2.8,fig:[800,980,400],story:'ينساب الهواء بين زوايا هيكل فينير المصنوع من ألياف الكربون والغرافين. خلف المقصورة محرك بست أسطوانات متقابلة وشاحنَي توربو.',shots:[['f4','الهيكل'],['f9','المكابح'],['f11','المقصورة'],['f8','الجناح'],['f3','المقدّمة']]}
];
let current=-1,timer;
const draw=p=>{
 $('#speed').textContent=Math.floor(p*100);
 $('output').textContent=(p*cars[current].t).toFixed(2)+' s';
 $('#line').setAttribute('stroke-dashoffset',100-p*100);
};
function choose(n){
 if(n===current)return;
 current=n;let c=cars[n];
 timer?.kill();timer=null;draw(0);$('#run').textContent='ابدأ التجربة';gsap.set('.road',{scale:1,xPercent:0});gsap.set('.speedlines',{opacity:0});
 $('.road').src=c.road+'.webp';
 all('.choose button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 $('h1').textContent=c.name;$('.display p').textContent=c.ar;
 $('#vehicle').src=c.photo+'.webp';$('#vehicle').alt=c.ar;
 $('#detail').textContent=c.story;
 $('#accel').textContent=c.ar+' تصل إلى 100 كم/ساعة في '+c.t+' ثانية.';
 all('.figures b').forEach((b,i)=>{b.textContent=c.fig[i];if(!rm)gsap.from(b,{textContent:0,snap:{textContent:1},duration:1.2,overwrite:true,ease:'power2.out'})});
 $('#panels').innerHTML=c.shots.map(([s,t],i)=>'<button aria-pressed="'+(i===0)+'"><img class="full" loading="lazy" src="'+s+'.webp" alt=""><b>'+t+'</b></button>').join('');
 all('#panels button').forEach(b=>{function open(){all('#panels button').forEach(x=>x.setAttribute('aria-pressed',x===b))}b.onclick=b.onfocus=open;b.onpointerenter=e=>{if(e.pointerType==='mouse')open()}});
 if(!rm){
 gsap.fromTo('#vehicle',{xPercent:n?40:-40,scale:1.08,opacity:0},{xPercent:0,scale:1,opacity:1,duration:1.05,ease:'power4.out',overwrite:true});
 gsap.fromTo('.speedlines',{xPercent:-65,opacity:.26},{xPercent:65,opacity:0,duration:.75,ease:'power2.out',overwrite:true});
 gsap.fromTo('.display>*',{y:20,clipPath:'inset(0 0 100% 0)'},{y:0,clipPath:'inset(0 0 -10% 0)',duration:.82,stagger:.08,ease:'power3.out',overwrite:true})
 }
}
all('.choose button').forEach((b,i)=>b.onclick=()=>choose(i));
swipe($('.hero'),()=>choose(1-current));choose(0);
$('#run').onclick=()=>{
 if(timer){timer.kill();timer=null;draw(0);gsap.set('.road',{scale:1,xPercent:0});$('#run').textContent='ابدأ التجربة';return}
 const o={p:0};$('#run').textContent='إيقاف التجربة';
 timer=gsap.timeline({onComplete:()=>{timer=null;draw(1);$('#run').textContent='جرّب مرّة أخرى'}});
 timer.to(o,{p:1,duration:cars[current].t,ease:'none',onUpdate:()=>draw(o.p)});
 if(!rm)timer.fromTo('.road',{scale:1,xPercent:0},{scale:1.42,xPercent:-6,duration:cars[current].t,ease:'power2.in'},0)
};
$('.split input').oninput=e=>$('.split').style.setProperty('--pos',e.target.value+'%');
if(!rm){
 watchScroll(()=>{let pct=clamp(scrollY/innerHeight);$('.stage').style.transform='translateY('+pct*18+'%) scale('+(1+pct*.25)+')';$('.display').style.opacity=1-clamp(pct*2);$('.track div').style.transform='translateX('+(-clamp(1-$('.track').getBoundingClientRect().top/innerHeight)*27)+'%)'});
 reveal('.head h2,#vs h2,#end h2');
 gsap.from('nav>a',{y:-30,opacity:0,duration:.65,stagger:.055,ease:'power3.out'})
}
