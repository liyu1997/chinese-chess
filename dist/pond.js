// Pond garden. All artwork uses local coordinates around a board intersection.
const Pond = (() => {
 const outline='#213824', green='#6dc737', cream='#ffefbe';
 const oval=(x,y,rx,ry,c,s=1.4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="${s}"/>`;
 const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const path=(d,c='none',s=1.5)=>`<path d="${d}" fill="${c}" stroke-width="${s}"/>`;
 const rot=(a,s)=>`<g transform="rotate(${a})">${s}</g>`;
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const eyes=(y,d=6)=>[-d,d].map(x=>oval(x,y,2.2,3.3,'#20252e',0)+oval(x-.6,y-1,1,1,'white',0)).join('');
 const wheel=x=>oval(x,16,7,7,'#613f36')+oval(x,16,3,3,'#efb563');
 const leaf=path('M0 18Q-4 3-22 10Q-18 25 0 18Q18 25 22 10Q4 3 0 18',green);
 const melon=oval(0,-12,19,11,'#98dc42')+path('M-10 -20Q-19 -12 -10 -4M0 -22Q-6 -12 0 -2M10 -20Q4 -12 10 -4','none',3);
 const petals=repeat(12,i=>rot(i*30,oval(0,-15,5.4,8,'#ffb925')));
 const hat=path('M-16 -9L-12 -21L-5 -15L0 -24L6 -15L14 -21L16 -9Z','#ffd253')+box(-17,-11,34,5,2,'#ed9035');
 const plants={
 k:oval(0,2,17,17,'#ffb65c')+oval(0,9,17,11,cream)+eyes(1)+oval(0,6,5,3,'#e77645')+hat,
 a:petals+oval(0,0,14,14,'#ffdb66')+eyes(-1)+path('M-4 5Q0 9 4 5'),
 e:box(-15,-18,30,38,13,'#c88743')+box(-18,-19,36,12,6,'#824923')+path('M0 -18Q0 -25 10 -23Q9 -16 0 -18',green)+eyes(4)+path('M-10 -2l7 2M10 -2l-7 2'),
 h:path('M-19 18Q-17 3-9 -6L-14 -19L-3 -14Q8 -19 14 -5L21 4Q21 15 7 11L6 18Z','#e1a2fa')+path('M-11 -8L-23 -4L-17 0L-23 7L-14 8L-8 -3Z','#9c4bd5')+oval(5,-4,3,4,outline)+oval(15,5,1,1,outline),
 r:box(-21,-5,42,21,8,'#ff8934')+leaf+box(-16,-16,32,24,8,'#ffae32')+path('M-6 -16Q-20 -27 0 -22Q18 -27 6 -16Z',green)+eyes(-4)+wheel(-12)+wheel(12),
 c:melon+leaf+oval(0,8,13,11,'#ceef64')+eyes(8),
 p:leaf+oval(0,0,15,15,'#ade834')+path('M0 -13Q-15 -26 -17 -18Q-16 -11 0 -13Q13 -9 15 -20Q6 -25 0 -13',green)+eyes(0)+oval(0,6,3,2,'#447134')
 };
 const heads={
 k:hat,a:box(-15,-21,30,13,3,'#99b4ce')+box(-18,-12,36,5,2,'#627d97'),
 e:box(-20,-19,40,14,6,'#7753ab')+path('M-16 -10Q-28 -10 -21 -22L-12 -13M16 -10Q28 -10 21 -22L12 -13',cream),
 h:path('M-14 -7L-19 -23L-6 -15H6L19 -23L14 -7','#da6197'),
 r:box(-19,-18,38,11,4,'#598ec3')+box(-11,-22,22,5,1,'#aecfe9'),
 c:oval(0,-15,11,9,'#b98759')+oval(-6,-18,6,6,'#a7b6d1')+oval(4,-18,6,6,'#758ca9'),
 p:path('M-15 -7Q-12 -25 8 -18L16 -7Z','#ee7146')+box(-16,-11,37,5,2,'#ffae53')
 };
 function piece(id){
  const t=id[1],z=id[0]==='b',cart='rc'.includes(t);
  const zombie=()=>box(-14,6,28,14,5,'#635288')+box(-16,-12,32,26,9,'#86cfbf')+heads[t]+
    oval(-6,0,6,6,cream)+oval(7,1,5,5,'white')+eyes(0)+path('M-7 9L6 7M0 8v3h4v-3','white')+
    (cart?box(-21,10,42,8,3,t==='r'?'#609edd':'#c38952')+wheel(-13)+wheel(13):'')+
    (t==='h'?path('M-15 8Q-27 -2 -24 14L-9 19Q0 24 12 17L24 9Q13 4 8 10L-2 13Z','#7baee6'):'');
  return '<g pointer-events="none" stroke="'+(z?'#272543':outline)+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">'+oval(0,20,21,4,'#16360e48',0)+(z?zombie():plants[t])+'</g>';
 }
 function lawn(svg){
  let grass=repeat(90,i=>box(28+i%9*56,32+Math.floor(i/9)*56,56,56,0,i%2?'#7dce33':'#94db41'));
  grass+=repeat(330,i=>'<g transform="translate('+((i*137.3)%560)+' '+((i*i*17.7)%620)+')" opacity=".36">'+(i%13?path('M-3 -2L0 1L2 -4','#518b29',0):oval(0,0,2,2,'#fffdda',0))+'</g>');
  for(const [x,y] of [[38,3],[532,599],[26,599],[435,-18]]){
   grass+='<g transform="translate('+x+' '+y+')">'+repeat(9,i=>rot(i*40,oval(0,-14,6,13,i%2?"#39843a":"#54ab31",0)))+repeat(6,i=>rot(i*60,oval(0,-6,4,6,x<100?"#ffe9f6":"#caeaff",0)))+oval(0,0,4,4,"#ffc845",0)+"</g>";
  }
  const water=box(56,284,448,56,8,'#ecf8dd')+box(59,287,442,50,6,'#57d9ef')+box(62,290,436,44,5,'url(#pondWater)')+
    repeat(44,i=>'<path transform="translate('+(80+i*i*19.3%382)+' '+(294+i*13.62%36)+')" d="M0 0q6 4 12 0t12 0" stroke="white" stroke-opacity=".46" fill="none"/>')+
    [86,474].map(x=>oval(x,312,17,9,'#4fb949')+oval(x,308,8,5,'#ffadd1')+oval(x,306,4,5,'#ffe8eb')).join('');
  svg.insertAdjacentHTML('beforeend','<defs><linearGradient id="pondWater" x2="0" y2="1"><stop stop-color="#068ebd"/><stop offset=".68" stop-color="#3ce6e6"/><stop offset="1" stop-color="#1ba7d9"/></linearGradient></defs><g pointer-events="none">'+grass+water+'</g>');
 }
 const names={k:['南瓜园长','王冠僵尸'],a:['向日葵','铁盔僵尸'],e:['橡果卫士','牛角僵尸'],h:['花藤马','飞鱼骑手'],r:['胡萝卜车','蓝甲战车'],c:['西瓜投手','投石车'],p:['豌豆芽','棒球僵尸']};
 function help(){
  const btn=document.createElement('button'), dialog=document.createElement('dialog');
  btn.id='pondHelp';btn.type='button';btn.ariaLabel='游戏说明';
  btn.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#fff4c4" stroke="#482912" d="M2 6Q8 3 14 7Q20 3 26 6V23Q20 20 14 24Q8 20 2 23ZM14 7V24"/></svg>';
  document.querySelector('.board-inset').append(btn);
  dialog.id='pondGuide';dialog.ariaLabel='游戏说明';
  const icon=id=>'<svg viewBox="-28 -28 56 56" aria-hidden="true">'+piece(id)+'</svg>';
  dialog.innerHTML='<form method="dialog"><button aria-label="关闭">×</button></form><strong>游戏说明</strong><div>植物方 · 红<b>象棋</b>僵尸方 · 黑</div>'+Object.entries(names).map(([t,[red,black]])=>'<div><span>'+icon('r'+t)+red+'</span><b>'+[...new Set([XQ.names.r[t],XQ.names.b[t]])].join(' / ')+'</b><span>'+icon('b'+t)+black+'</span></div>').join('');
  document.body.append(dialog);
  btn.onclick=e=>{e.stopPropagation();dialog.showModal()};
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 }
 return {lawn,help,paint:(g,id)=>g.insertAdjacentHTML('beforeend',piece(id))};
})();
