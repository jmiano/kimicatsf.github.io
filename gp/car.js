/* No. 77 and the rest of the grid. A single-seater built from lofted cross-sections. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {T,V,TAU,mix,brand,group,finish,lit,mesh,box,orb,cyl,rod,curve,ring,grid,texture,decal,label,radial,weld}=GP;
  const {sin,cos,PI,sqrt,abs,sign,pow}=Math;
  const {milk,sable,iris,honey,fawn,pink}=brand;
  const liveries=[
    {name:'Seafoam',body:sable,trim:iris,nose:milk,head:milk},
    {name:'Sunbeam',body:0xe48018,trim:0xffdb89,nose:milk,head:0xffd687},
    {name:'Petal',body:0xd7476c,trim:0xffbaca,nose:milk,head:0xffc6cd},
    {name:'Pacific',body:0x174e87,trim:0x68dbee,nose:0xf1fdff,head:0xc8f6ff},
    {name:'Orchid',body:0x633691,trim:0xd1aafe,nose:0xffe3f3,head:0xf1cdff},
    {name:'Matcha',body:0x127468,trim:0xb6f697,nose:0xffffdf,head:0xc8fada},
    {name:'Clementine',body:0xd24519,trim:0xffb970,nose:milk,head:0xffb47e},
    {name:'Lucky 777',body:0x68401e,trim:0xffc451,nose:0xffe295,head:milk},
    {name:'Snow day',body:0xf8f1df,trim:0x49bcac,nose:0x33271e,head:milk},
    {name:'Blue hour',body:0x27204a,trim:0xff96d0,nose:0xa0f9ff,head:milk},
    {name:'Freckles',body:0x69263e,trim:0xff95ad,nose:0xffe8b0,head:milk},
    {name:'Lighthouse',body:0xc64529,trim:honey,nose:milk,head:milk},
    {name:'Nine Lives',body:0x074941,trim:0xffc457,nose:milk,head:milk},
    {name:'Snow leopard',body:0x24334e,trim:0x91eeff,nose:0xf9fbff,head:0xe3eff5,spots:true}
  ];
  const hex=c=>'#'+c.toString(16).padStart(6,'0');
  const paintCache=new Map();
  // Reflect the light sky, dark tarmac and a pair of overhead softboxes on the clear coat.
  function enamel(c,map=null){
    if(!map && paintCache.has(c))return paintCache.get(c);
    const mat=new T.MeshPhongMaterial({color:c,map,shininess:96,specular:0xb8a99d});
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>',[
        'vec3 eyeDir=normalize(vViewPosition);',
        'vec3 env=(vec4(reflect(-eyeDir,normal),0.) * viewMatrix).xyz;',
        'float rim=pow(1.-max(0.,dot(normal,eyeDir)),3.0);',
        'float sky=smoothstep(-.12,.05,env.y)*(1.-.72*smoothstep(.05,.9,env.y));',
        'float strip=smoothstep(.923,.955,dot(env,normalize(vec3(-.22,.72,.32))));',
        'strip+=.6*smoothstep(.79,.93,env.y);',
        'outgoingLight+=vec3(.77,.90,1.)*((.066+.39*rim)*sky+.065*strip);',
        'outgoingLight+=rim*.10*vec3(1.,.79,.61);'
      ].join('\n'));
    };
    if(!map)paintCache.set(c,mat);
    return mat;
  }
  const dark=0x171620,chrome=finish(0xb5bdc3,58),alloy=finish(0x47444d,60);
  const tire=finish(0x21202a,18);
  tire.specular.setHex(0x2d2b32);
  const shadowTex=radial('rgba(26,13,38,0.87)','rgba(26,13,38,0)',.43);
  const shadows=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  function shadow(parent,x,z,w,d){
    const s=mesh(parent,new T.PlaneGeometry(w,d),shadows,x,.022,z);
    s.rotation.x=-PI/2;
    s.receiveShadow=s.castShadow=false;
    return s;
  }
  const curvePow=(a,p)=>sign(a)*pow(abs(a),p);
  // Section = z, half-width, centre height, half-height, optional horizontal offset.
  function loft(p,m,sections,exponent=.66,N=32){
    const geo=grid(N,sections.length-1,(u,v,i,j)=>{
      const [z,w,y,h,x=0]=sections[j];
      const a=TAU*u;
      return V(x+w*curvePow(cos(a),exponent),y+h*curvePow(sin(a),exponent),z);
    });
    // Smooth the duplicated seam on the outboard side.
    const normals=geo.attributes.normal;
    for(let k=0;k<sections.length;k++){
      const a=k*(N+1), b=a+N;
      const n=V().fromBufferAttribute(normals,a).add(V().fromBufferAttribute(normals,b)).normalize();
      normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
    }
    return mesh(p,geo,m);
  }
  function sideMark(p,s,x,y,z,size,mat){
    const a=[[.51,.29],[.26,.24],[.16,.09],[-.1,.16],[-.45,.06]];
    const b=[[.51,.29],[.40,-.09],[.15,-.16],[-.06,-.13],[-.29,-.25],[-.48,-.28]];
    for(const path of [a,b])curve(p,mat,path.map(([dz,dy])=>[s*x,y+dy*size,z+dz*size]),.043*size);
  }
  // A snow leopard's broken rosettes edge the prize helmet. Leave the number
  // and the paired cheek marks on the back clear of the print.
  function rosettes(c,w,h){
    const rand=GP.random(17722);
    c.save();
    for(let y=23;y<h-12;y+=36){
      for(let x=17;x<w-12;x+=42){
        const u=x+rand()*19,v=y+rand()*16;
        if(v>170&&v<336&&Math.abs(u-512)<276)continue;
        const a=rand()*TAU,r=6+9*rand();
        c.beginPath();
        c.ellipse(u,v,r,r*.71,a,0,TAU);
        c.fillStyle='rgba(72,102,123,.19)';c.fill();
        c.beginPath();c.ellipse(u,v,r,r*.71,a,.82,TAU-.31);
        c.strokeStyle='rgba(23,39,68,.75)';c.lineWidth=5+rand()*4;
        c.lineCap='round';c.stroke();
      }
    }
    c.restore();
  }
  function helmetSkin(spec,number){
    const tx=texture(1024,512,(c,w,h)=>{
      c.fillStyle=hex(spec.head);c.fillRect(0,0,w,h);
      if(spec.spots)rosettes(c,w,h);
      const line=(color,thick,y,f)=>{
        c.lineWidth=thick;c.strokeStyle=hex(color);c.beginPath();
        for(let i=0;i<=w;i+=2)c.lineTo(i,y+f(i/w*TAU));
        c.stroke();
      };
      const wave=x=>-23*cos(x*2)+8*cos(4*x);
      line(spec.body,18,366,wave);line(spec.trim,12,355,wave);
      line(spec.body,19,137,wave);line(spec.trim,37,114,wave);
      line(spec.body,6,85,wave);
      c.fillStyle=hex(spec.trim);c.fillRect(487,0,50,124);
      c.fillStyle=hex(spec.body);c.fillRect(503,0,18,131);
      // Race number stays 77. 777 marks collectible good-luck charms only.
      c.fillStyle=hex(spec.body===milk||spec.body===0xf8f1df?sable:spec.body);
      c.translate(512,253);c.transform(1,0,-.19,1,0,0);
      c.font='1000 107px "DM Sans",sans-serif';
      c.textBaseline='middle';c.textAlign='center';
      c.fillText(number,0,0,146);
      c.fillRect(-59,59,118,5);
      c.fillStyle=hex(spec.trim);c.fillRect(-62,65,118,7);
      for(const s of [-1,1]){
        c.save();c.translate(s*194,0);c.scale(-s*.7,.86);
        GP.cheek(c,-92,-57,184,hex(sable));
        c.restore();
      }
    });
    return enamel(0xffffff,tx);
  }
  function ears(p,coat,s,hi){
    // Swept, softly rounded ears with a recessed pink centre.
    const ear=group(p,s*.316,.323,-.028);
    ear.rotation.z=-s*.24;ear.rotation.x=-.12;
    const rings=[
      [-.08,.213,.15,0],[.055,.197,.14,0],[.22,.124,.082,.018],
      [.34,.063,.048,.037],[.368,.036,.030,.048],[.38,.002,.002,.05]
    ];
    const shell=grid(hi?28:12,rings.length-1,(u,t,i,j)=>{
      const [y,w,d,dx]=rings[j];
      return V(w*cos(TAU*u)+s*dx,y,d*sin(TAU*u));
    },true);
    mesh(ear,shell,enamel(coat));
    const point=(v,u)=>{
      const half=.127*(1-v*.84);
      return V(u*half+s*(.04*v),.041+v*.253,-.144+.080*v+.025*u*u);
    };
    mesh(ear,grid(10,12,(u,v)=>point(v,2*u-1)),finish(pink),0,0,-.004).material.side=T.DoubleSide;
    if(hi){
      for(const side of [-1,1]){
        const pts=[0,.2,.5,.8,1].map(t=>point(t,side));
        curve(ear,coat,pts,.012);
      }
      orb(ear,0xfbc3b5,0,.089,-.145,.064,.035,.013,14);
    }
  }
  function makeDriver(body,spec,number,hi){
    const head=group(body,0,1.235,.065);
    const shell=group(head), eyes=[];
    const hat=grid(hi?64:28,hi?32:14,(u,t)=>{
      const a=(u-.5)*TAU,b=(t-.5)*PI;
      return V(.554*sin(a)*cos(b),.501*sin(b),.525*cos(a)*cos(b));
    });
    mesh(shell,hat,helmetSkin(spec,number));
    const coat=number==='77'?milk:spec.head;
    for(const s of [-1,1])ears(shell,coat,s,hi);
    // Open visor, muzzle and the two cheek marks of a snow Bengal.
    orb(shell,0x342521,0,-.046,-.112,.533,.418,.421,hi?44:20);
    orb(shell,coat,0,-.041,-.18,.512,.405,.422,hi?52:16);
    const ink=finish(0x301e18,9);
    ink.specular.setHex(0x1c1414);
    for(const s of [-1,1]){
      const eye=group(head,s*.217,.018,-.545);
      eye.rotation.y=-s*.32;
      eyes.push(eye);
      orb(eye,ink,0,0,0,.137,.147,.072,hi?28:9);
      orb(eye,number==='77'?0x74c4ab:spec.trim,0,.002,-.016,.124,.132,.070,hi?28:9);
      orb(eye,ink,0,.015,-.042,.103,.106,.062,hi?28:9);
      orb(eye,lit(0xfff9e9),.037,.061,-.099,.036,.036,.011,12);
      orb(eye,lit(0xfffdf9),-.041,-.02,-.101,.014,.014,.007,10);
      if(hi){
        orb(shell,0xfffaef,s*.091,-.155,-.567,.115,.086,.049);
        for(const [x,y] of [[.116,-.103],[.164,-.121],[.132,-.147]]){
          orb(shell,sable,s*x,y,-.614+(x-.116)*.183,.012,.012,.009,10);
        }
        curve(shell,sable,[[0,-.186,-.624],[s*.046,-.209,-.617],[s*.079,-.192,-.613]],.008,8);
        for(let w=0;w<2;w++){
          const y=-.139-w*.053;
          curve(shell,sable,[[s*.216,y,-.548],[s*.337,y+.006,-.496],[s*.493,y-.024-w*.038,-.467]],.0065,8);
          curve(shell,fawn,[[s*.305,y+.011,-.48],[s*.378,y+.022,-.435],[s*.427,y+.074,-.386]],.017,8);
        }
      }
      // Ear protectors and small visor pivot.
      cyl(shell,enamel(spec.body),s*.525,-.077,-.058,.117,.088,.117,20).rotation.z=PI/2;
      cyl(shell,spec.trim,s*.573,-.077,-.058,.074,.018,.074,16).rotation.z=PI/2;
      if(hi)cyl(shell,chrome,s*.59,-.077,-.058,.032,.018,.032,12).rotation.z=PI/2;
    }
    if(hi){
      const nose = new T.Shape();
      nose.moveTo(0,-.056);nose.bezierCurveTo(-.022,-.016,-.095,.011,-.047,.039);
      nose.quadraticCurveTo(-.028,.049,0,.039);nose.quadraticCurveTo(.028,.049,.047,.039);
      nose.bezierCurveTo(.095,.011,.022,-.016,0,-.056);
      const g=new T.ExtrudeGeometry(nose,{curveSegments:6,depth:.014,bevelThickness:.008,bevelSize:.004,bevelSegments:3});
      mesh(shell,g,0xde7d86,0,-.139,-.616).rotation.y=PI;
      curve(shell,sable,[[0,-.178,-.625],[0,-.19,-.626]],.008,3);
      const rim=[];
      for(let i=0;i<=30;i++){
        const t=i*PI/30;
        rim.push(V(.51*cos(t),.348*sin(t)-.029,-.252-.137*sin(t)));
      }
      curve(shell,enamel(spec.body),rim,.031,36);
      curve(shell,enamel(spec.trim),rim.map(q=>q.clone().add(V(0,.03,0))),.012,36);
    }else orb(shell,0xf2878b,0,-.158,-.598,.06,.038,.03,10);
    if(hi){
      weld(shell);
      for(const eye of eyes)weld(eye);
    }
    return {head,eyes};
  }


  function wheel(body,s,front,spec,hi){
    const radius=front?.382:.425;
    const width=front?.339:.442;
    const pivot=group(body,s*(front?.882:.893),radius,front?-1.072:1.125);
    const rubber=group(pivot);
    const rim=group(pivot);
    // A round shoulder transitions into a broad slick contact patch.
    const profile=[[-.51,.63],[-.53,.78],[-.51,.91],[-.46,.98],[-.38,.996],[0,1],
      [.38,.996],[.46,.98],[.51,.91],[.53,.78],[.51,.63],[.47,.58],[-.47,.58],[-.51,.63]];
    const geo=grid(hi?36:14,profile.length-1,(u,v,i,j)=>{
      const [a,r]=profile[j];
      return V(a*width,r*radius*cos(TAU*u),r*radius*sin(TAU*u));
    });
    mesh(rubber,geo,tire);
    for(const side of [-1,1]){
      if(!hi&&side!==s)continue;
      const x=side*width*.527;
      ring(rubber,side===s?spec.trim:alloy,x,0,0,radius*.833,.008,hi?44:20).rotation.y=PI/2;
      cyl(rubber,alloy,side*width*.39,0,0,radius*.624,width*.16,radius*.624,hi?36:16).rotation.z=PI/2;
      if(hi){
        ring(rubber,chrome,x,0,0,radius*.614,.016,32).rotation.y=PI/2;
        ring(rubber,0x111119,x*.975,0,0,radius*.90,.005,44).rotation.y=PI/2;
        ring(rubber,0x111119,side*width*.287,0,0,radius*.998,.004,44).rotation.y=PI/2;
      }
    }
    if(hi){
      const x=s*width*.51;
      cyl(rubber,chrome,x*.79,0,0,radius*.46,.02,radius*.46,32).rotation.z=PI/2;
      box(rubber,enamel(0xe38137),x*.91,0,radius*.41,.056,.16,.063,.014);
      for(let i=0;i<8;i++){
        const a=i*TAU/8;
        const spoke=box(rim,enamel(0xb9b1a6),x,.131*cos(a),.131*sin(a),.038,.202,.032);
        spoke.rotation.x=a+.15;
      }
      for(let i=0;i<3;i++){
        const a=i*TAU/3;
        const stripe=mesh(rim,new T.TorusGeometry(radius*.719,.0105,5,16,.58),milk,x*1.045,0,0);
        stripe.rotation.order='YXZ';stripe.rotation.y=s*PI/2;stripe.rotation.z=a;
      }
      cyl(rim,dark,x,0,0,.087,.066,.087,22).rotation.z=PI/2;
      cyl(rim,spec.trim,x+s*.031,0,0,.059,.034,.059,8).rotation.z=PI/2;
      cyl(rim,alloy,x+s*.054,0,0,.032,.014,.032,6).rotation.z=PI/2;
    } else {
      cyl(rubber,spec.trim,s*width*.48,0,0,.135,.05,.135,12).rotation.z=PI/2;
    }
    if(hi){weld(rim);weld(rubber)}
    return {pivot,rim,front,radius};
  }

  function coachwork(p,spec,number,hi){
    const box=hi?GP.box:(parent,mat,x,y,z,w,h,d)=>GP.box(parent,mat,x,y,z,w,h,d);
    const main=enamel(spec.body), light=enamel(spec.nose), accent=enamel(spec.trim);
    const body=group(p);
    const rearInk=spec.body===0xf8f1df?'#32241b':'#fff6e5';
    // Chassis, crash structure and sculpted shoulders.
    loft(body,dark,[[-1.63,.14,.188,.04],[-.76,.42,.16,.10],[-.49,.809,.151,.045],
      [.722,.822,.152,.058],[.95,.5,.14,.05],[1.55,.427,.209,.115],[1.62,.40,.23,.044]],.37,18);
    loft(body,main,[[-1.888,.003,.249,.01],[-1.85,.125,.257,.068],[-1.66,.143,.302,.10],
      [-1.25,.175,.408,.147],[-.94,.231,.461,.212],[-.62,.285,.476,.254],[-.421,.35,.49,.28],
      [-.323,.404,.457,.302],[.304,.446,.47,.313],[.543,.407,.53,.38],[.784,.361,.56,.366],
      [1.15,.269,.498,.24],[1.482,.184,.41,.178],[1.615,.177,.404,.153],[1.62,.001,.4,.001]],.72,hi?40:18);
    // The milk-coloured centre stripe narrows over the nose.
    const profile=[[-1.877,.017,.273],[-1.85,.098,.331],[-1.66,.118,.414],[-1.25,.126,.568],[-.94,.136,.686],
      [-.62,.156,.747],[-.421,.115,.783],[-.323,.068,.770]];
    mesh(body,grid(12,profile.length-1,(u,t,i,j)=>{
      const [z,w,y]=profile[j];return V((u*2-1)*w,y-.023*pow(abs(u*2-1),3),z);
    },true),light);
    for(const s of [-1,1]){
      curve(body,accent,profile.map(([z,w,y])=>[s*w,y-.015,z]),.016,18);
      loft(body,main,[[-.647,.01,.45,.026,s*.44],[-.59,.18,.434,.175,s*.444],
        [-.51,.239,.424,.233,s*.497],[-.37,.265,.427,.231,s*.513],
        [.11,.274,.416,.244,s*.526],[.517,.207,.368,.188,s*.467],[.78,.147,.354,.13,s*.421],
        [1.18,.051,.35,.085,s*.265],[1.32,0,.349,.001,s*.217]],.59,hi?28:12);
      curve(body,accent,[[s*.673,.625,-.53],[s*.775,.55,-.25],[s*.778,.47,.134],[s*.66,.38,.52],[s*.49,.362,.903]],.038,15);
      curve(body,light,[[s*.751,.311,-.475],[s*.795,.272,-.21],[s*.788,.265,.11],[s*.671,.263,.519]],.012,14);
      if(hi){
        const badge=texture(512,190,c=>GP.wordmark(c,256,95,480,rearInk));
        const shape=grid(20,6,(u,v)=>{
          const z=-.356+.518*(s<0?u:1-u);
          return V(s*(.816+.015*z-.148*z*z+.012*Math.sin(v*PI)),.317+.139*v-.057*z,z);
        },true);
        const o=mesh(body,shape,new T.MeshLambertMaterial({map:badge,transparent:true,depthWrite:false,side:T.DoubleSide}));
        o.castShadow=false;
      }
      // Suspension, brake ducts, front-wing endplates and wing strakes.
      for(const z of [-1.072,1.125]){
        const x=z<0?.23:.29;
        for(const dz of [-.29,.25]){
          rod(body,alloy,V(s*x,.48,z+dz),V(s*.81,.446,z),.028);
          rod(body,dark,V(s*x,.22,z+dz),V(s*.81,.305,z),.034);
        }
        rod(body,chrome,V(s*.182,.537,z),V(s*.793,.242,z),.019);
        cyl(body,dark,s*.56,.389,z,.05,.62,.05,10).rotation.z=PI/2;
      }
      box(body,main,s*1.012,.209,-1.734,.056,.332,.521,.027).rotation.x=-.18;
      box(body,accent,s*1.014,.369,-1.761,.06,.036,.512,.015).rotation.x=-.18;
      box(body,dark,s*.556,.172,-1.58,.058,.209,.214,.019).rotation.z=-s*.24;
      // Rear wing, curved endplates and cheek insignia.
      box(body,main,s*.841,.888,1.499,.075,.46,.52,.036).rotation.x=-.18;
      box(body,accent,s*.841,1.111,1.47,.078,.031,.472,.013);
      sideMark(body,s,.883,.884,1.486,.367,spec.nose);
      rod(body,dark,V(s*.22,.375,1.408),V(s*.494,.848,1.472),.057,.041);
      orb(body,0x1a1820,s*.457,.455,-.582,.143,.115,.046,16);
      if(hi){
        sideMark(body,s,1.046,.207,-1.753,.264,spec.nose);
        // Sidepod vents and mirrors.
        for(let i=0;i<5;i++){
          box(body,dark,s*(.624-.013*i),.658-.001*i,-.266+i*.055,.122,.017,.025,.006).rotation.z=-s*.21;
        }
        curve(body,alloy,[[s*.362,.625,-.409],[s*.55,.741,-.444],[s*.655,.769,-.407]],.021,9);
        box(body,accent,s*.676,.797,-.436,.217,.108,.126,.048);
        box(body,chrome,s*.676,.802,-.368,.168,.07,.014,.006);
        // pinched diffuser and brake light slits
        box(body,0x100e16,s*.302,.273,1.579,.062,.166,.172,.018);
        box(body,lit(0xff6452),s*.34,.338,1.669,.137,.04,.02,.009);
        box(body,alloy,s*.276,.756,1.542,.023,.148,.189);
      }
    }
    for(let j=0;j<3;j++){
      box(body,j===1?accent:main,0,.112+.069*j,-1.859+.133*j,2.042-.043*j,.065,.242,.031).rotation.x=-.129;
    }
    // Aerofoil and Kimi wordmark face the chase camera.
    box(body,main,0,.973,1.53,1.686,.264,.235,.056).rotation.x=-.174;
    box(body,accent,0,.806,1.539,1.683,.064,.20,.028).rotation.x=-.21;
    box(body,dark,0,.728,1.43,1.172,.056,.169,.022);
    box(body,accent,0,1.11,1.503,1.706,.03,.245,.013);
    box(body,alloy,0,.486,1.58,.41,.196,.22,.048);
    for(let k=-1;k<=1;k++){
      ring(body,chrome,k*.118,.507,1.70,.052,.013,16);
      cyl(body,dark,k*.118,.507,1.688,.051,.023,.051,16).rotation.x=PI*.5;
      box(body,dark,k*.105,.198,1.588,.024,.185,.194);
    }
    box(body,lit(0xffaf45),0,.36,1.706,.161,.038,.022);
    const wing=texture(1024,160,(c,w,h)=>{
      c.fillStyle=rearInk;c.textBaseline='middle';c.textAlign='center';
      if(number==='77')GP.wordmark(c,w*.5,h*.5,374,rearInk);
      else {c.font='1000 145px "DM Sans",sans-serif';c.fillText(number,w*.5,h*.54,w*.55)}
      for(const s of [-1,1]){
        c.save();c.translate(w*.5+s*356,h*.5);c.scale(s*1.4,1.4);
        GP.cheek(c,-72,-45,144,hex(spec.trim));
        c.restore();
      }
    });
    decal(body,wing,0,.988,1.652,1.446,.214).rotation.x=-.174;
    const num=label(number,spec.nose===sable||spec.nose===0x33271e?'#fff6e5':'#32241b',null,256,176,.85,true);
    const noseTag=decal(body,num,0,.548,-1.329,.23,.323);
    noseTag.rotation.order='YXZ';noseTag.rotation.y=PI;noseTag.rotation.x=-PI/2+.36;
    if(hi){
      decal(body,label(number,rearInk,null,256,110,.87,true),0,.96,1.403,.471,.186,PI).rotation.x=-.174;
      // Narrow Airbox, padded seat and cockpit surround.
      orb(body,dark,0,.762,.018,.44,.116,.49);
      ring(body,enamel(spec.trim),0,.759,0,.431,.033,46).rotation.x=PI/2;
      box(body,main,0,.83,.66,.395,.247,.438,.076).rotation.x=.216;
      box(body,accent,0,.921,.615,.404,.057,.37,.026).rotation.x=.216;
      orb(body,dark,0,.94,.78,.129,.067,.076);
    }
    if(hi)weld(body);
  }

  // A single low-cost shadow for the open wheels, cockpit and wings. Small hardware
  // stays out of the shadow pass. The full detail model still receives contact light.
  let shadowShell;
  function addCaster(jump){
    if(!shadowShell){
      const b=new GP.Batch();
      b.box(0,0,.34,.05,1.455,.44,2.68);
      b.box(0,0,.32,-1.34,.46,.28,1.21);
      b.box(0,0,.231,-1.754,2.05,.26,.442);
      b.box(0,0,.976,1.52,1.79,.338,.32);
      b.oval(0,0,1.19,.031,.551,.567,.568,true);
      for(const s of [-1,1]){
        for(const z of [-1.079,1.12])b.cylinder(0,s*.886,.402,z,.406,.396,.406,10,0,0,PI/2);
        b.cylinder(0,s*.412,1.73,.076,.206,.415,.051,6);
      }
      shadowShell=new T.Mesh(b.build(),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
      shadowShell.castShadow=true;
    }
    jump.traverse(o=>{if(o.isMesh)o.castShadow=false});
    jump.add(shadowShell.clone());
  }
  // Kimi takes his left paw off the wheel to wave. Keep the elbow on a
  // two-link chain so that the wrist can move without stretching the sleeve.
  function drivingPaw(body,spec,side){
    const shoulder=V(.287*side,.766,-.091),hand=group(body);
    const paw=group(hand);
    orb(paw,milk,0,0,0,.106,.097,.093,20);
    orb(paw,pink,0,-.016,-.082,.052,.043,.017,14);
    for(let i=-1;i<=1;i++){
      const x=i*.057,y=.067-.019*abs(i);
      orb(paw,milk,x,y,0,.042,.048,.076,14);
      orb(paw,pink,x,y,-.067,.019,.025,.012,12);
    }
    // Toe creases and two markings on the back of each white paw are
    // visible over the grips. The pads face outward when Kimi waves.
    for(const sign of [-1,1]){
      curve(paw,0xc7a993,[[sign*.029,.098,.025],[sign*.028,.087,.046],
        [sign*.028,.077,.055],[sign*.026,.066,.064],[sign*.023,.055,.074]],.0025,7,6);
    }
    for(const [x,y,r] of [[.037,.017,.018],[.008,-.011,.0125],[-.011,.018,.009]]){
      const z=.093*sqrt(1-(x/.106)**2-(y/.097)**2);
      const patch=orb(paw,0xb89779,x*side,y,z,r,r*.7,.0045,14);
      patch.rotation.set(-y*10,x*side*9,.54*side);
    }
    weld(paw);
    const cloth=enamel(spec.body);
    const span=.376;
    const upper=cyl(body,cloth,0,0,0,.096,span,.084,16);
    const elbow=orb(body,cloth,0,0,0,.084,.084,.084,14);
    const lower=cyl(body,cloth,0,0,0,.084,span,.076,16);
    const cuff=cyl(body,enamel(spec.trim),0,0,0,.084,.083,.083,16);
    const yAxis=V(0,1,0),target=V(),mid=V(),aim=V(),pole=V(),normal=V();
    function joint(bone,a,b){
      bone.position.copy(a).lerp(b,.5);
      bone.quaternion.setFromUnitVectors(yAxis,normal.copy(b).sub(a).normalize());
    }
    return (wave,sway,wrist,angle)=>{
      target.set(mix(wrist.x,-.84+.067*sway,wave),
        mix(wrist.y,1.202+.067*sway,wave),mix(wrist.z,-.101,wave));
      const length=aim.copy(target).sub(shoulder).length();
      aim.normalize();
      pole.set(side,-1,.25).addScaledVector(aim,-pole.dot(aim)).normalize();
      const height=sqrt(Math.max(0,span**2-(length*.5)**2));
      mid.copy(shoulder).lerp(target,.5).addScaledVector(pole,height);
      joint(upper,shoulder,mid);
      joint(lower,mid,target);
      elbow.position.copy(mid);
      cuff.quaternion.copy(lower.quaternion);cuff.position.copy(mid).lerp(target,.722);
      hand.position.copy(target);
      hand.rotation.set(mix(-.49,.035,wave),mix(.16*side,.59,wave),mix(angle+side*.121,.187-.411*sway,wave),'ZXY');
      hand.scale.setScalar(.881+.416*wave);
    };
  }
  function createCar(specIndex=0,number='77',hi=true){
    const spec=liveries[specIndex];
    const root=group(), ground=group(root),jump=group(root),body=group(jump);
    coachwork(body,spec,number,hi);
    const wheelRig=hi?GP.steering(body,spec):null;
    const left=hi?drivingPaw(body,spec,-1):null;
    const right=hi?drivingPaw(body,spec,1):null;
    const {head,eyes}=makeDriver(body,spec,number,hi);
    const wheels=[];
    shadow(ground,0,.035,3.26,5.24);
    for(const s of [-1,1]){
      for(const front of [false,true]){
        const w=wheel(jump,s,front,spec,hi);
        wheels.push(w);
        shadow(ground,w.pivot.position.x,w.pivot.position.z,.924,1.158);
      }
    }
    weld(ground);
    if(!hi)weld(jump);
    addCaster(jump);
    function pose(time,spin=0,steer=0,look=0,lift=0,pitch=0,roll=0,blink=0,twist=0,wave=0){
      // The twist pivots around the cockpit; the contact patch stays over the lane.
      jump.position.set(.78*sin(twist),lift+.78*(1-cos(twist)),0);
      jump.rotation.set(pitch,0,twist);
      ground.scale.setScalar(1/(1+lift*.07));
      if(!hi){jump.rotation.z+=roll;return}
      wheelRig.pose(steer,left,right,wave,sin(time*10.47));
      body.rotation.z=roll;
      body.position.y=.004*sin(time*16);
      head.rotation.y=look;
      head.rotation.z=steer*.099+sin(time*2.06)*.024;
      head.position.y=1.235+.012*sin(time*2.7);
      head.rotation.x=.018*sin(time*2.32)-pitch*.5;
      for(const eye of eyes)eye.scale.y=1-blink*.95;
      for(const w of wheels){
        w.rim.rotation.x=-spin/w.radius;
        w.pivot.rotation.y=w.front?-steer*.291:0;
      }
    }
    return {root,body:hi?body:jump,jump,head,wheels,pose,wheelRig};
  }
  Object.assign(GP,{createCar,liveries,enamel,shadow});
})();
