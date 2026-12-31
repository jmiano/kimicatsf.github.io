/* At the pointed end of the cheek the two lanes enclose a small hilltop garden. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {T,V,TAU,clamp,mix,random,color,blend,mesh,grid,Batch,Scatter}=GP;
  const {sin,cos,PI,abs,min,max}=Math;
  const scarlet=0xca3e29,vermilion=0xfe6a3c,gold=0xffbc52,bark=0x4e3030;

  function meadow(parent,track){
    // Fill the space *between* the asphalt ribbons. Offsetting the inside
    // edge independently at a hairpin would make the two banks intersect.
    const rand=random(84);
    const rock=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
    const geometry=grid(18,115,(u,v,i,j)=>{
      const delta=v*440;
      const a=track.point(1451-delta,11.3,-.44);
      const b=track.point(1451+delta,11.3,-.44);
      const weight=sin(u*PI)*clamp(delta*.014);
      const p=a.lerp(b,u);
      p.y+=weight*(.91+1.7*sin(v*30)+clamp((delta-74)/152)*(6+5.7*cos(v*23))+rand()*.63);
      p.y-=clamp((v-.88)*8.34)*36*weight;
      p.tint=blend(0x97bf56,0x447e44,clamp(weight*.65+.11*sin(delta*.183)+rand()*.11));
      return p;
    });
    mesh(parent,geometry,rock).castShadow=false;
    // Retaining stones under the big beckoning cat.
    const island=new Batch();
    island.at(...track.point(1451,14.9).toArray());
    island.cylinder(0x96512f,0,-3.13,0,6.49,5.911,6.272,36);
    island.cylinder(0xf0ad47,0,-.244,0,6.194,.282,6.156,36);
    island.cylinder(0x833b29,0,-.109,0,5.846,.468,5.626,36);
    island.send(parent);
  }
  function floweringTree(b,small=false){
    const rand=random(725);
    b.beam(bark,0,-1,0,-.42,2.83,.04,.456,.456,true,.71);
    b.beam(bark,-.42,2.74,.04,.36,5,-.8,.285,.285,true,.7);
    const branches=[[-2.7,4.79,.75],[.1,6.63,-.6],[2.72,5.387,.36],[.67,4.61,2.02],[-1.31,5.5,-2.13]];
    for(const [x,y,z] of branches){
      b.beam(bark,-.31,2.53,.06,x*.79,y-.84,z*.67,.216,.216,true,.55);
      b.beam(bark,x*.79,y-.84,z*.67,x,y,z,.126,.126,true,.32);
      b.oval(0xe97889,x,y,z,2.48,1.57,2.55,!small,.49);
      b.oval(0xffb3bf,x+.26,y+.61,z-.3,2.297,1.39,2.29,!small,.64);
      if(small)continue;
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        const side=j%2?1.67:2.01;
        b.oval(j%2?0xffd1cc:0xff9ea6,x+side*cos(a),y+(j%2?1.183:.31)+rand()*.58-.38,z+side*sin(a),
          .68+rand()*.53,.46+rand()*.32,.91);
      }
    }
  }
  function stoneLantern(b){
    const dark=0x394343;
    b.cylinder(0x4f514c,0,.91,0,.186,2.25,.158,8);
    b.cylinder(dark,0,.146,0,.381,.381,.28,6);
    b.cylinder(dark,0,1.917,0,.314,.274,.572,6);
    b.cylinder(0xfc9b43,0,2.395,0,.387,.711,.427,6);
    b.cylinder(GP.lamp(0xffebb0,0xffc572),0,2.489,0,.418,.437,.443,6);
    for(let i=0;i<6;i++)b.cylinder(scarlet,.401*sin(i*PI/3),2.387,.401*cos(i*PI/3),.037,.677,.037,5);
    b.cylinder(dark,0,2.768,0,.484,.132,.748,6);
    b.cylinder(0x427067,0,2.98,0,.764,.323,.18,6);
    b.oval(gold,0,3.211,0,.14,.202,.14);
  }
  function fence(parent,track){
    const b=new Batch();
    for(const [s,start,end] of [[-1,1369,1543],[1,1229,1424],[1,1478,1568]]){
      let prev;
      // Build the handrail in world space so the lengths follow banking and radius.
      for(let d=start;d<end;d+=s>0?3:2){
        const a=track.point(d,s*10.94,.02);
        const upper=track.point(d,s*10.94,1.574);
        b.beam(scarlet,...a.toArray(),...upper.toArray(),.22);
        b.oval(gold,upper.x,upper.y+.156,upper.z,.143,.192,.143);
        const layer=h=>track.point(d,s*10.94,h);
        if(prev){
          for(const h of [.39,1.21,1.506]){
            b.beam(h>1.4?bark:vermilion,...prev(h).toArray(),...layer(h).toArray(),h>1.4?.176:.126);
          }
          for(const u of [.333,.666]){
            const lo=layer(.344).lerp(prev(.344),u),hi=layer(1.21).lerp(prev(1.21),u);
            b.beam(scarlet,...lo.toArray(),...hi.toArray(),.107);
          }
        }
        prev=layer;
      }
    }
    b.send(parent,GP.cityMat,false);
  }
  function petals(parent,track){
    // The instances fall at independent rates and circle in gusts above the turn.
    const rand=random(909);
    const n=314;
    const petals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),n);
    const data=[];
    for(let i=0;i<n;i++){
      const p=track.point(1325+rand()*241,rand()*29-14);
      data.push({p,phase:rand()*TAU,w:rand()*.79+.445,r:.039+rand()*.058});
      petals.setColorAt(i,color(i%3?0xffb1bd:0xffe2c6));
    }
    const pivot=new T.Object3D();
    petals.moving=true;
    parent.add(petals);
    return (t,camera)=>{
      if(!camera)return;
      const distance=camera.position.distanceToSquared(data[0].p);
      petals.visible=distance<292*292;
      if(!petals.visible)return;
      for(let i=0;i<n;i++){
        const {p,phase,w,r}=data[i],a=t*w+phase;
        pivot.position.set(p.x+2.814*cos(a)+sin(phase+t),p.y+8.66-GP.mod(a*1.333,9.91),p.z+2.518*sin(a));
        pivot.rotation.set(a*2.393,a*1.89,sin(a)*2);
        pivot.scale.set(r,.348*r,1.65*r);
        pivot.updateMatrix();petals.setMatrixAt(i,pivot.matrix);
      }
      petals.instanceMatrix.needsUpdate=true;
    };
  }
  function garden(parent,track){
    meadow(parent,track);fence(parent,track);
    const rand=random(119);
    const tree=new Scatter(parent,b=>floweringTree(b),GP.cityMat,true,true,92).simplify(78,b=>floweringTree(b,true));
    const lamp=new Scatter(parent,stoneLantern,GP.cityMat,false,true);
    const bed=new Scatter(parent,b=>{
      for(let n=0;n<8;n++){
        const x=rand()*2-.5,z=rand()*5-2.5;
        b.oval(n%2?0x246945:0x398450,x,.44,z,1.35,.735+rand()*.5,1.397);
        b.oval(n%2?0xfbd2b1:0xf26473,x,.99+rand()*.42,z,.428,.342,.441);
      }
    },GP.cityMat,false);
    for(const [s,from,to] of [[-1,1372,1545],[1,1221,1415],[1,1490,1575]]){
      for(let d=from;d<to;d+=4.53)bed.on(track,d,s*12.36,-.27,rand()*TAU,.92,false);
      for(let d=from;d<to;d+=13.17)lamp.on(track,d,s*11.55,-.066,rand()*TAU,1+rand()*.22,false);
      for(let d=from+5;d<to;d+=10.21+rand()*3.85){
        if(abs(d-1451)<29&&s>0||abs(d-1518)<8&&s<0)continue;
        const k=.897+rand()*.515;
        tree.on(track,d,s*(15.38+rand()*2.81),s>0?-.18:-.69,rand()*TAU,k,false,rand()>.72?0xffd1cd:0xffffff);
      }
    }
    // Continue the canopy across the outside of the bend.
    for(let d=1386;d<1521;d+=5.74){
      if(abs(d-1451)>35&&rand()>.54)continue;
      tree.on(track,d,-(16.66+rand()*3.21),-.93,rand()*TAU,.85+rand()*.405,false,0xffe7f2);
    }
    tree.send();lamp.send();bed.send();
    return petals(parent,track);
  }
  GP.garden=garden;
})();
