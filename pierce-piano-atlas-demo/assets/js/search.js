(function(){
document.addEventListener('DOMContentLoaded',function(){
  var u=new URLSearchParams(location.search),q=(u.get('q')||'').trim();
  var box=document.getElementById('results'),inp=document.getElementById('sq');if(inp)inp.value=q;
  if(!q){box.innerHTML='<p>Type a name, decal number, brand or topic above — for example <a href="search.html?q=baldwin">Baldwin</a>, <a href="search.html?q=serial">serial number</a> or <a href="search.html?q=100020">100020</a>.</p>';return}
  PPA.load().then(function(){
    var tk=PPA.tokens(q),pg=PPA.searchPages(tk),pr=PPA.searchProducts(tk,120),h='';
    h+='<p class="note"><b>'+(pg.length+pr.total)+'</b> results for “'+PPA.esc(q)+'” — '+pg.length+' pages, '+pr.total+' catalog items.</p>';
    if(pg.length){h+='<h2>Pages</h2><div class="grid" style="grid-template-columns:1fr">';pg.forEach(function(p){h+='<a class="pc" href="'+p.u+'"><div class="bd"><span class="nm">'+PPA.esc(p.t)+'</span><span class="mt">'+PPA.esc(snip(p,tk))+'</span></div></a>'});h+='</div>'}
    if(pr.rows.length){h+='<h2>Catalog items</h2><p><a class="btn dark" href="catalog.html#/?q='+encodeURIComponent(q)+'">Open all '+pr.total+' in the catalog with filters</a></p><div class="grid">';pr.rows.forEach(function(r){h+=card(r)});h+='</div>';if(pr.total>pr.rows.length)h+='<p class="note">Showing the first '+pr.rows.length+'. Open the catalog to filter and page through all '+pr.total+'.</p>'}
    if(!pg.length&&!pr.rows.length)h+='<p>Nothing matched. Try fewer words, or <a href="catalog.html">browse the catalog</a>.</p>';
    h+='<div class="cust-box big"><div><b>'+((!pg.length&&!pr.rows.length)?'No decal found? We can make it.':'Can’t find your decal? Order a custom one.')+'</b><span>We manufacture one-of-a-kind decals to your specifications for any name — see the steps and send your request.</span></div><a class="btn dark" href="custom-order.html?name='+encodeURIComponent(q)+'">Order a custom decal →</a></div>';
    box.innerHTML=h});
  function snip(p,tk){var x=p.x,i=-1;for(var k=0;k<tk.length&&i<0;k++)i=x.toLowerCase().indexOf(tk[k]);if(i<0)return p.d||'';var s=Math.max(0,i-60);return (s>0?'…':'')+x.substr(s,170)+'…'}
  function card(r){var t=r[4];return '<a class="pc" href="catalog.html#/p/'+r[0]+'"><div class="im"><img loading="lazy" src="'+PPA.imgsrc(r[10])+'" alt="'+PPA.esc(r[3])+'"></div><div class="bd"><span class="no">'+(r[2]?'No. '+PPA.esc(r[2]):PPA.CATN[r[1]])+'</span><span class="nm">'+PPA.esc(r[3])+'</span><span class="mt">'+PPA.esc(r[6]||'')+'</span><span class="pr">'+(t?'<span class="tag '+(t=='AB'?'ab':t=='VT'?'':'o')+'">'+PPA.esc(t)+'</span>':'<span></span>')+'<b>'+PPA.money(r[9])+'</b></span></div></a>'}
});
})();
