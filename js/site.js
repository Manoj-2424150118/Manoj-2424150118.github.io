(function(){
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Mobile menu */
  var toggle=document.getElementById('menuToggle'), links=document.getElementById('navlinks');
  if(toggle&&links){
    toggle.addEventListener('click',function(){
      var open=links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open?'true':'false');
    });
    links.addEventListener('click',function(e){ var a=e.target.closest?e.target.closest('a'):null; if(a){ links.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); var id=a.getAttribute('href'); if(id&&id.charAt(0)==='#'){ var tg=document.querySelector(id); if(tg){ if(!tg.hasAttribute('tabindex')) tg.setAttribute('tabindex','-1'); tg.focus({preventScroll:true}); } } }});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&links.classList.contains('open')){ links.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); toggle.focus(); }
    });
    var navEl=toggle.closest('nav');
    if(navEl){ navEl.addEventListener('focusout',function(e){ if(links.classList.contains('open')&&e.relatedTarget&&!navEl.contains(e.relatedTarget)){ links.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); } }); }
  }

  /* Footer year */
  var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();

  /* Copy email */
  var copyBtn=document.getElementById('copyEmail'), toast=document.getElementById('toast');
  if(copyBtn){
    copyBtn.addEventListener('click',function(){
      var email='sharmamanojkumar697@gmail.com';
      var toastTimer=null; function show(msg){ if(toast){ toast.textContent=msg; toast.classList.add('show'); if(toastTimer) clearTimeout(toastTimer); toastTimer=setTimeout(function(){toast.classList.remove('show')},4000);} }
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(email).then(function(){show('Email copied: '+email)},function(){show(email)});
      } else { show(email); }
    });
  }

  /* Scroll progress bar, nav shadow, back-to-top visibility */
  var nav=document.querySelector('nav');
  var bar=document.getElementById('scrollProgress');
  var toTop=document.getElementById('toTop');
  var ticking=false;
  var scrollDenom=0; function measureScroll(){ var h=document.documentElement.scrollHeight-window.innerHeight; scrollDenom=h>0?h:0; } measureScroll(); window.addEventListener('resize',measureScroll); function onScroll(){
    var st=window.scrollY||document.documentElement.scrollTop;
    if(bar){ bar.style.transform='scaleX('+(scrollDenom>0?(st/scrollDenom):0)+')'; }
    if(nav){ nav.classList.toggle('scrolled', st>8); }
    if(toTop){ toTop.classList.toggle('show', st>600); }
    ticking=false;
  }
  window.addEventListener('scroll',function(){
    if(!ticking){ ticking=true; window.requestAnimationFrame(onScroll); }
  },{passive:true});
  onScroll();
  if(toTop){
    toTop.addEventListener('click',function(){
      window.scrollTo({top:0,behavior:rm.matches?'auto':'smooth'});
    });
  }

  /* Scrollspy: mark the nav link for the section in view */
  var spyLinks=document.querySelectorAll('.navlinks a[href^="#"]');
  if(spyLinks.length&&'IntersectionObserver' in window){
    var byId={};
    spyLinks.forEach(function(a){ byId[a.getAttribute('href').slice(1)]=a; });
    var spy=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          spyLinks.forEach(function(a){ a.classList.remove('active'); a.removeAttribute('aria-current'); });
          var link=byId[en.target.id];
          if(link){ link.classList.add('active'); link.setAttribute('aria-current','location'); }
        }
      });
    },{rootMargin:'-40% 0px -55% 0px'});
    Object.keys(byId).forEach(function(id){
      var s=document.getElementById(id);
      if(s) spy.observe(s);
    });
  }

  /* Rotating focus line in the hero (static text remains without JS).
     Crossfade only — no type/delete fragments; re-checks reduced
     motion every cycle and pauses off-screen or in a hidden tab. */
  var rot=document.getElementById('roleRotator');
  if(rot){
    var phrases=['SOC Analysis','Vulnerability Assessment','Threat Intelligence','DevSecOps','AI Security','Secure Software Development'];
    var pi=0, heroVisible=true;
    var heroEl=document.querySelector('header');
    if('IntersectionObserver' in window&&heroEl){ new IntersectionObserver(function(en){ heroVisible=en[0].isIntersecting; }).observe(heroEl); }
    rot.style.transition='opacity .22s ease';
    function rotTick(){
      if(rm.matches||document.hidden||!heroVisible){ setTimeout(rotTick,900); return; }
      setTimeout(rotTick,2600);
      rot.style.opacity='0';
      setTimeout(function(){ if(rm.matches) return; pi=(pi+1)%phrases.length; rot.textContent=phrases[pi]; rot.style.opacity='1'; },230);
    }
    setTimeout(rotTick,2600);
  }

  /* Project filters */
  var filterBtns=document.querySelectorAll('.filter-btn');
  var cards=document.querySelectorAll('#projects [data-category]');
  var count=document.getElementById('filterCount');
  if(filterBtns.length&&cards.length){
    function applyFilter(f){
      var shown=0;
      cards.forEach(function(c){
        var cats=' '+c.getAttribute('data-category')+' ';
        var show=(f==='all')||(cats.indexOf(' '+f+' ')!==-1);
        c.classList.toggle('hide',!show);
        if(show) shown++;
      });
      if(count) count.textContent='Showing '+shown+' of '+cards.length;
      /* The pinned Projects track (js/motion.js) measures card widths;
         filtering changes them, so let ScrollTrigger re-measure. */
      if(window.ScrollTrigger) window.ScrollTrigger.refresh();
    }
    filterBtns.forEach(function(b){
      b.addEventListener('click',function(){
        filterBtns.forEach(function(x){ x.classList.remove('active'); x.setAttribute('aria-pressed','false'); });
        b.classList.add('active'); b.setAttribute('aria-pressed','true');
        applyFilter(b.getAttribute('data-filter'));
      });
    });
    applyFilter('all');
  }

  /* Scroll reveals live in js/motion.js (GSAP) since Phase 2 — the
     IntersectionObserver .reveal system and the .rv-item stagger were
     retired so there is exactly one motion system. */

  /* Card spotlight (pointer-tracked --mx/--my). Fine pointers only;
     off under reduced motion. The Phase 1 portrait pointer-tilt was
     cut in Phase 2 (Emil cut list): decorative motion, no meaning. */
  if(window.matchMedia('(pointer: fine)').matches&&!rm.matches){
    document.querySelectorAll('.card').forEach(function(el){
      var raf=null, lx=0, ly=0;
      el.addEventListener('pointermove',function(e){ lx=e.clientX; ly=e.clientY;
        if(raf) return;
        raf=requestAnimationFrame(function(){
          var r=el.getBoundingClientRect();
          el.style.setProperty('--mx',(((lx-r.left)/r.width)*100)+'%');
          el.style.setProperty('--my',(((ly-r.top)/r.height)*100)+'%');
          raf=null;
        });
      },{passive:true});
    });
  }
})();
