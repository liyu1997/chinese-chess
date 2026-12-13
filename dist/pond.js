// 03C. Source rectangles are in the supplied 1081x1455 photograph's pixel space.
const Pond = (() => {
 const xs=Array.from({length:9},(_,i)=>107+108.375*i);
 const sourceY=[298,388,480,568,664,767,857,958,1051,1148];

 const frames={"br":[8,8,256,308],"bh":[408,8,204,298],"be":[808,8,258,316],"ba":[1208,8,178,290],"bk":[1608,8,256,352],"bc":[2008,8,300,260],"bp":[2408,8,222,294],"rr":[8,408,258,286],"rh":[408,408,228,300],"re":[808,408,200,314],"ra":[1208,408,222,264],"rk":[1608,408,338,350],"rc":[2008,408,334,360],"rp":[2408,408,232,232]};
 const names={k:['疯狂戴夫','僵王博士'],a:['向日葵','铁桶僵尸'],e:['高坚果','巨人僵尸'],h:['大嘴花','海豚骑士'],r:['机枪射手','冰车僵尸'],c:['西瓜投手','投石车僵尸'],p:['豌豆射手','普通僵尸']};
 let inset=80,height=727.5,ys=sourceY;
 // Fit the playing area to the viewport while keeping the sprite aspect ratio fixed.
 function layout(inGame){
  const side=innerWidth>1100 || (innerWidth>innerHeight && innerHeight<620);
  height=inGame ? (side?595:Math.max(595,Math.min(832,(innerHeight-148)*500/innerWidth))) : 727.5;
  inset=inGame?Math.min(101,80+(height-595)*.13):149;
  ys=inGame?sourceY.map((_,i)=>2*(inset+i*(height-2*inset)/9)):sourceY;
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
  return `<svg style="width:${width}px!important;height:${height}px!important;overflow:hidden!important" pointer-events="none" x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image width="2800" height="800" href="pond-hd.webp"/></svg>`;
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
     ctx.drawImage(grass,290,321,220,100,0,0,220,100);
    }
    document.body.style.setProperty('--turf','url('+tile.toDataURL()+')');
   };
   grass.src='garden-lawn.webp';
  }
  const X=xs.map(v=>v/2),Y=ys.map(v=>v/2);
  const river=Y[5]-Y[4];
  const lines=Y.map(y=>'M'+X[0]+' '+y+'H'+X[8]);
  X.forEach(x=>lines.push(`M${x} ${Y[0]}V${Y[4]} M${x} ${Y[5]}V${Y[9]}`));
  for(const i of [0,7])lines.push(`M${X[3]} ${Y[i]}L${X[5]} ${Y[i+2]}M${X[5]} ${Y[i]}L${X[3]} ${Y[i+2]}`);
  svg.insertAdjacentHTML('beforeend',`<g pointer-events="none">
    <image width="540.5" height="${height}" preserveAspectRatio="none" href="garden-lawn.webp"/>
    <path d="${lines.join(' ')}" fill="none" stroke="#102507" stroke-width="1.85" stroke-linecap="round"/>
    <image x="53.5" y="${Y[4]}" width="433.5" height="${river}" preserveAspectRatio="none" href="garden-water.webp"/>
  </g>`);
 }

 function place(g,id,x,y,flip){
  const col=flip?8-x:x,row=flip?9-y:y;
  const left=(cols[col]-xs[col])/2,top=(rows[row]-ys[row])/2;
  const width=(cols[col+1]-cols[col])/2,height=(rows[row+1]-rows[row])/2;
  const size=ys===sourceY?48:Math.min(68,(width-.8)*Math.max(...frames[id].slice(2))/frames[id][2],height-.6);
  const [,,w,h]=frames[id],scale=size/Math.max(w,h);
  g.insertAdjacentHTML("beforeend",`<ellipse cy="${scale*h*.43}" rx="${scale*w*.415}" ry="${scale*h*.071}" fill="#183903" opacity=".34" pointer-events="none"/>`+piece(id,size)+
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

