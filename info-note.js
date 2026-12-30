// One disclosure per page. Hover or focus to preview it, click or tap to keep it open.
const infoNote = (() => {
  'use strict';
  const info=document.querySelector('.info-toggle');
  const note=document.getElementById(info.getAttribute('aria-controls'));
  note.hidden=true;
  note.classList.add('info-note');
  info.hidden=false;
  let pinned=false,leaveTimer;
  function hideNote() {
    clearTimeout(leaveTimer);
    pinned=false;
    note.hidden=true;
    info.setAttribute('aria-expanded','false');
  }
  function positionNote() {
    if(note.hidden)return;
    const rect=info.getBoundingClientRect(),pad=16;
    if(!rect.width||rect.bottom<0||rect.top>innerHeight)return hideNote();
    const x=rect.left+(rect.width-note.offsetWidth)/2;
    const bottom=innerHeight-note.offsetHeight-pad;
    const above=rect.top-note.offsetHeight-5,below=rect.bottom+5;
    const preferAbove=info.dataset.placement==='above'&&above>=pad;
    const y=preferAbove||below>bottom?above:below;
    note.style.left=Math.max(pad,Math.min(x,innerWidth-note.offsetWidth-pad))+'px';
    note.style.top=Math.max(pad,Math.min(y,bottom))+'px';
  }
  function showNote() {
    clearTimeout(leaveTimer);
    note.hidden=false;
    info.setAttribute('aria-expanded','true');
    positionNote();
  }
  info.addEventListener('focus',()=>{if(info.matches(':focus-visible'))showNote();});
  info.addEventListener('click',()=>{
    if(pinned)return hideNote();
    pinned=true;
    showNote();
  });
  for(const part of [info,note]) {
    part.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showNote();});
    part.addEventListener('pointerleave',e=>{
      if(e.pointerType==='mouse'&&!pinned&&!note.contains(document.activeElement)&&!info.matches(':focus-visible'))
        leaveTimer=setTimeout(hideNote,200);
    });
  }
  function dismissOutside(event) {
    if(!note.hidden&&!info.contains(event.target)&&!note.contains(event.target))hideNote();
  }
  document.addEventListener('pointerdown',dismissOutside,true);
  document.addEventListener('focusin',dismissOutside);
  window.addEventListener('keydown',e=>{
    if(note.hidden||e.key!=='Escape')return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(note.contains(document.activeElement))info.focus({preventScroll:true});
    hideNote();
  },true);
  window.addEventListener('resize',positionNote);
  window.addEventListener('scroll',positionNote,{passive:true});
  return {note, hideNote, positionNote};
})();
