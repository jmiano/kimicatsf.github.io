/* A starting paddock on the bay. The same car, bridge, skyline and light rig as the race. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {T,V,TAU,random,mix,brand,texture,group,mesh,grid,Batch,Scatter}=GP;
  const {sin,cos,PI}=Math;
  const {milk,iris,honey,pink,sable}=brand;
  function paddock(parent){
    const root=group(parent,86,14,296);
    root.rotation.y=-.468;
    const random=GP.random(77);
    const apron=texture(1024,1024,(c,w,h)=>{
      c.fillStyle='#696973';c.fillRect(0,0,w,h);
      c.save();c.translate(w*.49,h*.398);c.rotate(-.303);
      for(const [offset,size,shade] of [[-321,18,'#f1b450'],[-301,5,'#fff5d5'],[-280,14,'#8addc5'],[226,34,'#8ad8bf'],[262,9,'#fff0cf']]){
        c.fillStyle=shade;c.fillRect(-1245,offset,2500,size);
      }
      GP.check(c,-1193,294,2400,112,3,'#2a2629','#efe4cd');
      c.strokeStyle='#f6edd6';c.lineWidth=7;c.beginPath();c.arc(0,70,256,0,TAU);c.stroke();
      c.restore();
      for(let i=0;i<21;i++){
        c.lineWidth=15+random()*17;
        c.strokeStyle='rgba(33,24,28,.053)';
        c.beginPath();c.arc(random()*w,random()*h,310+random()*774,0,TAU);c.stroke();
      }
      const pixels=c.getImageData(0,0,w,h),a=pixels.data;
      for(let i=0;i<a.length;i+=4){
        const z=(random()+random()-1)*29;
        a[i]+=z;a[i+1]+=z;a[i+2]+=z;
      }
      c.putImageData(pixels,0,0);
    },8);
    const floor=mesh(root,new T.PlaneGeometry(13.78,13.78),new T.MeshLambertMaterial({map:apron}),0,-.003,.801);
    floor.rotation.x=-PI/2;floor.castShadow=false;
    const b=new Batch();
    b.box(0x51515b,0,-.217,2.5,35,.409,17.46);
    for(let n=0;n<37;n++){
      const x=-18+n;
      b.box(n%2?milk:iris,x,.047,-6.073,.998,.199,.342);
    }
    for(let n=-5;n<=5;n++){
      const x=n*3.32;
      b.cylinder(0x503f35,x,.293,-6.156,.088,1.267,.071,9);
      b.cylinder(milk,x,.854,-6.156,.081,.174,.081,9);
      b.cylinder(0xca8d47,x,.932,-6.156,.086,.046,.086,9);
      for(const h of [.34,.69])b.beam(0x604a3b,x,h,-6.156,x+3.32,h,-6.156,.019,.019,true);
    }
    b.send(root);
    return root;
  }
  GP.paddock=paddock;
})();
