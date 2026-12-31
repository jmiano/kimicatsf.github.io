/* Live motor, wind, tire noise and event cues share a clock with the recorded sounds.
   All audio starts with a player gesture. A failed asset never blocks driving. */
(() => {
  'use strict';
  const GP=KimiGP;
  const {clamp,mix,random}=GP;
  const {min,max,sin,abs}=Math;
  const clips={harbor:'gp/audio/harbor.mp3',night:'gp/audio/midnight.mp3',track:'gp/audio/bay-rush.mp3',gold:'gp/audio/golden-hour.mp3',pit:'gp/audio/pit.mp3',voice:'gp/audio/meows.mp3',purr:'assets/kimi-purr.mp3'};
  const calls=[[.47,.956],[2.97,.78],[5.69,1.14]];
  const gain=(ctx,out,v=1)=>{
    const node=ctx.createGain();node.gain.value=v;node.connect(out);return node;
  };
  class Sound {
    constructor(options){
      this.options=options;
      this.pending={};this.buffers={};
      this.media=location.protocol==='file:'&&!clips.track.startsWith('data:');
      this.started=false;this.roll=false;
      this.song='track';this.gear=0;this.track=null;
      this.random=random(77951);
    }
    get now(){return this.ctx.currentTime}
    // Prime only the small voice clips on a first visit. Music waits for a requested race.
    prime(key){
      if(this.media||this.pending[key])return;
      this.pending[key]=fetch(clips[key])
        .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
    }
    load(key){
      if(!this.ctx||this.media||this.buffers[key]||this.buffers[key]===null)return;
      this.prime(key);
      this.buffers[key]=null;
      this.pending[key].then(data=>data&&this.ctx.decodeAudioData(data)).then(audio=>{
        this.buffers[key]=audio;
        if(key===this.song&&audio&&this.started)this.playMusic();
        if(key==='pit'&&audio)this.addMotor(audio);
        if(key==='harbor'&&audio){
          const source=this.ctx.createBufferSource();
          source.buffer=audio;source.loop=true;
          this.pier=gain(this.ctx,this.effects,0);
          source.connect(this.pier);source.start(this.now);
          this.pier.gain.setTargetAtTime(this.started?0:.449,this.now,.2);
        }
        if(key==='purr'&&audio&&this.waitingForPurr){
          this.waitingForPurr=false;
          if(!this.started)this.sample('purr');
        }
      }).catch(()=>{this.buffers[key]=null});
    }
    unlock(){
      if(!this.ctx){
        const Context=window.AudioContext||window.webkitAudioContext;
        if(!Context)return;
        try{this.ctx=new Context({latencyHint:'interactive'})}catch{return}
        const ctx=this.ctx;
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-7;limiter.knee.value=8;limiter.ratio.value=5;
        limiter.attack.value=.003;limiter.release.value=.12;
        limiter.connect(ctx.destination);
        this.effects=gain(ctx,limiter,0);
        this.music=gain(ctx,limiter,0);
        this.motor=gain(ctx,this.effects,0);
        const noise=this.noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.91),ctx.sampleRate);
        const raw=noise.getChannelData(0);
        for(let i=0;i<raw.length;i++)raw[i]=this.random()*2-1;
        this.engine();
        this.load('voice');this.load('purr');this.settings();
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
    }
    settings(){
      if(!this.ctx)return;
      const {sound,sfx,music}=this.options;
      const t=this.now;
      this.effects.gain.setTargetAtTime(sound&&sfx?.98:0,t,.016);
      if(sound&&sfx&&!this.started)this.load('harbor');
      this.music.gain.setTargetAtTime(sound&&music?.51:0,t,.035);
      if(this.started&&sound&&music&&!this.track)this.playMusic();
      if(this.media&&this.track)this.track.muted=!sound||!music;
    }
    playMusic(){
      if(!this.ctx||this.track||!this.options.sound||!this.options.music)return;
      if(this.media){
        this.track=new Audio(clips[this.song]);
        this.track.loop=true;this.track.volume=.51;
        this.track.play().catch(()=>{});
        return;
      }
      if(!this.buffers[this.song]){this.load(this.song);return}
      const ctx=this.ctx;
      this.track=ctx.createBufferSource();
      this.track.buffer=this.buffers[this.song];this.track.loop=true;
      this.fader=gain(ctx,this.music,0);
      this.track.connect(this.fader);
      this.track.start(this.now);
      this.fader.gain.setTargetAtTime(1,this.now,.063);
    }
    sample(name,index=0){
      if(!this.ctx||!this.options.sound||!this.options.sfx)return;
      const [offset,length]=name==='purr'?[0,.956]:calls[index%3];
      if(this.media){
        const el=new Audio(clips[name]);el.currentTime=offset;
        el.play().then(()=>setTimeout(()=>el.pause(),length*1000)).catch(()=>{});
        return;
      }
      if(!this.buffers[name]){
        if(name==='purr')this.waitingForPurr=true;
        return;
      }
      const ctx=this.ctx,t=this.now;
      const source=ctx.createBufferSource(),node=gain(ctx,this.effects,0);
      source.buffer=this.buffers[name];source.connect(node);
      node.gain.setTargetAtTime(name==='purr'?1.61:1.71,t,.012);
      node.gain.setTargetAtTime(0,t+length-.102,.022);
      source.start(t,offset,length);
    }
    suspend(){
      if(!this.ctx)return;
      if(this.media&&this.track)this.track.pause();
      this.ctx.suspend().catch(()=>{});
    }
    resume(){
      if(!this.ctx)return;
      if(this.media&&this.track)this.track.play().catch(()=>{});
      this.ctx.resume().catch(()=>{});
    }
    engine(){
      const ctx=this.ctx;
      // Irregular pulse shape gives the exhaust a body and a raspy upper register.
      const curve=new Float32Array([0,.65,.26,.32,.18,.13,.17,.096,.06,.12,.044,.052,.04,.036]);
      const wave=ctx.createPeriodicWave(new Float32Array(curve.length),curve);
      const engine=(volume)=>{
        const source=ctx.createOscillator(),body=gain(ctx,this.motor,volume);
        source.setPeriodicWave(wave);
        source.frequency.value=63;source.connect(body);source.start();
        return source;
      };
      this.exhaust=engine(.069);
      this.overtones=engine(.031);
      this.motionNoise=(freq,width,type)=>{
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),node=gain(ctx,this.motor,0);
        source.buffer=this.noise;source.loop=true;
        filter.type=type;filter.frequency.value=freq;filter.Q.value=width;
        source.connect(filter);filter.connect(node);source.start();
        return {filter,node};
      };
      this.wind=this.motionNoise(731,.7,'lowpass');
      this.tires=this.motionNoise(1915,7.2,'bandpass');
      this.jet=this.motionNoise(802,1.16,'bandpass');
      // A short, filtered reflection opens up inside the Whisker Tunnel.
      const delay=ctx.createDelay(.2),wall=ctx.createBiquadFilter();
      delay.delayTime.value=.074;wall.type='lowpass';wall.frequency.value=2180;
      this.echo=gain(ctx,this.effects,0);
      this.motor.connect(delay);delay.connect(wall);wall.connect(this.echo);
      wall.connect(gain(ctx,delay,.428));
    }
    addMotor(buffer){
      // Join the matching cycles with a short overlap. Vary the playback rate with
      // engine speed rather than replaying an identical rev on every upshift.
      const ctx=this.ctx,sr=buffer.sampleRate;
      const wave=ctx.createBuffer(1,3*sr,sr);
      const out=wave.getChannelData(0),input=buffer.getChannelData(0);
      const start=Math.floor(sr*.25),overlap=Math.round(sr*.12);
      for(let i=0;i<out.length;i++){
        const v=input[start+i];
        out[i]=i>=overlap?v:mix(input[start+i+out.length],v,i/overlap);
      }
      this.texture=ctx.createBufferSource();
      this.texture.buffer=wave;this.texture.loop=true;
      const eq=ctx.createBiquadFilter();eq.type='lowpass';eq.frequency.value=3550;
      this.texture.connect(eq);eq.connect(gain(ctx,this.motor,.286));
      this.texture.playbackRate.value=.56;
      this.texture.start(this.now);
      if(!ctx.createStereoPanner)return;
      // Offset the same recording on each car. Panning and pitch follow each
      // driver's actual lane, distance and closing speed, in both directions.
      this.pack=GP.drivers.map((driver,i)=>{
        const src=ctx.createBufferSource();
        src.buffer=wave;src.loop=true;
        const pan=ctx.createStereoPanner();
        const volume=gain(ctx,this.motor,0);
        src.connect(pan);pan.connect(volume);
        src.start(this.now,.231+i*.447);
        return {src,pan,volume,near:false};
      });
    }
    effect(offset,length,volume,pan=0,rate=1){
      const ctx=this.ctx,t=this.now,buffer=this.buffers.pit;
      if(!buffer||!this.options.sfx||!this.options.sound)return;
      const src=ctx.createBufferSource(),env=gain(ctx,this.effects,0);
      if(pan&&ctx.createStereoPanner){
        const stereo=ctx.createStereoPanner();
        stereo.pan.setValueAtTime(pan,t);stereo.pan.linearRampToValueAtTime(pan*.4,t+length);
        src.connect(stereo);stereo.connect(env);
      }else src.connect(env);
      src.buffer=buffer;src.playbackRate.value=rate;
      env.gain.setTargetAtTime(volume,t,.009);
      env.gain.setTargetAtTime(0,t+(length-.105)/rate,.028);
      src.start(t,offset,length);
    }
    songFor(mode){return mode===3?'night':mode===1?'gold':'track'}
    start(mode){
      if(!this.ctx)return;
      this.song=this.songFor(mode);
      this.load('pit');
      this.lastPass=this.bell=-10;
      this.gear=0;this.roll=this.started=true;
      this.pier?.gain.setTargetAtTime(0,this.now,.32);
      this.tunnel=0;
      this.motor.gain.setTargetAtTime(.66,this.now,.14);
      this.playMusic();
    }
    surroundings(race,t){
      const p=race.p,d=race.forward(p.d);
      const reverb=clamp(min(d-611,779-d)/9);
      if(this.tunnel!==reverb){
        this.echo.gain.setTargetAtTime(.52*reverb,t,.087);this.tunnel=reverb;
      }
      if(!this.pack)return;
      for(let i=0;i<this.pack.length;i++){
        const node=this.pack[i],car=race.rivals[i];
        const dz=car?car.d-p.d:Infinity;
        if(!car||abs(dz)>24||race.done){
          if(node.near)node.volume.gain.setTargetAtTime(0,t,.125);
          node.near=false;
          continue;
        }
        node.near=true;
        const dx=car.x-p.x;
        const range=max(1,Math.hypot(dx,dz));
        const radial=clamp(((car.v-p.v)*dz+(car.vx-p.vx)*dx)/range,-62,62);
        const doppler=343/(343+radial);
        const pitch=(.48+.043*i+.013*car.v)*doppler;
        node.src.playbackRate.setTargetAtTime(pitch,t,.065);
        node.pan.pan.setTargetAtTime(clamp(dx/(2.44+.163*range),-.93,.93),t,.056);
        node.volume.gain.setTargetAtTime(.108*clamp((24-range)/19)**2,t,.062);
      }
    }
    drive(race,lights,after,cableCars){
      if(!this.ctx||!this.roll)return;
      const t=this.now,p=race.p;
      this.surroundings(race,t);
      const v=race.done?p.v*Math.exp(-after*1.8):p.v;
      const speed=clamp(v/71);
      const gear=Math.floor(max(v-5,0)/12);
      const load=lights>=0?.31+.1*sin(t*12)+.29*lights/5:1;
      const freq=lights>=0?57+load*110:65+min(v,17)*5.8+.64*v+4.73*(v-gear*12);
      const pitch=freq*(p.air>0?1.094:1)*(1+.008*sin(t*44));
      this.exhaust.frequency.setTargetAtTime(pitch,t,.046);
      if(this.texture)this.texture.playbackRate.setTargetAtTime(clamp(pitch/171,.46,1.83),t,.052);
      if(t-this.bell>2.2&&cableCars.some(car=>abs(race.forward(p.d)-car.at)<5)){
        this.bell=t;this.effect(10.215,1.79,1.52,race.reverse?.57:-.57);
      }
      this.overtones.frequency.setTargetAtTime(pitch*2.017,t,.041);
      this.wind.node.gain.setTargetAtTime(speed*speed*.169,t,.12);
      this.tires.node.gain.setTargetAtTime(race.sliding?.252:0,t,.058);
      this.tires.filter.frequency.setTargetAtTime(1200+speed*580+sin(t*18)*90,t,.053);
      this.jet.node.gain.setTargetAtTime(p.boost>0?.232:0,t,.087);
      this.jet.filter.frequency.setTargetAtTime(280+speed*520,t,.081);
      this.motor.gain.setTargetAtTime(race.done?.58*clamp(1-after*.68):.56+.25*load,t,.074);
      if(gear>this.gear&&lights<0)this.hiss(486,122,.122,.27,.55);
      this.gear=gear;
      if(after>1.56)this.roll=false;
    }
    stop(fade=.122){
      this.roll=this.started=false;
      if(!this.ctx)return;
      this.motor.gain.setTargetAtTime(0,this.now,.048);
      this.echo.gain.setTargetAtTime(0,this.now,.03);
      this.pier?.gain.setTargetAtTime(.449,this.now,.36);
      for(const node of this.pack||[]){
        node.near=false;
        node.volume.gain.setTargetAtTime(0,this.now,.04);
      }
      if(this.track){
        if(this.media)this.track.pause();
        else{
          this.fader.gain.setTargetAtTime(0,this.now,fade);
          this.track.stop(this.now+fade*6);
        }
        this.track=null;
      }
    }
    // Envelopes ramp both ends to avoid clicks, even on rapid restarts.
    sweep(from,to,duration,volume,type='sine',delay=0){
      const ctx=this.ctx,t=this.now+delay;
      const src=ctx.createOscillator(),env=gain(ctx,this.effects,0);
      src.type=type;src.connect(env);
      src.frequency.setValueAtTime(from,t);src.frequency.exponentialRampToValueAtTime(to,t+duration);
      env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(volume,t+.009);
      env.gain.exponentialRampToValueAtTime(.0001,t+duration);
      src.start(t);src.stop(t+duration+.01);
    }
    hiss(from,to,duration,volume,q=.77,delay=0){
      const ctx=this.ctx,t=this.now+delay;
      const src=ctx.createBufferSource(),env=gain(ctx,this.effects,0),filter=ctx.createBiquadFilter();
      src.buffer=this.noise;src.loop=true;
      filter.type='bandpass';filter.Q.value=q;
      filter.frequency.setValueAtTime(from,t);
      filter.frequency.exponentialRampToValueAtTime(to,t+duration);
      env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(volume,t+min(.05,duration*.155));
      env.gain.exponentialRampToValueAtTime(.0001,t+duration);
      src.connect(filter);filter.connect(env);
      src.start(t,this.random());src.stop(t+duration+.01);
    }
    play(type,value=0){
      if(!this.ctx||!this.options.sfx||!this.options.sound)return;
      switch(type){
        case 'ui':this.sweep(583,1220,.099,.095);this.hiss(820,240,.08,.152);break;
        case 'select':this.sweep(229,632,.15,.141,'triangle');this.hiss(1561,433,.16,.19);break;
        case 'bell':this.effect(10.215,1.79,1.39,-.18);break;
        case 'pet':this.sample('purr');break;
        case 'light':this.sweep(704,702,.212,.234,'triangle');break;
        case 'go':this.sweep(1130,1170,.46,.257,'triangle');this.hiss(104,1868,.78,.53);break;
        case 'fish':{
          const freq=771+Math.min(13,value)*31;
          this.sweep(freq,freq*1.73,.169,.143);this.sweep(freq*2.01,freq*2.08,.13,.05);break;
        }
        case 'overtake':
          if(this.now-this.lastPass>.76){
            this.lastPass=this.now;
            this.effect(8.56,.93,.73,value%2?.77:-.77,.95+.25*this.random());
          }
          break;
        case 'drift':
          if(value===1)this.effect(13.578,.64,2.15,0,.88+this.random()*.2);
          break;
        case 'tap':case 'rail':case 'land':
          this.hiss(360,86,.235,type==='rail'?.59:.39,.56);
          this.sweep(116,45,.216,.18,'triangle');break;
        case 'swat':case 'pass':this.hiss(370,1585,.2,.36);break;
        case 'yarn':
          this.hiss(1202,128,.565,.514);
          this.sweep(310,52,.42,.22,'triangle');
          this.sample('voice',1);break;
        case 'ready':this.sweep(1108,2370,.25,.115,'sine',.07);break;
        case 'release':case 'tow':case 'pad':
          this.hiss(380,1523,.583,.443,.86);
          this.sweep(95,290,.3,.132);break;
        case 'launch':case 'fourpaw':case 'ramp':case 'pounce':
          this.sweep(101,561,.55,.242,'triangle');
          this.hiss(189,2487,.91,.615,1.7);
          this.hiss(1256,122,.71,.19,.91,.135);
          break;
        case 'twist':
          this.sweep(251,1189,.389,.145);this.hiss(2641,337,.59,.34);break;
        case 'midnight':
          this.sample('voice',2);
          this.hiss(514,2210,.7,.62);
          this.sweep(177,1094,.55,.18,'triangle');
          break;
        case 'seven':
          this.sample('voice',value===3?2:0);
          this.hiss(478,4241,.64,.22,3.4);
          this.sweep(1021,2663,.41,.114);
          break;
        case 'empty':this.sweep(253,113,.16,.108,'triangle');break;
        case 'finish':
          this.hiss(217,1072,1.638,.57,.61);
          this.effect(15.52,5.34,4.97);
          this.sample('voice',2);
          break;
      }
    }
  }
  GP.Sound=Sound;
})();
