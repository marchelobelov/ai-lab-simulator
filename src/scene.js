function drawCampus(canvas, state, time=0) {
  const ctx=canvas.getContext('2d');
  const W=2*295, H=302;
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  else ctx.clearRect?.(0,0,W,H);
  ctx.imageSmoothingEnabled=false;
  const point=(x,y,z=0)=>[Math.round(265+(x-y)*23),Math.round(67+(x+y)*11.5-z)];
  function poly(points,color,stroke) {
    ctx.beginPath();
    points.forEach(([x,y,z],i)=>{
      const [px,py]=point(x,y,z);
      if(i) ctx.lineTo(px,py);
      else ctx.moveTo(px,py);
    });
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
  }
  function box(x,y,w,d,h,colors,z=0) {
    poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],colors[1]);
    poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],colors[2]);
    poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],colors[0]);
  }
  function pixel(x,y,z,w,h,color) {
    const [px,py]=point(x,y,z);
    ctx.fillStyle=color;
    ctx.fillRect(px,py,w,h);
  }
  for(let n=-6;n<23;n++){
    poly([[n,-9,0],[n+.015,-9,0],[n+.015,21,0],[n,21,0]],'#1c2838');
    poly([[-8,n,0],[21,n,0],[21,n+.015,0],[-8,n+.015,0]],'#1c2838');
  }
  poly([[.2,.35,-13],[11.65,.35,-13],[11.65,7.85,-13],[.2,7.85,-13]],'#080f1c');
  box(0,0,11.3,7.5,8,['#293e52','#26374d','#354960'],-9);
  for(let y=0;y<7;y++)for(let x=0;x<11;x++){
    let shade=x<6 ? ((x+y)%2?'#344d5c':'#304655'):((x+y)%2?'#263b53':'#293e57');
    if(x===5) shade=(x+y)%2?'#355164':'#304957';
    poly([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]],shade,'#21364a');
  }
  poly([[0,7,0],[11.3,7,0],[11.3,7.5,0],[0,7.5,0]],'#3c5669');
  poly([[11,0,0],[11.3,0,0],[11.3,7.5,0],[11,7.5,0]],'#334a62');
  const wallX=(a,b,h,c,z=0,y=0)=>poly([[a,y,z],[b,y,z],[b,y,h],[a,y,h]],c);
  const wallY=(a,b,h,c,z=0,x=0)=>poly([[x,a,z],[x,b,z],[x,b,h],[x,a,h]],c);
  wallX(0,11.3,45,'#3b536b');
  wallY(0,7.5,45,'#536b7d');
  wallX(0,11.3,45,'#5d768f',41);
  wallY(0,7.5,45,'#7c92a2',41);
  wallX(0,11.3,7,'#253b52');
  wallY(0,7.5,7,'#3b536a');
  for(let x=1;x<5;x+=1.3){
    wallX(x,x+1.04,37,'#182a40',14,.012);
    wallX(x+.08,x+.96,34,'#315a75',18,.023);
    wallX(x+.12,x+.93,32,'#427e94',27,.031);
    wallX(x+.45,x+.51,34,'#172d44',18,.04);
  }
  for(let y=1;y<5;y+=1.3){
    wallY(y,y+1.05,36,'#294258',14,.014);
    wallY(y+.08,y+.95,33,'#45778c',18,.025);
    wallY(y+.09,y+.94,31,'#598f9f',25,.035);
  }
  wallX(6.7,10.7,36,'#1b2b42',12,.02);
  wallX(6.84,10.56,33,'#25455e',15,.03);
  for(let x=7;x<10.5;x+=.32) wallX(x,x+.05,31,'#427693',17,.04);
  wallX(8,9.3,30,'#51b7ba',27,.05);
  wallX(8.15,9.15,24,'#2d7e8d',22,.05);
  box(5.8,0,.12,3,33,['#8ca7b1','#364e65','#4c697e']);
  box(5.8,1,.12,1.3,24,['#79a8be','#38566e','#507b8f']);
  poly([[6.4,6.45,0],[10.5,6.45,0],[10.5,6.55,0],[6.4,6.55,0]],'#6ab8ad');
  poly([[6.4,1.35,0],[6.52,1.35,0],[6.52,6.55,0],[6.4,6.55,0]],'#6ab8ad');
  const props=[];
  const place=(x,y,draw)=>props.push({x,y,draw});
  const table=(x,y)=>{
    box(x+.05,y+.08,.1,.1,12,['#51697a','#243749','#364e64']);
    box(x+1.22,y+.53,.1,.1,12,['#51697a','#243749','#364e64']);
    box(x,y,1.35,.67,3,['#af987b','#5b5261','#7f6f65'],11);
    box(x+.28,y+.08,.53,.19,11,['#556a80','#18263d','#223c50'],14);
    box(x+.33,y+.28,.57,.035,7,['#64d6cf','#438a9b','#3e879e'],16);
    box(x+.57,y+.42,.29,.12,1,['#c4cbd0','#6c8190','#8c9fa7'],14);
    box(x+1.06,y+.40,.10,.11,3,['#e7b66b','#9e6542','#c18b54'],14);
  };
  const person=(x,y,color)=>{
    box(x,y,.23,.26,6,['#344963','#1e2d45','#2c3f56']);
    box(x-.04,y-.04,.32,.33,9,[color,'#31587b','#427693'],5);
    box(x+.01,y+.01,.23,.24,7,['#b9886c','#9e6d5f','#deb292'],14);
    box(x-.02,y-.02,.27,.25,3,['#332d3f','#302839','#4a3644'],19);
  };
  const plant=(x,y)=>{
    box(x,y,.31,.32,9,['#b48171','#845a5b','#a26a5e']);
    box(x-.04,y-.06,.4,.35,5,['#70bd9c','#296f68','#41977f'],10);
    box(x+.06,y+.07,.29,.29,5,['#91cf9d','#4b947f','#63af93'],14);
  };
  const rack=(x,y,active)=>{
    box(x,y,.79,1,39,['#4a6179','#26364f','#344e65']);
    box(x+.08,y+.91,.63,.1,34,['#7d92ac','#344e65','#263951']);
    for(let z=6;z<33;z+=6){
      box(x+.14,y+1.01,.50,.02,3,['#4f6b83','#92a9ba','#122b43'],z);
      box(x+.43,y+1.04,.10,.02,2,[active?'#90f4d0':'#b3a36a','#46667f',active?'#8ff5d3':'#d7ad71'],z+1);
    }
  };
  const vent=(x,y)=>{
    box(x,y,.72,.74,15,['#8ca8b6','#4d697c','#587888']);
    for(let i=0;i<5;i++) box(x+.11+i*.1,y+.14,.04,.48,1,['#3d556d','#30475d','#5f7c8f'],15);
    pixel(x+.25,y+.73,10,5,3,'#b7e5df');
  };
  const power=(x,y)=>{
    box(x,y,.65,.79,24,['#6e7c92','#46536e','#536780']);
    box(x+.11,y+.79,.39,.02,8,['#ac9d65','#d39e55','#c28c54'],12);
    box(x+.25,y+.82,.12,.02,6,['#f5cb70','#c68c51','#ffce7e'],12);
  };
  place(1.0,1.2,()=>table(1.0,1.2));
  if(time===0)place(1.55,2.1,()=>person(1.55,2.1,'#6ca8d0'));
  place(.45,3.8,()=>plant(.45,3.8));
  place(.42,6.45,()=>plant(.42,6.45));
  place(4.95,6.2,()=>plant(4.95,6.2));
  place(2.4,5.25,()=>{
    box(2.4,5.25,1.5,.75,9,['#7285a5','#314861','#526586']);
    box(2.4,5.25,1.5,.21,18,['#8796b7','#415571','#536589']);
  });
  const staff=[
    [3.9,1.4,'research'],[1.1,3.65,'marketing'],[3.8,3.7,'safety']
  ];
  for(const [x,y,key] of staff) {
    if(!state.teams[key])continue;
    place(x-.34,y-.28,()=>box(x-.34,y-.28,1.76,.10,17,['#7b9dae','#436778','#57798d']));
    place(x-.36,y-.18,()=>box(x-.36,y-.18,.10,.95,17,['#7b9dae','#436778','#57798d']));
    place(x,y,()=>table(x,y));
    const roaming=state.teams.safety?'safety':'research';
    if(!time||key!==roaming)place(x+.36,y+.84,()=>person(x+.36,y+.84,key==='safety'?'#d1a26d':'#78b6a2'));
    if(state.teams[key]>=2) place(x+1.00,y+.9,()=>person(x+1.00,y+.9,'#a590c2'));
  }
  const rackPositions=[[7,1.6],[8.1,1.6],[9.2,1.6],[10.25,1.6],[7,3.25],[8.1,3.25],[9.2,3.25],[10.25,3.25],[8.5,4.7],[9.6,4.7]];
  const rackCount=Math.min(rackPositions.length,1+state.rent+state.assets.servers);
  rackPositions.slice(0,rackCount).forEach(([x,y])=>place(x,y,()=>rack(x,y,(Math.floor(time/5)+Math.round(x+y))%7!==0)));
  for(let i=0;i<Math.min(3,state.assets.cooling+1);i++){
    const y=4.5+i*.86;
    place(6.7,y,()=>vent(6.7,y));
  }
  for(let i=0;i<Math.min(3,state.assets.power+1);i++){
    const x=8+i*1.03;
    place(x,5.83,()=>power(x,5.83));
  }
  const teamSize=Object.values(state.teams).reduce((a,b)=>a+b,0);
  if(teamSize>=3){
    place(2.5,6.67,()=>box(2.5,6.67,1.72,.38,4,['#76a69d','#354e5f','#54777b']));
    place(4.9,3.0,()=>plant(4.9,3.0));
  }
  if(teamSize>=6){
    place(3.12,6.55,()=>plant(3.12,6.55));
    place(4.18,5.4,()=>person(4.18,5.4,'#ba9b69'));
  }
  if(time>0){
    const walk=(tick,distance)=>{
      const phase=tick%(distance*2);
      return Math.min(phase,2*distance-phase);
    };
    const corridor=.85+walk(time/24,4.36);
    place(corridor,6.39,()=>person(corridor,6.39,'#87b6cf'));
    if(state.teams.safety||state.teams.research){
      const hall=6.9+walk(time/28+1.8,3.8);
      place(hall,5.25,()=>person(hall,5.25,'#d7ad71'));
    }
  }
  props.sort((a,b)=>a.x+a.y-b.x-b.y).forEach(p=>p.draw());
}

function animateCampus(canvas,state){
  drawCampus(canvas,state);
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||!window.requestAnimationFrame)return;
  let previous=-1;
  function frame(now){
    if(!canvas.isConnected)return;
    const time=Math.floor(now/125)+1;
    if(time!==previous&&!document.hidden){
      drawCampus(canvas,state,time);
      previous=time;
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}
