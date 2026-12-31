/* Track pickups. A small pool follows the visible portion of the race. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {T,V,TAU,clamp,mix,random,color,blend,group,mesh,grid,texture,Batch,Scatter,brand,wordmark,paw,fish,check,lit,orb,ring,curve,cyl,box,enamel,decal,weld,shadow}=GP;
  const {PI,sin,cos,sqrt,abs,min,max}=Math;
  const {milk,iris,sable,honey,pink,fawn}=brand;

  const glowMap=GP.radial('rgba(255,255,255,.81)','rgba(255,255,255,0)',.055);
  function glow(parent,c,w,h=w,opacity=.55){
    const mat=new T.SpriteMaterial({map:glowMap,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity});
    const s=new T.Sprite(mat);s.scale.set(w,h,1);parent.add(s);
    return s;
  }
  function treat(){
    const p=group(),body=group(p),gold=enamel(0xffb216);
    gold.emissive.setHex(0xaf4804);
    const fish=new T.Shape();
    fish.moveTo(-.35,0);
    fish.bezierCurveTo(-.01,.487,.59,.34,.781,.035);
    fish.quadraticCurveTo(.818,0,.781,-.042);
    fish.bezierCurveTo(.587,-.398,-.002,-.417,-.351,-.096);
    fish.lineTo(-.653,-.33);fish.quadraticCurveTo(-.79,-.38,-.779,-.241);
    fish.lineTo(-.734,-.031);fish.lineTo(-.779,.252);
    fish.quadraticCurveTo(-.794,.359,-.672,.321);
    fish.lineTo(-.35,.056);fish.closePath();
    const g=new T.ExtrudeGeometry(fish,{curveSegments:9,depth:.091,bevelThickness:.061,bevelSize:.048,bevelSegments:3});
    g.translate(0,0,-.046);
    mesh(body,g,gold);
    for(const s of [-1,1]){
      orb(body,0x63301b,.494,.046,.109*s,.071,.071,.024,10);
      orb(body,lit(0xfff7c6),.508,.069,.136*s,.021,.021,.008,8);
      curve(body,lit(0xffeb7e),[[.283,.241,s*.113],[.178,.022,s*.113],[.247,-.239,s*.113]],.022,9);
      curve(body,lit(0xfffdc4),[[-.184,.213,s*.115],[-.011,.287,s*.116],[.097,.292,s*.116]],.029,8);
    }
    weld(body);
    glow(p,0xffae21,3.15,2.45,.52);
    return p;
  }
  function seven(){
    const p=group(),body=group(p);
    const sides=new T.Shape();
    for(let i=0;i<=12;i++){
      const t=i*TAU/12,r=i%2?.905:1.241;
      const x=sin(t)*r,y=cos(t)*r;
      if(i===0)sides.moveTo(x,y);else sides.lineTo(x,y);
    }
    const g=new T.ExtrudeGeometry(sides,{depth:.16,bevelThickness:.07,bevelSize:.105,bevelSegments:4});
    g.translate(0,0,-.08);mesh(body,g,enamel(0xffcc39));
    const stamp=GP.label('7','#fffbe0',null,192,200,.996,true);
    for(const s of [-1,1]){
      cyl(body,enamel(0xe07718),0,0,s*.153,.803,.102,.803,36).rotation.x=PI*.5;
      ring(body,lit(0xffed96),0,0,s*.224,.811,.051,32);
      decal(body,stamp,0,0,s*.224,1.244,1.292,s>0?0:PI,true);
    }
    weld(body);glow(p,0xffc450,5.61,5.61,.49);
    return p;
  }
  function ball(){
    const p=group(),yarn=group(p);
    orb(yarn,0xb5225e,0,0,0,.833,.833,.833,28);
    for(let i=0;i<5;i++){
      const base=i*PI*.46;
      for(let j=-3;j<=3;j++){
        const t=j*.144;
        const points=[];
        for(let k=0;k<=24;k++){
          const a=k/24*TAU,r=.832+i*.005+.009*sin(9*a);
          const q=V(r*cos(a)*cos(t),r*sin(t),r*sin(a)*cos(t));
          q.applyAxisAngle(V(1,0,0),base);
          q.applyAxisAngle(V(0,0,1),i*.54);points.push(q);
        }
        curve(yarn,[0xf57099,0xe44a80,0xff92a8,0xd5305b,0xf35a80][i],points,.074,27,5);
      }
    }
    weld(yarn);
    return p;
  }
  function boostPad(jump){
    const p=group(),lift=jump?.976:.026,w=4.651,d=jump?6.902:6.435;
    const tex=texture(512,768,(c,w,h)=>{
      c.fillStyle=jump?'#853e42':'#087878';c.fillRect(0,0,w,h);
      const grad=c.createLinearGradient(0,0,0,h);
      grad.addColorStop(0,jump?'#f3912d':'#64e6bc');grad.addColorStop(1,jump?'#eb5733':'#039692');
      c.fillStyle=grad;c.fillRect(19,0,w-38,h);
      c.fillStyle=jump?'#ffefad':'#e1ffde';
      c.fillRect(30,0,7,h);c.fillRect(w-37,0,7,h);
      for(let i=0;i<3;i++){
        c.save();c.translate(0,i*231+46);
        c.beginPath();c.moveTo(w*.5,0);
        c.lineTo(w-66,103);c.lineTo(w-66,206);
        c.lineTo(w*.5,107);c.lineTo(66,206);c.lineTo(66,103);
        c.closePath();c.fill();c.restore();
      }
    });
    const surface=grid(1,6,(u,v)=>V((u-.5)*w,.069+lift*v,(.5-v)*d));
    const o=mesh(p,surface,new T.MeshBasicMaterial({map:tex}));
    o.castShadow=false;
    if(jump){
      const ramp=new T.Shape();
      ramp.moveTo(-d/2,0);ramp.lineTo(d/2,0);ramp.lineTo(d/2,lift+.061);ramp.closePath();
      const g=new T.ExtrudeGeometry(ramp,{depth:w,bevelEnabled:false});
      g.translate(0,0,-w*.5);g.rotateY(PI/2);
      mesh(p,g,0x65313b);
      for(const s of [-1,1]){
        box(p,0xffcd3e,s*w*.49,.564,0,.139,.157,d*1.023).rotation.x=.144;
      }
    }
    return p;
  }
  // Share both GPU resources and animation work. Only the nearby set is submitted.
  function makeItemsView(parent,track){
    const pool={
      fish:treat(),seven:seven(),yarn:ball(),pad:boostPad(false),ramp:boostPad(true)
    };
    const slots={};
    for(const [type,template] of Object.entries(pool)){
      const n=type==='fish'?12:type==='yarn'?4:type==='seven'?2:3;
      slots[type]=Array.from({length:n},()=>{
        const anchor=group(parent);
        const body=template.clone();
        anchor.add(body);
        if(type==='fish'||type==='yarn'||type==='seven'){
          const size=type==='fish'?1.88:2.399;
          shadow(anchor,0,0,size,size*.644);
        }
        return {anchor,body};
      });
    }
    const counter={};
    function update(race,clock,dt,photoCamera){
      for(const key in slots)counter[key]=0;
      for(const o of race.items){
        const range=o.d-race.p.d;
        if(range< (photoCamera?-24:-9)||(o.taken&&o.type!=='pad'&&o.type!=='ramp'))continue;
        if(range>215)break;
        const {d,type}=o, row=slots[type];
        if(counter[type]>=row.length)continue;
        const {anchor,body}=row[counter[type]++];
        anchor.visible=true;
        const x=GP.itemX(o,race.time);
        track.place(anchor,d,x,.025,race.reverse);
        let scale=clamp((215-range)/39,.001,1);
        if(photoCamera&&type!=='pad'&&type!=='ramp'){
          const eye=photoCamera.position;
          const dx=eye.x-anchor.position.x,dy=eye.y-anchor.position.y-1.26,dz=eye.z-anchor.position.z;
          scale*=clamp((Math.sqrt(dx*dx+dy*dy+dz*dz)-2.51)*.67);
        }
        anchor.visible=scale>.012;
        anchor.scale.setScalar(scale);
        const phase=clock*3.7+d*.062;
        if(type==='fish'){
          body.position.y=1.222+.133*sin(phase);
          body.rotation.y=.48*sin(phase*.77);body.rotation.z=.118*cos(phase);
        }else if(type==='seven'){
          body.position.y=1.724+.193*sin(phase);
          body.rotation.y=.49*cos(phase);body.rotation.z=.093*sin(phase);
        }else if(type==='yarn'){
          body.position.y=.901;
          body.rotation.z=-x*1.121;
          body.rotation.x=.57;
        }
      }
      for(const [key,all] of Object.entries(slots)){
        for(let i=counter[key];i<all.length;i++)all[i].anchor.visible=false;
      }
    }
    return {reset:race=>update(race,0,0),update};
  }
  Object.assign(GP,{makeItemsView,glow,glowMap});
})();
