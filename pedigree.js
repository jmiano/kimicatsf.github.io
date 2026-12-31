(() => {
  'use strict';
  const { cats, titles, coats, sources } = KIMI_PEDIGREE;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const art = {
    wild:'<path class="seal" d="M8.2 2.9Q12-1.2 15.8 2.9Q21.4 2.6 21.1 8.2Q25.2 12 21.1 15.8Q21.4 21.4 15.8 21.1Q12 25.2 8.2 21.1Q2.6 21.4 2.9 15.8Q-1.2 12 2.9 8.2Q2.6 2.6 8.2 2.9Z" fill="var(--honey)" stroke-width="1.5"/>'+
      '<g class="paw-pad" stroke="none" fill="currentColor"><ellipse cx="9.6" cy="7.9" rx="1.65" ry="2.3" transform="rotate(-12 9.6 7.9)"/><ellipse cx="14.4" cy="7.9" rx="1.65" ry="2.3" transform="rotate(12 14.4 7.9)"/><ellipse cx="6.3" cy="11.45" rx="1.48" ry="2.04" transform="rotate(-27 6.3 11.45)"/><ellipse cx="17.7" cy="11.45" rx="1.48" ry="2.04" transform="rotate(27 17.7 11.45)"/><path d="M12 11.1C10.1 11.1 9.9 12.6 8.6 13.8C5.8 16.4 7.7 19.6 10.5 18.4Q12 17.8 13.5 18.4C16.3 19.6 18.2 16.4 15.4 13.8C14.1 12.6 13.9 11.1 12 11.1Z"/></g>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    minus:'<path d="M5 12h14"/>',
    fit:'<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4M3 15v4a2 2 0 0 0 2 2h4m6 0h4a2 2 0 0 0 2-2v-4"/>',
    target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
    move:'<path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4"/>',
    enlarge:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5m-14-11h7m-3.5-3.5v7"/>',
    tree: '<rect x="8" y="2" width="8" height="6" rx="2"/><rect x="2" y="16" width="7" height="6" rx="2"/><rect x="15" y="16" width="7" height="6" rx="2"/><path d="M12 8v4m-6.5 4v-2a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2"/>',
    list: '<path d="M9 5h12M9 12h12M9 19h12M3 5h.7M3 12h.7M3 19h.7"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.2 16.2 5 5"/>',
    join:'<path d="m10 13 4-4M8 8l-4 4a5.7 5.7 0 1 0 8 8l3-3M16 16l4-4a5.7 5.7 0 1 0-8-8L9 7"/>',
    close:'<path d="M6 6l12 12M6 18 18 6"/>',
    arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
    out:'<path d="M5 19 19 5M6 5h13v13"/>',
    chev:'<path d="m9 5 7 7-7 7"/>',
    book:'<path d="M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15"/>',
    reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 2.4 8"/>',
    heart:'<path d="M12 21C-7 9 5 0 12 7c7-7 19 2 0 14Z" fill="var(--ear)"/>',
    star:'<path stroke-width="1.5" d="M12 1q1 10 10 11-9 1-10 11Q11 13 2 12 11 11 12 1Z" fill="var(--honey)"/>',
    birthday:'<path d="M4 21v-9q0-2 2-2h12q2 0 2 2v9M2 21h20M4 15q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M12 6v4M12 2v1"/>',
    coat:'<path d="M7 20c-5-1-3-6 0-7 2-5 8-5 10 0 3 1 5 6 0 7-3 .4-3-1-5-1s-2 1.4-5 1Z"/><ellipse cx="8" cy="5" rx="1.6" ry="2.3"/><ellipse cx="16" cy="5" rx="1.6" ry="2.3"/><ellipse cx="3" cy="10" rx="1.5" ry="2"/><ellipse cx="21" cy="10" rx="1.5" ry="2"/>',
    medal:'<circle cx="12" cy="9" r="6.5"/><path d="m7 14-3 7 5-1 2 2 1-6 1 6 2-2 5 1-3-7"/>',
    profile:'<circle cx="12" cy="12" r="9.3"/><circle cx="12" cy="9.3" r="3"/><path d="M5 18.5Q12 11 19 18.5"/>'
  };
  const icon = key => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox','0 0 24 24');
    s.setAttribute('aria-hidden','true');
    s.setAttribute('class','line icon '+(['tree','book'].includes(key)?key+'-glyph':key));
    s.innerHTML = art[key];
    return s;
  };
  document.querySelectorAll('[data-icon]').forEach(i => i.replaceWith(icon(i.dataset.icon)));
  function button(cls, label, handler, symbol) {
    const b = el('button', cls, label);
    b.type='button';
    if (symbol) b.append(icon(symbol));
    b.addEventListener('click',handler);
    return b;
  }
  function link(label, url, {cls='',placement='sources'}={}) {
    const a = el('a',cls,label);
    a.href=url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    // Tag outbound links at render time so source records and URL comparisons stay unchanged.
    if (a.hostname==='quality-bengal-kittens.com'||a.hostname==='www.quality-bengal-kittens.com') {
      const params=new URLSearchParams(a.search);
      params.set('utm_source','kimicatsf.com');
      params.set('utm_medium','referral');
      params.set('utm_campaign','pedigree');
      params.set('utm_content',placement);
      a.search=params.toString();
      a.rel='noopener';
      a.referrerPolicy='strict-origin';
    }
    a.append(icon('out'));
    return a;
  }
  const qbk = c => 'https://quality-bengal-kittens.com/cats/'+c.qbk+'/';
  const wisdom = c => 'https://www.wisdompanel.com/app/s/'+c.wisdom;
  const readableDate = s => s.length===4 ? s : new Intl.DateTimeFormat('en-US',{
    dateStyle:'long',timeZone:'UTC'
  }).format(new Date(s+'T00:00:00Z'));
  const lower = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
  const sex = cat => cat.sex==='M'?'Male':'Female';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const graph=new PedigreeGraph(cats);
  const entries=Object.entries(cats).map(([id,cat])=>Object.assign(cat,{key:Number(id)}));
  // This family memory belongs to Kimi's card only. It has no graph ID,
  // search entry or route of its own.
  const olivia={
    name:'Olivia',sex:'F',
    photo:{
      file:'assets/family/olivia.jpg',focus:[36.8,29,2.46],
      alt:'Olivia posing on a log against a backdrop of autumn leaves.',
      credit:'Quality Bengal Kittens',url:'https://quality-bengal-kittens.com/'
    }
  };
  const goodbye={
    file:'assets/family/olivia-and-kimi.jpg',
    alt:'Olivia and Kimi snuggled together inside a teal cat carrier.',
    caption:'The day Olivia went home'
  };
  const byDb=new Map(entries.filter(c=>c.db).map(c=>[c.db,c]));
  const species=cat=>cat.wild?'Asian leopard cat':cat.breed||'Bengal';
  const record=cat=>cat.record||'https://www.bengal-data.com/search.php?search='+cat.db;
  const generation=n=>['Kimi','Parents','Grandparents','Great-grandparents'][n]||(n-2)+'× great-grandparents';
  const relationship=n=>{
    if(!n.depth)return 'Kimi';
    const term=n.cat.sex==='F'?'mother':'father';
    if(n.depth===1)return term==='mother'?'Mother':'Father';
    if(n.depth===2)return 'Grand'+term;
    return (n.depth===3?'Great':(n.depth-2)+'× great')+'-grand'+term;
  };
  const count=n=>n.toLocaleString('en-US');
  const plural=(n,word)=>count(n)+' '+word+(n===1?'':'s');
  const steps=n=>plural(n,'step');
  // The longest path counts parent links. Include Kimi's own generation too.
  const generations=graph.height+1;
  $('cat-total').textContent=plural(entries.length,'cat');
  $('generation-total').textContent=plural(generations,'generation');
  const announce=words=>{$('status').textContent=words;};
  const modal=$('sheet'),directory=$('directory'),origins=$('origins');
  const {note, hideNote, positionNote}=infoNote;
  origins.addEventListener('scroll',positionNote,{passive:true});
  origins.addEventListener('close',hideNote);
  // The header hides its subtitle on very short screens. Keep the same
  // introduction and both interactive names available in Wild roots.
  const shortScreen=matchMedia('(max-height:485px)');
  function placeIntro() {
    hideNote();
    if(shortScreen.matches)origins.querySelector('.origin-body').prepend($('intro'),note);
    else $('trace-intro').before($('intro'),note);
  }
  shortScreen.addEventListener('change',placeIntro);
  if(shortScreen.matches)placeIntro();
  const kabuki=graph.bySlug.get('kabuki'),tim=graph.bySlug.get('tim');
  const trails=KIMI_PEDIGREE.trails;
  const tab=key=>graph.index.get(key);

  // Find the closest named leopard cat above each node in one reverse pass.
  const nearest=new Map();
  for(const n of graph.order.slice().reverse()) {
    if(n.cat.wild) nearest.set(n.key,{key:n.key,steps:0});
    else for(const p of n.parents){
      const a=nearest.get(p.key),b=nearest.get(n.key);
      if(a&&(!b||b.steps>a.steps+1))nearest.set(n.key,{key:a.key,steps:a.steps+1});
    }
  }
  function familyFact(cat) {
    const n=tab(cat.key),young=n.children;
    const child=young[0]?.cat,relative=child?.sex==='M'?'son':'daughter';
    const pronoun=cat.sex==='F'?'Her':'His';
    const a=nearest.get(cat.key);
    const top=a&&cats[a.key];
    if(a?.steps===1)return pronoun+' '+(top.sex==='M'?'father, ':'mother, ')+top.name+', was an Asian leopard cat. Follow '+cat.name+'’s '+relative+' '+child.name+' to take one step closer to Kimi.';
    if(n.both&&young.length>1) return 'You can reach '+cat.name+' through both of Kimi’s parents. Look for '+young[0].cat.name+' and '+young[1].cat.name+' among the kittens who carry this line forward.';
    if(young.length>1) return 'Follow '+cat.name+'’s kittens '+young[0].cat.name+' and '+young[1].cat.name+' toward Kimi. Their lines meet again farther down the family.';
    if(a?.steps&&a.steps<4)return 'Just '+steps(a.steps)+' separate '+cat.name+' from '+top.full+', an Asian leopard cat. The next step toward Kimi is '+relative+' '+child.name+'.';
    if(n.parents.length===2&&n.parents.every(p=>p.cat.coat===cat.coat)&&cat.coat)
      return cat.name+' and both parents, '+n.parents[0].cat.name+' and '+n.parents[1].cat.name+', share a '+coats[cat.coat].toLowerCase()+' coat.';
    if(child?.coat===cat.coat&&cat.coat)return cat.name+' and '+(cat.sex==='F'?'her':'his')+' '+relative+' '+child.name+' share a '+coats[cat.coat].toLowerCase()+' coat. Keep following '+child.name+' to reach Kimi.';
    if(a?.steps)return 'Count '+steps(a.steps)+' back from '+cat.name+' to meet '+top.full+', the nearest Asian leopard cat on this part of the map.';
    return 'The line from '+cat.name+' to Kimi runs through '+relative+' '+child.name+'. The shortest route covers '+steps(n.depth)+'.';
  }
  // Original line drawings for the tree. Fur follows the documented coat.
  // Eyes and expressions are illustrative.
  function drawCat(cat) {
    const key=cat.key??0;
    const isSnow=['s','m','mm'].includes(cat.coat)||cat.coat?.startsWith('seal');
    const silver=['v','sv'].includes(cat.coat)||/silver|blue/.test(cat.coat);
    const marble=['mm','b'].includes(cat.coat)||/marbled|classic/.test(cat.coat);
    const fur=silver?'#D0CEC6':isSnow?(cat.coat==='s'?'#E6C6A2':'#FFF6E5'):
      (['#E1AD72','#D39C67','#DDB586','#C99260','#E8BC88','#E4AC66','#D9A878'][key%7]);
    const ink='#32241B', milk='#FFF6E5', stripe=silver?'#655F57':isSnow?'#977355':'#785337';
    const eyes=
      ['#C1CE97','#D2BD78','#A5CFBD','#D4BB78','#C4CA99','#C3D6AB'][key%6];
    const mood=({1:0,2:5,3:1,4:3,5:2,6:0,7:4})[key]??(key*11%7);
    const tilt=[0,-4,5,0,-7,3,-2][mood];
    const brow=[4,3,1,3,0,2,4][mood];
    const eye=(x,right)=>{
      const closed=(mood===2 || (mood===4 && right));
      if(closed) return `<path d="M${x-10} 58q10-15 20 0" stroke-width="5.3" fill="none"/>`;
      const sy=mood===3?.79:1;
      return `<g transform="translate(${x} 54) scale(1 ${sy})">
        <ellipse rx="11.1" ry="11.6" fill="${eyes}" stroke-width="3.1"/>
        <ellipse cx="${mood===1?-1:1}" cy="-1.7" rx="${mood===5?6:7.5}" ry="8.5" fill="${ink}" stroke="none"/>
        <g fill="${milk}" stroke="none"><circle cx="-2.3" cy="-5.5" r="3.2"/><circle cx="2" cy="-.5" r="1.35"/></g>
      </g>`;
    };
    const freckles=[-1,1].map(sign=>`<g transform="translate(60 72) scale(${sign} 1)" fill="${stripe}" stroke="none"><circle cx="11" cy="-1" r="1.5"/><circle cx="17" cy="-3" r="1.3"/><circle cx="14" cy="3" r="1.4"/></g>`).join('');
    return `<svg viewBox="0 0 120 110" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <g transform="rotate(${tilt} 60 55)" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
        <path d="M15 46C13 36 10 9 16 8Q22 6 39 24C51 20 68 20 81 24Q99 6 104 8C110 11 107 35 105 46C121 79 94 98 60 98C24 98 0 78 15 46Z" fill="${fur}" stroke-width="4.4"/>
        <path d="M20 38q-3-22 0-22 3 0 13 12ZM100 38q3-22 0-22-3 0-13 12Z" fill="#EFA2AF" stroke="none"/>
        <path d="M20 38q-3-22 0-22t13 12M100 38q3-22 0-22t-13 12" fill="none" stroke-width="2.5"/>
        <path d="M27 78Q32 61 52 65L60 58 68 65Q91 62 93 78C90 96 32 104 27 78Z" fill="${milk}" stroke="none"/>
        <path d="M40 25q5 12 12 13l-2-13 7 9 3 7 3-7 8-9-3 13q8-4 12-13M55 23l5 11 5-11Z" fill="${stripe}" stroke="none"/>
        <g fill="${stripe}" stroke="none">
          ${marble?'<path d="M15 47q20 20 4 17 7-3-5-7M105 47q-20 20-4 17-7-3 5-7"/>' :
            '<path d="M14 49q7 5 10 4l-5 4 6 6-11-3M106 49q-7 5-10 4l5 4-6 6 11-3"/>'}
          <path d="M14 65l14 4-10 4M106 65l-14 4 10 4"/>
          <ellipse cx="30" cy="${39-brow}" rx="3.6" ry="2.2" transform="rotate(-20 30 36)"/>
          <ellipse cx="90" cy="${39-brow}" rx="3.6" ry="2.2" transform="rotate(20 90 36)"/>
        </g>
        <g class="blink">${eye(39,false)}${eye(81,true)}</g>
        ${mood===2||mood===1?'<path d="M27 65l5 1M93 65l-5 1" stroke="#EFA2AF" stroke-width="4.5"/>':''}
        ${mood===1||mood===4?'<path d="M55 80q5-5 10 0c0 11-10 11-10 0Z" fill="#EFA2AF" stroke-width="2.4"/>':''}
        <path d="M52.5 68Q54 64 60 66Q66 64 67.5 68Q68 71 60 76Q52 71 52.5 68Z" fill="#EFA2AF" stroke-width="2.7"/>
        <path d="M55 69l2-1" stroke="${milk}" stroke-width="1.8"/>
        <path d="M60 76v2m-10 2q5 4 10-2 5 6 10 2M32 75Q16 70 5 71M31 80 10 85M88 75q16-5 27-4M89 80l21 5" fill="none" stroke-width="2.9"/>
        ${freckles}
      </g></svg>`;
  }


  const portraits=new Map();
  function illustration(cat) {
    if(!portraits.has(cat.key)) {
      const drawing=drawCat(cat);
      portraits.set(cat.key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawing));
    }
    const box=el('span','portrait-art sketch');
    box.setAttribute('aria-hidden','true');
    const image=new Image();
    image.alt=''; image.src=portraits.get(cat.key); image.draggable=false;
    box.append(image);return box;
  }

  // Use the original files for both the framed crop and the full photograph.
  // Crop in the browser so a visitor can open the entire archival image.
  function portrait(cat, lazy=false) {
    if (!cat.photo) return illustration(cat);
    const box=el('span','portrait-art photo');
    box.setAttribute('aria-hidden','true');
    const img=new Image();
    img.alt='';
    if(lazy)img.loading='lazy';
    img.draggable=false;
    img.onload=()=>{
      const [cx,cy,zoom]=cat.photo.focus;
      const ratio=img.naturalWidth/img.naturalHeight;
      const w=100*Math.max(1,ratio)*zoom, h=100*Math.max(1,1/ratio)*zoom;
      const offset=(size,focus)=>Math.min(0,Math.max(100-size,50-size*focus/100))+'%';
      Object.assign(img.style,{left:offset(w,cx),top:offset(h,cy),width:w+'%',height:h+'%'});
    };
    img.onerror=()=>box.replaceWith(illustration(cat));
    img.src=cat.photo.file;
    box.append(img);
    return box;
  }
  const photoDialog=$('photo-dialog');
  function openPhoto(name, photo, alt=name) {
    const img=new Image();
    img.src=photo.file;
    img.alt=photo.alt||alt;
    $('photo-name').textContent=name;
    $('full-photo').replaceChildren(img);
    const {url,credit,caption}=photo;
    $('photo-source').replaceChildren(caption||(url?link('Photo · '+credit,url,{placement:'photo_viewer'}):'Photo · '+credit));
    photoDialog.showModal();
  }
  $('close-photo').onclick=()=>photoDialog.close();
  photoDialog.addEventListener('click',event=>{
    if(event.target===photoDialog) {
      const r=photoDialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)photoDialog.close();
    }
  });

  const sourceLabel={
    slip:'Kimi’s TICA breeder slip',
    sire:'Sunny’s certified TICA pedigree',
    dam:'Kiki Dee’s pedigree',
    research:'Public family records'
  };
  function disclosure(label,symbol,cls) {
    const d=el('details',cls);
    const sum=el('summary','',label);
    sum.prepend(icon(symbol));
    sum.append(icon('chev'));
    d.append(sum);
    // Reveal the opened content in its own scroll area, especially in the
    // phone dialog where the last few controls can otherwise sit off screen.
    d.addEventListener('toggle',()=>{
      if(!d.open||!d.isConnected)return;
      const space=modal.clientHeight-80;
      d.scrollIntoView({
        behavior:reduce.matches?'instant':'smooth',
        block:d.offsetHeight>space?'start':'nearest',inline:'nearest'
      });
    });
    return d;
  }
  function makeNode(n) {
    const c=n.cat;
    const b=el('button','cat-node level-'+Math.min(3,n.rank));
    b.type='button';
    b.dataset.id=n.key;
    b.dataset.sex=c.sex;
    b.dataset.slug=c.slug;
    b.setAttribute('aria-haspopup','dialog');
    b.setAttribute('aria-label',c.name+(n.depth?', '+relationship(n):'')+', '+species(c));
    if(c.wild){
      b.classList.add('leopard');
      b.setAttribute('aria-description','Wild ancestor · Asian leopard cat');
      b.title=c.full+' · Asian leopard cat';
    }
    const face=el('span','bust');
    face.append(portrait(c));
    if(n.key===1)face.append(icon('heart'));
    if(c.wild){
      const mark=el('span','wild-mark');
      mark.append(icon('wild'));face.append(mark);
    }
    const caption=el('span','node-text');
    caption.append(el('strong','',c.name));
    if(n.depth===1||n.depth===2)caption.append(el('span','relation',relationship(n)));
    const meta=c.wild?el('span','wild-details'):caption;
    if(c.wild){
      meta.append(el('span','species','Wild cat'));
      caption.append(meta);
    }
    if(c.born)meta.append(el('span','year',c.born.slice(0,4)));
    b.append(face,caption);
    return b;
  }
  function actions(c) {
    const row=el('div','actions');
    const n=tab(c.key);
    if(c.key===1)row.append(button('action','Explore wild roots',openOrigins,'wild'));
    else {
      const label=c.key===kabuki?'Trace both sides':n.count===2?'Trace both paths':'Trace to Kimi';
      row.append(button('action',label,()=>trace(c.key),'tree'));
    }
    row.append(button('action locate','Show in tree',()=>locate(c.key),'target'));
    return row;
  }
  function closeFamily(c) {
    const n=tab(c.key);
    const box=disclosure('Close relatives','tree','kin');
    function relative(role,other,open=()=>choose(other.key)) {
      const row=button('relative','',open);
      const label=el('strong','',other.name);
      if(other===olivia)label.append(icon('heart'));
      row.append(portrait(other,other===olivia),label,el('span','',role),icon('chev'));
      box.append(row);
    }
    const seen=new Set([c.key]);
    for(const p of n.parents) {
      relative(p.cat.sex==='M'?'Father':'Mother',p.cat); seen.add(p.key);
    }
    for(const k of n.children) {
      relative(k.cat.sex==='M'?'Son':'Daughter',k.cat); seen.add(k.key);
    }
    for(const p of n.parents)for(const sibling of p.children) {
      if(seen.has(sibling.key))continue;
      seen.add(sibling.key);
      const word=sibling.cat.sex==='M'?'brother':'sister';
      // A missing second parent is unknown. Never infer a half sibling
      // from an incomplete pair.
      const complete=n.parents.length===2&&sibling.parents.length===2;
      const full=n.parents.every(s=>sibling.parents.includes(s));
      relative(!complete?'Shares '+(p.cat.sex==='M'?'father':'mother'):full?(word==='sister'?'Sister':'Brother'):'Half-'+word,sibling.cat);
    }
    if(c.key===1)relative('Sister',olivia,meetOlivia);
    return box;
  }
  function familyPaths(c) {
    const n=tab(c.key);
    const d=disclosure(n.count>1?'Paths to Kimi ('+count(n.count)+')':'Path to Kimi','join','paths');
    const via=n.both?'Both sides of the family':n.depths[0].size?'Sunny’s side':'Kiki Dee’s side';
    d.append(el('p','',via+' · '+steps(n.depth)+' on the shortest route'));
    let idx=0;
    const sample=el('div','path-samples');
    const size=3;
    const show=()=>{
      sample.replaceChildren();
      for(let i=idx;i<Math.min(n.count,idx+size);i++){
        const route=graph.route(n.key,i);
        const b=button('route','',()=>trace(n.key,i));
        const title=el('strong','','Via '+cats[route[1]].name+' · '+steps(route.length-1));
        title.append(icon('arrow'));
        const names=el('span','route-text');
        for(const id of route) {
          if(names.childElementCount)names.append(el('span','path-arrow','→'));
          names.append(el('span','path-name',cats[id].name));
        }
        b.append(title,names);
        sample.append(b);
      }
      if(n.count>size){
        const page=el('div','pages');
        const move=delta=>{idx+=delta;show();sample.scrollIntoView({block:'start'});};
        const prev=button('','Previous',()=>move(-size)),next=button('','Next',()=>move(size));
        prev.disabled=idx===0;next.disabled=idx+size>=n.count;
        page.append(prev,el('span','',count(idx+1)+'–'+count(Math.min(n.count,idx+size))+' of '+count(n.count)),next);
        sample.append(page);
      }
    };
    show();d.append(sample);
    return d;
  }
  function notes(cat) {
    const d=disclosure('Sources & notes','book','records');
    if (cat.photo?.url) d.append(link('Photo · '+cat.photo.credit,cat.photo.url,{cls:'source-credit',placement:'photo_credit'}));
    else if (!cat.photo) d.append(el('p','caveat',cat.key===70?'This is an illustration. His original photo is available on the photographer’s page.':'This is an illustration. We haven’t found a verified photograph of '+cat.name+' yet.'));
    if(cat.key!==1) {
      const n=graph.index.get(cat.key);
      const ds=[...new Set(n.depths.flatMap(x=>[...x]))].sort((a,b)=>a-b);
      if(ds.length>1) d.append(el('p','caveat','There are routes of different lengths to '+cat.name+'. The relationship above uses the shortest one, '+n.depth+' steps from Kimi.'));
      if(n.parents.length===1)d.append(el('p','caveat','This graph follows just one parent of '+cat.name+'. The linked records may include other relatives.'));
    }
    if(cat.note) d.append(el('p','caveat',cat.note));
    if(cat.titles) {
      const t=el('ul','honours');
      for(const key of cat.titles.split(' ')){
        const li=el('li');
        li.append(el('strong','',key),document.createTextNode(' · '+titles[key]));
        t.append(li);
      }
      d.append(t);
    }
    d.append(el('p','source-line',cat.records.map(k=>sourceLabel[k]).join(' · ')));
    const refs=el('div','references');
    if(cat.qbk) refs.append(link('QBK · '+cat.name,qbk(cat)));
    const relative=cats[cat.mentioned];
    if(relative?.qbk) refs.append(link('QBK · '+relative.name+'’s tree',qbk(relative),{placement:'relative_tree'}));
    for (const id of cat.links) refs.append(link(...sources[id]));
    if(cat.db) refs.append(link('Bengal-Data · '+cat.name,record(cat)));
    if(cat.chart) {
      const [doc,depth,steps]=cat.chart;
      const url='https://www.bengal-data.com/pedigree.php?catid='+doc+'&max_level='+depth;
      if(url!==record(cat)) {
        refs.append(link('Chart with '+cat.name+'’s parents',url));
        if(steps) {
          const start=byDb.get(doc);
          const route=[start?.name||'Chart root',...[...steps].map(t=>t==='s'?'father':'mother')];
          refs.append(el('p','source-note',route.join(' → ')));
        }
      }
    }
    if(cat.individual) {
      const [label,url]=cat.individual;
      const page=url.split('#')[0];
      if(page!==cat.photo?.url&&!cat.links.some(id=>sources[id][1]===page))
        refs.append(link(label+' · '+cat.name,url));
    }
    d.append(refs);
    return d;
  }
  function portraitCard(cat,subtitle,relation) {
    const article=el('article','paper portrait-card');
    article.id='profile';
    article.dataset.kind=cat.wild?'wild':cat.sex==='F'?'female':'male';
    article.setAttribute('aria-labelledby','profile-name');
    const cover=el('div','photo-wall');
    const alt=(cat.full||cat.name)+(cat.slug==='tory-of-delhi'?' at left':'');
    const image=cat.photo ? button('print-photo','',()=>openPhoto(cat.name,cat.photo,alt)) : el('div','print-photo illustration');
    image.append(portrait(cat));
    if(cat.photo) {
      image.setAttribute('aria-label','See full photo of '+cat.name);
      image.setAttribute('aria-haspopup','dialog');
      image.append(icon('enlarge'));
    } else {
      image.setAttribute('role','img');
      image.setAttribute('aria-label','Illustration of '+cat.name);
      image.append(el('span','art-label','Illustration'));
    }
    cover.append(image,icon('star'),icon('heart'));
    const body=el('div','card-body');
    const heading=el('h2','',cat.name);
    heading.tabIndex=-1;
    heading.id='profile-name';
    const sub=el('p','full-name',subtitle);
    const line=[sex(cat), species(cat)];
    if(relation)line.push(relation);
    body.append(heading,sub,el('p','identity',line.join(' · ')));
    article.append(cover,body);
    return {article,body};
  }
  function profile(cat) {
    const relation=cat.key===1?'':relationship(tab(cat.key));
    const {article,body}=portraitCard(cat,cat.full,relation);
    body.append(actions(cat));
    const details=el('dl','quick');
    function stat(name,value,symbol) {
      const row=el('div');
      const label=el('dt','',name);
      label.prepend(icon(symbol));
      const entry=el('dd');
      if (Array.isArray(value)) {
        for (const item of value) entry.append(el('span','title-name',item));
      } else entry.textContent=value;
      row.append(label,entry);
      details.append(row);
    }
    if(cat.born)stat(cat.key===7?'Born (QBK)':'Born',readableDate(cat.born),'birthday');
    if(cat.coat)stat('Coat',coats[cat.coat],'coat');
    if(cat.titles) stat('Titles',cat.titles.split(' ').map(t=>titles[t]),'medal');
    const story=el('p','story-bit');
    const fact=cat.fact||familyFact(cat);
    const highlight=fact.match(/\d+% genetic diversity/);
    if (highlight) {
      const [first,second]=fact.split(highlight[0]);
      story.append(first,el('strong','',highlight[0]),second);
    } else story.textContent=fact;
    const links=el('div','profile-links');
    // Only the cat's own pages belong here. Family sources stay in the notes.
    if(cat.qbk)links.append(link('QBK profile',qbk(cat),{placement:'cat_profile'}));
    else if(cat.individual)links.append(link(...cat.individual));
    if(cat.wisdom)links.append(link('Wisdom Panel',wisdom(cat)));
    if(!cat.qbk&&cat.db)links.append(link('Bengal-Data',record(cat)));
    if(cat.key===1) {
      const bio=el('a','bio-link','About Kimi');
      bio.href='about.html';
      bio.append(icon('arrow'));
      links.append(bio);
    }
    body.append(details,story,links);
    if(cat.key!==1)body.append(familyPaths(cat));
    body.append(closeFamily(cat),notes(cat));
    return article;
  }

  function meetOlivia(event) {
    // Keep Kimi's open disclosures and the exact place in the scrollable sheet.
    const trigger=event.currentTarget, kimi=$('profile'), scroll=modal.scrollTop;
    const {article,body}=portraitCard(olivia,'Kimi’s sister and only littermate');
    const intro=el('p','story-bit sibling-story','Olivia loved the spotlight. Kimi, then called Oscar, was happy to let her have it.');
    const memory=el('figure','keepsake');
    const zoom=button('memory-photo','',()=>openPhoto('Olivia & Kimi',goodbye));
    zoom.setAttribute('aria-label','See full photo of Olivia and Kimi snuggling');
    zoom.setAttribute('aria-haspopup','dialog');
    const photo=new Image(640,514);
    photo.src=goodbye.file;
    photo.alt=goodbye.alt;
    zoom.append(photo,icon('enlarge'));
    const caption=el('figcaption','','One last snuggle');
    caption.append(icon('heart'));
    memory.append(zoom,caption);
    const story=el('p','story-bit','When Olivia’s family came to pick her up, Oscar curled up beside her in the carrier to say goodbye. We brought him home a couple of days later.');
    const back=button('action back-to-kimi','Back to Kimi',()=>showCard(cats[1],kimi,trigger,scroll));
    back.prepend(icon('arrow'));
    const credits=disclosure('Sources & notes','book','records');
    credits.append(link('Portrait · '+olivia.photo.credit,olivia.photo.url,{cls:'source-credit',placement:'photo_credit'}),
      el('p','caveat','Jon and Robyn at QBK described Oscar as the more independent of the two kittens. The story and photo of their goodbye come from Kimi’s family.'));
    body.append(intro,memory,story,back,credits);
    showCard(olivia,article);
  }

  // Profiles are dialogs on every screen size. Opening and closing one
  // never changes layout, camera coordinates, or the set of displayed cats.
  let viewed=null,trailKey=null,trailIndex=null,locationKey=null;
  function address(push=false) {
    const qs=new URLSearchParams();
    if(trailKey)qs.set('trace',cats[trailKey].slug);
    if(trailIndex!==null)qs.set('route',String(trailIndex+1));
    if(viewed||locationKey)qs.set('cat',cats[viewed||locationKey].slug);
    if(viewed)qs.set('profile','1');
    if(directory.open){
      qs.set('view','all');
      for(const id of filters)if($(id).value&&$(id).value!=='any')qs.set(id,$(id).value);
    }
    if(origins.open)qs.set('view','wild');
    const hash=qs.size?'#'+qs:'';
    const next=location.href.split('#')[0]+hash;
    if(location.href!==next) {
      try{history[push?'pushState':'replaceState']({family:true},'',next);}
      catch{location.replace(next);}
    }
  }
  function choose(id) {
    const cat=cats[id];
    viewed=id;
    showCard(cat,profile(cat));
    address();
  }
  function showCard(cat,article,focus=$('dismiss'),scroll=0) {
    $('cat-profile').replaceChildren(article);
    $('sheet-title').replaceChildren(portrait(cat),el('span','',cat.name));
    if(!modal.open)modal.showModal();
    modal.scrollTop=scroll;
    $('sheet-bar').classList.toggle('pinned',modal.scrollTop>114);
    focus.focus({preventScroll:true});
    if(focus!==$('dismiss'))focus.scrollIntoView({block:'nearest',behavior:'instant'});
    announce(cat.name+'’s profile');
  }
  modal.addEventListener('scroll',()=>$('sheet-bar').classList.toggle('pinned',modal.scrollTop>114),{passive:true});
  function closePanel(dialog) {
    map.restoringFocus=true;
    if(dialog===modal)viewed=null;
    dialog.close();
    map.restoringFocus=false;
    address();
  }
  function closeAll() {
    for(const d of [photoDialog,modal,directory,origins]) if(d.open)closePanel(d);
  }
  for(const [d,btn] of [[modal,'dismiss'],[directory,'close-find'],[origins,'close-roots']]) {
    $(btn).onclick=()=>closePanel(d);
    d.addEventListener('cancel',e=>{
      e.preventDefault();
      const back=d===modal&&d.querySelector('.back-to-kimi');
      if(back)back.click();else closePanel(d);
    });
    d.addEventListener('click',e=>{
      if(d!==e.target)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel(d);
    });
  }

  const filters=['query','side','generation','collection'];
  for(const n of graph.order) {
    const c=n.cat;
    n.words=lower([c.name,c.full,...(c.aliases||[]),coats[c.coat]||'',species(c),c.wild?'ALC wild cat':'',c.millwood?'Jean Mill':'',c.born||'',c.titles||'',...(c.titles||'').split(' ').map(t=>titles[t]||'')].join(' '));
  }
  for(let i=1;i<=graph.height;i++) $('generation').add(new Option(generation(i),String(i)));
  function match(n,side,level,collection,tokens) {
    const c=n.cat;
    if(!tokens.every(token=>n.words.includes(token)))return false;
    if(collection==='leopard'&&!c.wild||collection==='millwood'&&!c.millwood)return false;
    if(collection==='photos'&&!c.photo||collection==='match'&&c.coat!==cats[1].coat)return false;
    if(['qbk','titles','wisdom'].includes(collection)&&!c[collection])return false;
    if(side==='both'&&!n.both)return false;
    if(!n.key||n.key===1)return level==='any'&&side==='any';
    return n.depths.some((levels,i)=>{
      if((side==='s'&&i===1)||(side==='d'&&i===0))return false;
      return level==='any'?levels.size:levels.has(Number(level));
    });
  }
  function resetFilters() {
    for(const id of filters)$(id).value=id==='query'?'':'any';
  }
  function clearFilters() {
    resetFilters();listCats();$('query').focus({preventScroll:true});
  }
  function listCats() {
    const [q,side,generationFilter,collection]=filters.map(id=>$(id).value);
    for(const id of filters.slice(1))$(id).classList.toggle('active',$(id).value!=='any');
    $('clear').hidden=!q&&filters.slice(1).every(id=>$(id).value==='any');
    const term=lower(q);
    const wildOnly=['wildcat','wildcats','leopardcat','leopardcats','asianleopardcat','asianleopardcats','alc','alcs'].includes(term);
    const tokens=wildOnly?[]:q.trim().split(/\s+/).map(lower);
    const results=graph.order.filter(n=>(!wildOnly||n.cat.wild)&&match(n,side,generationFilter,collection,tokens));
    // An exact nickname such as Tim should not be lost among longer words.
    const exact=term?results.filter(n=>[n.cat.name,n.cat.full,...(n.cat.aliases||[])].some(v=>lower(v)===term)):[];
    const matches=exact.length?exact:results;
    const score=c=>!q?0:lower(c.name)===lower(q)?-2:lower(c.name).startsWith(lower(q))?-1:0;
    const level=n=>generationFilter!=='any'?Number(generationFilter):
      side==='s'||side==='d'?Math.min(...n.depths[side==='s'?0:1]):n.depth;
    matches.sort((a,b)=>score(a.cat)-score(b.cat)||level(a)-level(b)||a.cat.name.localeCompare(b.cat.name));
    $('matches').textContent=plural(matches.length,'cat')+(generationFilter==='any'&&matches.length>1&&!q?' · grouped by nearest generation':'');
    const out=$('results');
    const fragment=document.createDocumentFragment();
    let current=-1;
    for(const n of matches) {
      const c=n.cat;
      if(!q&&current!==level(n)) {
        current=level(n);
        fragment.append(el('h2','group-title',generation(current)));
      }
      const row=button('result','',()=>choose(c.key));
      row.setAttribute('aria-haspopup','dialog');
      row.dataset.result=c.slug;
      const label=el('strong','',c.name);
      if(n.count>1)label.append(el('span','path-hint',plural(n.count,'path')));
      const text=el('span','result-info');
      text.append(label,el('span','registered',c.full+(c.wild?' · Leopard cat':'')));
      row.append(portrait(c),text,el('span','result-sex',sex(c)),icon('chev'));
      fragment.append(row);
    }
    if(!matches.length){
      const empty=el('div','no-results');
      empty.append(icon('search'),el('p','','No cats match those filters.'),button('action','Clear filters',clearFilters));
      fragment.append(empty);
    }
    out.replaceChildren(fragment);out.scrollTop=0;
    if(directory.open)address();
  }
  function search(state={}) {
    closeAll();
    resetFilters();
    for (const id of filters) {
      const v=state[id];
      if(v&&id==='query')$(id).value=v.slice(0,100);
      else if(v&&[...$(id).options].some(o=>o.value===v))$(id).value=v;
    }
    listCats();
    directory.showModal();
    $('query').focus({preventScroll:true});
    address();
  }
  $('find').onclick=()=>search();
  $('clear').onclick=clearFilters;
  $('filters').onsubmit=e=>{e.preventDefault();$('results').querySelector('.result')?.click();};
  $('query').oninput=listCats;
  $('query').onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();$('results').querySelector('.result')?.focus();}
  };
  for(const id of filters.slice(1))$(id).onchange=listCats;

  function openOrigins() {
    closeAll();
    origins.showModal();
    origins.scrollTop=0;
    address();
  }
  const wild=graph.order.filter(n=>n.cat.wild).sort((a,b)=>a.depth-b.depth||a.cat.name.localeCompare(b.cat.name));
  for(const n of wild) {
    const c=n.cat;
    const row=el('div','wild-row');
    const b=button('meet','',()=>choose(n.key));
    b.setAttribute('aria-haspopup','dialog');
    const title=el('span');
    title.append(el('strong','',c.name),el('span','wild-depth',steps(n.depth)+' back'));
    b.append(portrait(c),title);
    const follow=button('follow','',()=>trace(n.key),'tree');
    follow.setAttribute('aria-label','Trace '+c.name+' to Kimi');
    follow.title='Trace '+c.name+' to Kimi';
    row.append(b,follow);
    $(c.wild==='cross'?'crosses':'wild-parents').append(row);
  }
  const featured=button('feature-photo','',()=>choose(kabuki));
  featured.setAttribute('aria-label','Open Kabuki’s profile');
  featured.append(portrait(cats[kabuki]));
  $('kabuki-photo').append(featured);
  $('roots').onclick=openOrigins;
  $('trace-kabuki').onclick=$('kabuki').onclick=()=>trace(kabuki);
  $('nearest-trail').onclick=$('icon-trail').onclick=()=>trace(nearest.get(1).key);
  $('meet-praline').onclick=()=>choose(graph.bySlug.get('millwood-praline'));
  $('discover-millwood').onclick=()=>search({collection:'millwood'});
  for(const ref of ['ticaHistory','mill','album','lines'])$('history-links').append(link(...sources[ref],{placement:'family_history'}));
  for(const ref of ['alcs','heady5','nrr','bgCoo'])$('record-links').append(link(...sources[ref]));
  $('scope').textContent='The tree connects '+plural(entries.length,'cat')+' through '+plural(graph.edges.length,'parent link')+'. The longest branch spans '+plural(generations,'generation')+', counting Kimi as the first. The first seven generations of ancestors are complete. After that, some lines go farther back than others. We started with Kimi’s breeder slip and his parents’ pedigrees, then followed public records.';

  function routeFor(id,index) {
    if(index!==null) return [graph.route(id,index)];
    if(id===kabuki)return [trails.sunny,trails.heady];
    if(id===tim)return [trails.tim,trails.maisie];
    if(tab(id).both)return [graph.route(id,0,0),graph.route(id,0,1)];
    if(tab(id).count===2)return [graph.route(id,0),graph.route(id,1)];
    return [graph.route(id)];
  }
  function heading(id,desc) {
    hideNote();
    $('full-tree').hidden=!id;$('menu').hidden=!!id;
    $('heading').textContent=id?'Kimi to '+cats[id].name:'Kimi’s family tree';
    $('intro').hidden=!!id;$('trace-intro').hidden=!id;
    document.body.classList.toggle('in-trace',!!id);
    if(id) {
      const p=$('trace-intro');
      const open=button('text-link','Meet '+cats[id].name,()=>choose(id));
      p.replaceChildren(document.createTextNode(desc+' '),open);
    }
  }
  function trace(id,index=null,save=true) {
    const n=tab(id);
    if(!n||n.key===1)return;
    if(index!==null&&(!Number.isInteger(index)||index<0||index>=n.count))index=null;
    const paths=routeFor(id,index);
    closeAll();
    trailKey=id;trailIndex=index;locationKey=null;
    let desc;
    if(index!==null)desc='Path '+count(index+1)+' of '+count(n.count)+' · '+steps(paths[0].length-1)+' back.';
    else if(id===kabuki)desc='Two of '+count(n.count)+' recorded paths. Sunny’s and Kiki Dee’s lines meet at Cubby Coo.';
    else if(id===nearest.get(1).key)desc='Kimi’s closest Asian leopard cat ancestor is '+n.depth+' generations back through his grandfather Bravo.';
    else if(id===tim)desc='Patty and Maisie were half-sisters. Both were grandmothers of Patience.';
    else if(paths.length===2&&n.both)desc='One route through Sunny and one through Kiki Dee.';
    else if(paths.length===2)desc='Both paths to the same ancestor.';
    else desc=(n.count>1?'The shortest of '+count(n.count)+' paths · ':'')+steps(n.depth)+' back through '+cats[paths[0][1]].name+'.';
    heading(id,desc);
    map.project(paths);
    if(save)address(true);
    announce('Tracing '+n.cat.name+'. '+desc);
  }
  function fullTree(save=true) {
    closeAll();
    trailKey=null;trailIndex=null;locationKey=null;
    heading(null);
    if(map.trails)map.project(null);
    if(save) address();
    announce('Showing the full tree.');
  }
  function reset() {
    if(map.trails)fullTree(false);
    locationKey=null;
    map.selection=null;
    map.highlight(null);
    map.rove(1);
    map.home();
    address();
    announce('Back to Kimi.');
  }
  function locate(id,save=true) {
    fullTree(false);
    locationKey=id===1?null:id;
    if(id===1)reset();
    else {map.locate(id);announce('Showing '+cats[id].name+' in the full tree.');}
    if(save)address();
  }
  $('explorer').hidden=false;
  const map=new FamilyMap({graph,makeNode,select:choose,reset,reduce});
  $('full-tree').onclick=()=>fullTree();
  function loadAddress() {
    const params=Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
    const pick=graph.bySlug.get(params.cat);
    const focus=graph.bySlug.get(params.trace);
    closeAll();
    if(focus) trace(focus,params.route?Number(params.route)-1:null,false);
    else if(pick&&params.profile!=='1')locate(pick,false);
    else {fullTree(false);map.highlight(null);map.selection=null;map.rove(1);map.home(false);}
    if(params.view==='all')search(params);
    if(params.view==='wild')openOrigins();
    if(pick&&params.profile==='1') choose(pick);
    address();
  }
  if(location.hash)loadAddress();
  window.addEventListener('popstate',loadAddress);
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
    if(e.key==='/'){e.preventDefault();search();}
    if(e.key==='Escape'){if(map.trails)fullTree();else if(map.selection){map.selection=null;map.highlight(null);locationKey=null;address();}}
  });
})();
