'use strict';
const q=(sel,root=document)=>root.querySelector(sel);
const all=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
const menu=q('.toggle'), bar=q('.bar');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  bar.classList.toggle('open',open);
}
menu.addEventListener('click',()=>toggleMenu(!bar.classList.contains('open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){toggleMenu(false);menu.focus()}});
bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))toggleMenu(false)});
const viewer=q('#viewer'), pics=all('.pic'), big=q('#large');
let index=0;
function showPhoto(i) {
 index=(i+pics.length)%pics.length;
 const img=q('img',pics[index]);
 big.src=img.src; big.alt=img.alt;
 q('#counter').textContent=(index+1)+' / '+pics.length;
}
pics.forEach((p,i)=>p.addEventListener('click',()=>{showPhoto(i);viewer.showModal();document.body.classList.add('locked')}));
q('#prev').onclick=()=>showPhoto(index-1);
q('#next').onclick=()=>showPhoto(index+1);
q('.close').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
viewer.addEventListener('close',()=>document.body.classList.remove('locked'));
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showPhoto(index+1);if(e.key==='ArrowLeft')showPhoto(index-1)});
let downX;
big.addEventListener('touchstart',e=>downX=e.touches[0].clientX,{passive:true});
big.addEventListener('touchend',e=>{const delta=downX-e.changedTouches[0].clientX;if(Math.abs(delta)>50)showPhoto(index+Math.sign(delta))});
function chat(message){
 const url=document.body.dataset.wa+'?text='+encodeURIComponent('Здравствуйте! '+message);
 window.open(url,'_blank','noopener,noreferrer');
}
function money(n){return new Intl.NumberFormat('ru-RU').format(n)+' ₽'}

const day=q('#date'),time=q('#time'),rental=q('#rental');
const dt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'});
day.min=dt.format(new Date());
function updateRate(){
 const sunbed=rental.selectedIndex===2;
 time.closest('label').hidden=sunbed;
 time.disabled=sunbed;
 const localTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'}).format(new Date());
 time.setCustomValidity(!sunbed&&day.value===dt.format(new Date())&&time.value<=localTime?'Выберите будущее время или другой день.':'');
 if(sunbed&&!day.value){q('#rate').textContent='700 или 1 000 ₽ / день';return}
 const weekend=[0,6].includes(new Date(day.value+'T12:00:00').getDay());
 const price=[700,3000,weekend?1000:700][rental.selectedIndex];
 q('#rate').textContent=money(price)+(sunbed?' / день':' / час');
}
rental.onchange=day.oninput=time.oninput=updateRate;updateRate();
q('#visit form').onsubmit=e=>{
 e.preventDefault();
 const moment=day.value.split('-').reverse().join('.')+(time.disabled?'':' в '+time.value);
 chat('Меня интересует '+rental.value.toLowerCase().replace('sup','SUP')+' на '+moment+'. Подскажите, пожалуйста, есть ли места?');
};
