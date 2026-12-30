// The only vertices in this directed acyclic graph are cats. A repeated
// ancestor has several incoming edges, never an extra vertex in another row.
class PedigreeGraph {
  constructor(cats) {
    this.index=new Map();
    this.edges=[];
    this.bySlug=new Map();
    for (const [id,cat] of Object.entries(cats)) {
      const key=Number(id);
      this.index.set(key,{key,cat,parents:[],children:[],rank:0,depths:[new Set(),new Set()],count:0});
      this.bySlug.set(cat.slug,key);
    }
    for (const n of this.index.values()) {
      for (const key of n.cat.parents||[]) {
        if (!key) continue;
        const p=this.index.get(key);
        if (!p||n.parents.includes(p)) throw Error('Invalid parent of '+n.cat.full);
        n.parents.push(p);
        p.children.push(n);
        this.edges.push({id:n.key+'-'+p.key,child:n.key,parent:p.key});
      }
    }
    const first=this.index.get(1);
    const pending=new Map([...this.index.values()].map(n=>[n,n.children.length]));
    // Kahn's pass computes depth sets per side, shortest and longest distances,
    // and the exact number of routes. No exponential tree expansion at startup.
    first.count=1;
    const order=[first];
    for (const n of order) {
      n.depth=n===first?0:Math.min(...n.depths[0],...n.depths[1]);
      n.both=n.depths.every(depths=>depths.size);
      for (const p of n.parents) {
        p.rank=Math.max(p.rank,n.rank+1);
        p.count+=n.count;
        if (n===first) p.depths[first.parents.indexOf(p)].add(1);
        else n.depths.forEach((levels,side)=>{
          for(const depth of levels) p.depths[side].add(depth+1);
        });
        pending.set(p,pending.get(p)-1);
        if (!pending.get(p)) order.push(p);
      }
    }
    if (order.length!==this.index.size||first.children.length) throw Error('Cyclic or disconnected pedigree');
    this.order=order;
    this.height=Math.max(...order.map(n=>n.rank));
  }

  // Walk toward Kimi using a set so even very prolific ancestors cost O(V+E).
  ancestry(key) {
    const keys=new Set([key]),edges=new Set();
    for (const parent of keys) {
      for (const child of this.index.get(parent).children) {
        keys.add(child.key);
        edges.add(child.key+'-'+parent);
      }
    }
    return {keys,edges};
  }

  // Generate the requested route directly by index. Counts are per path
  // length and per side, so a 4,000th route costs the same as the first.
  route(key, index=0, side=-1) {
    if (!this.totals) {
      this.totals=new Map([[1,[]]]);
      for(const n of this.order.slice(1)) {
        const count=[[],[]];
        if(n.depth===1) count[this.index.get(1).parents.indexOf(n)][1]=1;
        else for (const c of n.children) this.totals.get(c.key).forEach((paths,i)=>{
          paths.forEach((v,d)=>{count[i][d+1]=(count[i][d+1]||0)+v;});
        });
        this.totals.set(n.key,count);
      }
    }
    if(key===1)return [1];
    let depth,branch;
    const tally=this.totals.get(key);
    outer:for(let d=1;d<=this.height;d++)for(const b of side<0?[0,1]:[side]) {
      const n=tally[b][d]||0;
      if(index<n) {depth=d;branch=b;break outer;}
      index-=n;
    }
    if(!depth) return null;
    const path=[key];
    while(depth>1) {
      depth--;
      for(const child of this.index.get(path.at(-1)).children) {
        const amount=this.totals.get(child.key)[branch][depth]||0;
        if(index<amount) {path.push(child.key);break;}
        index-=amount;
      }
    }
    return [1,...path.reverse()];
  }
}

// Layered (Sugiyama) layout. Virtual waypoints reserve a narrow, empty lane for
// a long connection at each intervening row. They are never drawn as cats.
function orderPedigree(graph) {
  const rows=Array.from({length:graph.height+1},()=>[]);
  const all=new Map();
  function point(rank,key) {
    const row=rows[rank];
    const p={rank,key,up:[],down:[],slot:row.length};
    row.push(p);
    if(key) all.set(key,p);
    return p;
  }
  const override={};
  // Tighten chains with slack where shifting an intermediate cat down one
  // layer shortens more paths above it than it lengthens below it.
  for(const n of graph.order.slice().reverse()) {
    if(n.rank<=6||n.parents.length<=n.children.length)continue;
    const ceiling=Math.min(...n.parents.map(p=>override[p.key]??p.rank))-1;
    if(ceiling>n.rank)override[n.key]=Math.min(ceiling,n.rank+(n.rank<10?2:6));
  }
  for(const n of graph.order) point(override[n.key]??n.rank,n.key);
  const lines=graph.edges.map(edge=>{
    const start=all.get(edge.child),end=all.get(edge.parent),points=[start];
    for(let r=start.rank+1;r<end.rank;r++) points.push(point(r,null));
    points.push(end);
    points.slice(1).forEach((p,i)=>{
      p.up.push(points[i]);
      points[i].down.push(p);
    });
    return {edge,points};
  });
  const avg=(arr,field)=>arr.reduce((sum,p)=>sum+p[field],0)/arr.length;
  const assign=row=>row.forEach((p,i)=>{p.slot=i;});
  const order=(row,direction,factor)=>{
    for (const v of row) {
      const other=v[direction];
      v.desired=other.length?avg(other,'slot')*factor:v.slot;
    }
    row.sort((a,b)=>a.desired-b.desired||a.slot-b.slot);
    assign(row);
  };
  function swaps(list) {
    let improvements=0;
    function difference(first,second) {
      let d=0;
      for(const a of first)for(const b of second)d+=Math.sign(a.slot-b.slot);
      return d;
    }
    for (let i=1;i<list.length;i++) {
      const l=list[i-1],r=list[i];
      if(difference(l.up,r.up)+difference(l.down,r.down)>0) {
        list[i]=l;list[i-1]=r;l.slot=i;r.slot=i-1;
        improvements++;
      }
    }
    return improvements;
  }
  // Count crossings between consecutive ranks by inversion, with shared
  // endpoints excluded. Keep the best ordering after alternating sweeps.
  function crossings() {
    let count=0;
    for(let i=1;i<rows.length;i++) {
      const fenwick=new Int32Array(rows[i].length+1);
      let seen=0;
      for(const p of rows[i-1]) {
        for(const child of p.down) {
          let k=child.slot+1, left=0;
          while(k>0){left+=fenwick[k]; k-=k&-k;}
          count+=seen-left;
        }
        for(const child of p.down) {
          let k=child.slot+1;
          while(k<fenwick.length){fenwick[k]++;k+=k&-k;}
          seen++;
        }
      }
    }
    return count;
  }
  // Fix the unshared first rows in sire/dam order, preserving orientation.
  const fixed=rows.findIndex((row,i)=>row.length!==2**i||row.some(v=>!v.key||v.up.length>1));
  const anchor=Math.min(4,fixed<0?rows.length:fixed);
  for(let i=0;i<anchor;i++) {
    rows[i].sort((a,b)=>a.key-b.key);assign(rows[i]);
  }
  let score=Infinity,best;
  for(let round=0;round<12;round++) {
    if(round%2===0) {
      for(let r=anchor;r<rows.length;r++)order(rows[r],'up',rows[r].length/rows[r-1].length);
    } else {
      for(let r=rows.length-2;r>=anchor;r--)order(rows[r],'down',rows[r].length/rows[r+1].length);
    }
    for(let pass=0;pass<8;pass++) {
      let changes=0;
      for(let r=anchor;r<rows.length;r++)changes+=swaps(rows[r]);
      if(!changes)break;
    }
    const current=crossings();
    if(current<score) {score=current;best=rows.map(row=>row.slice());}
  }
  best.forEach(assign);
  return {rows:best,all,lines,score};
}

// Pool adjacent violators to move a row toward its neighbours while
// preserving the crossing-minimising order and the label clearance.
function alignRow(row,weight) {
  const blocks=[];
  for(const p of row) {
    let total=0,mass=0;
    for(const q of [...p.up,...p.down]) {
      const w=(p.up.includes(q)?p:q).up.length>1?3:1;
      const m=w*(p.rank<8&&p.down.includes(q)?.44:1);
      total+=q.x*m; mass+=m;
    }
    const goal=total/mass;
    const stiffness=(p.key&&p.up.length>1?20:p.down.some(q=>q.up.length>1)?7:1);
    const b={total:(goal-p.straight)*weight*stiffness,mass:stiffness,items:[p]};
    blocks.push(b);
    while(blocks.length>1) {
      const before=blocks.at(-2);
      if(before.total/before.mass<=b.total/b.mass)break;
      b.total+=before.total;b.mass+=before.mass;b.items.unshift(...before.items);
      blocks.splice(-2,1);
    }
  }
  for(const b of blocks)for(const p of b.items)p.x=p.straight+b.total/b.mass;
}

function layoutPedigree(ordered,width,phone,height=560) {
  const {rows,all,lines}=ordered;
  const spacing=phone?Math.max(86,Math.min(138,width/4.1)):Math.max(105,Math.min(175,(width-72)/7.5));
  const roomy=Math.max(0,Math.min(80,(height-442)*.4));
  // Tighten only the first two gaps when a short phone leaves less room
  // for the tree. Keep the portraits and labels at their normal sizes.
  const compact=Math.min(43,Math.max(0,(398-height)*.45));
  const rowTop=phone?[0,154+roomy*.55-compact*.45,302+roomy-compact,Math.max(475+roomy,height-8)]:[0,176,338,494];
  for(const [r,row] of rows.entries()) {
    let total=0;
    for(const p of row) {
      p.w=p.key?(phone?126:141):22;
      p.straight=total+p.w/2; total+=p.w;
      p.y=rowTop[r]??rowTop[3]+(r-3)*(phone?194:210);
    }
    for(const [slot,p] of row.entries()) {
      p.straight-=total/2;
      p.x=r<=3?(slot-(row.length-1)/2)*spacing*(r===1?(phone?2:4):r===2?(phone?1:2):phone?1.20:1):p.straight;
      if(p.key) {
        p.size=(phone?[90,75,64,59]:[101,83,72,62])[r]||58;
        p.label=r===0?35:r<3?48:48;
        p.labelWidth=r<3&&phone?spacing-4:r===3?Math.min(spacing-3,140):r<=2?162:p.w-8;
      }
    }
  }
  for(let sweep=0;sweep<4;sweep++) {
    for(let i=4;i<rows.length;i++)alignRow(rows[i],(i===4?.36:i<8?.8:.94));
    for(let i=rows.length-2;i>=4;i--)alignRow(rows[i],(i===4?.36:i<8?.8:.94));
  }
  const positions=new Map([...all].map(([k,p])=>[k,{x:p.x,y:p.y,size:p.size,label:p.label,w:p.labelWidth}]));
  const paths=new Map();
  const incoming=new Map();
  for(const l of lines) {
    const p=l.points.at(-1);
    if(!incoming.has(p))incoming.set(p,[]);
    incoming.get(p).push(l);
  }
  for(const list of incoming.values())list.sort((a,b)=>a.points.at(-2).x-b.points.at(-2).x);
  for(const {edge,points} of lines) {
    const a=points[0],b=points.at(-1);
    let x=a.x,y=a.y+a.size/2+a.label;
    const siblings=incoming.get(b);
    // Multiple children enter separate ports at their shared parent's
    // portrait. Even near-parallel curves retain distinct endpoints.
    const spread=Math.min(18,7*(siblings.length-1));
    const i=siblings.findIndex(item=>item.edge===edge);
    const offset=spread?(i*2/(siblings.length-1)-1)*spread:0;
    let d='M'+x.toFixed(1)+' '+(y-a.label+4)+' V'+y;
    for(const p of points.slice(1)) {
      const target=p===b?p.x+offset:p.x;
      const nextY=p.y-(p.key?Math.sqrt((p.size/2+3)**2-offset**2):39);
      const middle=(y+nextY)/2;
      // Rounded elbows give the short family links a shared stem.
      const dx=target-x,sgn=Math.sign(dx);
      const radius=Math.min(22,Math.abs(dx)/2,Math.max(0,(nextY-y)/2-1));
      if(a.rank<(phone?2:3) && p===b && Math.abs(dx)>32) {
        d+=' V'+(middle-radius)+' q0 '+radius+' '+(sgn*radius)+' '+radius;
        d+=' H'+(target-sgn*radius)+' q'+(sgn*radius)+' 0 '+(sgn*radius)+' '+radius+' V'+nextY;
      }else{
        const gap=nextY-y;
        const bias=Math.tanh(dx/470)*.13;
        const y1=y+gap*(.45+bias),y2=y+gap*(.55+bias);
        d+=' C'+x.toFixed(1)+' '+y1.toFixed(1)+' '+target.toFixed(1)+' '+y2.toFixed(1)+' '+target.toFixed(1)+' '+nextY.toFixed(1);
      }
      x=p.x;
      y=nextY;
      if(!p.key){y=p.y+80;d+=' V'+y;}
    }
    paths.set(edge.id,d);
  }
  return {positions,paths};
}

// A trace is a projection of the same graph. A split or rejoin uses one
// portrait, including when the two paths have different numbers of steps.
function layoutTrace(graph,trails,width,height) {
  const keys=new Set(trails.flat()), lanes=new Map(), ranks=new Map([[1,0]]);
  const columns=[],links=new Map(),positions=new Map(),paths=new Map();
  for (const [lane,trail] of trails.entries()) {
    for (const [i,k] of trail.entries()) {
      lanes.set(k,lanes.has(k)||trails.length===1?0:lane?1:-1);
      if (!i)continue;
      const a=trail[i-1];
      links.set(a+'-'+k,[a,k]);
    }
  }
  for(const n of graph.order) {
    if(!keys.has(n.key))continue;
    const r=ranks.get(n.key);
    (columns[r]??=[]).push(n.key);
    for (const parent of n.parents) if (links.has(n.key+'-'+parent.key)) {
      ranks.set(parent.key,Math.max(r+1,ranks.get(parent.key)||0));
    }
  }
  const vertical=height>width*.86||(width<750&&height>width*.7);
  const total=columns.length;
  const step=vertical?Math.min(101,Math.max(42,(height-82)/(total-1))):
    Math.max(94,Math.min(162,(width-36)/total));
  const spread=vertical?Math.min(108,Math.max(88,width*.246)):Math.min(141,Math.max(88,height*.22));
  const size=vertical?Math.min(60,Math.max(31,step-17)):Math.min(88,step*.64);
  for (const [rank,group] of columns.entries())for(const k of group) {
    const cross=lanes.get(k)*spread;
    const along=rank*step;
    positions.set(k,{
      x:vertical?cross:along,y:vertical?along:cross,
      w:vertical?164:step-8,size,label:vertical?0:55,
      side:lanes.get(k),rank
    });
  }
  for(const [id,[from,to]] of links) {
    const a=positions.get(from),b=positions.get(to);
    const g=size/2+3;
    if(vertical) {
      const y=a.y+g,z=b.y-g;
      const mid=z-(step-2*g)/2;
      paths.set(id,'M'+a.x+' '+y+' V'+(mid-(step-2*g)*.5)+' C'+a.x+' '+mid+' '+b.x+' '+mid+' '+b.x+' '+z);
    } else {
      const x=a.x+g,z=b.x-g,mid=z-(step-2*g)/2;
      paths.set(id,'M'+x+' '+a.y+' H'+(mid-(step-2*g)*.5)+' C'+mid+' '+a.y+' '+mid+' '+b.y+' '+z+' '+b.y);
    }
  }
  return {positions,paths,vertical,compact:vertical&&step<52};
}
