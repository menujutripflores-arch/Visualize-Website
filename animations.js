/* Visualize Photography — Interactive Motion & 3D Editorial Engine */
(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Top Scroll Progress Bar
  const progressBar = document.createElement('div');
  progressBar.id = 'vp-scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  // 2. Apply Subtle Topographic Contour Textures across Dark & Light Sections
  document.querySelectorAll('main > section, footer').forEach((sec, idx) => {
    const cls = sec.className || '';
    if (idx === 0) {
      sec.classList.add('vp-hero-frame');
      return;
    }
    if (cls.includes('bg-dark-surface')) {
      sec.classList.add('vp-topo-dark');
    } else if (cls.includes('bg-light-surface') || cls.includes('bg-soft-mist')) {
      sec.classList.add('vp-topo-light');
    }
  });

  // 3. Hero Staggered Entrance + Universal Hero Background Parallax
  const heroSection = document.querySelector('main > section:first-child');
  const heroBgImg = heroSection ? heroSection.querySelector('div.absolute img') : null;
  if (heroSection && !prefersReduced) {
    const heroBlocks = heroSection.querySelectorAll(
      '.relative.z-10 > *, .relative.z-10 > div.flex-col > *'
    );
    let delayIdx = 0;
    heroBlocks.forEach((el) => {
      if (el.children.length > 2 && el.classList.contains('flex-col') && el.tagName === 'DIV') {
        return;
      }
      el.classList.add('vp-hero-stagger');
      el.style.animationDelay = `${Math.min(delayIdx * 85, 450)}ms`;
      delayIdx += 1;
    });
  }

  // 4. Floating Glassmorphic Pill Header + Sliding Active Pill + Mascot Companion
  const header = document.querySelector('body > header');
  const navList = header ? header.querySelector('nav > ul') : null;
  let navPill = null;
  let navMascot = null;
  let activeNavLink = null;

  if (header) {
    header.classList.add('vp-floating-header');
  }

  if (navList) {
    navList.classList.add('vp-nav-track');

    navPill = document.createElement('div');
    navPill.id = 'vp-nav-pill';
    navPill.setAttribute('aria-hidden', 'true');
    navList.appendChild(navPill);

    // Romantic interlocking wedding rings & beating rose heart companion
    navMascot = document.createElement('div');
    navMascot.id = 'vp-nav-mascot';
    navMascot.setAttribute('aria-hidden', 'true');
    navMascot.innerHTML = `
      <svg viewBox="0 0 32 26" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="vpGoldRing" x1="6" y1="12" x2="26" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F6E2A8"/>
            <stop offset="50%" stop-color="#D4AF63"/>
            <stop offset="100%" stop-color="#9C7A38"/>
          </linearGradient>
          <linearGradient id="vpRoseHeart" x1="11" y1="2" x2="21" y2="13" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F06A78"/>
            <stop offset="100%" stop-color="#C83E4D"/>
          </linearGradient>
        </defs>
        <!-- Left & Right Interlocking Golden Wedding Rings -->
        <circle cx="12.6" cy="18.2" r="5.2" stroke="#FFFFFF" stroke-width="3.2" stroke-opacity="0.85"/>
        <circle cx="19.4" cy="18.2" r="5.2" stroke="#FFFFFF" stroke-width="3.2" stroke-opacity="0.85"/>
        <circle cx="12.6" cy="18.2" r="5.2" stroke="url(#vpGoldRing)" stroke-width="2.1"/>
        <circle cx="19.4" cy="18.2" r="5.2" stroke="url(#vpGoldRing)" stroke-width="2.1"/>
        <!-- Interlock overlap arc -->
        <path d="M15.8 14.1 A 5.2 5.2 0 0 1 17.8 18.2" stroke="url(#vpGoldRing)" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Tiny Diamond Solitaire on Right Ring -->
        <path d="M21.8 12.2 L23.1 13.5 L21.8 14.8 L20.5 13.5 Z" fill="#FFFFFF" stroke="#B69148" stroke-width="0.8"/>
        <!-- Floating Romantic Beating Heart -->
        <g class="vp-romantic-heart">
          <path d="M16 12.8C16 12.8 9.8 8.9 9.8 5.2C9.8 3.3 11.3 1.9 13.1 1.9C14.3 1.9 15.4 2.6 16 3.6C16.6 2.6 17.7 1.9 18.9 1.9C20.7 1.9 22.2 3.3 22.2 5.2C22.2 8.9 16 12.8 16 12.8Z" fill="url(#vpRoseHeart)" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round"/>
        </g>
        <!-- Tiny Golden Sparkles -->
        <path class="vp-romantic-sparkle" d="M5.5 6.5 L6.2 8 L7.7 8.7 L6.2 9.4 L5.5 10.9 L4.8 9.4 L3.3 8.7 L4.8 8 Z" fill="#D4AF63"/>
        <path class="vp-romantic-sparkle" d="M26.5 5.5 L27.1 6.8 L28.4 7.4 L27.1 8 L26.5 9.3 L25.9 8 L24.6 7.4 L25.9 6.8 Z" fill="#D4AF63"/>
      </svg>
    `;
    navList.appendChild(navMascot);

    const navLinks = Array.from(navList.querySelectorAll('li > a'));

    function movePillTo(linkEl, tiltDeg) {
      if (!linkEl || !navPill || !navList) return;
      const trackRect = navList.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      if (linkRect.width === 0) return;

      const x = linkRect.left - trackRect.left;
      navPill.style.width = `${linkRect.width}px`;
      navPill.style.transform = `translateX(${x}px)`;
      navPill.style.opacity = '1';

      if (navMascot) {
        const mascotX = x + linkRect.width / 2 - 16;
        const deg = typeof tiltDeg === 'number' ? tiltDeg : 0;
        navMascot.style.transform = `translateX(${mascotX}px) rotate(${deg}deg)`;
        navMascot.style.opacity = '1';
      }

      navLinks.forEach((a) => a.classList.toggle('is-nav-active', a === linkEl));
    }

    // Determine initial active link
    activeNavLink =
      navLinks.find((a) => a.className.includes('underline')) || navLinks[0] || null;

    // Hover preview glide with playful lean direction
    let lastX = 0;
    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        const rect = link.getBoundingClientRect();
        const lean = rect.left > lastX ? 7 : rect.left < lastX ? -7 : 0;
        lastX = rect.left;
        movePillTo(link, lean);
        setTimeout(() => {
          if (navMascot && link.matches(':hover')) {
            const trackRect = navList.getBoundingClientRect();
            const r = link.getBoundingClientRect();
            navMascot.style.transform = `translateX(${r.left - trackRect.left + r.width / 2 - 16}px) rotate(0deg)`;
          }
        }, 260);
      });
    });

    navList.addEventListener('mouseleave', () => {
      if (activeNavLink) movePillTo(activeNavLink, 0);
    });

    // Scroll-spy for same-page hash targets
    const hashTargets = navLinks
      .map((link) => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#') && href.length > 1) {
          const sec = document.querySelector(href);
          return sec ? { link, sec } : null;
        }
        return null;
      })
      .filter(Boolean);

    function syncActiveSectionOnScroll() {
      if (!hashTargets.length) return;
      const probeY = window.scrollY + 180;
      let matched = hashTargets[0].link;
      for (const item of hashTargets) {
        if (item.sec.offsetTop <= probeY) {
          matched = item.link;
        }
      }
      if (matched !== activeNavLink) {
        const prevRect = activeNavLink ? activeNavLink.getBoundingClientRect() : null;
        const nextRect = matched.getBoundingClientRect();
        const lean = prevRect ? (nextRect.left >= prevRect.left ? 6 : -6) : 0;
        activeNavLink = matched;
        if (!navList.matches(':hover')) {
          movePillTo(activeNavLink, lean);
          setTimeout(() => {
            if (!navList.matches(':hover') && activeNavLink === matched) {
              movePillTo(activeNavLink, 0);
            }
          }, 300);
        }
      }
    }

    window.addEventListener('load', () => {
      syncActiveSectionOnScroll();
      if (activeNavLink) movePillTo(activeNavLink, 0);
    });
    window.addEventListener('resize', () => {
      if (activeNavLink) movePillTo(activeNavLink, 0);
    });
    requestAnimationFrame(() => {
      if (activeNavLink) movePillTo(activeNavLink, 0);
    });

    window.__vpSyncNav = syncActiveSectionOnScroll;
  }

  // Detect underlying section brightness for automatic Floating Header dark/light adaptation
  const allMajorSections = Array.from(document.querySelectorAll('main > section, footer'));
  function updateHeaderSurfaceAndScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${progress})`;

    if (heroBgImg && !prefersReduced && scrollTop < 900) {
      const offset = Math.min(scrollTop * 0.18, 78);
      const scale = 1.05 + Math.min(scrollTop * 0.00008, 0.06);
      heroBgImg.style.transform = `scale(${scale.toFixed(3)}) translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }

    if (header) {
      const floating = scrollTop > 26;
      header.classList.toggle('is-floating', floating);

      if (floating) {
        const checkY = scrollTop + 52;
        let overDark = true;
        for (const sec of allMajorSections) {
          const top = sec.offsetTop;
          const bottom = top + sec.offsetHeight;
          if (checkY >= top && checkY < bottom) {
            overDark = (sec.className || '').includes('bg-dark-surface');
            break;
          }
        }
        header.classList.toggle('on-light-section', !overDark);
      } else {
        header.classList.remove('on-light-section');
      }
    }

    if (typeof window.__vpSyncNav === 'function') {
      window.__vpSyncNav();
    }
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(() => {
          updateHeaderSurfaceAndScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateHeaderSurfaceAndScroll();

  // 5. Staggered Scroll-Reveal Cascade + Spotlight Dimming Groups
  document.querySelectorAll('main section .grid').forEach((grid) => {
    const children = Array.from(grid.children);
    if (children.length < 2) return;

    // Assign stagger delays to children
    children.forEach((child, idx) => {
      child.style.setProperty('--vp-stagger', `${(idx % 4) * 90}ms`);
      if (!child.classList.contains('reveal-on-scroll') && child.tagName !== 'LABEL') {
        child.classList.add('reveal-on-scroll');
      }
    });

    // Apply Spotlight Focus-Dimming to Service, Feature, Journey, Session-Flow & Testimonial grids
    const isFormGrid = grid.closest('form') !== null;
    const isGalleryGrid = children.some((c) => c.tagName === 'FIGURE');
    const isFolderGrid = grid.classList.contains('vp-folder-grid');
    if (!isFormGrid && !isGalleryGrid && !isFolderGrid && children.length >= 2) {
      grid.classList.add('vp-spotlight-group');
      children.forEach((child) => {
        child.classList.add('vp-spotlight-item');
        child.addEventListener('mouseenter', () => grid.classList.add('is-hovering'));
        child.addEventListener('mouseleave', () => grid.classList.remove('is-hovering'));
      });
      grid.addEventListener('mouseleave', () => grid.classList.remove('is-hovering'));
    }
  });

  // Observe newly added .reveal-on-scroll elements
  const revealObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        )
      : null;

  document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add('is-visible');
    }
  });

  // 6. 3D Micro-Tilt & Radial Cursor Glow on Cards
  if (isFinePointer && !prefersReduced) {
    const tiltTargets = document.querySelectorAll(
      'article, [data-component-type="card"]'
    );
    tiltTargets.forEach((card) => {
      card.classList.add('vp-tilt-card');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;
        const rotX = (-py * 5.5).toFixed(2);
        const rotY = (px * 5.5).toFixed(2);
        card.style.setProperty('--mx', `${x.toFixed(0)}px`);
        card.style.setProperty('--my', `${y.toFixed(0)}px`);
        card.style.transform = `perspective(950px) translateY(-5px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 7. Gallery / Portfolio Floating "View Photo" Pill Reveal on Hover
  document.querySelectorAll('figure[role="button"]').forEach((fig) => {
    fig.classList.add('vp-gallery-card');
    const imgWrap = fig.querySelector('div');
    if (imgWrap && !imgWrap.querySelector('.vp-gallery-pill')) {
      const overlay = document.createElement('div');
      overlay.className = 'vp-gallery-overlay';
      overlay.setAttribute('aria-hidden', 'true');

      const pill = document.createElement('span');
      pill.className = 'vp-gallery-pill font-label';
      pill.setAttribute('aria-hidden', 'true');
      pill.innerHTML =
        '<span class="material-symbols-outlined" style="font-size:15px">zoom_in</span><span>View Photo</span>';

      imgWrap.appendChild(overlay);
      imgWrap.appendChild(pill);
    }
  });

  // 8. Gallery Max-3 Preview + "Show More" Full Gallery Toggle + Staggered Pop Cascade
  const MAX_PREVIEW_PHOTOS = 3;

  function triggerStaggerPop(items) {
    if (prefersReduced) return;
    let visibleIdx = 0;
    items.forEach((el) => {
      if (el.hasAttribute('hidden') || el.hasAttribute('data-vp-collapsed')) return;
      el.classList.remove('vp-pop-in');
      void el.offsetWidth;
      el.style.animationDelay = `${Math.min(visibleIdx * 65, 360)}ms`;
      el.classList.add('vp-pop-in');
      visibleIdx += 1;
    });
  }

  // Wire every gallery grid containing figure[role="button"]
  document.querySelectorAll('main section .grid').forEach((grid) => {
    const allFigures = Array.from(grid.querySelectorAll('figure[role="button"]'));
    if (allFigures.length === 0) return;

    const section = grid.closest('section');
    let isExpanded = false;

    const wrap = document.createElement('div');
    wrap.className = 'vp-show-more-wrap';

    const meta = document.createElement('span');
    meta.className = 'vp-show-more-meta font-label';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vp-show-more-btn font-body';
    btn.setAttribute('aria-expanded', 'false');

    wrap.appendChild(meta);
    wrap.appendChild(btn);
    grid.insertAdjacentElement('afterend', wrap);

    function syncPreview(animateNewlyShown) {
      const matching = [];
      allFigures.forEach((fig) => {
        if (fig.hasAttribute('hidden')) {
          fig.removeAttribute('data-vp-collapsed');
        } else {
          matching.push(fig);
        }
      });

      if (matching.length <= MAX_PREVIEW_PHOTOS) {
        matching.forEach((fig) => {
          fig.removeAttribute('data-vp-collapsed');
          fig.classList.add('is-visible');
        });
        wrap.hidden = true;
        return;
      }

      wrap.hidden = false;
      const newlyRevealed = [];

      matching.forEach((fig, idx) => {
        if (!isExpanded && idx >= MAX_PREVIEW_PHOTOS) {
          fig.setAttribute('data-vp-collapsed', 'true');
        } else {
          const wasCollapsed = fig.hasAttribute('data-vp-collapsed');
          fig.removeAttribute('data-vp-collapsed');
          fig.classList.add('is-visible');
          if (wasCollapsed) newlyRevealed.push(fig);
        }
      });

      if (isExpanded) {
        meta.textContent = `Showing ${matching.length} of ${matching.length} Photos`;
        btn.innerHTML =
          '<span>Show Less</span><span class="material-symbols-outlined vp-show-more-icon" aria-hidden="true">expand_less</span>';
        btn.setAttribute('aria-expanded', 'true');
        if (animateNewlyShown && newlyRevealed.length) {
          triggerStaggerPop(newlyRevealed);
        }
      } else {
        meta.textContent = `Previewing ${MAX_PREVIEW_PHOTOS} of ${matching.length} Photos`;
        btn.innerHTML =
          '<span>Show More — Full Gallery</span><span class="material-symbols-outlined vp-show-more-icon" aria-hidden="true">expand_more</span>';
        btn.setAttribute('aria-expanded', 'false');
      }
    }

    btn.addEventListener('click', () => {
      isExpanded = !isExpanded;
      syncPreview(true);
      if (!isExpanded && section) {
        const rect = grid.getBoundingClientRect();
        if (rect.top < 0) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });

    if (section) {
      section.querySelectorAll('.portfolio-filter-btn, .ps-filter-btn').forEach((fBtn) => {
        fBtn.addEventListener('click', () => {
          isExpanded = false;
          requestAnimationFrame(() => {
            syncPreview(false);
            triggerStaggerPop(allFigures);
          });
        });
      });
    }

    syncPreview(false);
  });

  document.querySelectorAll('.price-tab-btn, .w-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      requestAnimationFrame(() => {
        const activePanel = Array.from(
          document.querySelectorAll('.price-panel, .w-panel')
        ).find((p) => !p.hasAttribute('hidden'));
        if (activePanel) {
          triggerStaggerPop(Array.from(activePanel.children));
        }
      });
    });
  });

  // 9. Animated Count-Up for Stats Strip ("500+ Moments Captured")
  const statSpans = document.querySelectorAll('#why-visualize span');
  statSpans.forEach((sp) => {
    if (sp.textContent && sp.textContent.includes('500+')) {
      if ('IntersectionObserver' in window && !prefersReduced) {
        const statObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              statObs.unobserve(sp);
              const duration = 1300;
              const start = performance.now();
              function step(now) {
                const t = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                const val = Math.round(eased * 500);
                sp.textContent = `${val}+ Moments Captured`;
                if (t < 1) requestAnimationFrame(step);
              }
              requestAnimationFrame(step);
            });
          },
          { threshold: 0.5 }
        );
        statObs.observe(sp);
      }
    }
  });

  // 10. Mobile / Touch Auto Fan-Out for 3D Album Folders on Scroll
  if (!isFinePointer && !prefersReduced && 'IntersectionObserver' in window) {
    const folderObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-open', entry.isIntersecting);
        });
      },
      { threshold: 0.65 }
    );
    document.querySelectorAll('.vp-folder-card').forEach((fc) => folderObs.observe(fc));
  }
})();
