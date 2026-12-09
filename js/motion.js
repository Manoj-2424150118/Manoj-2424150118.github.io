/* Phase 2 (Dec 2026) — GSAP motion system.
   Method: custom-skills gsap-core / gsap-scrolltrigger / gsap-timeline /
   gsap-performance + emil-design-eng discipline.
   One system for everything scroll-driven: section reveals, heading
   word reveals, the heading rule draw, hero parallax, and the pinned
   horizontal Projects track (desktop only). It replaces the retired
   CSS/IntersectionObserver .reveal + .rv-item system in site.js.
   Safety contract: this file only ever HIDES elements through GSAP
   from() states it creates itself. If GSAP fails to load, or the user
   prefers reduced motion, nothing is created and every element stays
   in its natural, fully visible state. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);

  /* The site's single authored curve (styles.css --ease-out), shared
     by the CSS transitions and every GSAP tween. */
  var siteEase = CustomEase.create('siteEase', '.22,1,.36,1');

  var mm = gsap.matchMedia();
  mm.add(
    {
      reduceMotion: '(prefers-reduced-motion: reduce)',
      noPreference: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 1024px)'
    },
    function (context) {
      /* Reduced motion: create nothing. Content is simply there —
         no hidden states, no pinning, no scroll-jacking. */
      if (context.conditions.reduceMotion) return;
      var isDesktop = !!context.conditions.desktop;

      /* ---------- Section reveals (replaces .reveal / .rv-item) ----------
         Per section, one timeline: the heading rule draws (GSAP drives
         the --rule custom property the h2::after reads), then the
         section's content blocks rise with a short stagger. */
      var sections = gsap.utils.toArray('main section, .stats');
      var projectsHandledByPin = false;

      sections.forEach(function (el) {
        var blocks = [];
        var seen = new Set();
        el.querySelectorAll(
          ':scope .section-lede, :scope .filters, :scope .grid > *, ' +
          ':scope .wrap > .card, :scope .wrap > p, :scope .resume-item, :scope .stat'
        ).forEach(function (b) {
          if (seen.has(b)) return;
          seen.add(b);
          blocks.push(b);
        });

        var isProjects = el.id === 'projects';
        if (isProjects && isDesktop) {
          /* The grid cards belong to the pin system, not this reveal. */
          blocks = blocks.filter(function (b) { return !b.closest('.grid'); });
          projectsHandledByPin = true;
        }
        /* Blocks nested inside another block animate with their parent. */
        blocks = blocks.filter(function (b) {
          return !blocks.some(function (o) { return o !== b && o.contains(b); });
        });

        var hasRule = !!el.querySelector('h2');
        if (!hasRule && !blocks.length) return;

        var tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: 'top 85%', once: true }
        });
        if (hasRule) {
          tl.fromTo(el, { '--rule': '0' }, { '--rule': '1', duration: 0.9, ease: siteEase }, 0);
        }
        if (blocks.length) {
          tl.from(blocks, {
            y: 26, autoAlpha: 0, immediateRender: false, duration: 0.7, ease: siteEase, stagger: 0.08,
            clearProps: 'transform'
          }, 0.05);
        }
      });

      /* ---------- Heading word reveals (her Santal example) ----------
         Split after fonts load so word masks are measured in the
         display face, not the fallback. Plain-text h2s only. */
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          document.querySelectorAll('main h2').forEach(function (h2) {
            if (h2.childElementCount > 0 || !h2.textContent.trim()) return; if (h2.getBoundingClientRect().top < window.innerHeight * 0.88) return;
            SplitText.create(h2, {
              type: 'words',
              mask: 'words',
              tag: 'span',
              autoSplit: true,
              onSplit: function (self) {
                return gsap.from(self.words, {
                  yPercent: 118, immediateRender: false, duration: 0.75, ease: siteEase, stagger: 0.045,
                  scrollTrigger: { trigger: h2, start: 'top 88%', once: true }
                });
              }
            });
          });
          ScrollTrigger.refresh();
        });
      }

      /* ---------- Parallax (two layers, two speeds) ----------
         The header's grid overlay drifts slower than the page; the
         hero portrait lags the scroll by a few dozen px. Transform /
         custom-property only, scrubbed — no layout work per frame. */
      var header = document.querySelector('header');
      if (header) {
        gsap.fromTo(header, { '--grid-y': '0px' }, {
          '--grid-y': '110px', ease: 'none',
          scrollTrigger: { trigger: header, start: 'top top', end: 'bottom top', scrub: 0.6 }
        });
        var portraitWrap = header.querySelector('.portrait-wrap');
        if (portraitWrap) {
          gsap.to(portraitWrap, {
            y: 48, ease: 'none',
            scrollTrigger: { trigger: header, start: 'top top', end: 'bottom top', scrub: 0.6 }
          });
        }
      }

      /* ---------- Projects horizontal track (native, desktop) ----------
         No scroll pin: the track itself scrolls horizontally with
         snap, so keyboard focus, live filtering and printing all
         stay sane. On smaller screens the grid simply stacks. */
      var proj = document.getElementById('projects');
      if (isDesktop && proj && projectsHandledByPin) {
        var track = proj.querySelector('.grid');
        if (track) {
          proj.classList.add('h-on');
          track.setAttribute('tabindex', '0');
          track.setAttribute('role', 'region');
          track.setAttribute('aria-label', 'Projects - scroll horizontally');
          var prevBtn = document.getElementById('projPrev');
          var nextBtn = document.getElementById('projNext');
          var fill = document.getElementById('projProgressFill');
          var step = function () { var card = track.querySelector('.card'); return card ? card.offsetWidth + 24 : 480; };
          var onScrollTrack = function () {
            if (!fill) return;
            var max = track.scrollWidth - track.clientWidth;
            fill.style.transform = 'scaleX(' + (max > 0 ? track.scrollLeft / max : 0) + ')';
          };
          var go = function (dir) { track.scrollBy({ left: dir * step(), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
          var onPrev = function () { go(-1); };
          var onNext = function () { go(1); };
          if (prevBtn) prevBtn.addEventListener('click', onPrev);
          if (nextBtn) nextBtn.addEventListener('click', onNext);
          track.addEventListener('scroll', onScrollTrack, { passive: true });
          onScrollTrack();
          return function () {
            proj.classList.remove('h-on');
            track.removeAttribute('tabindex');
            track.removeAttribute('role');
            track.removeAttribute('aria-label');
            if (prevBtn) prevBtn.removeEventListener('click', onPrev);
            if (nextBtn) nextBtn.removeEventListener('click', onNext);
            track.removeEventListener('scroll', onScrollTrack);
          };
        }
      }
    }
  );
})();
