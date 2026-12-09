(function(){
var E=PPA.esc,M=PPA.money,CATN=PPA.CATN,PER=48;
var D,BK=null,S,root,fil,res;
var DEF={q:'',col:'',db:'',type:'',color:'',pmin:'',pmax:'',smin:'',smax:'',az:'',sort:'name',page:1,view:'grid'};
function parse(h){var s=Object.assign({},DEF);var m=h.match(/^#\/\?(.*)$/);if(m){new URLSearchParams(m[1]).forEach(function(v,k){if(k in s)s[k]=v})}s.page=parseInt(s.page)||1;return s}
function ser(s){var u=new URLSearchParams();Object.keys(DEF).forEach(function(k){if(String(s[k])!==String(DEF[k]))u.set(k,s[k])});var t=u.toString();return '#/'+(t?'?'+t:'')}
function go(s,keep){S=Object.assign({},s);if(!keep)S.page=S.page||1;history.pushState(null,'',ser(S));route(true)}
function az(r){var c=(r[3]||'').trim().charAt(0).toUpperCase();return /[A-Z]/.test(c)?c:'0-9'}
function lside(r){return Math.max(r[7],r[8])}
function colOf(r){return r[1]==6?'books':r[1]==7?'services':'decals'}
function test(r,s,ex){
  if(ex!='col'&&s.col&&colOf(r)!=s.col)return false;
  if(ex!='db'&&s.db&&String(r[1])!=s.db)return false;
  if(ex!='type'&&s.type){var t=r[4];if(s.type=='Other'){if(t=='VT'||t=='AB'||!t)return false}else if(t!=s.type)return false}
  if(ex!='color'&&s.color&&r[6]!=s.color)return false;
  if(ex!='price'){if(s.pmin!==''&&r[9]<parseFloat(s.pmin))return false;if(s.pmax!==''&&r[9]>parseFloat(s.pmax))return false}
  if(ex!='size'){if(s.smin!==''||s.smax!==''){if(r[1]>5)return false;var L=lside(r);if(s.smin!==''&&L<parseFloat(s.smin))return false;if(s.smax!==''&&L>parseFloat(s.smax))return false}}
  if(ex!='az'&&s.az&&az(r)!=s.az)return false;
  if(ex!='q'&&s.q){var tk=PPA.tokens(s.q);for(var i=0;i<tk.length;i++)if(r.h.indexOf(tk[i])<0)return false}
  return true}
function filt(s,ex){return D.filter(function(r){return test(r,s,ex)})}
function sortRows(a,s){
  var k=s.sort,c;
  if(k=='price-asc')c=function(x,y){return x[9]-y[9]||cmp(x,y)};
  else if(k=='price-desc')c=function(x,y){return y[9]-x[9]||cmp(x,y)};
  else if(k=='number')c=function(x,y){return String(x[2]).localeCompare(String(y[2]),undefined,{numeric:true})||cmp(x,y)};
  else if(k=='size-asc')c=function(x,y){return lside(x)-lside(y)||cmp(x,y)};
  else if(k=='size-desc')c=function(x,y){return lside(y)-lside(x)||cmp(x,y)};
  else c=cmp;
  return a.slice().sort(c)}
function cmp(x,y){return x[3].localeCompare(y[3],undefined,{numeric:true,sensitivity:'base'})||x[0]-y[0]}
function tag(t){return t?'<span class="tag '+(t=='AB'?'ab':t=='VT'?'':'o')+'">'+E(t)+'</span>':'<span></span>'}
function card(r){
  var size=r[7]||r[8]?r[7]+' × '+r[8]+' in':'';
  return '<a class="pc" href="#/p/'+r[0]+'"><div class="im"><img loading="lazy" src="'+PPA.imgsrc(r[10])+'" alt="'+E(r[3])+'"></div><div class="bd"><span class="no">'+(r[2]?'No. '+E(r[2]):CATN[r[1]])+'</span><span class="nm">'+E(r[3])+'</span><span class="mt">'+E([r[6],size].filter(Boolean).join(' · '))+'</span><span class="pr">'+tag(r[4])+'<b>'+M(r[9])+'</b></span></div></a>'}
function facets(){
  var h='',s=S;
  // browse
  var cr=filt(s,'col'),cc={decals:0,books:0,services:0};cr.forEach(function(r){cc[colOf(r)]++});
  h+='<h4>Browse</h4>'+opt('col','','All items',cr.length)+opt('col','decals','Decals',cc.decals)+opt('col','books','Books',cc.books)+opt('col','services','Services',cc.services);
  var dr=filt(s,'db'),dc={};dr.forEach(function(r){dc[r[1]]=(dc[r[1]]||0)+1});
  h+='<h4>Collection</h4>'+opt('db','','All collections',dr.length);[2,1,3,5,6,7].forEach(function(c){if(dc[c]||String(c)==s.db)h+=opt('db',String(c),CATN[c],dc[c]||0)});
  var tr=filt(s,'type'),tc={VT:0,AB:0,Other:0};tr.forEach(function(r){var t=r[4];if(t=='VT')tc.VT++;else if(t=='AB')tc.AB++;else if(t)tc.Other++});
  h+='<h4>Decal type</h4>'+opt('type','','Any type',tc.VT+tc.AB+tc.Other)+opt('type','VT','VT · Varnish Transfer',tc.VT)+opt('type','AB','AB · Adhesive Back',tc.AB)+opt('type','Other','Other',tc.Other);
  var kr=filt(s,'color'),kc={};kr.forEach(function(r){if(r[6])kc[r[6]]=(kc[r[6]]||0)+1});
  var ks=Object.keys(kc).sort(function(a,b){return kc[b]-kc[a]});
  h+='<h4>Finish / colour</h4><select data-f="color"><option value="">Any finish ('+kr.filter(function(r){return r[6]}).length+')</option>'+ks.map(function(k){return '<option value="'+E(k)+'"'+(s.color==k?' selected':'')+'>'+E(k)+' ('+kc[k]+')</option>'}).join('')+(s.color&&!kc[s.color]?'<option value="'+E(s.color)+'" selected>'+E(s.color)+' (0)</option>':'')+'</select>';
  h+='<h4>Price (USD)</h4><div class="prow"><input type="number" min="0" step="1" placeholder="Min" data-f="pmin" value="'+E(s.pmin)+'"><input type="number" min="0" step="1" placeholder="Max" data-f="pmax" value="'+E(s.pmax)+'"></div>'+presets('price',[[0,25],[25,60],[60,120],[120,1000]]);
  h+='<h4>Longest side (inches)</h4><div class="prow"><input type="number" min="0" step="0.5" placeholder="Min" data-f="smin" value="'+E(s.smin)+'"><input type="number" min="0" step="0.5" placeholder="Max" data-f="smax" value="'+E(s.smax)+'"></div>'+presets('size',[[0,3],[3,6],[6,12],[12,200]]);
  var ar=filt(s,'az'),ac={};ar.forEach(function(r){var c=az(r);ac[c]=(ac[c]||0)+1});
  h+='<h4>Name begins with</h4><div class="az">'+['0-9'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).map(function(c){return '<button data-az="'+c+'"'+(s.az==c?' class="on"':'')+(ac[c]?'':' disabled')+'>'+c+'</button>'}).join('')+'</div>';
  h+='<p style="margin:18px 0 0"><button class="btn ghost dark" style="width:100%;color:#14110e" id="clr">Clear all filters</button></p>';
  fil.innerHTML=h}
function presets(k,list){return '<div class="az" style="margin-top:8px">'+list.map(function(p){var lab=k=='price'?'$'+p[0]+(p[1]>=1000?'+':'–'+p[1]):p[0]+(p[1]>=200?'″+':'–'+p[1]+'″');return '<button data-pre="'+k+'" data-a="'+p[0]+'" data-b="'+(p[1]>=200?'':p[1])+'" style="width:auto;padding:0 8px">'+lab+'</button>'}).join('')+'</div>'}
function opt(k,v,l,n){return '<div class="fopt'+(S[k]==v?' on':'')+'" data-k="'+k+'" data-v="'+E(v)+'" role="button" tabindex="0"><span>'+E(l)+'</span><em>'+n.toLocaleString()+'</em></div>'}
function chips(){
  var c=[];function add(k,l){c.push('<span class="chip">'+E(l)+'<button data-x="'+k+'" aria-label="Remove">×</button></span>')}
  if(S.q)add('q','“'+S.q+'”');if(S.col)add('col',S.col[0].toUpperCase()+S.col.slice(1));if(S.db)add('db',CATN[S.db]);if(S.type)add('type',S.type);if(S.color)add('color',S.color);
  if(S.pmin!==''||S.pmax!=='')add('price','Price '+(S.pmin||0)+'–'+(S.pmax||'∞'));if(S.smin!==''||S.smax!=='')add('size','Size '+(S.smin||0)+'–'+(S.smax||'∞')+'″');if(S.az)add('az','Starts with '+S.az);
  return c.length?'<div class="chips">'+c.join('')+'</div>':''}
function pager(n,pages){
  if(pages<2)return '';var p=S.page,h='<div class="pager"><button data-pg="'+(p-1)+'"'+(p<2?' disabled':'')+'>‹ Prev</button>';
  var set={};[1,2,p-2,p-1,p,p+1,p+2,pages-1,pages].forEach(function(x){if(x>=1&&x<=pages)set[x]=1});var last=0;
  Object.keys(set).map(Number).sort(function(a,b){return a-b}).forEach(function(x){if(x-last>1)h+='<button disabled>…</button>';h+='<button data-pg="'+x+'"'+(x==p?' class="on"':'')+'>'+x+'</button>';last=x});
  return h+'<button data-pg="'+(p+1)+'"'+(p>=pages?' disabled':'')+'>Next ›</button></div>'}
var cur=[],first=true;
function list(){
  document.querySelector('.cat-shell').classList.remove('detail');
  document.title='Catalog — Pierce Piano Atlas / Decals For Pianos';
  var rows=sortRows(filt(S),S);cur=rows;sessionStorage.setItem('ppa_cur',JSON.stringify(rows.slice(0,6000).map(function(r){return r[0]})));
  var pages=Math.max(1,Math.ceil(rows.length/PER));if(S.page>pages)S.page=pages;
  var sl=rows.slice((S.page-1)*PER,S.page*PER);
  var h='<div class="bar"><span class="cnt">'+rows.length.toLocaleString()+' of '+D.length.toLocaleString()+' items</span><span style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn dark fbtn" id="ftog">Filters</button><select data-f="sort" aria-label="Sort"><option value="name">Sort: Name A–Z</option><option value="number">Decal number</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="size-asc">Size: small to large</option><option value="size-desc">Size: large to small</option></select><select data-f="view" aria-label="View"><option value="grid">Grid</option><option value="list">List</option></select></span></div>';
  h+=chips();
  h+=sl.length?'<div class="grid'+(S.view=='list'?' list':'')+'">'+sl.map(card).join('')+'</div>':'<div class="card"><b>No items match these filters.</b><p>Try removing a filter, or <a href="#/" id="clr2">clear all filters</a>.</p><div class="cust-box"><div><b>Can’t find your decal? Order a custom one.</b><span>We manufacture one-of-a-kind decals to your specifications for any name.</span></div><a class="btn dark" href="custom-order.html'+(S.q?'?name='+encodeURIComponent(S.q):'')+'">Order a custom decal →</a></div></div>';
  h+=pager(rows.length,pages);
  res.innerHTML=h;
  var so=res.querySelector('[data-f=sort]');so.value=S.sort;res.querySelector('[data-f=view]').value=S.view;
  fil.style.display='';facets();var qi=document.getElementById('cq');if(qi&&document.activeElement!==qi)qi.value=S.q}
function detail(id){
  var r=D.find(function(x){return x[0]==id});
  if(!r){res.innerHTML='<div class="card"><h2>Item not found</h2><p><a href="#/">Back to the catalog</a></p></div>';return}
  var ids=[];try{ids=JSON.parse(sessionStorage.getItem('ppa_cur')||'[]')}catch(e){}
  var i=ids.indexOf(r[0]),prev=i>0?ids[i-1]:null,next=i>=0&&i<ids.length-1?ids[i+1]:null;
  document.title=r[3]+' — Pierce Piano Atlas / Decals For Pianos';
  var isb=r[1]>5,h='<div class="pd"><div><div class="pnav"><a class="btn ghost dark" style="color:#14110e" href="#/'+(sessionStorage.getItem('ppa_hash')||'')+'">← Back to results</a><span style="display:flex;gap:8px">'+(prev?'<a class="btn ghost dark" style="color:#14110e" href="#/p/'+prev+'">‹ Prev</a>':'')+(next?'<a class="btn ghost dark" style="color:#14110e" href="#/p/'+next+'">Next ›</a>':'')+'</span></div><div class="big"><img src="'+PPA.imgsrc(r[10])+'" width="'+(isb?'':Math.min(r[11]*1.5,760))+'" alt="'+E(r[3])+'"></div></div><div>';
  h+='<div class="eyebrow">'+E(CATN[r[1]])+'</div><h1 style="font-size:2.3rem;margin:.15em 0 .2em">'+E(r[3])+'</h1>';
  h+='<div class="price">'+(r[9]?M(r[9]):'')+'</div>';
  h+='<dl>';
  if(!isb){h+=dl('Decal number',r[2])+dl('Type',PPA.typeLabel(r[4]))+dl('Model',r[5])+dl('Finish',r[6])+dl('Size (in)',r[7]||r[8]?r[7]+' × '+r[8]:'')}
  h+='</dl>';
  if(isb){var b=BK[r[0]];if(b){h+='<div class="bdesc">'+b.desc+'</div><ul class="tick">'+b.details.map(function(d){return '<li>'+E(d)+'</li>'}).join('')+'</ul>'}}
  h+='<div class="btns"><a class="btn" target="_blank" rel="noopener" href="'+PPA.orig(r)+'">Order on the original site</a><a class="btn ghost dark" style="color:#14110e" href="contact.html">Phone, fax or email an order</a></div>';
  h+='<p class="note" style="margin-top:18px">Checkout, cart and payment stay on the original Pierce Piano Atlas shop. Questions about a specific decal: 505-296-5499 · <a href="mailto:sales@decalsforpianos.com">sales@decalsforpianos.com</a>.</p>'+(isb?'':'<div class="cust-box"><div><b>Can’t find your decal? Order a custom one.</b><span>One-of-a-kind decals made to your specifications — see the steps and send your request.</span></div><a class="btn dark" href="custom-order.html">Order a custom decal →</a></div>')+'</div></div>';
  res.innerHTML=h;fil.style.display='none';document.querySelector('.cat-shell').classList.add('detail')}
function dl(k,v){return v?'<dt>'+k+'</dt><dd>'+E(v)+'</dd>':''}
function route(push){
  var h=location.hash;if(!first)window.scrollTo({top:document.querySelector('.cat-top').getBoundingClientRect().top+window.pageYOffset-80});first=false;
  var m=h.match(/^#\/p\/(\d+)/);
  if(m){detail(m[1]);return}
  if(!push)S=parse(h);else{}
  sessionStorage.setItem('ppa_hash',h.replace(/^#\//,''));
  list()}
function init(){
  root=document.getElementById('catalog');fil=document.getElementById('filters');res=document.getElementById('res');
  Promise.all([PPA.load(),fetch('assets/data/books.json').then(function(r){return r.json()})]).then(function(a){
    D=a[0].D;BK=a[1];S=parse(location.hash);
    window.addEventListener('hashchange',function(){S=parse(location.hash);route(false)});
    route(false);
    document.addEventListener('click',function(e){
      var o=e.target.closest('.fopt');if(o&&fil.contains(o)){var s=Object.assign({},S);s[o.dataset.k]=s[o.dataset.k]==o.dataset.v?'':o.dataset.v;s.page=1;if(o.dataset.k=='col'&&s.col&&s.col!='decals'){s.type='';s.color='';s.smin=s.smax=''}go(s);return}
      var z=e.target.closest('[data-az]');if(z){var s=Object.assign({},S);s.az=s.az==z.dataset.az?'':z.dataset.az;s.page=1;go(s);return}
      var pr=e.target.closest('[data-pre]');if(pr){var s=Object.assign({},S),k=pr.dataset.pre=='price'?['pmin','pmax']:['smin','smax'];s[k[0]]=pr.dataset.a;s[k[1]]=pr.dataset.b;s.page=1;go(s);return}
      var x=e.target.closest('[data-x]');if(x){var s=Object.assign({},S),k=x.dataset.x;if(k=='price'){s.pmin=s.pmax=''}else if(k=='size'){s.smin=s.smax=''}else s[k]='';s.page=1;go(s);return}
      var pg=e.target.closest('[data-pg]');if(pg&&!pg.disabled){var s=Object.assign({},S);s.page=parseInt(pg.dataset.pg);go(s,true);return}
      if(e.target.id=='clr'||e.target.id=='clr2'){e.preventDefault();go(Object.assign({},DEF));return}
      if(e.target.id=='ftog'){fil.classList.toggle('open');fil.style.display=fil.classList.contains('open')?'block':'';return}
    });
    document.addEventListener('change',function(e){var f=e.target.dataset.f;if(!f||!e.target.closest('#catalog'))return;var s=Object.assign({},S);s[f]=e.target.value;s.page=1;go(s)});
    var qi=document.getElementById('cq'),t=null;
    qi.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){var s=Object.assign({},S);s.q=qi.value.trim();s.page=1;if(/^#\/p\//.test(location.hash)){location.hash='#/'}go(s)},200)});
    document.getElementById('cform').addEventListener('submit',function(e){e.preventDefault()});
  });
  window.addEventListener('popstate',function(){});
}
document.addEventListener('DOMContentLoaded',init);
})();
