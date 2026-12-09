(function(){var D=window.DATA,R=document.body.dataset.root,$=function(s){return document.querySelector(s)};
var b=$('.burger'),m=$('.menu');if(b&&m){var sh=document.createElement('div');sh.className='menu-shade';document.body.appendChild(sh);var setO=function(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.classList.toggle('menu-open',o)};b.onclick=function(){setO(!m.classList.contains('open'))};sh.onclick=function(){setO(false)};document.addEventListener('keydown',function(e){if(e.key==='Escape')setO(false)})};
document.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.origin===location.origin&&!a.hash&&!e.ctrlKey&&a.target!=='_blank'){e.preventDefault();document.body.classList.add('out');setTimeout(function(){location=a.href},180)}});
window.addEventListener('pageshow',function(){document.body.classList.remove('out')});
var L=$('#letters');if(L){D.letters.forEach(function(x){var t=document.createElement('button');t.innerHTML=x[0]+'<small>'+x[1]+'</small>';t.onclick=function(){document.querySelectorAll('.letters .on').forEach(function(o){o.classList.remove('on')});t.classList.add('on');var s=$('#lsel');if(s)s.textContent='Letter '+x[0]+' is written "'+x[1]+'" in Roman script.'};L.appendChild(t)})}
var q=$('#dq');if(q){var W=$('#words'),r=function(){var v=q.value.toLowerCase();W.innerHTML=D.words.filter(function(w){return w.join(' ').toLowerCase().indexOf(v)>-1}).map(function(w){return '<div class="w"><div><b>'+w[0]+'</b> <span>'+w[1]+'</span>'+(w[3]?'<span class="cat">'+w[3]+'</span>':'')+'</div><div class="bani">'+w[2]+'</div></div>'}).join('')||'<p class="note">No match. Try another spelling.</p>'};q.oninput=r;r()}
var G=$('#gal');if(G)G.innerHTML=D.gallery.map(function(g){return '<figure><img loading="lazy" src="'+D.img[g[0]]+'" alt="'+g[1]+'"><figcaption>'+g[1]+(g[2]?' · '+g[2]:'')+'</figcaption></figure>'}).join('');
var N=$('#news');if(N)N.innerHTML=D.news.length?D.news.map(function(n){return '<a class="w" href="'+R+n.u+'"><div><b>'+n.t+'</b></div><span>'+n.d+'</span></a>'}).join(''):'<p class="note">No published updates yet. Add items to news in assets/data/data.js.</p>';
var S=$('#sq');if(S){var O=$('#sres'),f=function(){var v=S.value.toLowerCase();O.innerHTML=D.pages.filter(function(p){return (p.t+p.d).toLowerCase().indexOf(v)>-1}).map(function(p){return '<a class="w" href="'+R+p.u+'"><b>'+p.t+'</b><span>'+p.d.slice(0,60)+'</span></a>'}).join('')};S.oninput=f;f()}
var F=$('#cf');if(F)F.onsubmit=function(e){e.preventDefault();var d=new FormData(F);var note=F.querySelector('.note');if(note){note.textContent='Thank you! Your email app is opening with your message ready — just press Send there. Johar!';note.style.color='var(--g2,#2f6b5d)';note.style.fontWeight='600'}location='mailto:mundarisamaj@outlook.com?subject='+encodeURIComponent('Contribution: '+d.get('t'))+'&body='+encodeURIComponent('From: '+d.get('n')+'\n\n'+d.get('m'))};
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.sec .card,.band .wrap').forEach(function(el){el.classList.add('rv');io.observe(el)})})();

(function(){var t=document.querySelector('.top');if(!t)return;var ly=window.scrollY;function f(){var y=window.scrollY;t.classList.toggle('scrolled',y>30);if(y>140&&y>ly+4)t.classList.add('hide');else if(y<ly-4||y<=140)t.classList.remove('hide');ly=y}addEventListener('scroll',f,{passive:true});f()})();/*hdrScroll*/

/* ==== PDF reader fullscreen (v80) ==== */
(function(){
  function exitFs(box){
    if (box) box.classList.remove('fson');
    document.body.classList.remove('noscroll');
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){});
  }
  function toggleFs(box){
    if (box.classList.contains('fson') || document.fullscreenElement === box) { exitFs(box); return; }
    box.classList.add('fson'); document.body.classList.add('noscroll');
    if (box.requestFullscreen) box.requestFullscreen().catch(function(){});
  }
  document.addEventListener('click', function(e){
    var fb = e.target.closest ? e.target.closest('.fsbtn') : null;
    var fc = e.target.closest ? e.target.closest('.fsclose') : null;
    if (fb) { var b1 = fb.closest('.pdfbox'); if (b1) toggleFs(b1); }
    if (fc) { var b2 = fc.closest('.pdfbox'); if (b2) exitFs(b2); }
  });
  document.addEventListener('fullscreenchange', function(){
    if (!document.fullscreenElement) {
      document.querySelectorAll('.pdfbox.fson').forEach(function(b){ b.classList.remove('fson'); });
      document.body.classList.remove('noscroll');
    }
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape') document.querySelectorAll('.pdfbox.fson').forEach(function(b){ exitFs(b); });
  });
})();

/* ==== FOOTER v81.2: accordion columns (all screens) ==== */
(function(){
  document.addEventListener('click', function(e){
    var h = e.target.closest ? e.target.closest('.fcol h5') : null;
    if (!h) return;
    var col = h.closest('.fcol');
    if (col) col.classList.toggle('open');
  });
})();

/* Reader accounts: the shared account script (sign-in popup, My Account menu entry). */
(function(){if(window.MSAccount)return;var t=document.querySelector('script[src*="assets/js/main.js"]');if(!t)return;var s=document.createElement('script');s.src=t.getAttribute('src').replace(/main\.js(\?.*)?$/,'account.js');document.head.appendChild(s)})();

/* Scroll reveal (v102): sections and cards ease in as they arrive. */
(function(){if(window.__MSMotion)return;window.__MSMotion=1;
if(!("IntersectionObserver" in window))return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
function init(){
 var els=document.querySelectorAll("section,.card,.collection,.feature,figure,.story");
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
 var n=0;els.forEach(function(el){
  if(el.closest("header,footer,nav")||el.closest(".vwatch"))return;
  el.classList.add("rv");el.style.transitionDelay=Math.min(n++%4,3)*70+"ms";io.observe(el);});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
