const nav=document.querySelector('nav.top');const sc=()=>nav.classList.toggle('s',scrollY>60);addEventListener('scroll',sc);sc();
document.querySelector('.menu').onclick=()=>document.querySelector('nav.top .links').classList.toggle('o');document.querySelectorAll('nav.top .links a').forEach(a=>a.onclick=()=>document.querySelector('nav.top .links').classList.remove('o'));
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.05});document.querySelectorAll('.rv').forEach(e=>io.observe(e));
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.grid figure').forEach(f=>{f.hidden=!(b.dataset.f==='all'||f.dataset.c===b.dataset.f)})});
const lb=document.getElementById('lb'),li=lb.querySelector('img'),lp=lb.querySelector('p');let L=[],i=0;
function show(){li.src=L[i].dataset.full;lp.textContent=(L[i].dataset.cap||'')+'  ·  '+(i+1)+' / '+L.length}
document.querySelectorAll('[data-full]').forEach(f=>f.onclick=()=>{L=[...document.querySelectorAll('[data-full]')].filter(x=>!x.hidden&&!x.closest('[hidden]'));i=L.indexOf(f);show();lb.hidden=false});
lb.querySelector('.lx').onclick=()=>lb.hidden=true;lb.querySelector('.lp').onclick=e=>{e.stopPropagation();i=(i+L.length-1)%L.length;show()};lb.querySelector('.ln').onclick=e=>{e.stopPropagation();i=(i+1)%L.length;show()};lb.onclick=e=>{if(e.target===lb)lb.hidden=true};
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')lb.hidden=true;if(e.key==='ArrowLeft')lb.querySelector('.lp').click();if(e.key==='ArrowRight')lb.querySelector('.ln').click()});
