// 03C. Source rectangles are in the supplied 1081x1455 photograph's pixel space.
const Pond = (() => {
 const xs=[107,220,330,439,540,641,750,860,974];
 const sourceY=[298,388,480,568,664,767,857,958,1051,1148];

 const frames={
  br:[32,19,128,154],bh:[237,21,102,149],be:[416,17,128,158],ba:[627,23,89,145],
  bk:[800,8,128,176],bc:[981,31,150,130],bp:[1192,22,111,147],
  rr:[31,216,129,143],rh:[231,213,114,150],re:[430,209,100,157],ra:[619,222,106,132],
  rk:[779,200,169,175],rc:[972,198,167,180],rp:[1190,230,116,116]
 };
 const names={k:['疯狂戴夫','僵王博士'],a:['向日葵','铁桶僵尸'],e:['高坚果','巨人僵尸'],h:['大嘴花','海豚骑士'],r:['机枪射手','冰车僵尸'],c:['西瓜投手','投石车僵尸'],p:['豌豆射手','普通僵尸']};
 let inset=80,height=727.5,ys=sourceY;
 // Fit the playing area to the viewport while keeping the sprite aspect ratio fixed.
 function layout(inGame){
  const side=innerWidth>1100 || (innerWidth>innerHeight && innerHeight<620);
  height=inGame ? (side?595:Math.max(595,Math.min(832,(innerHeight-148)*500/innerWidth))) : 727.5;
  inset=inGame?Math.min(101,80+(height-595)*.13):149;
  ys=inGame?sourceY.map(y=>2*(inset+(y-298)*(height-2*inset)/850)):sourceY;
  rows=boundaries(ys);
  const board=document.getElementById('board');
  board.style.setProperty('--pond-height',height);
  document.body.style.setProperty('--pond-ratio',500/height);
  return inGame?'20 0 500 '+height:'0 0 540.5 727.5';
 }
 window.addEventListener('resize',()=>{if(document.body.dataset.skin==='pond'&&document.body.dataset.page==='game')draw()});
 const position=(x,y)=>[xs[x]/2,ys[y]/2];
 // The supplied lawn has slightly uneven file and rank spacing.
 const boundaries=a=>[a[0]-(a[1]-a[0])/2,...a.slice(1).map((n,i)=>(n+a[i])/2),a.at(-1)+(a.at(-1)-a.at(-2))/2];
 const cols=boundaries(xs);let rows=boundaries(ys);
 function hit(x,y){
  const index=(edges,n)=>edges.findIndex((e,i)=>n>=e&&n<edges[i+1]);
  return [index(cols,x*2),index(rows,y*2)];
 }
 function piece(id,size=51){
  const [x,y,w,h]=frames[id],scale=size/Math.max(w,h),width=w*scale,height=h*scale;
  return `<svg style="width:${width}px!important;height:${height}px!important;overflow:hidden!important" pointer-events="none" x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image width="1344" height="384" href="pond-pieces.webp"/></svg>`;
 }
 let grass;
 function lawn(svg){
  if(!grass){
   grass=new Image();
   grass.onload=()=>{
    const tile=document.createElement('canvas');tile.width=440;tile.height=200;
    const ctx=tile.getContext('2d');
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     ctx.setTransform(i?-1:1,0,0,j?-1:1,i?440:0,j?200:0);
     ctx.drawImage(grass,345,321,74,56,0,0,220,100);
    }
    document.body.style.setProperty('--turf','url('+tile.toDataURL()+')');
   };
   grass.src='pond-lawn.webp';
  }
  // Keep flowers and the tiled roof outside the playing grid.
  const strip=(src,end,y,h)=>`<svg x="0" y="${y}" style="width:540.5px!important;height:${h}px!important;overflow:hidden!important" width="540.5" height="${h}" viewBox="0 ${src} 1081 ${end-src}" preserveAspectRatio="none"><image width="1081" height="1455" href="pond-lawn.webp"/></svg>`;
  const content=ys===sourceY?'<image width="540.5" height="727.5" href="pond-lawn.webp"/>':
   strip(0,129,0,inset-31)+strip(298-31*850/(height-2*inset),1148+31*850/(height-2*inset),inset-31,height-2*inset+62)+strip(1326,1455,height-inset+31,inset-31);
  svg.insertAdjacentHTML('beforeend','<g pointer-events="none">'+content+'</g>');
 }
 function place(g,id,x,y,flip){
  const col=flip?8-x:x,row=flip?9-y:y;
  const left=(cols[col]-xs[col])/2,top=(rows[row]-ys[row])/2;
  const width=(cols[col+1]-cols[col])/2,height=(rows[row+1]-rows[row])/2;
  g.insertAdjacentHTML('beforeend',piece(id,ys===sourceY?48:Math.min(58,(width-1)*Math.max(...frames[id].slice(2))/frames[id][2],height+1))+
   `<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="transparent" pointer-events="all"/>`);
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
 return {layout,position,hit,lawn,place,help,paint:(g,id)=>g.insertAdjacentHTML('beforeend',piece(id))};
})();

