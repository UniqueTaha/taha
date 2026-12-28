/* Persistent Gaming / Pastel Liquid Glass theme switch. */
(function(){'use strict';var KEY='ut-theme',root=document.documentElement;
function read(){try{return localStorage.getItem(KEY)==='pastel'?'pastel':'gaming'}catch(e){return'gaming'}}
function apply(v){var p=v==='pastel';root.classList.toggle('theme-pastel',p);root.dataset.theme=p?'pastel':'gaming'}
apply(read());
function mount(){if(document.querySelector('.ut-theme-switch'))return;var b=document.createElement('button');b.type='button';b.className='ut-theme-switch';b.setAttribute('aria-label','Change website theme');
b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42"/><circle cx="12" cy="12" r="4.2"/></svg><span class="ut-theme-name"></span>';
function label(){var p=root.classList.contains('theme-pastel');b.querySelector('.ut-theme-name').textContent=root.lang==='en'?(p?'Pastel theme':'Gaming theme'):(p?'تم پاستیلی':'تم گیمینگ');b.setAttribute('aria-pressed',p?'true':'false');b.title=root.lang==='en'?'Switch website theme':'تغییر تم سایت'}
b.addEventListener('click',function(){var n=root.classList.contains('theme-pastel')?'gaming':'pastel';apply(n);try{localStorage.setItem(KEY,n)}catch(e){}label()});label();document.body.appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();