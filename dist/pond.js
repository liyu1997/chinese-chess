// 03C. Source rectangles are in the supplied 1081x1455 photograph's pixel space.
const Pond = (() => {
 const xs=[107,220,330,439,540,641,750,860,974];
 const ys=[298,388,480,568,664,767,857,958,1051,1148];
 const initial=XQ.initial();
 const frames={
  br:[32,19,128,154],bh:[237,21,102,149],be:[416,17,128,158],ba:[627,23,89,145],
  bk:[800,8,128,176],bc:[981,31,150,130],bp:[1192,22,111,147],
  rr:[31,216,129,143],rh:[231,213,114,150],re:[430,209,100,157],ra:[619,222,106,132],
  rk:[779,200,169,175],rc:[972,198,167,180],rp:[1190,230,116,116]
 };
 const names={k:['疯狂戴夫','僵王博士'],a:['向日葵','铁桶僵尸'],e:['高坚果','巨人僵尸'],h:['大嘴花','海豚骑士'],r:['机枪射手','冰车僵尸'],c:['西瓜投手','投石车僵尸'],p:['豌豆射手','普通僵尸']};
 const position=(x,y)=>[xs[x]/2,ys[y]/2];
 function nearest(a,v){return a.reduce((best,n,i)=>Math.abs(n-v)<Math.abs(a[best]-v)?i:best,0)}
 function hit(x,y){return x<24||x>516||y<66||y>645?[-1,-1]:[nearest(xs,x*2),nearest(ys,y*2)]}
 function piece(id,size=51,dy=0){
  const [x,y,w,h]=frames[id],scale=size/Math.max(w,h),width=w*scale,height=h*scale;
  return `<svg style="width:${width}px!important;height:${height}px!important;overflow:hidden!important" pointer-events="none" x="${-width/2}" y="${dy-height/2}" width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image width="1344" height="384" href="pond-pieces.webp"/></svg>`;
 }
 // Keep the source pixels on every occupied starting square. Reveal the restored
 // turf only where a piece has left. Hit targets and game state remain independent.
 const edges={0:[39,171,266,392,476,601,681,812,912,1040],9:[40,171,277,374,471,597,698,800,912,1054]};
 const bands={0:[135,319],2:[339,477],3:[491,651],6:[781,907],7:[906,1092],9:[1100,1283]};
 let underlay;

 function lawn(svg,state,flip){
  if(!underlay){underlay=new Image();underlay.src="pond-lawn.webp"}
  let markup='<image width="540.5" height="727.5" href="pond03c.jpg"/>';
  let patches="";
  for(const row of Object.keys(bands)){
   const y=Number(row),[top,bottom]=bands[y];
   for(let x=0;x<9;x++){
    if(!initial[y][x]||(!flip&&state[y][x]===initial[y][x]))continue;
    const left=edges[y]?.[x]??xs[x]-(y===2?78:y===7?68:65);
    const right=edges[y]?.[x+1]??xs[x]+(y===2?80:y===7?100:70);
    // Keep the neighbouring sunflower and leaves clear of the projecting pan handle.
    const shape = y===9 && x===4 ? 'M471 1100H634V1137H587L599 1208L587 1229L609 1282H466L478 1200L484 1185L477 1170Z'
      : y===9 && x===5 ? 'M634 1100H698V1280H609L587 1229L599 1208L588 1137H634Z'
      : y===0 && x===0 ? 'M39 186L90 150H171V319H39Z'
      : y===0 && x===8 ? 'M912 135H992L1040 203V319H912Z'
      : `M${left} ${top}H${right}V${bottom}H${left}Z`;
    patches+=shape;
   }
  }
  if(patches)markup+=`<g transform="scale(.5)"><defs><clipPath id="pondVacated"><path d="${patches}"/></clipPath></defs><image clip-path="url(#pondVacated)" width="1081" height="1455" href="pond-lawn.webp"/></g>`;
  svg.insertAdjacentHTML('beforeend', '<g pointer-events="none">'+markup+'</g>');
 }
 function place(g,id,x,y,flip){
  const rank=flip?9-y:y;
  if(flip||initial[y][x]!==id){
   const offset=rank===0?-29:rank===9?18:0;
   g.insertAdjacentHTML('beforeend',piece(id,rank===0||rank===9?60:48,offset));
  }
  const top=rank===0?-81:(!flip&&initial[y][x]===id&&id==='bc'?-66:-23);
  const bottom=rank===9?65:(!flip&&id==='rc'&&initial[y][x]===id?60:25);
  g.insertAdjacentHTML('beforeend',`<rect x="-25" y="${top}" width="50" height="${bottom-top}" fill="transparent" pointer-events="all"/>`);
 }

 function help(){
  const btn=document.createElement('button'), dialog=document.createElement('dialog');
  btn.id='pondHelp';btn.type='button';btn.title='游戏说明';btn.ariaLabel='游戏说明';
  document.querySelector('.board-inset').append(btn);
  dialog.id='pondGuide';dialog.ariaLabel='游戏说明';
  const icon=id=>'<svg viewBox="-28 -28 56 56" aria-hidden="true">'+piece(id)+'</svg>';
  dialog.innerHTML='<form method="dialog"><button aria-label="关闭">×</button></form><strong>游戏说明</strong><div>植物方 · 红<b>象棋</b>僵尸方 · 黑</div>'+Object.entries(names).map(([t,[red,black]])=>'<div><span>'+icon('r'+t)+red+'</span><b>'+[...new Set([XQ.names.r[t],XQ.names.b[t]])].join(' / ')+'</b><span>'+icon('b'+t)+black+'</span></div>').join('');
  document.body.append(dialog);
  btn.onclick=e=>{e.stopPropagation();dialog.showModal()};
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 }
 return {position,hit,lawn,place,help,paint:(g,id)=>g.insertAdjacentHTML('beforeend',piece(id))};
})();
