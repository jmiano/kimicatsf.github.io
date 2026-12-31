/* Animated race-day spectators, lucky charms and small things to spot in the bay. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {T,random,group,texture,Batch,Scatter,brand}=GP;
  const {PI,sin,cos,abs}=Math;
  const {milk,iris,sable,honey,pink}=brand;
  const faceInk=0x332221,sea=0x70cda9;
  const porcelain=new T.IcosahedronGeometry(1,3);
  function kitten(b,coat,large=false){
    if(large)b.add(porcelain,coat,0,.674,0,1,.893,.841);
    else b.oval(coat,0,.674,0,1,.893,.841);
    for(const s of [-1,1]){
      b.cylinder(coat,s*.617,1.336,.035,.447,.978,.08,5,0,.153,-s*.29);
      b.cylinder(pink,s*.641,1.4,.255,.292,.64,.041,5,0,.157,-s*.29);
      if(!large){
        b.oval(faceInk,s*.389,.758,.736,.212,.247,.112);
        b.oval(milk,s*.389-.066,.844,.847,.058,.062,.034);
      }else{
        const x=s*.389;
        b.add(porcelain,faceInk,x,.758,.736,.225,.246,.122);
        b.add(porcelain,sea,x,.758,.792,.201,.219,.096);
        b.add(porcelain,faceInk,x,.777,.839,.174,.179,.071);
        b.add(porcelain,milk,x-.062,.862,.898,.057,.057,.022);
        b.oval(milk,x+.064,.696,.904,.023,.023,.012,true);
        for(const [x,y] of [[.181,.58],[.239,.553],[.181,.495]])b.oval(sable,s*x,y,.834,.016);
        b.add(porcelain,0xfffcf7,s*.149,.377,.779,.219,.189,.078);
        b.oval(0xdf9278,s*.616,.492,.613,.138,.068,.064);
        for(let i=0;i<2;i++){
          const y=.389-i*.125;
          b.beam(faceInk,s*.394,y,.774,s*.921,y-i*.112,.646,.015,.015,true);
        }
        b.beam(faceInk,0,.324,.865,s*.098,.301,.854,.014,.014,true);
        b.beam(faceInk,s*.098,.301,.854,s*.158,.352,.842,.014,.014,true);
      }
    }
    b.oval(pink,0,.483,.859,.116,.071,.043,true);
  }
  function luckyCat(parent,track){
    const stage=group(parent);
    track.place(stage,1451,14.9,0);
    stage.position.y+=2.21;
    stage.rotation.set(0,-.73,0);stage.scale.setScalar(3.7);
    const base=new Batch(),pawNode=group(stage),hand=new Batch();
    base.cylinder(0x804037,0,-3.1,0,1.36,6.19,1.41,20);
    base.cylinder(honey,0,.056,0,1.48,.224,1.458,24);
    base.cylinder(0xd35236,0,.227,0,1.392,.19,1.377,24);
    base.add(porcelain,milk,0,1.246,0,.926,1.233,.856);
    for(const s of [-1,1])base.oval(milk,s*.51,.544,.48,.428,.399,.566,true);
    base.cylinder(0xab3928,0,1.745,0,.88,.222,.875,18);
    base.oval(honey,0,1.721,.92,.21,.21,.21,true);
    base.ring(honey,0,1.085,.861,.53,.068,32);
    base.cylinder(0xe28827,0,1.085,.869,.5,.076,.5,32,PI/2);
    base.oval(milk,-.738,1.179,.702,.332,.53,.292,true);
    base.at(0,1.776,0,0,1.075);kitten(base,milk,true);base.send(stage);
    const plaque=GP.label('777','#fff3b6',null,256,128,.81,true);
    GP.decal(stage,plaque,0,1.072,.961,.902,.52,0,true);
    pawNode.position.set(.846,1.306,.529);
    hand.oval(milk,.215,.393,.16,.306,.722,.346,true);
    hand.add(porcelain,milk,.21,.893,.183,.359,.437,.358);
    hand.add(porcelain,pink,.21,.834,.52,.18,.15,.046);
    for(let i=-1;i<=1;i++)hand.oval(pink,.21+i*.136,1.04,.493-.041*abs(i),.054,.065,.045);
    hand.send(pawNode);
    return t=>{pawNode.rotation.x=.51*sin(t*3.9)+.13};
  }
  function crowds(parent,track){
    const rand=random(1067);
    const attire=[0xffad3c,0x238a8c,0x983f63,0xe65e46,0xa0cdd5,0xffedd8];
    const coats=[0xfff1dd,0xe48f41,0x998787,0x544244,0xf1ca9c,0xfffbeb];
    const fans=attire.map((body,i)=>new Scatter(parent,b=>{
      b.oval(body,0,.62,0,.344,.582,.293);
      b.at(0,.967,0,0,.458);kitten(b,coats[i]);
      b.at();for(const s of [-1,1]){
        b.beam(body,.252*s,.797,0,.469*s,(i%3===1?1.092:.653)+.147*s,.099,.095,.095,true);
        b.oval(coats[i],.481*s,(i%3===1?1.092:.653)+.147*s,.099,.126,.146,.11);
      }
    },GP.cityMat,false,false,135));
    const bleachers=new Batch();
    function row(d,s,n,x=11.48,h=0,stride=1.244){
      for(let j=0;j<n;j++){
        const dist=d+(j-(n-1)/2)*stride;
        if(rand()>.86)continue;
        const i=rand()*fans.length|0;
        fans[i].on(track,dist,s*x,h,-s*PI*.5+rand()*.622-.31,.79+rand()*.35,true);
      }
    }
    // Stands set back from the safety barriers. Small clusters along the waterfront.
    for(const [d,s,count] of [[-22,-1,18],[-22,1,18],[531,-1,10],[828,-1,13],[1065,1,12],
      [1198,1,14],[1291,1,11],[1362,-1,14],[1518,-1,10],[1591,1,11],[1946,-1,9],
      [2364,1,10],[2435,1,20],[2527,1,12],[2712,1,11],[2907,-1,13],[3002,-1,19],[3172,-1,16],[3194,1,11],[3227,-1,15],[3228,1,13]]){
      const big=d<0||d>3120||d===1291||d===1362||d===1518||d===3002;
      const n=big?4:1;
      for(let k=0;k<n;k++){
        const x=(big?12.71:11.165)+k*1.392,y=k*.826;
        row(d,s,count,x,y+.05);
        if(big){
          for(let j=0;j<count;j++){
            const dist=d+(j-(count-1)*.5)*1.244;
            bleachers.on(track,dist,s*x,0);
            bleachers.box(0x495363,0,(y-1.499)*.5,0,1.47,y+1.43,1.49);
            bleachers.box(k%2?iris:milk,0,y,0,1.52,.105,1.47);
          }
        }
      }
    }
    for(const f of fans)f.send();
    bleachers.send(parent,GP.cityMat,false);
    const lucky=luckyCat(parent,track);
    // Hand-lettered fan boards, including nods to Kimi's favourite places and toys.
    const placards=['GO KIMI!','BORN 7 / 7','SIX FRECKLES','FETCH!','77','SAVE THE SILL','TUNA CLUB','PURR POWER'];
    const placardMap=texture(768,2048,(c,w)=>{
      for(let i=0;i<placards.length;i++){
        const y=i*256;
        c.fillStyle=['#fff6e5','#a5cfbd','#f0b650','#efa2af'][i%4];c.fillRect(0,y,w,256);
        c.fillStyle='#32241b';
        c.save();c.translate(384,y+136);c.transform(1,0,-.13,1,0,0);
        c.font='1000 135px "DM Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText(placards[i],0,0,699);c.restore();
        c.lineWidth=8;c.strokeStyle='#32241b';c.strokeRect(9,y+10,750,236);
      }
    });
    const boards=new Batch();
    for(const [i,d,s] of [[0,-14,1],[5,824,-1],[3,1062,1],[1,1288,1],[2,1363,-1],[4,1518,-1],[7,2435,1],[6,3001,-1],[0,3175,-1],[4,3194,1]]){
      boards.on(track,d,s*12.41,0,-s*1.046);
      boards.card(0,2.531,0,3.642,1.216,0,0,rand()*.337-.181,[0,1-(i+1)/8,1,1/8]);
    }
    boards.send(parent,new T.MeshLambertMaterial({map:placardMap,side:T.DoubleSide}),false);
    return lucky;
  }
  function birds(parent){
    const rand=random(9017);
    const gull=new T.BufferGeometry();
    gull.setAttribute('position',new T.Float32BufferAttribute([
      0,0,.14, .48,.151,.118, .98,0,.014, .53,.157,-.166,0,.016,-.19,
      -.48,.151,.118,-.98,0,.014,-.53,.157,-.166
    ],3));
    gull.setIndex([0,1,3,1,2,3,3,4,0,0,4,7,7,5,0,7,6,5]);gull.computeVertexNormals();
    const flock=new T.InstancedMesh(gull,new T.MeshBasicMaterial({color:milk,side:T.DoubleSide}),44);
    flock.frustumCulled=false;parent.add(flock);
    const obj=new T.Object3D();
    const data=Array.from({length:44},(_,i)=>{
      const cx=[150,324,998,795,439,314][Math.floor(i/8)];
      const cz=[-18,144,172,512,513,664][Math.floor(i/8)];
      return [cx+rand()*85,cz+rand()*23,23+rand()*12,i*1.97];
    });
    const balloons=[];
    for(const [x,y,z,a,k,c] of [[239,55,109,-1.968,6,0xfff0cb],[373,50,-29,-.978,4.435,0xf9b1b5],
      [1250,77,-98,-.62,6.91,0xffdb8e],[781,46,548,-3.326,5.971,0xfff0de],
      [371,43,425,1.761,4.17,0xf9b1b5],[91,48,748,2.733,6.31,0xfff0d8]]){
      const root=group(parent,x,y,z),b=new Batch();
      root.scale.setScalar(k);root.rotation.y=a;
      kitten(b,c,true);
      b.cylinder(0x815541,0,-1.013,0,.253,.356,.334,9);
      b.cylinder(0xeba04f,0,-.866,0,.351,.074,.341,9);
      b.cylinder(0x3d524d,0,-.197,0,.282,.183,.491,12);
      b.oval(0xffac35,0,-.462,0,.083,.168,.081);
      for(const s of [-1,1])for(const l of [-1,1])b.beam(sable,s*.228,-.889,l*.198,s*.223,-.205,l*.222,.017,.017,true);
      b.send(root,GP.cityMat,false,false);
      balloons.push({root,y,a});
    }
    return clock=>{
      for(const {root,y,a} of balloons){
        root.position.y=y+sin(clock*.67+y)*1.964;root.rotation.y=a+sin(clock*.34)*.15;root.rotation.z=.069*sin(clock*.85+a);
      }
      for(let i=0;i<data.length;i++){
        const [x,z,y,a]=data[i];
        obj.position.set(x+sin(clock*.24+a)*13,y+sin(clock*.71+a)*1.78,z+cos(clock*.159+a)*24);
        obj.rotation.y=clock*.159+a;
        obj.rotation.z=sin(clock*.23+a)*.38;
        obj.scale.set(1.25,.8+sin(clock*5.3+a)*1.36,1.531);
        obj.updateMatrix();flock.setMatrixAt(i,obj.matrix);
      }
      flock.instanceMatrix.needsUpdate=true;
    };
  }
  Object.assign(GP,{crowds,birds});
})();
