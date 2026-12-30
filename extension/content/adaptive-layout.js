import { choosePresentation } from './presentation.js';
const styles=new WeakMap(),groups=new WeakMap();
const signature=el=>el?el.localName+'.'+[...el.classList].filter(x=>!x.startsWith('dl-')).sort().join('.'):'';
export function prepareLayout(u) {
  const h=u.host,p=h.parentElement || h.getRootNode().host;
  u.layoutBefore=[h,p].filter(Boolean).map(el=>({el,height:el.getBoundingClientRect().height}));
  const key=[signature(h),signature(p),signature(p?.parentElement),u.presentation].join('|');
  let map=groups.get(p);if(!map) groups.set(p,map=new Map());
  let g=map.get(key);if(!g) map.set(key,g=new Set());g.add(u);u.layoutGroup=g;u.layoutMap=map;u.layoutKey=key;
}
// True when el's nowrap comes from (or sits inside) a nowrap table cell, as opposed to a clipped
// headline that merely lives in a table-based page layout.
function nowrapCell(el,cs) {
  if(cs.whiteSpace!=='nowrap') return false;
  if(cs.display==='table-cell') return true;
  const cell=el.closest('td,th');
  return !!cell&&getComputedStyle(cell).whiteSpace==='nowrap';
}
// Keep the exact original attribute unless the page changed it. In that case
// release just the declarations that still belong to us.
function override(el,props) {
  const s=el.style,original=el.getAttribute('style');
  const entries=Object.entries(props).map(([k,v])=>[k,v,s.getPropertyValue(k),s.getPropertyPriority(k)]);
  for(const [k,v] of entries) s.setProperty(k,v,'important');
  return {original,props:entries,written:el.getAttribute('style')};
}
function undo(el,r) {
  if(!r) return;
  if(!r.changed&&el.getAttribute('style')===r.written) {
    if(r.original===null) el.removeAttribute('style');else el.setAttribute('style',r.original);
  } else for(const [k,v,old,priority] of r.props) {
    if(el.style.getPropertyValue(k)===v&&el.style.getPropertyPriority(k)==='important')
      el.style.setProperty(k,old,priority);
  }
}
function free(el,u,cs) {
  const existing=styles.get(el);
  if(existing) {
    existing.owners.add(u);(u.layoutStyles||=new Set()).add(el);
    if(el.getAttribute('style')!==existing.written){existing.changed=true;for(const p of existing.props)if(el.style.getPropertyValue(p[0])!==p[1]){p[2]=el.style.getPropertyValue(p[0]);p[3]=el.style.getPropertyPriority(p[0]);}}
    for(const [k,v]of existing.props)el.style.setProperty(k,v,'important');existing.written=el.getAttribute('style');return;
  }
  const props={},full=!u.layoutFacts?.interactive||u.layoutFacts.title;
  // Table cells grow with their content, so a cell's nowrap is the author's layout, not clipping.
  // Releasing it, or letting words break anywhere, drops the cell's min-content width to one
  // character and a width=100% sibling squeezes it into a vertical column (classic forum pagers).
  const cell=cs.display==='table-cell'||!!el.closest('td,th'),keep=cell&&nowrapCell(el,cs);
  if(full&&cs.minWidth==='auto') props['min-width']='0';
  if(full&&el===u.host) props['overflow-wrap']=cell?'break-word':'anywhere';
  // Preserve author line breaks even when a reader shares the headline layout policy.
  if(full&&!keep&&u.layoutFacts?.title&&!['pre-wrap','pre-line','break-spaces'].includes(cs.whiteSpace)) props['white-space']='normal';
  if(full&&(/hidden|clip/.test(cs.overflowX)||/hidden|clip/.test(cs.overflowY))) {props.overflow='visible';props['overflow-x']='visible';props['overflow-y']='visible';}
  if(cs.webkitLineClamp&&cs.webkitLineClamp!=='none') props['-webkit-line-clamp']='unset';
  if(cs.display.includes('webkit')) props.display='block';
  const height=el.computedStyleMap?.().get('height')?.toString()||el.style.height;
  if(height&&height!=='auto') props.height='auto';
  if(cs.maxHeight!=='none') props['max-height']='none';
  if(full&&!keep&&cs.whiteSpace==='nowrap') props['white-space']='normal';
  if(!Object.keys(props).length) return;
  styles.set(el,{...override(el,props),owners:new Set([u])});
  (u.layoutStyles||=new Set()).add(el);
}
export function fitLayout(u,apply) {
  if(u.layoutFacts?.metadata) {
    if(u.tEl&&u.host.getBoundingClientRect().height>(u.layoutBefore?.[0]?.height||Infinity)*1.5) u.tEl.style.display='block';
    return;
  }
  const facts=u.layoutFacts||{},eligible=choosePresentation({...facts,measuredFailure:true})==='replace';
  if(eligible) {
    const failed=u.layoutBefore?.some(({el,height})=>{
      const cs=getComputedStyle(el),r=el.getBoundingClientRect(),line=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;
      return el.scrollWidth>el.clientWidth+2&&el.clientWidth>0 || el.scrollHeight>el.clientHeight+2&&/hidden|clip/.test(cs.overflowY) ||
        r.right>innerWidth+2 || r.height>height+line*.6;
    });
    if(failed && [...u.layoutGroup].every(x=>choosePresentation({...x.layoutFacts,measuredFailure:true})==='replace')) {
      for(const x of u.layoutGroup) {x.presentation='replace';if(x.tEl) {x.tEl.dataset.dlPresentation='replace';apply(x);}}
    }
  } else {
    // A nowrap table cell sizes itself to one line; give the translation that line too.
    if(u.tEl) u.tEl.style.whiteSpace=nowrapCell(u.host,getComputedStyle(u.host))?'nowrap':'';
    // Headlines and prose keep both languages. Release clipping locally and in enclosing cards.
    for(let el=u.host,n=0;el&&el!==u.host.ownerDocument.body&&n<8;el=el.parentElement,n++) {
      if(el!==u.host&&el.matches('main,article,nav,header,[role="navigation"]')) break;
      // Expand a clipped row, never its scrollport or the layout surrounding it.
      // The first few translations may arrive before the pane actually overflows.
      const cs=getComputedStyle(el);
      if(/auto|scroll/.test(cs.overflowY)) break;
      free(el,u,cs);
    }
  }
}
export function releaseLayout(u) {
  u.layoutGroup?.delete(u);
  if(!u.layoutGroup?.size) u.layoutMap?.delete(u.layoutKey);
  u.layoutGroup=null;
  if(u.presentation==='replace') u.presentation='inline';
  for(const el of u.layoutStyles||[]) {
    const r=styles.get(el);r?.owners.delete(u);
    if(r&&!r.owners.size) {
      undo(el,r);
      styles.delete(el);
    }
  }
  u.layoutStyles=null;
}

// A reader may size the message frame once and scroll only the outer pane.
// Bilingual lines then push later paragraphs outside both view and lazy discovery.
export function fitMessageFrame(frame,doc,write) {
  const body=doc.body,win=doc.defaultView;
  let pending=0,saved,initial,width,height;
  function restore() {
    undo(frame,saved);
    saved=null;
  }
  function fit() {
    pending=0;
    if(frame.contentDocument!==doc || doc.body!==body || frame.scrolling.toLowerCase()!=='no' ||
        !body.querySelector('dl-t[data-dl-state=done]')) return write(restore);
    // Measure before undoing anything: a layout read at the original frame
    // height would clamp the outer scroll position and jump back up the letter.
    const view=win.innerHeight,rect=body.getBoundingClientRect();
    const bottom=Math.ceil(Math.max(rect.bottom,rect.top+body.clientTop+body.scrollHeight)+win.scrollY);
    const scroll=doc.documentElement.scrollHeight;
    const need=Math.max(bottom,scroll>view?scroll:0);
    if(!saved) initial=view;
    const cs=getComputedStyle(frame),props={};
    if(need>initial) props['min-height']=need+(cs.boxSizing==='border-box'?frame.offsetHeight-view:0)+'px';
    // A scrollbar can leave a fixed-width frame one gutter too wide. Only
    // reclaim blank space. Wide tables and images still need the outer scroll.
    const gap=frame.offsetWidth-frame.parentElement?.clientWidth;
    if(gap>=0 && gap<=20 && Math.max(rect.right,rect.left+body.scrollWidth)+win.scrollX+gap<=win.innerWidth+1 &&
        (cs.maxWidth==='none'||saved?.limited) && (gap||saved?.limited)) props['max-width']='100%';
    const count=Object.keys(props).length;
    if(!count) return write(restore);
    if(saved?.props.length===count && saved.props.every(([k,v])=>props[k]===v&&frame.style.getPropertyValue(k)===v)) return;
    write(()=>{
      restore();
      saved=override(frame,props);
      saved.limited=!!props['max-width'];
    });
  }
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(fit);};
  // Don't feed a height-only viewport resize back into a 100vh body.
  const resize=new ResizeObserver(()=>{
    if(frame.contentDocument!==doc) return;
    if(width!==win.innerWidth || height===win.innerHeight) schedule();
    width=win.innerWidth;
    height=win.innerHeight;
  });
  resize.observe(frame);
  resize.observe(body);
  // A fixed-height body can gain content without changing its own box.
  const changes=new MutationObserver(schedule);
  changes.observe(body,{childList:true,subtree:true});
  return ()=>{
    resize.disconnect();
    changes.disconnect();
    cancelAnimationFrame(pending);
    write(restore);
  };
}
