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

    // Minimalist vintage rangefinder analog camera + subtle heart lens & shutter flash
    navMascot = document.createElement('div');
    navMascot.id = 'vp-nav-mascot';
    navMascot.setAttribute('aria-hidden', 'true');
    navMascot.innerHTML = `
      <svg viewBox="0 0 28 22" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Top Shutter Button & Hotshoe -->
        <rect class="vp-shutter-btn" x="6.2" y="4.1" width="3.6" height="2" rx="0.8" fill="#C2B883" stroke="#2A3B28" stroke-width="1.1"/>
        <path d="M11.2 6L12.3 4.2H16.7L17.8 6H11.2Z" fill="#7A734E" stroke="#2A3B28" stroke-width="1.2" stroke-linejoin="round"/>
        <!-- Camera Rangefinder Body -->
        <rect x="3.5" y="6" width="21" height="13.5" rx="3" fill="#FAF9F5" stroke="#2A3B28" stroke-width="1.5"/>
        <!-- Olive-Brass Top Rangefinder Strip -->
        <path d="M3.5 9C3.5 7.34315 4.84315 6 6.5 6H21.5C23.1569 6 24.5 7.34315 24.5 9V9.6H3.5V9Z" fill="#E8E4D5"/>
        <line x1="4.2" y1="9.6" x2="23.8" y2="9.6" stroke="#2A3B28" stroke-width="1.1" stroke-opacity="0.35"/>
        <!-- Viewfinder Window -->
        <rect x="19.2" y="7.1" width="3" height="1.6" rx="0.5" fill="#2A3B28"/>
        <!-- Prime Lens Outer & Inner Ring -->
        <circle cx="13.5" cy="13.4" r="4.5" fill="#2A3B28"/>
        <circle cx="13.5" cy="13.4" r="3.4" fill="#171D18" stroke="#C2B883" stroke-width="1"/>
        <!-- Subtle Romantic Heart Aperture Inside Lens -->
        <path class="vp-lens-heart" d="M13.5 15.2C13.5 15.2 11.2 13.7 11.2 12.3C11.2 11.6 11.8 11.1 12.4 11.1C12.9 11.1 13.3 11.4 13.5 11.8C13.7 11.4 14.1 11.1 14.6 11.1C15.2 11.1 15.8 11.6 15.8 12.3C15.8 13.7 13.5 15.2 13.5 15.2Z" fill="#D97B7B"/>
        <!-- Lens Glass Glint -->
        <circle cx="12" cy="11.8" r="0.65" fill="#FFFFFF" fill-opacity="0.85"/>
        <!-- Shutter Flash Sparkle + Tiny Heart Burst on Tab Move -->
        <g class="vp-shutter-flash">
          <path d="M22.5 0.6L23.1 2.2L24.7 2.8L23.1 3.4L22.5 5L21.9 3.4L20.3 2.8L21.9 2.2Z" fill="#D4AF63" stroke="#FFFFFF" stroke-width="0.5"/>
          <path d="M18.6 3.9C18.6 3.9 17.2 3 17.2 2.1C17.2 1.6 17.6 1.3 18 1.3C18.3 1.3 18.5 1.5 18.6 1.7C18.7 1.5 18.9 1.3 19.2 1.3C19.6 1.3 20 1.6 20 2.1C20 3 18.6 3.9 18.6 3.9Z" fill="#D97B7B"/>
        </g>
      </svg>
    `;
    navList.appendChild(navMascot);

    const navLinks = Array.from(navList.querySelectorAll('li > a'));
    let lastSnappedLink = null;

    function triggerShutterSnap(linkEl) {
      if (!navMascot || linkEl === lastSnappedLink) return;
      const shouldFlash = lastSnappedLink !== null;
      lastSnappedLink = linkEl;
      if (!shouldFlash || prefersReduced) return;
      navMascot.classList.remove('is-snapping');
      void navMascot.offsetWidth;
      navMascot.classList.add('is-snapping');
    }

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
        const mascotX = x + linkRect.width / 2 - 14;
        const deg = typeof tiltDeg === 'number' ? tiltDeg : 0;
        navMascot.style.transform = `translateX(${mascotX}px) rotate(${deg}deg)`;
        navMascot.style.opacity = '1';
        triggerShutterSnap(linkEl);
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
        const lean = rect.left > lastX ? 5 : rect.left < lastX ? -5 : 0;
        lastX = rect.left;
        movePillTo(link, lean);
        setTimeout(() => {
          if (navMascot && link.matches(':hover')) {
            const trackRect = navList.getBoundingClientRect();
            const r = link.getBoundingClientRect();
            navMascot.style.transform = `translateX(${r.left - trackRect.left + r.width / 2 - 14}px) rotate(0deg)`;
          }
        }, 260);
      });
    });

    navList.addEventListener('mouseleave', () => {
      if (servicesDropdown && servicesDropdown.classList.contains('is-open') && servicesNavLink) {
        movePillTo(servicesNavLink, 0);
        return;
      }
      if (activeNavLink) movePillTo(activeNavLink, 0);
    });

    // Interactive Services Dropdown Menu — Hover Curtain Unfurl & Bespoke Fine-Line Editorial SVGs
    const ELEGANT_ICONS = {
      wedding: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9.4" cy="14.2" r="4.6"/><circle cx="14.6" cy="14.2" r="4.6"/><path d="M12 3.8L14.1 6.1L12 8.4L9.9 6.1Z"/><path d="M12 2.2V3.8"/></svg>`,
      prewedding: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.2"/><path d="M14.3 9.7L19.1 9.2"/><path d="M15.2 12.6L17.9 17.1"/><path d="M11.9 15.2L9.2 19.8"/><path d="M9.7 14.3L4.9 14.8"/><path d="M8.8 11.4L6.1 6.9"/><path d="M12.1 8.8L14.8 4.2"/></svg>`,
      photoshoot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 19.8V10.6C6.2 7.4 8.8 4.8 12 4.8C15.2 4.8 17.8 7.4 17.8 10.6V19.8H6.2Z"/><path d="M12 17.2V10.8"/><path d="M12 13.8C10.2 13.8 9.2 12.5 9.2 11.2C10.6 11.2 11.8 12.2 12 13.8Z"/><path d="M12 12.4C13.7 12.4 14.8 11.2 14.8 9.9C13.4 9.9 12.2 10.9 12 12.4Z"/></svg>`,
      graduation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 19.2C6.4 17.4 4.8 14.2 5.2 10.2C5.4 8.1 6.5 6.2 8.2 4.8"/><path d="M14.5 19.2C17.6 17.4 19.2 14.2 18.8 10.2C18.6 8.1 17.5 6.2 15.8 4.8"/><path d="M5.3 12.8L7.6 11.7"/><path d="M5.9 9.2L8.3 8.6"/><path d="M18.7 12.8L16.4 11.7"/><path d="M18.1 9.2L15.7 8.6"/><path d="M12 7.4L14.2 9.6L12 11.8L9.8 9.6Z"/><path d="M10.2 19.6C11.3 18.7 12.7 18.7 13.8 19.6"/></svg>`,
      wcc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3.5" width="10" height="17" rx="2.4"/><line x1="10.6" y1="5.8" x2="13.4" y2="5.8"/><path d="M12 9.2L12.7 11.1L14.6 11.8L12.7 12.5L12 14.4L11.3 12.5L9.4 11.8L11.3 11.1Z"/></svg>`,
      video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="M6.2 8.2H7.6"/><path d="M16.4 8.2H17.8"/><path d="M6.2 15.8H7.6"/><path d="M16.4 15.8H17.8"/><path d="M10.5 9.7L14.7 12L10.5 14.3V9.7Z"/></svg>`,
      overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.4"/><rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.4"/><rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.4"/><rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.4"/></svg>`,
    };

    const SERVICE_ITEMS = [
      {
        title: 'Wedding & Bundle Packages',
        sub: 'Akad, Resepsi & All-in-One',
        price: 'Rp 1.500.000',
        svg: ELEGANT_ICONS.wedding,
        href: 'wedding_photography_bundle_packages.html',
        file: 'wedding_photography_bundle_packages.html',
      },
      {
        title: 'Pre-wedding Photography',
        sub: 'Outdoor Nusantara & Indoor',
        price: 'Rp 1.000.000',
        svg: ELEGANT_ICONS.prewedding,
        href: 'pre_wedding_photography.html',
        file: 'pre_wedding_photography.html',
      },
      {
        title: 'Photoshoot Session',
        sub: 'Lamaran, Family, Birthday & Maternity',
        price: 'Rp 800.000',
        svg: ELEGANT_ICONS.photoshoot,
        href: 'photoshoot_engagement_birthday_family_maternity.html',
        file: 'photoshoot_engagement_birthday_family_maternity.html',
      },
      {
        title: 'Graduation / Wisuda',
        sub: 'Personal & Family Campus',
        price: 'Rp 450.000',
        svg: ELEGANT_ICONS.graduation,
        href: 'graduation_wisuda.html',
        file: 'graduation_wisuda.html',
      },
      {
        title: 'WCC – Wedding Content Creator',
        sub: 'Instant Reels & Stories · iPhone 13',
        price: 'Rp 400.000',
        svg: ELEGANT_ICONS.wcc,
        href: 'index.html?tab=wcc#price-list',
        wccSpecial: true,
      },
      {
        title: 'Wedding Video & Add-ons',
        sub: 'Cinematic Film & Siraman',
        price: 'Rp 200.000',
        svg: ELEGANT_ICONS.video,
        href: 'wedding_photography_bundle_packages.html#addons',
        addonsSpecial: true,
      },
    ];

    const currentPath = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isHomePage = currentPath === '' || currentPath === 'index.html';

    let servicesDropdown = null;
    let closeDropdownTimer = null;
    const servicesNavLink = navLinks.find(
      (a) => (a.textContent || '').trim().toLowerCase() === 'services'
    );

    function openServicesDropdown() {
      if (!servicesDropdown || !servicesNavLink) return;
      if (closeDropdownTimer) {
        clearTimeout(closeDropdownTimer);
        closeDropdownTimer = null;
      }
      servicesDropdown.classList.add('is-open');
      servicesNavLink.setAttribute('aria-expanded', 'true');
      movePillTo(servicesNavLink, 0);
    }

    function closeServicesDropdown() {
      if (!servicesDropdown || !servicesNavLink) return;
      if (closeDropdownTimer) {
        clearTimeout(closeDropdownTimer);
        closeDropdownTimer = null;
      }
      servicesDropdown.classList.remove('is-open');
      servicesNavLink.setAttribute('aria-expanded', 'false');
      if (activeNavLink && !navList.matches(':hover')) {
        movePillTo(activeNavLink, 0);
      }
    }

    function scheduleCloseServicesDropdown() {
      if (closeDropdownTimer) clearTimeout(closeDropdownTimer);
      closeDropdownTimer = setTimeout(() => {
        closeServicesDropdown();
      }, 150);
    }

    if (servicesNavLink) {
      const servicesLi = servicesNavLink.parentElement;
      servicesNavLink.setAttribute('aria-haspopup', 'true');
      servicesNavLink.setAttribute('aria-expanded', 'false');
      servicesNavLink.innerHTML =
        '<span>Services</span><span class="material-symbols-outlined vp-services-chevron" aria-hidden="true">expand_more</span>';

      servicesDropdown = document.createElement('div');
      servicesDropdown.id = 'vp-services-dropdown';
      servicesDropdown.setAttribute('role', 'menu');
      servicesDropdown.setAttribute('aria-label', 'Services list');

      const itemsHtml = SERVICE_ITEMS.map((item, idx) => {
        const isCurrent = item.file && currentPath === item.file.toLowerCase();
        return `
          <a href="${item.href}" role="menuitem" style="--dd-i:${idx}" class="vp-dd-item${isCurrent ? ' is-current-page' : ''}" data-wcc="${item.wccSpecial ? '1' : ''}">
            <span class="vp-dd-icon">${item.svg}</span>
            <span class="vp-dd-text">
              <span class="vp-dd-title">${item.title}</span>
              <span class="vp-dd-sub">${item.sub}</span>
            </span>
            <span class="vp-dd-price">${item.price}</span>
          </a>
        `;
      }).join('');

      servicesDropdown.innerHTML = `
        <div class="vp-dd-curtain">
          <div class="vp-dd-header font-label">
            <span>Pilih Layanan</span>
            <span style="opacity:0.65;letter-spacing:0.12em">Starting From</span>
          </div>
          <div class="vp-dd-list">${itemsHtml}</div>
          <div class="vp-dd-footer">
            <a href="${isHomePage ? '#services' : 'index.html#services'}" role="menuitem" class="vp-dd-all" data-all-services="1">
              <span>Lihat Ringkasan Semua Layanan</span>
              <span class="material-symbols-outlined" style="font-size:15px" aria-hidden="true">arrow_forward</span>
            </a>
          </div>
        </div>
      `;

      servicesLi.appendChild(servicesDropdown);

      // Automatic silky hover unfurl without needing to click
      servicesLi.addEventListener('mouseenter', openServicesDropdown);
      servicesLi.addEventListener('mouseleave', scheduleCloseServicesDropdown);
      servicesNavLink.addEventListener('focus', openServicesDropdown);

      // Close immediately if user hovers a sibling top-level nav item
      navLinks.forEach((otherLink) => {
        if (otherLink !== servicesNavLink) {
          otherLink.addEventListener('mouseenter', () => {
            if (servicesDropdown.classList.contains('is-open')) {
              servicesDropdown.classList.remove('is-open');
              servicesNavLink.setAttribute('aria-expanded', 'false');
            }
          });
        }
      });

      // Touch tablet fallback & keyboard toggle on click
      servicesNavLink.addEventListener('click', (e) => {
        if (!isFinePointer) {
          e.preventDefault();
          e.stopPropagation();
          if (servicesDropdown.classList.contains('is-open')) {
            closeServicesDropdown();
          } else {
            openServicesDropdown();
          }
        }
      });

      servicesDropdown.querySelectorAll('a').forEach((ddLink) => {
        ddLink.addEventListener('click', (e) => {
          if (isHomePage && ddLink.getAttribute('data-wcc') === '1') {
            const wccTab = document.getElementById('ptab-wcc');
            const priceSec = document.getElementById('price-list');
            if (wccTab && priceSec) {
              e.preventDefault();
              wccTab.click();
              closeServicesDropdown();
              priceSec.scrollIntoView({ behavior: 'smooth' });
              return;
            }
          }
          closeServicesDropdown();
        });
      });

      document.addEventListener('click', (e) => {
        if (!servicesLi.contains(e.target)) {
          closeServicesDropdown();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closeServicesDropdown();
        }
      });
    }

    // Mobile Menu Expandable Services List with Smooth Curtain Grid Motion & Fine-Line Icons
    const mobileMenuEl = document.getElementById('mobile-menu');
    const mobileMenuBtnEl = document.getElementById('mobile-menu-btn');
    if (mobileMenuEl) {
      const mobileServicesAnchor = Array.from(mobileMenuEl.querySelectorAll('li > a')).find(
        (a) => (a.textContent || '').trim().toLowerCase() === 'services'
      );
      if (mobileServicesAnchor) {
        const mLi = mobileServicesAnchor.parentElement;
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.className = 'vp-mobile-services-btn font-body';
        mBtn.setAttribute('aria-expanded', 'false');
        mBtn.innerHTML =
          '<span>Services</span><span class="material-symbols-outlined vp-services-chevron" aria-hidden="true">expand_more</span>';

        const mSub = document.createElement('div');
        mSub.className = 'vp-mobile-services-list';
        mSub.innerHTML = `<div class="vp-mobile-services-inner">${
          SERVICE_ITEMS.map((item) => {
            const isCurrent = item.file && currentPath === item.file.toLowerCase();
            return `
              <a href="${item.href}" class="vp-mobile-services-link font-body${isCurrent ? ' is-current-page' : ''}" data-wcc="${item.wccSpecial ? '1' : ''}">
                ${item.svg}
                <span>${item.title}</span>
              </a>
            `;
          }).join('') +
          `
            <a href="${isHomePage ? '#services' : 'index.html#services'}" class="vp-mobile-services-link font-body" style="color:#DFD3A8">
              ${ELEGANT_ICONS.overview}
              <span>Semua Layanan (Overview)</span>
            </a>
          `
        }</div>`;

        mLi.replaceChild(mBtn, mobileServicesAnchor);
        mLi.appendChild(mSub);

        mBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = !mSub.classList.contains('is-open');
          mSub.classList.toggle('is-open', willOpen);
          mBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });

        mSub.querySelectorAll('a').forEach((mLink) => {
          mLink.addEventListener('click', (e) => {
            if (isHomePage && mLink.getAttribute('data-wcc') === '1') {
              const wccTab = document.getElementById('ptab-wcc');
              const priceSec = document.getElementById('price-list');
              if (wccTab && priceSec) {
                e.preventDefault();
                wccTab.click();
                priceSec.scrollIntoView({ behavior: 'smooth' });
              }
            }
            mobileMenuEl.setAttribute('hidden', '');
            if (mobileMenuBtnEl) mobileMenuBtnEl.setAttribute('aria-expanded', 'false');
          });
        });
      }
    }

    // Auto-open WCC price tab if navigated via ?tab=wcc#price-list
    if (isHomePage && window.location.search.includes('tab=wcc')) {
      const wccTab = document.getElementById('ptab-wcc');
      if (wccTab) {
        requestAnimationFrame(() => wccTab.click());
      }
    }

    // Upgrade Homepage #services cards with matching bespoke fine-line SVG medallions
    const GLYPH_MAP = {
      favorite: ELEGANT_ICONS.wedding,
      photo_camera: ELEGANT_ICONS.prewedding,
      smartphone: ELEGANT_ICONS.wcc,
      groups: ELEGANT_ICONS.photoshoot,
      school: ELEGANT_ICONS.graduation,
      videocam: ELEGANT_ICONS.video,
    };
    document.querySelectorAll('#services [data-component-type="card"] .material-symbols-outlined').forEach((sp) => {
      const key = (sp.textContent || '').trim();
      if (GLYPH_MAP[key]) {
        const badge = document.createElement('span');
        badge.className = 'vp-service-card-emblem';
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML = GLYPH_MAP[key];
        sp.replaceWith(badge);
      }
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
      if (servicesDropdown && servicesDropdown.classList.contains('is-open')) return;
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
