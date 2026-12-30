const features=[
 [[26,63,'المقدّمة','l9','تحيط المصابيح بخطوط المقدّمة الحادّة. اقتصرت سلسلة لايكان على سبع سيارات.'],[54,28,'الأبواب','l4','يتحرك الباب عكس اتجاه السير قبل أن يرتفع إلى أعلى.'],[78,56,'الهيكل','l10','صيغ الهيكل يدوياً من ألياف الكربون ليحتضن محرّكاً خلف المقصورة.']],
 [[27,41,'الجناح','f8','تتوزع الأسطح الانسيابية بين الجناح والمؤخّرة الحادّة.'],[51,25,'المقصورة','f11','يحمل ظهر المقعد غلافاً مصنوعاً من ألياف الكربون.'],[70,62,'المكابح','f9','تُبرّد فتحات التهوية أقراص المكابح الخزفية المركّبة.']]
];
const film=$('#ontrack'),raceClock=$('#raceTime'),zoom=$('#zoom');
let racing,model=-1;
function carDisplay(){
 if(model===current)return;
 model=current;$('.hero').classList.toggle('ice',!!model);
 $('#test').classList.remove('going');
 film.pause();film.src=model?'desert.mp4':'rush.mp4';film.poster=cars[model].road+'.webp';
 $('#hotspots').replaceChildren();
 features[model].forEach(([x,y,label,photo,caption])=>{
  const b=document.createElement('button');b.className='pin';b.style.left=x+'%';b.style.top=y+'%';b.innerHTML='+<span>'+label+'</span>';
  b.onclick=()=>{const el=$('#zoom img');el.src=photo+'.webp';el.alt=label;$('#zoom h3').textContent=label;$('#zoom p').textContent=caption;zoom.showModal();if(!rm)gsap.fromTo(zoom,{opacity:0,scale:.82},{opacity:1,scale:1,ease:'power3.out',duration:.54})};
  $('#hotspots').append(b)
 });
 if(!rm)gsap.fromTo('.pin',{scale:0,opacity:0},{scale:1,opacity:1,duration:.54,ease:'back.out(1.5)',stagger:.12,delay:.56});
}
new MutationObserver(carDisplay).observe($('h1'),{childList:true});carDisplay();
$('#dismiss').onclick=()=>zoom.close();
zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
$('#run').addEventListener('click',()=>{
 const running=!!timer&&!rm;
 if(running){film.currentTime=0;film.playbackRate=current?1.17:.38;film.play().then(()=>{if(timer)$('#test').classList.add('going')}).catch(()=>{})}
 else{film.pause();$('#test').classList.remove('going')}
});
function updateDuel(t){
 raceClock.value=t;$('.transport strong').textContent=t.toFixed(2)+' s';
 all('.lane').forEach((el,i)=>{
  let p=clamp(t/cars[i].t),car=el.querySelector('img');car.style.transform='translate3d('+(-p*(el.offsetWidth-car.offsetWidth-10))+'px,0,0)'+(i?' scaleX(-1)':'');
  el.style.setProperty('--p',p);el.querySelector('b').textContent=p>=1?'١٠٠ كم/س':(cars[i].t-t).toFixed(2)+' s'
 })
}
function stopDuel(){racing?.kill();racing=null;$('#duelGo').textContent='شغّل المقارنة'}
raceClock.oninput=()=>{stopDuel();updateDuel(+raceClock.value)};
$('#duelGo').onclick=()=>{
 if(racing){stopDuel();return}
 const clock={t:raceClock.value>=2.89?0:+raceClock.value};
 $('#duelGo').textContent='إيقاف مؤقت';
 racing=gsap.to(clock,{t:2.9,duration:rm?0:2.9-clock.t,ease:'none',onUpdate:()=>updateDuel(clock.t),onComplete:stopDuel});
};
$('#duelGo').addEventListener('click',()=>{if(rm)stopDuel()});
addEventListener('resize',()=>updateDuel(+raceClock.value));updateDuel(0);
if(!rm){
 watchScroll(()=>{const f=clamp(scrollY/innerHeight);$('#hotspots').style.opacity=1-clamp(f*5);$('#hotspots').style.visibility=f>.2?'hidden':'visible';$('.lightbox').style.transform='scale('+(1+f*.7)+')';$('.gauge').style.transform='rotate('+(-25*clamp($('#test').getBoundingClientRect().top/innerHeight))+'deg)'});
 gsap.from('.lightbox i',{opacity:0,scaleY:0,duration:1.1,stagger:.085,ease:'power3.out'});
 reveal('#duel .compareHead,#duel .race')
}
