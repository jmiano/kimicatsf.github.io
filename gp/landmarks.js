/* A deliberately compressed San Francisco. Landmarks follow the curves of the two stripes. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {T,V,TAU,clamp,mix,random,color,blend,group,mesh,grid,texture,Batch,Scatter,brand,wordmark,paw,check,lit}=GP;
  const {sin,cos,PI,sqrt,max,min,pow,abs}=Math;
  const {milk,iris,sable,pink,honey,chestnut}=brand;
  function bridge(parent,track){
    const red=0xd44929,vermillion=0xf45e30,shade=0x932f26,steel=0x993728;
    const towers=[121,396];
    // Art Deco stepped tower legs, portal beams and recessed ribs.
    for(const d of towers){
      const b=new Batch();
      b.on(track,d,0,0,0,1,false);
      for(const s of [-1,1]){
        const x=14.1*s;
        b.box(0x7c7972,x,-16,0,10.55,9.7,15.1);
        b.box(0xc3aba0,x,-11.15,0,9.12,1.2,12.83);
        for(let i=0;i<4;i++){
          const w=5.35-.47*i;
          const low=i*20-11,high=low+20;
          b.box(red,x,(low+high)*.5,0,w,20,7.7-i*.818);
          for(const a of [-1,1]){
            const z=a*(3.91-.408*i);
            b.box(shade,x,low+10,z,w*.6,20,.13);
            for(const side of [-1,1]){
              b.box(vermillion,x+side*w*.397,low+10,z,w*.154,20,.32);
              b.box(red,x+side*w*.128,low+10,z,.29,20,.21);
            }
            b.box(vermillion,x+a*(w*.5),low+10,0,.146,20,1.094);
          }
          b.box(shade,x,high-.33,0,w+.305,.68,8.1-i*.818);
          b.box(vermillion,x,high,0,w+.511,.24,8.32-i*.818);
        }
        b.box(red,x,70.61,0,3.8,3.22,4.95);
        b.box(vermillion,x,72.21,0,3.83,.32,5.383);
        b.box(red,x,72.92,0,2.356,1.35,4.738);
        b.cylinder(0x762728,x,74.19,0,.37,1.22,.26,8);
        b.oval(0xffd68a,x,74.98,0,.312);
        b.box(0xa9a7a5,s*11.34,1.16,0,1.13,2.396,11);
        for(const h of [17.3,30.6,43.3,55.48,66.41]){
          b.beam(red,x,h-4.652,0,x-s*5.65,h,0,1.135,2.764);
          b.box(vermillion,x-s*2.45,h-1.21,0,2.588,.63,3.02);
        }
      }
      for(const h of [-6.5,-2.8,17.3,30.6,43.3,55.48,66.41]){
        const height=h===17.3?2.963:2.317;
        b.box(red,0,h,0,26.57,height,3.82);
        for(const s of [-1,1]){
          b.box(vermillion,0,h+s*(height/2-.1),0,26.15,.34,4.13);
          b.box(shade,0,h,s*1.926,24.34,.904,.13);
          for(let x=-11;x<=11;x++)b.box(red,x,h,s*2,.212,1.61,.302);
        }
      }
      b.send(parent);
    }
    // Continuous suspension ropes, drop rods and a lattice girder under the roadway.
    function elevation(d){
      if(d<towers[0])return 3+67*pow((d+18)/(towers[0]+18),2.04);
      if(d>towers[1])return 3+67*pow((558-d)/(558-towers[1]),2.04);
      return 9.8+60.2*pow(2*(d-towers[0])/(towers[1]-towers[0])-1,2);
    }
    const b=new Batch();
    const sockets=new Batch();
    for(const s of [-1,1]){
      let prev,foot;
      for(let d=-18;d<=558;d+=3.5){
        const q=track.frame(d);
        const p=q.pos.addScaledVector(q.right,s*13.97);
        p.y=16+elevation(d);
        if(prev)b.beam(red,...prev.toArray(),...p.toArray(),.482,.482,true);
        prev=p;
        if((d+18)%10.5===0){
          b.beam(steel,p.x,14.96,p.z,p.x,p.y,p.z,.109,.109,true);
          b.cylinder(shade,p.x,p.y,p.z,.595,.66,.595,8);
          b.cylinder(vermillion,p.x,p.y+.33,p.z,.61,.122,.61,8);
          b.box(red,p.x,15.2,p.z,1.52,1.88,1.61);
          const a=track.point(d,11*s,-.77);
          b.beam(red,p.x,15.12,p.z,a.x,a.y,a.z,.841,.89);
        }
        const top=track.point(d,11.41*s,-1.06),bottom=track.point(d,11.41*s,-4.29);
        if(foot){
          b.beam(red,...foot.top.toArray(),...top.toArray(),.467,.495);
          b.beam(red,...foot.bottom.toArray(),...bottom.toArray(),.367,.413);
          b.beam(red,...foot.top.toArray(),...bottom.toArray(),.269);
          b.beam(steel,...foot.bottom.toArray(),...top.toArray(),.223);
        }
        foot={top,bottom};
      }
      for(let d=0;d<=539;d+=17.6){
        sockets.on(track,d,s*10.613);
        sockets.box(red,0,1.02,0,.227,2.17,.244);
        sockets.box(vermillion,0,2,0,.35,.18,.35);
        for(let j=0;j<11;j++){
          sockets.box(red,0,1.08,-j*1.6,.066,1.14,.081);
        }
        for(const h of [.72,1.64])sockets.box(red,0,h,-8.8,.179,.109,17.86);
        if(d%35.2<.25){
          sockets.cylinder(steel,0,3.36,0,.118,6.9,.093,8);
          sockets.beam(steel,0,6.64,0,-s*.77,7.45,0,.177);
          sockets.box(steel,-s*1.04,7.45,0,1.09,.19,.402);
          sockets.box(0xffe9b7,-s*1.04,7.331,0,.95,.122,.37);
        }
      }
    }
    // Tie the cable end shoes to the deck on both banks.
    for(const d of [-18,556]){
      for(const side of [-1,1]){
        sockets.on(track,d,side*13.97,-.1,0,1,false);
        sockets.box(0xa3442d,0,.98,0,3.72,4.67,5.7);
        sockets.box(0xf16135,0,3.17,0,3.93,.59,5.92);
        sockets.box(0x99422c,0,-2.53,0,4.9,3.06,6.88);
      }
    }
    b.send(parent);sockets.send(parent);
  }
  Object.assign(GP,{bridge});
})();


(() => {
  'use strict';
  const GP=KimiGP;
  const {T,V,TAU,random,clamp,mix,color,blend,group,mesh,grid,texture,Batch,Scatter,brand,wordmark,paw,fish,check,lit}=GP;
  const {PI,cos,sin}=Math;
  const {milk,iris,sable,honey,pink,fawn}=brand;
  const pale=0xffdcaa,stone=0xc1a58b, tiles=0xbb613b, windowColor=0x526273;
  function ferryBuilding(parent,track){
    const b=new Batch(),art=new Batch();
    b.on(track,2456,42,-.74,-PI/2,1,false);
    b.box(stone,0,-1.15,0,139,4.17,24);
    b.box(0xdac3a2,0,6,0,139,11.92,21.1);
    b.box(tiles,0,12.52,0,141.2,2.96,22.14);
    b.box(pale,0,11.338,0,142,.628,23.17);
    b.box(0xf4d3b6,0,7.42,10.563,139.63,.318,1.76);
    for(let i=-12;i<=12;i++){
      const x=i*5.384;
      b.box(windowColor,x,3.651,10.617,3.737,4.65,.351);
      b.cylinder(windowColor,x,5.494,10.647,1.86,.373,1.86,18,PI*.5);
      b.box(0x9ca9ac,x,3.635,10.842,3.559,3.917,.097);
      b.box(0x796b62,x,3.763,10.929,.196,6.289,.136);
      b.box(0x8d7563,x,5.422,10.868,3.775,.168,.243);
      for(const s of [-1,1]){
        b.box(pale,x+2.228*s,4.117,11.029,.538,6.66,.743);
        b.box(0xffebc5,x+2.228*s,6.714,11.048,.753,.565,1.04);
        b.box(windowColor,x+1.048*s,9.434,10.657,1.334,1.977,.288);
      }
    }
    b.box(pale,0,18.576,1.267,13.52,35.732,14.39);
    for(const h of [18.81,22.184,34.425,36.13]){
      b.box(stone,0,h,1.267,14.81,.98,15.548);
      b.box(0xffe9bb,0,h+.48,1.267,15.54,.27,16.109);
    }
    for(const s of [-1,1]){
      for(const t of [-1,1])b.box(0xd0a98b,s*6.16,27.816,1.267+t*6.598,1.63,16.293,1.43);
    }
    b.box(pale,0,40.184,1.267,11.87,8.863,12.47);
    b.box(0xc1926b,0,44.769,1.267,13.152,.663,13.528);
    b.cylinder(0x776851,0,49.694,1.267,9.267,9.324,1.546,4,0,PI/4);
    b.cylinder(0xad8665,0,55.141,1.267,1.216,3.088,.85,8);
    b.cylinder(0x835c4c,0,58.05,1.267,.284,5.81,.138,8);
    b.oval(0xecc57c,0,60.851,1.267,.447);
    for(let i=0;i<4;i++){
      const a=i*PI*.5;
      const x=sin(a),z=cos(a);
      for(let j=-1;j<2;j++){
        b.box(windowColor,6.278*x+j*3.343*z,39.987,1.267+6.371*z-j*3.343*x,2.513,5.666,.232,0,a);
        b.cylinder(windowColor,6.278*x+j*3.343*z,42.651,1.267+6.371*z-j*3.343*x,1.237,.23,1.237,16,PI/2,a);
      }
      const r=7.393;
      b.cylinder(0x654e3c,x*r,28.199,1.267+z*r,4.927,.819,4.927,36,PI*.5,a);
      b.cylinder(milk,x*(r+.462),28.199,1.267+z*(r+.462),4.311,.15,4.311,36,PI*.5,a);
      // Both hands point at 7:07 for Kimi's birthday.
      for(let n=0;n<12;n++){
        const t=n*TAU/12;
        b.box(sable,x*(r+.604)+sin(t)*3.617*z,28.199+cos(t)*3.617,1.267+z*(r+.604)-sin(t)*3.617*x,.213,.651,.157,0,a,-t);
      }
      for(const [n,size] of [[7+7/60,2.365],[1.4,3.281]]){
        const t=n*TAU/12;
        const cx=x*(r+.698),cz=1.267+z*(r+.698);
        b.beam(0x41313a,cx,28.199,cz,cx+sin(t)*size*z,28.199+cos(t)*size,cz-sin(t)*size*x,.337,.312);
      }
    }
    const tx=texture(2048,128,(c,w,h)=>{
      c.fillStyle='#d5c2a9';c.fillRect(0,0,w,h);
      c.fillStyle='#55493e';c.textAlign='center';c.textBaseline='middle';
      c.font='850 102px "DM Sans",sans-serif';c.fillText('P O R T   O F   S A N   F R A N C I S C O',w*.5,66,1960);
    });
    art.on(track,2456,42,-.74,-PI/2,1,false);
    art.card(0,13.162,11.168,61.263,3.814);
    b.send(parent);art.send(parent,new T.MeshLambertMaterial({map:tx}),false);
  }
  function harbor(parent,track){
    ferryBuilding(parent,track);
    const b=new Batch(),poles=new Batch(),rand=random(715);
    for(let d=2350;d<track.length+100;d+=4.413){
      b.on(track,d,-14,0,0,1,false);
      for(let j=0;j<5;j++){
        b.box(j%2?0xb78459:0xbe9265,0,.055,-1.812+j*.892,7.1,.28,.878);
      }
      poles.on(track,d,-17.1,.086,0,1,false);
      poles.cylinder(0x6e5143,0,-6.547,0,.337,17.2,.34,9);
      poles.cylinder(0xeae6cc,0,1.856,0,.367,.714,.366,9);
      for(const h of [.684,1.41])poles.box(0x655040,0,h,-2.232,.112,.115,4.628);
    }
    b.send(parent,GP.cityMat,false);poles.send(parent);
    const kioskColors=[0xcc5d46,0x188b82,0xedb443,0xdc8791];
    const kiosks=kioskColors.map((c,i)=>new Scatter(parent,k=>{
      k.box(0xd3a679,0,1.56,0,6.917,3.61,4.85);
      k.box(0x474353,0,1.847,2.446,5.646,1.581,.195);
      k.box(0xffe4b6,0,1.075,2.703,6.039,.175,.583);
      for(let n=0;n<10;n++)k.box(n%2?milk:c,-3.334+n*.744,3.181,2.57,.745,.162,1.237,.405);
      for(const s of [-1,1])k.box(c,0,4.119,s*1.291,7.79,.332,3.37,s*.49);
      k.box(0xf7d68a,0,4.907,0,7.65,.145,.146);
      for(let j=0;j<8;j++)k.oval(j%2?0xe4ad59:0xd07142,-2.129+j*.581,1.269,2.813,.279,.16,.209);
    }));
    for(let d=2546;d<2934;d+=17.9)kiosks[rand()*4|0].on(track,d,16.889,.06,-PI/2,.916+rand()*.243,false);
    for(const k of kiosks)k.send();
    const pier=new Batch(),text=new Batch();
    pier.on(track,2776,18,.15,-PI/2+.63,1,false);
    for(const s of [-1,1]){
      pier.box(0x59707a,s*3.67,4.167,0,.889,8.723,1.134);
      pier.cylinder(0x36455e,s*3.67,9.287,0,.82,1.83,.032,4,0,PI/4);
    }
    pier.box(0x244955,0,6.231,0,9.452,3.54,1.43);
    pier.box(0xd39c52,0,4.548,0,10,.267,1.687);
    pier.box(0xd39c52,0,7.901,0,10,.267,1.687);
    text.on(track,2776,18,.15,-PI/2+.63,1,false);
    text.card(0,6.181,.755,8.91,3.043);
    const letters=GP.label('PIER 39','#fff6e5','#244955',768,256,.733);
    pier.send(parent);text.send(parent,new T.MeshLambertMaterial({map:letters}),false);
    // Sea lions on floating docks.
    const seals=new Scatter(parent,k=>{
      k.box(0x725044,0,.515,0,3.42,.5,6.73);
      for(let i=-1;i<2;i++){
        const c=i===0?0x51362d:0x9a7054,y=.897,z=i*1.99;
        k.oval(c,0,y+.198,z,1.393,.52,.719,true);
        k.oval(c,1.077,y+.62,z,.622,.763,.529,true);
        k.oval(c,1.268,y+1.43,z,.58,.554,.538,true);
        k.oval(0xd8ac83,1.63,y+1.369,z,.317,.241,.32,true);
        k.oval(0x281d1c,1.884,y+1.538,z,.124);
        for(const s of [-1,1]){
          k.oval(sable,1.534,y+1.623,z+.382*s,.095);
          k.oval(c,-1.236,y+.056,z+.366*s,.57,.101,.264);
          k.oval(c,.637,y+.095,z+.623*s,.466,.096,.361);
        }
      }
    });
    for(const [x,z] of [[386,569],[404,573],[422,561],[422,580],[454,561],[516,528]])seals.at(x,-.66,z,rand()*TAU,1.18);
    seals.send();
  }
  function circus(parent,track){
    const wheel=group(parent,393,32,585);wheel.rotation.y=-1.067;
    const support=new Batch(),turning=group(wheel),frame=new Batch();
    for(const s of [-1,1]){
      for(const i of [-1,1])support.beam(milk,s*13,-32,i*7,0,0,i*3.21,1.44,1.39);
      for(const r of [20,22.45,23.94])frame.ring(r===22.45?0xda573b:milk,0,0,1.915*s,r,.236,64);
      frame.ring(0xe9a257,0,0,2.018*s,5,.523,28);
    }
    support.box(0x795749,0,-25.1,0,41,1.92,28.7);
    for(let j=-3;j<=3;j++)for(const s of [-1,1])support.cylinder(0x786253,j*6.276,-30,9*s,.579,9);
    const gondolas=[];
    for(let n=0;n<20;n++){
      const a=TAU*n/20,x=sin(a)*23.08,y=cos(a)*23.08;
      frame.beam(milk,0,0,0,x,y,1.443,.276);
      frame.beam(0xee9277,0,0,0,x,y,-1.443,.29);
      frame.beam(0xdc4d3a,x,y,-2.101,x,y,2.101,.384);
      frame.beam(milk,x,y,1.917,sin(a+TAU/20)*23.08,cos(a+TAU/20)*23.08,-1.917,.22);
      const gondola=group(turning,x,y,0),cab=new Batch();
      const c=[0xe95237,honey,0x36aaa6,pink][n%4];
      cab.box(c,0,-2.42,0,3.3,1.676,3.83);
      cab.box(0x486b81,0,-.98,0,3.054,1.318,3.6);
      cab.box(c,0,-.214,0,3.27,.36,3.928);
      for(const s of [-1,1])cab.box(milk,1.47*s,-.987,0,.174,1.4,3.712);
      cab.send(gondola,GP.cityMat,false);
      gondolas.push(gondola);
    }
    for(const s of [-1,1]){
      frame.cylinder(0xe75f40,0,0,2.026*s,4.704,.703,4.704,32,PI/2);
      frame.cylinder(honey,0,0,2.479*s,3.863,.664,3.863,32,PI/2);
      frame.cylinder(0xffedbb,0,0,2.954*s,1.679,.265,1.679,24,PI/2);
    }
    support.send(wheel,GP.cityMat,false);frame.send(turning,GP.cityMat,false);
    return t=>{
      turning.rotation.z=t*.154;
      for(const cab of gondolas)cab.rotation.z=-turning.rotation.z;
    };
  }
  function boats(parent,track){
    const rand=random(2366);
    const cloth=[0xf8785b,0xf6b94c,0xfff7de,0x60cbb7];
    const fleet=cloth.map((c,i)=>new Scatter(parent,b=>{
      b.box(0x38405c,0,.147,0,2.931,1.108,8.37);
      b.box(milk,0,.479,0,3.06,.698,8.52);
      b.box(0x573636,0,.919,0,2.734,.252,7.82);
      b.cylinder(0x453a36,0,6.314,.154,.103,11.435,.062,6);
      // Two slightly billowed triangular sails seen from both sides.
      for(const s of [-1,1])for(const flip of [false,true]){
        const sail=grid(4,6,(u,v)=>V(sin(PI*u)*.691*(1-v),1.474+v*(s>0?10.281:8.559),.154+s*(.154+u*(1-v)*3.806)),flip);
        b.add(sail,s===1?c:milk,0,0,0,1,1,1);
      }
    },GP.cityMat,false,false));
    for(let i=0;i<64;i++){
      const x=rand()*790-61,z=(i<26?rand()*194-258:i<43?rand()*154+108:rand()*132+538);
      if(track.nearest(x,z).dist>38)fleet[i%4].at(x,-.746,z,rand()*TAU,.68+rand()*.967);
    }
    for(const f of fleet)f.send();
    const ferry=new Batch(),craft=group(parent);
    ferry.box(0x303e51,0,.473,0,8,2.846,26);
    ferry.box(milk,0,1.57,0,8.33,1.757,26.57);
    for(let j=0;j<2;j++){
      ferry.box(milk,0,3+j*2,0,7.571-j*.674,2.472,21.154-j*3);
      ferry.box(0x335867,0,3.31+j*2,0,7.776-j*.674,1.063,21.335-j*3);
      ferry.box(0xa03b25,0,4.2+j*2,0,8.293-j*.674,.18,21.38-j*3);
    }
    ferry.cylinder(0xd0482e,0,7.4,3,1.079,3.48,.921,10);
    ferry.cylinder(sable,0,9.198,3,.963,.67,.913,10);
    ferry.cylinder(0x333241,0,9,-4,.072,5.882);
    ferry.send(craft,GP.cityMat,false);
    craft.rotation.y=1.04;
    return t=>craft.position.set(261-91*sin(t*.037),-.8+.196*sin(t),-84-31*sin(t*.037));
  }
  Object.assign(GP,{harbor,circus,boats});
})();
