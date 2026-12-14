// 08F uses the same coordinate transform for rendering, tapping and flipping.
const Pond = (() => {
 const unit=500/1179, pitch=125*unit;
 const frames=['br','bh','be','ba','bk','bc','bp','rr','rh','re','ra','rk','rc','rp'];
 const names={k:['疯狂戴夫','僵王博士'],a:['向日葵','铁桶僵尸'],e:['高坚果','巨人僵尸'],h:['大嘴花','海豚骑士'],r:['机枪射手','冰车僵尸'],c:['西瓜投手','投石车僵尸'],p:['豌豆射手','普通僵尸']};
 const position=(x,y)=>[(90+125*x)*unit,(687+125*y)*unit];
 const hit=(x,y)=>[Math.round((x/unit-90)/125),Math.round((y/unit-687)/125)];
 function layout(){
   return [0,456*unit,500,1604*unit].join(' ');
 }
 function piece(id,size=164*unit){
   const index=frames.indexOf(id), x=index%7*328, y=Math.floor(index/7)*328;
   return `<svg style="width:${size}px!important;height:${size}px!important;overflow:hidden!important" pointer-events="none" x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" viewBox="${x} ${y} 328 328" overflow="hidden"><image width="2296" height="656" href="pond08-pieces.webp"/></svg>`;
 }
 function lawn(svg){
   let lines='';
   for(let i=0;i<10;i++){
     lines+='M90 '+(687+i*125)+'h1000 ';
     if(i<9)lines+='M'+(90+i*125)+' 687v500m0 125v500 ';
   }
   for(const y of [687,1562])lines+='M465 '+y+'l250 250m-250 0l250 -250 ';
   svg.insertAdjacentHTML('beforeend',`<g transform="scale(${unit})" pointer-events="none">
    <image width="1179" height="2556" href="pond08-field.webp"/>
    <path d="${lines}" fill="none" stroke="#0d2001" stroke-width="4.6" stroke-linecap="round"/>
    <image x="88" y="1186" width="1005" height="129" href="pond08-pool.webp"/>
   </g>`);
 }
 function place(g,id){
   const i=frames.indexOf(id), foot=[56,60,59,58,61,27,73,61,65,74,61,60,69,45][i];
   g.insertAdjacentHTML('beforeend',`<ellipse cy="${foot*unit}" rx="${(i===6?54:50)*unit}" ry="3.8" fill="#173300" opacity=".34" pointer-events="none"/>`+piece(id)+
      `<rect x="${-pitch/2}" y="${-pitch/2}" width="${pitch}" height="${pitch}" fill="transparent" pointer-events="all"/>`);
 }
 function sync(){
   const page=document.getElementById('gamePage');
   if(document.body.dataset.skin!=='pond')return;
   const el=id=>document.getElementById(id);
   page.classList.toggle('garden-first',el('status').textContent==='请您落子' && el('round').textContent==='第 01 回合');
   page.classList.toggle('garden-basic',el('opponent').textContent==='山隐 · 入门');
   page.classList.toggle('garden-quiet',el('hint').textContent==='轻触棋子，查看可行之处');
 }
 function help(){
  const watcher=new MutationObserver(sync);
  for(const key of ["status","opponent","round","hint"])watcher.observe(document.getElementById(key),{subtree:true,childList:true,characterData:true});
  const btn=document.createElement('button'), dialog=document.createElement('dialog');
  btn.id='pondHelp';btn.type='button';btn.title='游戏说明';btn.ariaLabel='游戏说明';
  document.querySelector('.board-inset').append(btn);
  dialog.id='pondGuide';dialog.ariaLabel='游戏说明';
  const icon=id=>'<svg viewBox="-28 -28 56 56" aria-hidden="true">'+piece(id,55)+'</svg>';
  dialog.innerHTML='<form method="dialog"><button aria-label="关闭">×</button></form><strong>游戏说明</strong><div>植物方 · 红<b>象棋</b>僵尸方 · 黑</div>'+Object.entries(names).map(([t,[red,black]])=>'<div><span>'+icon('r'+t)+red+'</span><b>'+[...new Set([XQ.names.r[t],XQ.names.b[t]])].join(' / ')+'</b><span>'+icon('b'+t)+black+'</span></div>').join('');
  document.body.append(dialog);
  btn.onclick=e=>{e.stopPropagation();dialog.showModal()};
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 }
 return {layout,position,hit,lawn,place,help,paint:(g,id)=>g.insertAdjacentHTML('beforeend',piece(id,60))};
})();

