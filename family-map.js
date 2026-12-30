// One scene for every viewport. Moving the camera never changes parentage.
class FamilyMap {
  constructor({graph,makeNode,select,reset,reduce}) {
    this.graph=graph;
    this.reduce=reduce;
    this.frame=document.getElementById('diagram');
    this.world=document.getElementById('world');
    this.svg=document.getElementById('connections');
    this.controls=Object.fromEntries(['scale','plus','minus','fit','center'].map(id=>[id,document.getElementById(id)]));
    this.pointers=new Map();
    this.nodes=new Map();
    this.edges=new Map();
    this.wildKeys=graph.order.filter(n=>n.cat.wild).map(n=>n.key);
    this.order=orderPedigree(graph);
    this.active=1;
    this.selection=null;
    this.mode='home';
    this.tick=0;
    this.trails=null;
    this.max=2.4;
    const fragment=document.createDocumentFragment(),lines=document.createDocumentFragment();
    for (const n of graph.order) {
      const button=makeNode(n);
      this.nodes.set(n.key,button);
      button.tabIndex=n.key===1?0:-1;
      button.addEventListener('click',event=>{
        if(event.detail&&this.dragged)return;
        this.rove(n.key);
        select(n.key,button);
      });
      fragment.append(button);
    }
    for(const edge of graph.edges) {
      const path=document.createElementNS(this.svg.namespaceURI,'path');
      path.dataset.child=edge.child;
      path.dataset.parent=edge.parent;
      path.dataset.edge=edge.id;
      this.edges.set(edge.id,path);
      lines.append(path);
    }
    this.svg.append(lines);
    this.world.append(fragment);
    this.bindControls(reset);
    this.bindGestures();
    this.frame.addEventListener('keydown',e=>this.key(e));
    this.frame.addEventListener('pointerover',e=>{
      if(e.pointerType==='touch'||this.pointers.size||this.trails)return;
      const b=e.target.closest('[data-id]');
      if(b&&!b.contains(e.relatedTarget))this.highlight(Number(b.dataset.id));
    });
    this.frame.addEventListener('pointerout',e=>{
      if(this.pointers.size||this.trails)return;
      const b=e.target.closest('[data-id]');
      if(b&&!b.contains(e.relatedTarget))this.highlight(this.selection);
    });
    this.frame.addEventListener('focusin',e=>{
      if(this.restoringFocus||this.pointers.size||!e.target.hasAttribute('data-id')||!e.target.matches(':focus-visible')) return;
      const k=Number(e.target.dataset.id);
      if(!this.trails)this.highlight(k);
      this.keepVisible(k);
    });
    this.frame.addEventListener('focusout',()=>{if(!this.trails)this.highlight(this.selection);});
    this.layout();
    this.observer=new ResizeObserver(()=>this.layout());
    this.observer.observe(this.frame);
  }

  layout(force=false) {
    const width=this.frame.clientWidth,height=this.frame.clientHeight;
    if(!width||!height||(!force&&width===this.width&&height===this.height))return;
    this.stop();
    const prior=this.positions?.get(this.active);
    this.width=width;this.height=height;this.phone=width<700;
    const m=this.trails?layoutTrace(this.graph,this.trails,width,height):layoutPedigree(this.order,width,this.phone,height);
    this.positions=m.positions;
    // Keep a paw centered on its own node, even at overview scale. Its
    // footprint stops short of the nearest other leopard cat's marker.
    const visibleWild=this.wildKeys.filter(k=>this.positions.has(k));
    this.wildMarks=visibleWild.map(k=>{
      const p=this.positions.get(k);
      const gaps=visibleWild.filter(other=>other!==k).map(other=>{
        const q=this.positions.get(other);
        return Math.hypot(p.x-q.x,p.y-q.y);
      });
      return {button:this.nodes.get(k),room:Math.min(...gaps)*.93};
    });
    this.markScale=null;
    this.vertical=m.vertical;
    this.frame.classList.toggle('vertical',!!m.vertical);
    this.frame.classList.toggle('compact-trace',!!m.compact);
    this.frame.classList.toggle('narrow',this.phone);
    this.frame.classList.toggle('tracing',!!this.trails);
    this.bounds={left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity};
    const b=this.bounds;
    for (const [k,button] of this.nodes) {
      const p=this.positions.get(k);
      button.hidden=!p;
      if(!p)continue;
      button.style.left=p.x+'px';
      button.style.top=p.y+'px';
      button.style.setProperty('--size',p.size+'px');
      button.style.setProperty('--label',p.w+'px');
      button.style.setProperty('--order',Math.min(11,p.rank??this.graph.index.get(k).rank));
      const l=p.x-(this.vertical?p.size/2:p.w/2);
      b.left=Math.min(b.left,l);
      b.right=Math.max(b.right,l+p.w);
      b.top=Math.min(b.top,p.y-p.size/2);
      b.bottom=Math.max(b.bottom,p.y+p.size/2+p.label);
    }
    for(const [id,path] of this.edges) {
      const d=m.paths.get(id);
      path.style.display=d?'':'none';
      if(!d)continue;
      path.setAttribute('d',d);
      if(this.trails) {
        const left=this.positions.get(Number(path.dataset.child));
        const right=this.positions.get(Number(path.dataset.parent));
        path.dataset.lane=left.side||right.side||0;
      }else delete path.dataset.lane;
    }
    this.fitZoom=Math.min((width-30)/(b.right-b.left),(height-34)/(b.bottom-b.top),this.trails?1.16:1);
    this.min=Math.min(this.fitZoom,.45);
    if(this.mode==='fit') this.fit(false);
    else if(this.mode==='home'||!this.view) this.home(false);
    else if(this.mode==='located'&&this.selection) this.locate(this.selection,false,false);
    else {
      const current=this.positions.get(this.active);
      const dx=prior&&current?current.x-prior.x:0,dy=prior&&current?current.y-prior.y:0;
      this.setView(this.view.x+dx,this.view.y+dy,this.view.z);
    }
  }
  home(smooth=true) {
    this.mode='home';
    if(this.trails) {
      const {left,right,top,bottom}=this.bounds;
      const z=Math.max(this.vertical?.68:.66,this.fitZoom);
      const x=(right-left)*z>this.width-24?left+(this.width/2-14)/z:(left+right)/2;
      const y=(bottom-top)*z>this.height-30?top+(this.height/2-15)/z:(top+bottom)/2;
      this.go({x,y,z},smooth);
    } else {
      const scaleX=this.phone?Math.min(1,this.width/360):Math.min(1.08,this.width/1080);
      const scaleY=(this.height-30)/(this.phone?Math.min(433,this.positions.get(4).y+131):621);
      const z=Math.max(this.phone?.72:.65,Math.min(scaleX,scaleY));
      const y=(this.height/2-(this.phone?14:20))/z-this.positions.get(1).size/2;
      this.go({x:0,y,z},smooth);
    }
  }
  fit(smooth=true) {
    this.mode='fit';
    const {left,right,top,bottom}=this.bounds;
    this.go({x:(left+right)/2,y:(top+bottom)/2,z:this.fitZoom},smooth);
  }
  locate(k,focus=false,smooth=true) {
    const p=this.positions.get(k);
    if(!p)return;
    this.mode='located';
    this.selection=k;
    this.rove(k,focus);
    this.highlight(k);
    // Frame nearby children alongside a shared ancestor. Very distant
    // branches stay offscreen rather than reducing the name to a dot.
    const kids=this.graph.index.get(k).children.map(n=>this.positions.get(n.key));
    let x=p.x,y=p.y+18,z=this.phone?.94:1.06;
    if (kids.length>1) {
      const group=[p,...kids];
      const left=Math.min(...group.map(q=>q.x-q.size/2-9));
      const right=Math.max(...group.map(q=>q.x+q.size/2+9));
      const top=Math.min(...group.map(q=>q.y-q.size/2-12));
      const bottom=p.y+p.size/2+p.label+10;
      const fit=Math.min(z,(this.width-8)/(right-left),(this.height-12)/(bottom-top));
      if(fit>=.52) {
        z=fit;
        const halfW=(this.width-8)/(2*z),halfH=(this.height-12)/(2*z);
        x=Math.min(left+halfW,Math.max(right-halfW,x));
        y=Math.min(top+halfH,Math.max(bottom-halfH,y));
      }
    }
    this.go({x,y,z},smooth);
  }
  project(trails) {
    if(trails&&!this.trails)this.saved={mode:this.mode,view:this.view,key:this.active,selection:this.selection};
    this.stop();
    this.trails=trails;
    this.selection=null;
    this.highlight(null);
    this.rove(1);
    this.mode='home';
    this.layout(true);
    if(!trails&&this.saved) {
      const s=this.saved;
      this.saved=null;
      this.mode=s.mode;
      if(s.mode==='free')this.setView(s.view.x,s.view.y,s.view.z);
      if(s.mode==='fit')this.fit(false);
      if(s.mode==='located'&&s.selection)this.locate(s.selection,false,false);
      this.rove(s.key);
      this.selection=s.selection;
      this.highlight(this.selection);
    }
  }

  // Highlight every direct link, plus the shortest trail down each side
  // of the family. With a shared parent we keep both children visible.
  highlight(key) {
    if(this.highlighted===key)return;
    this.highlighted=key;
    const nodes=new Set(),lines=new Set();
    if(key) {
      const n=this.graph.index.get(key);
      nodes.add(key);
      for (const parent of n.parents) {
        nodes.add(parent.key);lines.add(key+'-'+parent.key);
      }
      for (const child of n.children) {
        nodes.add(child.key);lines.add(child.key+'-'+key);
      }
      const follow=path=>{
        path?.forEach((id,i)=>{
          nodes.add(id);
          if(i) lines.add(path[i-1]+'-'+id);
        });
      };
      follow(this.graph.route(key));
      if(n.both){follow(this.graph.route(key,0,0));follow(this.graph.route(key,0,1));}
      else if(n.count===2)follow(this.graph.route(key,1));
    }
    this.frame.classList.toggle('following',!!key);
    for(const id of this.litNodes||[])this.nodes.get(id).classList.remove('on-route','chosen');
    for(const id of this.litEdges||[])this.edges.get(id).classList.remove('on-route');
    for(const id of nodes)this.nodes.get(id).classList.add('on-route');
    if(key)this.nodes.get(key).classList.add('chosen');
    for(const id of lines) {
      const line=this.edges.get(id);
      line.classList.add('on-route');
      this.svg.append(line);
    }
    this.litNodes=nodes;this.litEdges=lines;
  }

  stop() {
    cancelAnimationFrame(this.tick);
    this.goal=null;
  }
  setView(x,y,z) {
    const {width:w,height:h,bounds:b}=this;
    z=Math.min(this.max,Math.max(this.min,z));
    // Keep an edge of the drawing in reach even after a long drag.
    const slackX=w*.26/z,slackY=h*.27/z;
    x=Math.min(b.right+slackX,Math.max(b.left-slackX,x));
    y=Math.min(b.bottom+slackY,Math.max(b.top-slackY,y));
    this.view={x,y,z};
    const tx=w/2-x*z,ty=h/2-y*z;
    this.world.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')';
    this.frame.style.setProperty('--dx',(tx%22)+'px');
    this.frame.style.setProperty('--dy',(ty%22)+'px');
    this.controls.scale.textContent=Math.round(z*100)+'%';
    this.controls.minus.disabled=z<=this.min+.0001;
    this.controls.plus.disabled=z>=this.max-.0001;
    const zoom=z<.24?'dots':z<.51?'small':'full';
    if(this.frame.dataset.zoom!==zoom)this.frame.dataset.zoom=zoom;
    if(zoom==='dots'&&this.markScale!==z) {
      this.markScale=z;
      for(const {button,room} of this.wildMarks) {
        const size=Math.min(room,Math.max(90,13/z));
        button.style.setProperty('--stamp',size+'px');
        button.classList.toggle('tiny-stamp',size*z<7);
      }
    }
    this.frame.classList.toggle('at-home',this.mode==='home');
    this.frame.classList.toggle('compact-focus',z>=.51&&z<.79);
  }
  go(next,smooth=true) {
    this.stop();
    const start=this.view;
    if(!smooth||!start||this.reduce.matches) {
      this.setView(next.x,next.y,next.z);
      return;
    }
    this.goal=next;
    const startTime=performance.now();
    const frame=now=>{
      const t=Math.min(1,Math.max(0,(now-startTime)/340)),ease=1-(1-t)**3;
      const mix=k=>start[k]*(1-ease)+next[k]*ease;
      this.setView(mix('x'),mix('y'),mix('z'));
      if(t<1)this.tick=requestAnimationFrame(frame);
      else this.goal=null;
    };
    this.tick=requestAnimationFrame(frame);
  }
  pan(dx,dy) {
    this.mode='free';
    const {x,y,z}=this.view;
    this.setView(x-dx/z,y-dy/z,z);
  }
  zoom(factor,point={x:0,y:0},smooth=false) {
    this.mode='free';
    const {x,y,z}=this.goal||this.view;
    const next=Math.min(this.max,Math.max(this.min,z*factor));
    this.go({x:x+point.x*(1/z-1/next),y:y+point.y*(1/z-1/next),z:next},smooth);
  }
  bindControls(reset) {
    const {center,fit,minus,plus}=this.controls;
    center.onclick=reset;
    fit.onclick=()=>this.fit();
    minus.onclick=()=>this.zoom(.75,undefined,true);
    plus.onclick=()=>this.zoom(4/3,undefined,true);
  }
  bindGestures() {
    const frame=this.frame, pointers=this.pointers;
    const point=event=>{
      const r=frame.getBoundingClientRect();
      return {x:event.clientX-r.left-this.width/2, y:event.clientY-r.top-this.height/2};
    };
    const gesture=()=>{
      const [a,b]=pointers.values();
      if (!a) return null;
      if (!b) return {...a,d:0};
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
    };
    let origin;
    frame.addEventListener('pointerdown',event=>{
      if (event.button!==0 || pointers.size>=2) return;
      this.stop();
      if (!pointers.size) this.dragged=false;
      else this.dragged=true;
      const target=event.target.closest('button')||frame;
      target.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,point(event));
      origin={...gesture(),camera:this.view};
    });
    frame.addEventListener('pointermove',event=>{
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId,point(event));
      const g=gesture();
      if (!this.dragged && Math.hypot(g.x-origin.x,g.y-origin.y)<5) return;
      this.mode="free"; if (!this.dragged) this.highlight(this.selection);
      this.dragged=true;
      frame.classList.add('moving');
      const {x,y,z}=origin.camera;
      const next=origin.d?Math.min(this.max,Math.max(this.min,z*g.d/origin.d)):z;
      this.setView(x+origin.x/z-g.x/next, y+origin.y/z-g.y/next, next);
    });
    const finish=event=>{
      if (!pointers.delete(event.pointerId)) return;
      if (!pointers.size) frame.classList.remove('moving');
      else origin={...gesture(),camera:this.view};
    };
    for(const type of ['pointerup','pointercancel','lostpointercapture']) frame.addEventListener(type,finish);
    frame.addEventListener('wheel',event=>{
      if (pointers.size) return;
      event.preventDefault();
      this.stop();
      const unit=event.deltaMode===1?16:event.deltaMode===2?this.height:1;
      // A normal two-finger scroll pans. Pinching or a notched wheel zooms.
      if (event.ctrlKey || event.metaKey || event.deltaMode===1 ||
          (!event.deltaX && Math.abs(event.deltaY)>=100 && Number.isInteger(event.deltaY/100))) {
        const delta=Math.min(1,Math.max(-1,event.deltaY*unit*(event.ctrlKey ? .011 : .002)));
        this.zoom(Math.exp(-delta),point(event));
      } else this.pan(-event.deltaX*unit,-event.deltaY*unit);
    },{passive:false});
    frame.addEventListener('dblclick',e=>{
      if (!e.target.closest('button')) this.zoom(1.48,point(e),true);
    });
    // Safari emits gesture events instead of wheel events on trackpad pinch.
    let lastScale=1;
    frame.addEventListener('gesturestart',e=>{e.preventDefault();lastScale=1;});
    frame.addEventListener('gesturechange',e=>{
      e.preventDefault();
      if (pointers.size<2) this.zoom(e.scale/lastScale,point(e));
      lastScale=e.scale;
    },{passive:false});
    frame.addEventListener('pointerleave',()=>{
      if(!pointers.size&&!this.trails)this.highlight(this.selection);
    });
    frame.addEventListener('click',event=>{
      if(!event.target.closest('button')&&!this.dragged) {
        this.selection=null;
        this.highlight(null);
      }
    });
  }

  rove(key,focus=false) {
    this.nodes.get(this.active).tabIndex=-1;
    this.active=key;
    const b=this.nodes.get(key);
    b.tabIndex=0;
    if(focus) {
      this.restoringFocus=true;
      b.focus({preventScroll:true});
      this.restoringFocus=false;
    }
  }
  keepVisible(key) {
    const p=this.positions.get(key);
    if(!p)return;
    const {x,y,z}=this.goal||this.view;
    const limitX=(this.width-14)/2-z*p.w/2;
    const limitY=(this.height-12)/2-z*(p.size+p.label)/2;
    if(Math.abs((p.x-x)*z)>limitX||Math.abs((p.y+p.label/2-y)*z)>limitY) {
      this.mode='free';
      this.go({x:p.x+(this.vertical?(p.w-p.size)/2:0),y:p.y+p.label/2,z},true);
    }
  }
  key(event) {
    if(event.ctrlKey||event.altKey||event.metaKey)return;
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(event.key==='Home'){event.preventDefault();this.controls.center.click();this.rove(1,true);return;}
    if(event.key==='0'){event.preventDefault();this.fit();return;}
    if(['-','_','+','='].includes(event.key)){event.preventDefault();this.zoom('+='.includes(event.key)?4/3:.75,undefined,true);return;}
    if(!dir)return;
    event.preventDefault();
    const [dx,dy]=dir;
    if(event.shiftKey){this.stop();this.pan(-dx*100,-dy*100);return;}
    const cur=this.positions.get(this.active);
    const item=this.graph.index.get(this.active);
    let best=Infinity,choice;
    for (const [k,p] of this.positions) {
      const x=p.x-cur.x,y=p.y-cur.y;
      const along=x*dx+y*dy,across=Math.abs(x*dy-y*dx);
      if(along<=1)continue;
      const connected=[...item.parents,...item.children].some(n=>n.key===k);
      const vertical=this.trails&&!this.vertical?!!dx:!!dy;
      let score=along+across*2.5;
      if(vertical&&connected)score*=.24;
      if(!vertical&&across>10)score+=1500;
      if(score<best){best=score;choice=k;}
    }
    if(choice) {
      this.rove(choice,true);
      if(!this.trails)this.highlight(choice);
      this.keepVisible(choice);
    }
  }
}
