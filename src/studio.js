import { $ } from './shared/core.js';

const paths={
 assets:'M2 6V4h8l3 3h9v13H2Z M2 10h20',
 playback:'M4 3h16v18H4z M10 8l6 4-6 4Z',
 camera:'M3 6h12v12H3z M15 10l6-3v10l-6-3',
 display:'M2 4h20v13H2Z M8 21h8 M12 17v4',
 environment:'M2 20l7-12 5 8 3-5 5 9Z M16 6a2 2 0 1 1 0 .01',
 metrics:'M4 19v-6 M10 19V5 M16 19V9 M22 19V3',
 export:'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4 M7 5h4v4H7z M13 15h4v4h-4z',
 wardrobe:'M8 3Q12 9 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
 vehicle:'M4 10l2-6h12l2 6 M3 10h18v8H3z M6 14h2m8 0h2M5 18v2m14-2v2',
 more:'M4 12h1m6 0h1m6 0h1',
 focus:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',
 fit:'M3 8V3h5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M8 8h8v8H8Z',
 rotate:'M5 7a10 6 0 1 1-2 8 M5 3v5H1',
 restart:'M4 10a8 8 0 1 1 1 6 M4 4v6h6',
 photo:'M3 7h5l2-3h4l2 3h5v13H3Z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 cube:'M12 2l9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5 M12 12v10',
 play:'M6 4l13 8-13 8Z',pause:'M6 5h4v14H6z M14 5h4v14h-4z'
};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>';
const prefix='3d-model-studio.';
export function saved(key){
 try{return localStorage.getItem(prefix+key)}catch{return null}
}
function save(key,value){
 try{localStorage.setItem(prefix+key,value)}catch{}
}
export function playing(paused){
 const button=$('play');
 button.title=paused?'Play':'Pause';
 button.setAttribute('aria-label',button.title);
 button.innerHTML=icon(paused?'play':'pause');
}

export function studio(groups){
 document.querySelector('header img').src=document.querySelector('link[rel=icon]').href;
 for(const node of document.querySelectorAll('[data-icon]')){
  node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon));
  if(node.title)node.setAttribute('aria-label',node.title);
 }
 function preferences(){
  document.body.classList.toggle('compact',$('compact').checked);
  document.body.classList.toggle('light',$('theme').value==='Light');
  $('quick').hidden=!$('shortcuts').checked;
 }
 for(const id of ['quality','shadows','wire','bones','env','grid','background','light','theme','compact','shortcuts']){
  const el=$(id), value=saved(id), toggle=el.type==='checkbox';
  if(value!==null){
   if(toggle)el.checked=value==='true';
   else if(!el.options||Array.from(el.options).some(o=>o.value===value))el.value=value;
  }
  el.addEventListener('change',()=>{
   save(id,toggle?el.checked:el.value);
   preferences();
  });
 }
 preferences();

 let open;
 const buttons={};
 function close(){
  if(!open)return;
  $(open).hidden=true;
  buttons[open].setAttribute('aria-expanded','false');
  open=null;
 }
 function show(id,anchor=buttons[id]){
  const same=open===id;
  close();
  if(same)return;
  open=id;
  buttons[id].setAttribute('aria-expanded','true');
  const panel=$(id);
  panel.hidden=false;
  panel.style.left=Math.max(8,Math.min(anchor.getBoundingClientRect().left,innerWidth-panel.offsetWidth-8))+'px';
  if(id==='assets'){
   $('search').value='';
   filter();
   if(matchMedia('(pointer:fine)').matches)$('search').focus();
  }
 }
 const mobile=matchMedia('(max-width:760px)');
 for(const panel of document.querySelectorAll('section')){
  const id=panel.id, name=panel.querySelector('h2').firstChild.textContent.trim();
  const button=buttons[id]=document.createElement('button');
  button.title=name;
  button.setAttribute('aria-label',name);
  button.setAttribute('aria-controls',id);
  button.setAttribute('aria-expanded','false');
  button.innerHTML=icon(id)+'<span>'+name+'</span>';
  button.onclick=()=>show(id);
 }
 function layout(){
  close();
  for(const [id,b] of Object.entries(buttons)){
   const extra=mobile.matches&&!['assets','playback','camera','more'].includes(id);
   $(extra?'extra':'tools').append(b);
  }
  buttons.more.hidden=!mobile.matches;
 }
 layout();
 mobile.addEventListener('change',layout);
 window.addEventListener('resize',()=>{
  if(!mobile.matches)close();
 });
 $('views').addEventListener('click',e=>{
  if(e.target.closest('button'))close();
 });
 $('inspect').addEventListener('click',close);
 document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('section,#tools button,#motion,#rate,#angle'))close();
 });
 function clean(on){
  close();
  document.body.classList.toggle('clean',on);
  $('clean').title=on?'Show interface':'Presentation mode';
  $('clean').setAttribute('aria-label',$('clean').title);
 }
 $('clean').onclick=()=>clean(!document.body.classList.contains('clean'));
 $('present').onclick=()=>clean(true);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(open)buttons[open].focus();
   clean(false);
  }
 });
 $('angle').onclick=()=>show('camera',$('angle'));
 $('motion').onclick=$('rate').onclick=()=>show('playback',$('dock'));
 $('restart').onclick=()=>$('reset').click();
 $('play').onclick=()=>$('pause').click();
 $('turn').onclick=()=>$('rotate').click();

 const expanded=new Set((saved('folders')||'').split('|').filter(Boolean));
 const folders=new Map(),items=new Map();
 function remember(){save('folders',[...expanded].join('|'))}
 for(const [category,group] of groups){
  const folder=document.createElement('details');
  folders.set(category,folder);
  const summary=document.createElement('summary');
  summary.innerHTML=icon('assets');
  summary.append(category);
  folder.append(summary);
  folder.open=expanded.has(category);
  folder.ontoggle=()=>{
   if($('search').value.trim())return;
   if(folder.open)expanded.add(category);
   else expanded.delete(category);
   remember();
  };
  for(const option of group.children){
   const item=document.createElement('button');
   items.set(option.value,item);
   item.textContent=option.textContent;
   item.onclick=()=>{
    close();
    $('model').value=option.value;
    $('model').onchange();
   };
   folder.append(item);
  }
  $('tree').append(folder);
 }
 function filter(){
  const q=$('search').value.trim().toLowerCase();
  let n=0;
  for(const [category,folder] of folders){
   let matches=0;
   for(const item of folder.querySelectorAll('button')){
    item.hidden=!(category+' '+item.textContent).toLowerCase().includes(q);
    if(!item.hidden)matches++;
   }
   folder.hidden=!matches;
   folder.open=q?!!matches:expanded.has(category);
   n+=matches;
  }
  $('count').textContent=q?n+' of '+items.size:items.size+' models';
 }
 $('search').oninput=filter;
 return (key,cfg,model)=>{
  save('model',key);
  expanded.add(cfg.category);
  remember();
  folders.get(cfg.category).open=true;
  for(const [id,item] of items)item.classList.toggle('active',id===key);
  $('assetName').innerHTML=icon('cube');
  $('assetName').append(cfg.name);
  $('category').textContent=cfg.category;
  $('preset').innerHTML=icon('display')+$('quality').value;
  buttons.wardrobe.hidden=!model.outfits;
  buttons.vehicle.hidden=!model.vehicle;
  buttons.playback.hidden=$('transport').hidden=!cfg.actions.length;
  $('autoRow').hidden=!cfg.auto?.length;
  $('bones').parentElement.hidden=!model.bones?.length;
  if(open&&buttons[open].hidden)close();
 };
}
