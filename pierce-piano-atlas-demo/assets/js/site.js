(function(){
var D=null,P=null,loading=null;
var CATN={1:'Decal Database 2',2:'Decal Database',3:'Decal Database 3',5:'Decal Database 4',6:'Books',7:'Services'};
window.PPA={CATN:CATN,load:load,tokens:tokens,esc:esc,money:money,orig:orig,imgsrc:imgsrc,typeLabel:typeLabel};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){return '$'+Number(n).toFixed(2)}
function imgsrc(p){return 'assets/p/'+encodeURI(p)}
function orig(r){var pg=(r[1]==6||r[1]==7)?'product_info':'product_decals_info';return 'https://www.piercepianoatlas.com/catalog/index.php?main_page='+pg+'&cPath='+r[1]+'&products_id='+r[0]}
function typeLabel(t){return t=='VT'?'Varnish Transfer (VT)':t=='AB'?'Adhesive Back (AB)':t=='Ot'?'Other':t||''}
function tokens(q){return (q||'').toLowerCase().split(/[^a-z0-9&']+/).filter(Boolean)}
function load(){
  if(loading)return loading;
  loading=Promise.all([fetch('assets/data/products.json').then(function(r){return r.json()}),fetch('assets/data/search-index.json').then(function(r){return r.json()})]).then(function(a){
    D=a[0];P=a[1];
    D.forEach(function(r){r.h=(r[2]+' '+r[3]+' '+r[4]+' '+r[5]+' '+r[6]+' '+(r[1]>5?CATN[r[1]]:'')).toLowerCase()});
    P.forEach(function(p){p.h=(p.t+' '+p.x).toLowerCase()});
    return {D:D,P:P}});
  return loading}
function searchPages(toks){
  var out=[];P.forEach(function(p){var sc=0;for(var i=0;i<toks.length;i++){var t=toks[i];if(p.h.indexOf(t)<0)return;if(p.t.toLowerCase().indexOf(t)>=0)sc+=5;sc+=1}out.push([sc,p])});
  out.sort(function(a,b){return b[0]-a[0]});return out.map(function(x){return x[1]})}
function searchProducts(toks,limit){
  var out=[],n=0;for(var i=0;i<D.length;i++){var r=D[i],ok=true;for(var k=0;k<toks.length;k++){if(r.h.indexOf(toks[k])<0){ok=false;break}}if(ok){n++;if(out.length<limit)out.push(r)}}
  return {rows:out,total:n}}
window.PPA.searchPages=searchPages;window.PPA.searchProducts=searchProducts;
// nav
document.addEventListener('DOMContentLoaded',function(){
  var si=document.getElementById('sicon'),sp=document.getElementById('spanel');
  if(si&&sp){si.addEventListener('click',function(){var o=sp.classList.toggle('open');si.setAttribute('aria-expanded',o);if(o){var q=document.getElementById('q');if(q)q.focus()}})}
  var mb=document.querySelector('.mbar');if(mb){var tg=function(){mb.classList.toggle('show',window.scrollY>520)};window.addEventListener('scroll',tg,{passive:true});tg()}
  var b=document.querySelector('.burger'),n=document.querySelector('.hd nav.main');
  if(b)b.addEventListener('click',function(){n.classList.toggle('open');b.setAttribute('aria-expanded',n.classList.contains('open'))});
  var hs=document.getElementById('hs');if(hs)hs.addEventListener('submit',function(e){e.preventDefault();var v=document.getElementById('hsq').value.trim();location.href='catalog.html#/'+(v?'?q='+encodeURIComponent(v):'')});
  var inp=document.getElementById('q'),sug=document.getElementById('sug'),t=null,idx=-1;
  if(!inp)return;
  function render(){
    var q=inp.value.trim();if(q.length<2){sug.classList.remove('open');return}
    load().then(function(){
      var tk=tokens(q);if(!tk.length)return;
      var pg=searchPages(tk).slice(0,4),pr=searchProducts(tk,6);
      var h='';
      if(pg.length){h+='<h6>Pages</h6>';pg.forEach(function(p){h+='<a href="'+p.u+'"><span>'+esc(p.t)+'<small>'+esc(p.d||'')+'</small></span></a>'})}
      if(pr.rows.length){h+='<h6>Decals &amp; products</h6>';pr.rows.forEach(function(r){h+='<a href="catalog.html#/p/'+r[0]+'"><img src="'+imgsrc(r[10])+'" alt="" loading="lazy"><span>'+esc(r[3])+'<small>'+(r[2]?'No. '+esc(r[2])+' · ':'')+esc(r[4]||CATN[r[1]])+' · '+money(r[9])+'</small></span></a>'})}
      if(!pg.length&&!pr.rows.length)h='<h6>No results</h6><a href="custom-order.html?name='+encodeURIComponent(q)+'"><span><b>Can’t find your decal? Order a custom one</b><small>We make one-of-a-kind decals to your specifications</small></span></a><a href="catalog.html"><span>Browse the full catalog<small>Use the filters to narrow by type, finish, size and price</small></span></a>';
      else h+='<a class="all" href="search.html?q='+encodeURIComponent(q)+'">See all results ('+(pg.length+pr.total)+'+)</a><a class="all" href="custom-order.html?name='+encodeURIComponent(q)+'" style="font-weight:500">Not what you need? Order a custom decal →</a>';
      sug.innerHTML=h;sug.classList.add('open');idx=-1})}
  inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(render,160)});
  inp.addEventListener('focus',function(){load()});
  inp.addEventListener('keydown',function(e){var as=sug.querySelectorAll('a');if(!as.length)return;
    if(e.key=='ArrowDown'){e.preventDefault();idx=Math.min(as.length-1,idx+1)}else if(e.key=='ArrowUp'){e.preventDefault();idx=Math.max(-1,idx-1)}else if(e.key=='Escape'){sug.classList.remove('open');return}else if(e.key=='Enter'&&idx>=0){e.preventDefault();location.href=as[idx].getAttribute('href');return}else return;
    as.forEach(function(a,i){a.classList.toggle('act',i==idx)})});
  document.addEventListener('click',function(e){if(!e.target.closest('.sbox'))sug.classList.remove('open')});
});
})();
