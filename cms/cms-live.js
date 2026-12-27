/* Visualize Photography — Studio CMS Shared State, Auth & Cloud Sync Engine */
(function () {
  'use strict';

  const STORAGE_KEY = 'vp_cms_state_v1';
  const DRAFT_KEY = 'vp_cms_draft_v1';
  const AUTH_KEY = 'vp_cms_auth_v1';
  const CREDS_KEY = 'vp_cms_creds_v1';
  const GH_CONFIG_KEY = 'vp_cms_gh_config_v1';
  const CHANNEL_NAME = 'vp_cms_sync';

  const DEFAULT_REPO = 'menujutripflores-arch/Visualize-Website';
  const DEFAULT_BRANCH = 'main';

  const ALL_STUDIO_IMAGES = [
    '../images/01-twilight-garden-wedding.jpg',
    '../images/02-javanese-akad.jpg',
    '../images/03-pine-forest-prewedding.jpg',
    '../images/04-bridal-morning-melati.jpg',
    '../images/05-botanical-maternity.jpg',
    '../images/06-campus-wisuda-family.jpg',
    '../images/07-lamaran-ring-exchange.jpg',
    '../images/08-wedding-pendopo-banner.jpg',
    '../images/09-minang-resepsi.jpg',
    '../images/10-anggrek-wedding-rings.jpg',
    '../images/11-bali-coastline-prewedding.jpg',
    '../images/12-tenun-meadow-prewedding.jpg',
    '../images/13-heritage-window-prewedding.jpg',
    '../images/14-flores-cliff-prewedding.jpg',
    '../images/15-conservatory-banner.jpg',
    '../images/15b-morning-light-portrait.jpg',
    '../images/16-lamaran-kebaya-couple.jpg',
    '../images/17-botanical-garden-portrait.jpg',
    '../images/18-milestone-celebration.jpg',
    '../images/19-wisuda-campus-banner.jpg',
    '../images/20-wisuda-personal-portrait.jpg',
    '../images/21-wisuda-bouquet-celebration.jpg',
    '../images/22-wisuda-father-batik.jpg',
    '../images/23-wisuda-mother-kebaya.jpg',
    '../images/24-wisuda-campus-pendopo.jpg',
    '../images/25-maternity-couple-close.jpg',
    '../images/26-maternity-cradle-detail.jpg'
  ];

  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const isLoginPage = currentFile === 'login.html';
  const isMobilePage = currentFile === 'mobile.html';

  const syncChannel = 'BroadcastChannel' in window ? new BroadcastChannel(CHANNEL_NAME) : null;

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function toCmsImg(src) {
    if (!src) return '../images/01-twilight-garden-wedding.jpg';
    if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('../')) {
      return src;
    }
    if (src.startsWith('/')) return '..' + src;
    if (src.startsWith('images/')) return '../' + src;
    return src;
  }

  function toRootImg(src) {
    if (!src) return 'images/01-twilight-garden-wedding.jpg';
    if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) {
      return src;
    }
    return src.replace(/^(\.\.\/)+/, '').replace(/^\/+/, '');
  }

  function cleanWaDigits(raw, fallback) {
    const digits = String(raw || '').replace(/\D/g, '');
    if (!digits) return fallback || '6285798733941';
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    return digits;
  }

  function getStoredCreds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CREDS_KEY) || 'null');
      if (parsed && parsed.email && parsed.password) return parsed;
    } catch (_) {}
    return { email: 'info@visualize.photo', password: 'visualize2020' };
  }

  function isAuthenticated() {
    return (
      localStorage.getItem(AUTH_KEY) === 'authenticated' ||
      sessionStorage.getItem(AUTH_KEY) === 'authenticated'
    );
  }

  // =========================================================================
  // 1. LOGIN PAGE CONTROLLER (cms/login.html)
  // =========================================================================
  if (isLoginPage) {
    const form = document.getElementById('cms-login-form');
    const emailInput = document.getElementById('login-email');
    const pwdInput = document.getElementById('login-password');
    const rememberBox = document.getElementById('remember-device');
    const feedback = document.getElementById('login-feedback');
    const signInAnchor = form ? form.querySelector('[data-component-id="button-primary"]') : null;

    // Add subtle quick-mode selector (Desktop vs Mobile CMS)
    if (form) {
      const modeRow = document.createElement('div');
      modeRow.className = 'flex items-center justify-between text-dark-on-surface-variant font-body text-body-md pt-1 border-t border-dark-outline/40';
      modeRow.innerHTML = `
        <span>Workspace View:</span>
        <select id="cms-target-mode" class="rounded border border-dark-outline bg-dark-surface/80 px-2.5 py-1 font-body text-body-md text-on-forest-shadow focus:border-on-forest-shadow">
          <option value="auto">Auto (Desktop / Mobile)</option>
          <option value="index.html">Desktop Studio CMS</option>
          <option value="mobile.html">Mobile Touch CMS</option>
        </select>
      `;
      form.appendChild(modeRow);
    }

    function handleLogin(e) {
      if (e) e.preventDefault();
      const creds = getStoredCreds();
      const enteredUser = (emailInput ? emailInput.value : '').trim().toLowerCase();
      const enteredPwd = pwdInput ? pwdInput.value : '';

      const validUsers = [
        creds.email.toLowerCase(),
        'admin',
        'visualize',
        'visualizephoto17@gmail.com'
      ];

      if (!validUsers.includes(enteredUser) || enteredPwd !== creds.password) {
        if (feedback) {
          feedback.textContent = `Email atau password belum sesuai. (Default: ${creds.email} / ${creds.password})`;
          feedback.className = 'font-body text-body-md text-amber-300 text-center rounded border border-amber-400/40 bg-amber-950/40 px-3 py-2';
          feedback.removeAttribute('hidden');
        }
        return;
      }

      if (rememberBox && rememberBox.checked) {
        localStorage.setItem(AUTH_KEY, 'authenticated');
      } else {
        sessionStorage.setItem(AUTH_KEY, 'authenticated');
      }

      const params = new URLSearchParams(window.location.search);
      const nextParam = params.get('next');
      const modeSelect = document.getElementById('cms-target-mode');
      const chosenMode = modeSelect ? modeSelect.value : 'auto';

      let dest = 'index.html';
      if (chosenMode !== 'auto') {
        dest = chosenMode;
      } else if (nextParam && /^[a-z0-9_-]+\.html$/i.test(nextParam) && nextParam !== 'login.html') {
        dest = nextParam;
      } else if (window.innerWidth < 768) {
        dest = 'mobile.html';
      }

      if (feedback) {
        feedback.textContent = 'Signed in! Membuka Studio Content Manager...';
        feedback.className = 'font-body text-body-md text-emerald-300 text-center';
        feedback.removeAttribute('hidden');
      }
      window.location.href = dest;
    }

    if (form) form.addEventListener('submit', handleLogin);
    if (signInAnchor) signInAnchor.addEventListener('click', handleLogin);
    if (pwdInput) {
      pwdInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleLogin(e);
      });
    }
    return;
  }

  // Protect workspace pages: redirect unauthenticated sessions to login.html
  if (!isAuthenticated()) {
    window.location.replace('login.html?next=' + encodeURIComponent(currentFile));
    return;
  }

  // =========================================================================
  // 2. CANONICAL FALLBACK & STATE LOADING
  // =========================================================================
  let baseData = null;
  let publishedState = null;
  let workingState = null;

  function buildFallbackFromGlobals() {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      customUploads: [],
      contacts: {
        waPrimary: '+62 857-9873-3941',
        waPrimaryDigits: '6285798733941',
        waSecondary: '+62 857-9371-2317',
        waSecondaryDigits: '6285793712317',
        instagram: '@visualize_photo',
        website: 'www.visualizephoto.com',
        emailPrimary: 'info@visualize.photo',
        emailSecondary: 'visualizephoto17@gmail.com',
        tagline: 'Moments & Memories — Little moments big memories. Est. 2020.',
        bookingServices: [
          'Wedding Photography',
          'Wedding Bundle (Photo + Video + WCC)',
          'Pre-wedding',
          'WCC (Wedding Content Creator)',
          'Graduation / Wisuda',
          'Photoshoot (Engagement / Maternity / Family)',
          'Wedding Video & Add-ons'
        ],
        inquiryTemplate:
          'Halo Visualize Photography, saya {name} ingin booking {service} pada tanggal {date} di {location}. Catatan: {notes}'
      },
      packages: typeof packagesData !== 'undefined' ? cloneData(packagesData) : {},
      galleries: typeof galleriesData !== 'undefined' ? cloneData(galleriesData) : {},
      media: {
        heroes: {
          home: 'images/01-twilight-garden-wedding.jpg',
          wedding: 'images/08-wedding-pendopo-banner.jpg',
          prewed: 'images/11-bali-coastline-prewedding.jpg'
        },
        folders: {
          wedding: [
            'images/01-twilight-garden-wedding.jpg',
            'images/02-javanese-akad.jpg',
            'images/09-minang-resepsi.jpg'
          ],
          prewedding: [
            'images/12-tenun-meadow-prewedding.jpg',
            'images/11-bali-coastline-prewedding.jpg',
            'images/14-flores-cliff-prewedding.jpg'
          ],
          milestone: [
            'images/16-lamaran-kebaya-couple.jpg',
            'images/06-campus-wisuda-family.jpg',
            'images/05-botanical-maternity.jpg'
          ]
        }
      },
      testimonials: typeof testimonialsData !== 'undefined' ? cloneData(testimonialsData) : [],
      copy: {
        trustStats: ['Est. 2020', '500+ Moments Captured', 'All-in-One Coverage'],
        whyPillars: [
          'Candid Storytelling — Natural, unscripted moments captured with quiet elegance and genuine emotion.',
          'Fast Turnaround — Instant WCC stories on the day & clean, curated Google Drive delivery.',
          'Transparent Pricing — All-inclusive packages with clear deliverables, hours, and no hidden fees.',
          'Dedicated Team — Experienced photographers, videographers & iPhone content creators.'
        ],
        journeySteps: [
          'Inquiry — Share your event date, location, and preferred package.',
          'Consultation — Align on moodboard, rundown, and timeline via WhatsApp.',
          'Shoot Day — Unhurried, attentive coverage from morning prep to celebration.',
          'Delivery — Curated edits delivered cleanly via Google Drive & prints.'
        ]
      }
    };
  }

  function mergeStates(base, override) {
    const out = cloneData(base);
    if (!override || typeof override !== 'object') return out;
    if (override.updatedAt) out.updatedAt = override.updatedAt;
    if (Array.isArray(override.customUploads)) out.customUploads = cloneData(override.customUploads);
    if (override.contacts) out.contacts = Object.assign({}, out.contacts, cloneData(override.contacts));
    if (override.packages) {
      out.packages = out.packages || {};
      Object.keys(override.packages).forEach((k) => {
        out.packages[k] = cloneData(override.packages[k]);
      });
    }
    if (override.galleries) {
      out.galleries = out.galleries || {};
      Object.keys(override.galleries).forEach((k) => {
        out.galleries[k] = cloneData(override.galleries[k]);
      });
    }
    if (override.media) {
      out.media = out.media || { heroes: {}, folders: {} };
      if (override.media.heroes) {
        out.media.heroes = Object.assign({}, out.media.heroes, cloneData(override.media.heroes));
      }
      if (override.media.folders) {
        out.media.folders = Object.assign({}, out.media.folders, cloneData(override.media.folders));
      }
    }
    if (Array.isArray(override.testimonials) && override.testimonials.length) {
      out.testimonials = cloneData(override.testimonials);
    }
    if (override.copy) {
      out.copy = Object.assign({}, out.copy, cloneData(override.copy));
    }
    return out;
  }

  function markDirty(flag) {
    if (typeof window.setDirty === 'function') {
      window.setDirty(flag);
    }
  }

  function notifyToast(msg) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
      return;
    }
    const toastEl = document.getElementById('cms-toast') || document.getElementById('m-toast');
    if (toastEl) {
      const span = document.getElementById('cms-toast-text') || toastEl.querySelector('span:last-child') || toastEl;
      span.textContent = msg;
      toastEl.removeAttribute('hidden');
      setTimeout(() => toastEl.setAttribute('hidden', ''), 3000);
    }
  }

  function saveDraft() {
    if (!workingState) return;
    captureDomIntoWorkingState();
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(workingState));
    } catch (_) {}
    markDirty(true);
    updateOverviewKpis();
  }

  // =========================================================================
  // 3. IMAGE COMPRESSION & STUDIO PHOTO PICKER UPGRADE
  // =========================================================================
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung'));
        img.onload = () => {
          const maxDim = 1280;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getAllPickerImages() {
    const custom = ((workingState && workingState.customUploads) || []).map((u) => u.dataUrl || toCmsImg(u.path));
    return [...custom, ...ALL_STUDIO_IMAGES];
  }

  function refreshPhotoPickers() {
    const imgs = getAllPickerImages();

    if (typeof studioImages !== 'undefined' && Array.isArray(studioImages)) {
      studioImages.splice(0, studioImages.length, ...imgs);
    }
    if (typeof studioLibrary !== 'undefined' && Array.isArray(studioLibrary)) {
      studioLibrary.splice(0, studioLibrary.length, ...imgs);
    }

    const desktopGrid = document.getElementById('photo-picker-grid');
    if (desktopGrid) {
      desktopGrid.innerHTML = imgs
        .map(
          (src, i) => `
        <button type="button" data-picked-src="${src}" class="group relative aspect-[4/3] rounded overflow-hidden border border-light-outline hover:border-primary focus-visible:ring-2 focus-visible:ring-primary">
          <img src="${src}" alt="Studio asset ${i + 1}" class="w-full h-full object-cover group-hover:scale-105 transition-transform">
        </button>
      `
        )
        .join('');

      // Inject custom computer/phone upload button above grid once
      const modalBox = desktopGrid.parentElement;
      if (modalBox && !document.getElementById('cms-desktop-upload-bar')) {
        const bar = document.createElement('div');
        bar.id = 'cms-desktop-upload-bar';
        bar.className = 'flex flex-wrap items-center justify-between gap-2 rounded bg-soft-mist/50 border border-light-outline px-3 py-2.5';
        bar.innerHTML = `
          <span class="font-body text-body-md text-light-on-surface-variant">Pilih dari 27 foto studio di bawah atau upload foto baru:</span>
          <label class="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-1.5 font-body text-label-lg cursor-pointer hover:bg-accent transition-colors">
            <span class="material-symbols-outlined text-body-md" aria-hidden="true">upload</span>
            <span>Upload Foto Baru</span>
            <input id="cms-desktop-file-input" type="file" accept="image/*" class="sr-only">
          </label>
        `;
        modalBox.insertBefore(bar, desktopGrid);

        const fileInp = document.getElementById('cms-desktop-file-input');
        fileInp.addEventListener('change', async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            const dataUrl = await compressImageFile(file);
            workingState.customUploads = workingState.customUploads || [];
            const slug = 'images/upload-' + Date.now() + '.jpg';
            workingState.customUploads.unshift({ path: slug, dataUrl });
            refreshPhotoPickers();
            const firstBtn = desktopGrid.querySelector('[data-picked-src]');
            if (firstBtn) firstBtn.click();
            saveDraft();
            notifyToast('Foto baru berhasil di-upload & dipilih!');
          } catch (err) {
            notifyToast(err.message || 'Gagal memproses foto.');
          }
          fileInp.value = '';
        });
      }
    }

    const mobileGrid = document.getElementById('mobile-library-grid');
    if (mobileGrid) {
      mobileGrid.innerHTML = imgs
        .map(
          (src) => `
        <button type="button" data-mlib-src="${src}" class="aspect-[4/3] rounded overflow-hidden border border-light-outline hover:border-primary">
          <img src="${src}" alt="Studio photo" class="w-full h-full object-cover">
        </button>
      `
        )
        .join('');
    }
  }

  // Upgrade mobile camera roll input to compress cleanly and sync state
  const mobileCamInput = document.getElementById('camera-roll-input');
  if (mobileCamInput) {
    mobileCamInput.removeAttribute('capture'); // allow choosing from gallery OR camera on phones
    mobileCamInput.addEventListener(
      'change',
      async (e) => {
        e.stopImmediatePropagation();
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImageFile(file);
          workingState.customUploads = workingState.customUploads || [];
          workingState.customUploads.unshift({ path: 'images/upload-' + Date.now() + '.jpg', dataUrl });
          if (typeof mGalleries !== 'undefined' && typeof activeGal !== 'undefined' && typeof activeGalSlotIdx !== 'undefined') {
            mGalleries[activeGal][activeGalSlotIdx].img = dataUrl;
            const sheet = document.getElementById('upload-sheet-backdrop');
            if (sheet) sheet.setAttribute('hidden', '');
            if (typeof window.renderMobileGallery === 'function') window.renderMobileGallery();
          }
          refreshPhotoPickers();
          saveDraft();
          notifyToast('Foto berhasil di-upload!');
        } catch (err) {
          notifyToast(err.message || 'Gagal mengunggah foto.');
        }
        mobileCamInput.value = '';
      },
      true
    );
  }

  // =========================================================================
  // 4. PATCH INLINE RENDERERS & BIND MISSING LISTENERS
  // =========================================================================
  function installRendererEnhancements() {
    // A. Desktop Packages Renderer Enhancement (Delete button + live WA text preview)
    if (typeof window.renderPackages === 'function' && !window.renderPackages.__vpWrapped) {
      const origRenderPackages = window.renderPackages;
      window.renderPackages = function () {
        origRenderPackages();
        const pkgGrid = document.getElementById('packages-editor-grid');
        if (!pkgGrid || typeof packagesData === 'undefined' || typeof activePkgCat === 'undefined') return;
        const cat = packagesData[activePkgCat];
        if (!cat) return;

        Array.from(pkgGrid.children).forEach((card, pkgIdx) => {
          const headerRight = card.querySelector('div.flex.items-center.gap-gutter-md');
          if (headerRight && cat.items.length > 1 && !headerRight.querySelector('[data-del-pkg]')) {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.setAttribute('data-del-pkg', String(pkgIdx));
            delBtn.setAttribute('title', 'Delete package');
            delBtn.className = 'w-7 h-7 rounded-full border border-light-outline text-light-on-surface-variant hover:border-red-600 hover:text-red-600 inline-flex items-center justify-center transition-colors';
            delBtn.innerHTML = '<span class="material-symbols-outlined" style="font-size:16px">delete</span>';
            headerRight.appendChild(delBtn);
          }
        });
      };
      window.renderPackages.__vpWrapped = true;

      const pkgGrid = document.getElementById('packages-editor-grid');
      if (pkgGrid) {
        pkgGrid.addEventListener('input', (e) => {
          const card = e.target.closest('article');
          if (card && typeof packagesData !== 'undefined' && typeof activePkgCat !== 'undefined') {
            const cat = packagesData[activePkgCat];
            const idxAttr = e.target.getAttribute('data-pkg-idx');
            if (idxAttr !== null && cat && cat.items[Number(idxAttr)]) {
              const pkg = cat.items[Number(idxAttr)];
              const previewP = card.querySelector('div.bg-soft-mist\\/50 p');
              if (previewP) {
                previewP.textContent = `Halo Visualize Photography, saya tertarik booking ${cat.label} ${pkg.title} (Rp ${pkg.price}).`;
              }
            }
          }
          saveDraft();
        });
        pkgGrid.addEventListener('change', () => saveDraft());
        pkgGrid.addEventListener('click', (e) => {
          const delPkgBtn = e.target.closest('[data-del-pkg]');
          if (delPkgBtn && typeof packagesData !== 'undefined' && typeof activePkgCat !== 'undefined') {
            const idx = Number(delPkgBtn.getAttribute('data-del-pkg'));
            const cat = packagesData[activePkgCat];
            if (cat && cat.items.length > 1) {
              cat.items.splice(idx, 1);
              window.renderPackages();
              saveDraft();
              notifyToast('Paket dihapus dari draft.');
            }
            return;
          }
          if (e.target.closest('[data-add-inc]') || e.target.closest('[data-del-inc]')) {
            setTimeout(saveDraft, 0);
          }
        });
      }
      const addPkgBtn = document.getElementById('add-package-btn');
      if (addPkgBtn) addPkgBtn.addEventListener('click', () => setTimeout(saveDraft, 0));
      const startInput = document.getElementById('starting-from-input');
      if (startInput) startInput.addEventListener('input', () => saveDraft());
    }

    // B. Desktop Galleries Renderer Enhancement (Bind title/tag/alt inputs + slot reorder buttons)
    if (typeof window.renderGallery === 'function' && !window.renderGallery.__vpWrapped) {
      const origRenderGallery = window.renderGallery;
      window.renderGallery = function () {
        origRenderGallery();
        const prevRow = document.getElementById('gallery-row-preview');
        const expRow = document.getElementById('gallery-row-expanded');
        const allCards = [
          ...(prevRow ? Array.from(prevRow.children) : []),
          ...(expRow ? Array.from(expRow.children) : [])
        ];
        allCards.forEach((card, slotIdx) => {
          card.setAttribute('data-gal-slot-card', String(slotIdx));
          const titleInput = card.querySelector('input[aria-label="Photo title"]');
          const tagInput = card.querySelector('input[aria-label="Category tag"]');
          const altInput = card.querySelector('input[aria-label="Alt text"]');
          if (titleInput) titleInput.setAttribute('data-gal-field', 'title');
          if (tagInput) tagInput.setAttribute('data-gal-field', 'tag');
          if (altInput) altInput.setAttribute('data-gal-field', 'alt');

          // Replace static drag_indicator with functional left/right slot reorder buttons
          const dragSpan = card.querySelector('.cursor-grab');
          if (dragSpan) {
            const controls = document.createElement('div');
            controls.className = 'inline-flex items-center gap-1 shrink-0';
            controls.innerHTML = `
              <button type="button" data-gal-move="${slotIdx}:-1" ${slotIdx === 0 ? 'disabled' : ''} title="Move earlier (toward Top 3 Preview)" class="w-7 h-7 rounded border border-light-outline text-light-on-surface-variant hover:border-primary disabled:opacity-30 inline-flex items-center justify-center">←</button>
              <button type="button" data-gal-move="${slotIdx}:1" ${slotIdx === allCards.length - 1 ? 'disabled' : ''} title="Move later" class="w-7 h-7 rounded border border-light-outline text-light-on-surface-variant hover:border-primary disabled:opacity-30 inline-flex items-center justify-center">→</button>
            `;
            dragSpan.replaceWith(controls);
          }
        });
      };
      window.renderGallery.__vpWrapped = true;

      const galRoot = document.getElementById('view-galleries');
      if (galRoot) {
        galRoot.addEventListener('input', (e) => {
          const field = e.target.getAttribute('data-gal-field');
          const card = e.target.closest('[data-gal-slot-card]');
          if (field && card && typeof galleriesData !== 'undefined' && typeof activeGalCat !== 'undefined') {
            const idx = Number(card.getAttribute('data-gal-slot-card'));
            if (galleriesData[activeGalCat] && galleriesData[activeGalCat][idx]) {
              galleriesData[activeGalCat][idx][field] = e.target.value;
              saveDraft();
            }
          }
        });
        galRoot.addEventListener('click', (e) => {
          const moveBtn = e.target.closest('[data-gal-move]');
          if (moveBtn && typeof galleriesData !== 'undefined' && typeof activeGalCat !== 'undefined') {
            const [idxStr, dirStr] = moveBtn.getAttribute('data-gal-move').split(':');
            const idx = Number(idxStr);
            const targetIdx = idx + Number(dirStr);
            const list = galleriesData[activeGalCat];
            if (list && targetIdx >= 0 && targetIdx < list.length) {
              const tmp = list[idx];
              list[idx] = list[targetIdx];
              list[targetIdx] = tmp;
              window.renderGallery();
              saveDraft();
            }
          }
        });
      }

      const pickerGrid = document.getElementById('photo-picker-grid');
      if (pickerGrid) {
        pickerGrid.addEventListener('click', (e) => {
          if (e.target.closest('[data-picked-src]')) {
            setTimeout(saveDraft, 20);
          }
        });
      }
    }

    // C. Desktop Testimonials Renderer Enhancement (Bind inputs/checkbox + Delete button)
    if (typeof window.renderTestimonials === 'function' && !window.renderTestimonials.__vpWrapped) {
      const origRenderTestimonials = window.renderTestimonials;
      window.renderTestimonials = function () {
        origRenderTestimonials();
        const listEl = document.getElementById('testimonials-list');
        if (!listEl || typeof testimonialsData === 'undefined') return;
        Array.from(listEl.children).forEach((card, idx) => {
          card.setAttribute('data-test-card', String(idx));
          const topRow = card.querySelector('div.flex.items-center.justify-between');
          if (topRow && testimonialsData.length > 1 && !topRow.querySelector('[data-del-test]')) {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.setAttribute('data-del-test', String(idx));
            delBtn.setAttribute('aria-label', 'Delete testimonial');
            delBtn.className = 'w-7 h-7 rounded-full border border-light-outline text-light-on-surface-variant hover:border-red-600 hover:text-red-600 inline-flex items-center justify-center shrink-0';
            delBtn.textContent = '×';
            topRow.appendChild(delBtn);
          }
        });
      };
      window.renderTestimonials.__vpWrapped = true;

      const listEl = document.getElementById('testimonials-list');
      if (listEl) {
        listEl.addEventListener('input', (e) => {
          const card = e.target.closest('[data-test-card]');
          if (!card || typeof testimonialsData === 'undefined') return;
          const idx = Number(card.getAttribute('data-test-card'));
          const item = testimonialsData[idx];
          if (!item) return;
          const label = e.target.getAttribute('aria-label');
          if (label === 'Client name') item.name = e.target.value;
          else if (label === 'City or campus') item.location = e.target.value;
          else if (label === 'Service badge') item.service = e.target.value;
          else if (label === 'Client quote') item.quote = e.target.value;
          saveDraft();
        });
        listEl.addEventListener('change', (e) => {
          if (e.target.hasAttribute('data-test-vis') && typeof testimonialsData !== 'undefined') {
            const idx = Number(e.target.getAttribute('data-test-vis'));
            if (testimonialsData[idx]) {
              testimonialsData[idx].visible = e.target.checked;
              saveDraft();
            }
          }
        });
        listEl.addEventListener('click', (e) => {
          const delBtn = e.target.closest('[data-del-test]');
          if (delBtn && typeof testimonialsData !== 'undefined' && testimonialsData.length > 1) {
            const idx = Number(delBtn.getAttribute('data-del-test'));
            testimonialsData.splice(idx, 1);
            window.renderTestimonials();
            saveDraft();
          }
        });
      }
      const addTestBtn = document.getElementById('add-testimonial-btn');
      if (addTestBtn) addTestBtn.addEventListener('click', () => setTimeout(saveDraft, 0));
    }

    // D. Contacts & Copy Inputs Live Draft Tracking
    ['wa-primary', 'wa-secondary'].forEach((id) => {
      const inp = document.getElementById(id);
      if (inp) {
        inp.addEventListener('input', () => {
          const link = inp.parentElement ? inp.parentElement.querySelector('a') : null;
          if (link) link.href = 'https://wa.me/' + cleanWaDigits(inp.value);
          saveDraft();
        });
      }
    });

    const bookingList = document.getElementById('booking-services-list');
    if (bookingList) {
      bookingList.addEventListener('input', () => saveDraft());
      bookingList.addEventListener('click', () => setTimeout(saveDraft, 0));
    }
    const addBookingBtn = document.getElementById('add-booking-option-btn');
    if (addBookingBtn) addBookingBtn.addEventListener('click', () => setTimeout(saveDraft, 0));

    document.addEventListener('input', (e) => {
      if (
        e.target.closest('#view-contacts') ||
        e.target.closest('#view-testimonials') ||
        e.target.closest('main')
      ) {
        saveDraft();
      }
    });

    // E. Mobile CMS Listeners (cms/mobile.html)
    if (isMobilePage) {
      const drawerSave = document.getElementById('drawer-save-btn');
      if (drawerSave) drawerSave.addEventListener('click', () => setTimeout(saveDraft, 0));
      const mAddPkg = document.getElementById('m-add-pkg-btn');
      if (mAddPkg) mAddPkg.addEventListener('click', () => setTimeout(saveDraft, 0));
      const mLibGrid = document.getElementById('mobile-library-grid');
      if (mLibGrid) mLibGrid.addEventListener('click', () => setTimeout(saveDraft, 10));
      const mAddTest = document.getElementById('m-add-test-btn');
      if (mAddTest) mAddTest.addEventListener('click', () => setTimeout(saveDraft, 0));
      const mTestList = document.getElementById('m-testimonials-list');
      if (mTestList) {
        mTestList.addEventListener('input', () => {
          if (typeof mTestimonials !== 'undefined') {
            Array.from(mTestList.querySelectorAll('article')).forEach((art, idx) => {
              if (!mTestimonials[idx]) return;
              const nameInp = art.querySelector('input[aria-label="Client name"]');
              const locInp = art.querySelector('input[aria-label="Location"]');
              const quoteInp = art.querySelector('textarea[aria-label="Quote"]');
              if (nameInp) mTestimonials[idx].name = nameInp.value;
              if (locInp) mTestimonials[idx].place = locInp.value;
              if (quoteInp) mTestimonials[idx].quote = quoteInp.value;
            });
            saveDraft();
          }
        });
      }
    }
  }

  // =========================================================================
  // 5. HYDRATE DOM & GLOBAL OBJECTS FROM STATE + CAPTURE BACK TO STATE
  // =========================================================================
  function hydratePageFromState(state) {
    if (!state) return;

    // 1. Packages (Desktop & Mobile)
    if (typeof packagesData !== 'undefined' && state.packages) {
      Object.keys(state.packages).forEach((catKey) => {
        packagesData[catKey] = cloneData(state.packages[catKey]);
      });
      if (typeof window.renderPackages === 'function') window.renderPackages();
    }
    if (typeof mPackages !== 'undefined' && state.packages) {
      Object.keys(state.packages).forEach((catKey) => {
        if (state.packages[catKey] && Array.isArray(state.packages[catKey].items)) {
          mPackages[catKey] = cloneData(state.packages[catKey].items);
        }
      });
      if (typeof window.renderMobilePackages === 'function') window.renderMobilePackages();
    }

    // 2. Galleries (Desktop & Mobile)
    if (typeof galleriesData !== 'undefined' && state.galleries) {
      Object.keys(state.galleries).forEach((galKey) => {
        galleriesData[galKey] = state.galleries[galKey].map((slot) => ({
          img: toCmsImg(slot.img),
          title: slot.title || '',
          tag: slot.tag || '',
          alt: slot.alt || slot.title || ''
        }));
      });
      if (typeof window.renderGallery === 'function') window.renderGallery();
    }
    if (typeof mGalleries !== 'undefined' && state.galleries) {
      Object.keys(state.galleries).forEach((galKey) => {
        mGalleries[galKey] = state.galleries[galKey].map((slot) => ({
          img: toCmsImg(slot.img),
          title: slot.title || '',
          tag: slot.tag || '',
          alt: slot.alt || slot.title || ''
        }));
      });
      if (typeof window.renderMobileGallery === 'function') window.renderMobileGallery();
    }

    // 3. Hero Banners & 3D Folder Covers
    if (state.media) {
      const heroes = state.media.heroes || {};
      const heroMap = {
        'hero-img-home': heroes.home,
        'hero-img-wedding': heroes.wedding,
        'hero-img-prewed': heroes.prewed
      };
      Object.entries(heroMap).forEach(([id, src]) => {
        const el = document.getElementById(id);
        if (el && src) el.src = toCmsImg(src);
      });

      const folders = state.media.folders || {};
      const folderMap = {
        'folder-wed-1': folders.wedding && folders.wedding[0],
        'folder-wed-2': folders.wedding && folders.wedding[1],
        'folder-wed-3': folders.wedding && folders.wedding[2],
        'folder-pre-1': folders.prewedding && folders.prewedding[0],
        'folder-pre-2': folders.prewedding && folders.prewedding[1],
        'folder-pre-3': folders.prewedding && folders.prewedding[2],
        'folder-mile-1': folders.milestone && folders.milestone[0],
        'folder-mile-2': folders.milestone && folders.milestone[1],
        'folder-mile-3': folders.milestone && folders.milestone[2]
      };
      Object.entries(folderMap).forEach(([id, src]) => {
        const el = document.getElementById(id);
        if (el && src) el.src = toCmsImg(src);
      });
    }

    // 4. Contacts & Booking Form Options (Desktop & Mobile)
    if (state.contacts) {
      const c = state.contacts;
      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el && typeof val === 'string') el.value = val;
      };
      setVal('wa-primary', c.waPrimary);
      setVal('wa-secondary', c.waSecondary);
      setVal('ig-handle', c.instagram);
      setVal('site-url', c.website);
      setVal('email-primary', c.emailPrimary);
      setVal('email-secondary', c.emailSecondary);
      setVal('studio-tagline', c.tagline);
      setVal('wa-inquiry-template', c.inquiryTemplate);

      // Update Test Link hrefs
      const wa1 = document.getElementById('wa-primary');
      if (wa1 && wa1.parentElement && wa1.parentElement.querySelector('a')) {
        wa1.parentElement.querySelector('a').href = 'https://wa.me/' + cleanWaDigits(c.waPrimary);
      }
      const wa2 = document.getElementById('wa-secondary');
      if (wa2 && wa2.parentElement && wa2.parentElement.querySelector('a')) {
        wa2.parentElement.querySelector('a').href = 'https://wa.me/' + cleanWaDigits(c.waSecondary);
      }

      const bookingList = document.getElementById('booking-services-list');
      if (bookingList && Array.isArray(c.bookingServices)) {
        bookingList.innerHTML = c.bookingServices
          .map(
            (opt) => `
          <div class="flex items-center gap-2">
            <input type="text" value="${opt.replace(/"/g, '&quot;')}" class="track-dirty flex-1 rounded border border-light-outline px-3 py-1.5 font-body text-body-md">
            <button type="button" class="remove-row-btn w-8 h-8 rounded-full border border-light-outline text-light-on-surface-variant hover:border-primary" aria-label="Remove option">&times;</button>
          </div>
        `
          )
          .join('');
      }

      // Mobile Contact fields
      setVal('m-wa-1', c.waPrimary);
      setVal('m-wa-2', c.waSecondary);
      setVal('m-ig', c.instagram);
      setVal('m-email', c.emailPrimary);
      setVal('m-web', c.website);
    }

    // 5. Testimonials & Editorial Copy (Desktop & Mobile)
    if (typeof testimonialsData !== 'undefined' && Array.isArray(state.testimonials)) {
      testimonialsData.splice(0, testimonialsData.length, ...cloneData(state.testimonials));
      if (typeof window.renderTestimonials === 'function') window.renderTestimonials();
    }
    if (typeof mTestimonials !== 'undefined' && Array.isArray(state.testimonials)) {
      mTestimonials.splice(
        0,
        mTestimonials.length,
        ...state.testimonials.map((t) => ({
          name: t.name,
          place: t.location || t.place || '',
          service: t.service || 'Wedding',
          quote: t.quote,
          visible: t.visible !== false
        }))
      );
      if (typeof window.renderMobileTestimonials === 'function') window.renderMobileTestimonials();
    }

    if (state.copy) {
      const statInputs = [
        document.querySelector('input[aria-label="Trust stat 1"]'),
        document.querySelector('input[aria-label="Trust stat 2"]'),
        document.querySelector('input[aria-label="Trust stat 3"]')
      ];
      (state.copy.trustStats || []).forEach((val, idx) => {
        if (statInputs[idx]) statInputs[idx].value = val;
      });

      const copyContainer = statInputs[0] ? statInputs[0].closest('div')?.nextElementSibling : null;
      if (copyContainer) {
        const whyInputs = copyContainer.querySelectorAll('input[type="text"]');
        (state.copy.whyPillars || []).forEach((val, idx) => {
          if (whyInputs[idx]) whyInputs[idx].value = val;
        });
      }

      // Your Journey 4 steps
      const stepSpans = Array.from(document.querySelectorAll('span')).filter((s) =>
        /^Step [1-4]$/.test((s.textContent || '').trim())
      );
      stepSpans.forEach((sp, idx) => {
        const inp = sp.parentElement ? sp.parentElement.querySelector('input[type="text"]') : null;
        if (inp && state.copy.journeySteps && state.copy.journeySteps[idx]) {
          inp.value = state.copy.journeySteps[idx];
        }
      });
    }

    refreshPhotoPickers();
    updateOverviewKpis();
  }

  function captureDomIntoWorkingState() {
    if (!workingState) return;

    // 1. Packages
    if (typeof packagesData !== 'undefined') {
      workingState.packages = cloneData(packagesData);
    } else if (typeof mPackages !== 'undefined') {
      workingState.packages = workingState.packages || {};
      Object.keys(mPackages).forEach((catKey) => {
        workingState.packages[catKey] = workingState.packages[catKey] || {
          startingFrom: 'From Rp ' + ((mPackages[catKey][0] && mPackages[catKey][0].price) || '1.000.000'),
          label: catKey,
          items: []
        };
        workingState.packages[catKey].items = mPackages[catKey].map((p) =>
          Object.assign({ visible: true, featured: false }, cloneData(p))
        );
      });
    }

    // 2. Galleries
    if (typeof galleriesData !== 'undefined') {
      workingState.galleries = workingState.galleries || {};
      Object.keys(galleriesData).forEach((galKey) => {
        workingState.galleries[galKey] = galleriesData[galKey].map((slot) => ({
          img: toRootImg(slot.img),
          title: slot.title || '',
          tag: slot.tag || '',
          alt: slot.alt || slot.title || ''
        }));
      });
    } else if (typeof mGalleries !== 'undefined') {
      workingState.galleries = workingState.galleries || {};
      Object.keys(mGalleries).forEach((galKey) => {
        const existing = workingState.galleries[galKey] || [];
        workingState.galleries[galKey] = mGalleries[galKey].map((slot, idx) => ({
          img: toRootImg(slot.img),
          title: slot.title || (existing[idx] && existing[idx].title) || '',
          tag: slot.tag || (existing[idx] && existing[idx].tag) || '',
          alt: slot.alt || (existing[idx] && existing[idx].alt) || slot.title || ''
        }));
      });
    }

    // 3. Heroes & 3D Folders
    const heroHome = document.getElementById('hero-img-home');
    const heroWed = document.getElementById('hero-img-wedding');
    const heroPre = document.getElementById('hero-img-prewed');
    if (heroHome || heroWed || heroPre) {
      workingState.media = workingState.media || { heroes: {}, folders: {} };
      if (heroHome) workingState.media.heroes.home = toRootImg(heroHome.getAttribute('src'));
      if (heroWed) workingState.media.heroes.wedding = toRootImg(heroWed.getAttribute('src'));
      if (heroPre) workingState.media.heroes.prewed = toRootImg(heroPre.getAttribute('src'));
    }

    const readFolder = (ids) =>
      ids
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .map((el) => toRootImg(el.getAttribute('src')));

    if (document.getElementById('folder-wed-1')) {
      workingState.media.folders.wedding = readFolder(['folder-wed-1', 'folder-wed-2', 'folder-wed-3']);
      workingState.media.folders.prewedding = readFolder(['folder-pre-1', 'folder-pre-2', 'folder-pre-3']);
      workingState.media.folders.milestone = readFolder(['folder-mile-1', 'folder-mile-2', 'folder-mile-3']);
    }

    // 4. Contacts
    workingState.contacts = workingState.contacts || {};
    const readVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : null;
    };

    if (document.getElementById('wa-primary')) {
      workingState.contacts.waPrimary = readVal('wa-primary');
      workingState.contacts.waPrimaryDigits = cleanWaDigits(workingState.contacts.waPrimary, '6285798733941');
      workingState.contacts.waSecondary = readVal('wa-secondary');
      workingState.contacts.waSecondaryDigits = cleanWaDigits(workingState.contacts.waSecondary, '6285793712317');
      workingState.contacts.instagram = readVal('ig-handle');
      workingState.contacts.website = readVal('site-url');
      workingState.contacts.emailPrimary = readVal('email-primary');
      workingState.contacts.emailSecondary = readVal('email-secondary');
      workingState.contacts.tagline = readVal('studio-tagline');
      workingState.contacts.inquiryTemplate = readVal('wa-inquiry-template');
    } else if (document.getElementById('m-wa-1')) {
      workingState.contacts.waPrimary = readVal('m-wa-1');
      workingState.contacts.waPrimaryDigits = cleanWaDigits(workingState.contacts.waPrimary, '6285798733941');
      workingState.contacts.waSecondary = readVal('m-wa-2');
      workingState.contacts.waSecondaryDigits = cleanWaDigits(workingState.contacts.waSecondary, '6285793712317');
      workingState.contacts.instagram = readVal('m-ig');
      workingState.contacts.emailPrimary = readVal('m-email');
      workingState.contacts.website = readVal('m-web');
    }

    const bookingList = document.getElementById('booking-services-list');
    if (bookingList) {
      workingState.contacts.bookingServices = Array.from(bookingList.querySelectorAll('input[type="text"]'))
        .map((inp) => inp.value.trim())
        .filter(Boolean);
    }

    // 5. Testimonials & Copy
    if (typeof testimonialsData !== 'undefined') {
      workingState.testimonials = cloneData(testimonialsData);
    } else if (typeof mTestimonials !== 'undefined') {
      const prev = workingState.testimonials || [];
      workingState.testimonials = mTestimonials.map((t, idx) => ({
        name: t.name,
        location: t.place || (prev[idx] && prev[idx].location) || '',
        service: t.service || (prev[idx] && prev[idx].service) || 'Wedding',
        quote: t.quote,
        visible: t.visible !== false
      }));
    }

    const stat1 = document.querySelector('input[aria-label="Trust stat 1"]');
    if (stat1) {
      workingState.copy = workingState.copy || {};
      workingState.copy.trustStats = [
        stat1.value.trim(),
        (document.querySelector('input[aria-label="Trust stat 2"]')?.value || '').trim(),
        (document.querySelector('input[aria-label="Trust stat 3"]')?.value || '').trim()
      ];
      const whyContainer = stat1.closest('div')?.nextElementSibling;
      if (whyContainer) {
        workingState.copy.whyPillars = Array.from(whyContainer.querySelectorAll('input[type="text"]')).map((i) =>
          i.value.trim()
        );
      }
      const stepSpans = Array.from(document.querySelectorAll('span')).filter((s) =>
        /^Step [1-4]$/.test((s.textContent || '').trim())
      );
      if (stepSpans.length === 4) {
        workingState.copy.journeySteps = stepSpans.map((sp) =>
          (sp.parentElement?.querySelector('input[type="text"]')?.value || '').trim()
        );
      }
    }
  }

  function updateOverviewKpis() {
    if (!workingState) return;
    const pkgCats = Object.values(workingState.packages || {});
    const totalVisiblePkgs = pkgCats.reduce(
      (sum, cat) => sum + ((cat.items || []).filter((i) => i.visible !== false).length || 0),
      0
    );
    const totalGalSlots = Object.values(workingState.galleries || {}).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0
    );
    const visibleReviews = (workingState.testimonials || []).filter((t) => t.visible !== false).length;

    const pkgStat = document.getElementById('stat-package-count');
    if (pkgStat) pkgStat.textContent = String(totalVisiblePkgs);
    const testStat = document.getElementById('stat-testimonial-count');
    if (testStat) testStat.textContent = String(visibleReviews);

    // Also update standalone overview.html KPI cards
    if (currentFile === 'overview.html') {
      const kpiCards = document.querySelectorAll('main .grid:first-child article');
      if (kpiCards[0]) {
        const num = kpiCards[0].querySelector('.tabular-nums');
        if (num) num.textContent = String(pkgCats.length || 7);
      }
      if (kpiCards[1]) {
        const num = kpiCards[1].querySelector('.tabular-nums');
        if (num) num.textContent = String(totalVisiblePkgs);
      }
      if (kpiCards[2]) {
        const num = kpiCards[2].querySelector('.tabular-nums');
        if (num) num.textContent = `${totalGalSlots} / ${totalGalSlots}`;
      }
      if (kpiCards[3]) {
        const num = kpiCards[3].querySelector('.tabular-nums');
        if (num) num.textContent = String(visibleReviews);
      }
    }
  }

  // =========================================================================
  // 6. GITHUB -> VERCEL AUTO-DEPLOY CLOUD SYNC
  // =========================================================================
  function getGhConfig() {
    try {
      const cfg = JSON.parse(localStorage.getItem(GH_CONFIG_KEY) || 'null');
      if (cfg && cfg.token) {
        return {
          token: cfg.token,
          repo: cfg.repo || DEFAULT_REPO,
          branch: cfg.branch || DEFAULT_BRANCH
        };
      }
    } catch (_) {}
    return null;
  }

  function utf8ToBase64(str) {
    return btoa(unescape(encodeURIComponent(str)));
  }

  async function githubPutFile(cfg, filePath, base64Content, commitMsg) {
    const apiUrl = `https://api.github.com/repos/${cfg.repo}/contents/${filePath}`;
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cfg.token}`,
      'X-GitHub-Api-Version': '2022-11-28'
    };

    let existingSha = null;
    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, { headers });
    if (getRes.ok) {
      const info = await getRes.json();
      existingSha = info.sha;
    }

    const body = {
      message: commitMsg,
      content: base64Content,
      branch: cfg.branch
    };
    if (existingSha) body.sha = existingSha;

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
      body: JSON.stringify(body)
    });

    if (!putRes.ok) {
      const errBody = await putRes.json().catch(() => ({}));
      throw new Error(errBody.message || `GitHub API error (${putRes.status})`);
    }
    return putRes.json();
  }

  async function pushStateToGitHub(stateToPush) {
    const cfg = getGhConfig();
    if (!cfg) return false;

    const cleanCopy = cloneData(stateToPush);
    const dataUrlMap = new Map();

    // Upload any new data:image/* custom photos as real files in images/
    for (const item of cleanCopy.customUploads || []) {
      if (item.dataUrl && item.dataUrl.startsWith('data:image/') && item.path) {
        const b64 = item.dataUrl.split(',')[1];
        if (b64) {
          await githubPutFile(cfg, item.path, b64, `CMS: Upload studio photo ${item.path}`);
          dataUrlMap.set(item.dataUrl, item.path);
          delete item.dataUrl;
        }
      }
    }

    const replaceDataUrls = (val) => {
      if (typeof val === 'string' && dataUrlMap.has(val)) return dataUrlMap.get(val);
      if (Array.isArray(val)) return val.map(replaceDataUrls);
      if (val && typeof val === 'object') {
        Object.keys(val).forEach((k) => {
          val[k] = replaceDataUrls(val[k]);
        });
      }
      return val;
    };
    replaceDataUrls(cleanCopy);
    delete cleanCopy.customUploads;

    const jsonStr = JSON.stringify(cleanCopy, null, 2) + '\n';
    await githubPutFile(
      cfg,
      'site-data.json',
      utf8ToBase64(jsonStr),
      'CMS: Update Visualize Photography site-data.json'
    );
    return true;
  }

  // =========================================================================
  // 7. PUBLISH, DISCARD & SIDEBAR / SETTINGS UI CONTROLS
  // =========================================================================
  async function publishChanges(e) {
    if (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    captureDomIntoWorkingState();
    workingState.cmsPublished = true;
    workingState.updatedAt = new Date().toISOString();
    publishedState = cloneData(workingState);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(publishedState));
      localStorage.removeItem(DRAFT_KEY);
    } catch (_) {
      notifyToast('Penyimpanan browser penuh — kurangi ukuran foto upload.');
      return;
    }

    if (syncChannel) {
      syncChannel.postMessage({ type: 'cms-publish', state: publishedState });
    }

    markDirty(false);
    updateOverviewKpis();

    const ghCfg = getGhConfig();
    if (ghCfg) {
      notifyToast('Menyimpan & mengirim update ke GitHub → Vercel...');
      try {
        await pushStateToGitHub(publishedState);
        notifyToast('Published! Vercel sedang auto-deploy ke seluruh pengunjung.');
      } catch (err) {
        notifyToast('Tersimpan lokal, tapi GitHub Sync gagal: ' + err.message);
      }
    } else {
      notifyToast('Perubahan disimpan & langsung tampil di Website!');
    }
  }

  function discardChanges(e) {
    if (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    localStorage.removeItem(DRAFT_KEY);
    workingState = cloneData(publishedState);
    hydratePageFromState(workingState);
    markDirty(false);
    notifyToast('Perubahan yang belum disimpan dibatalkan.');
  }

  function injectWorkspaceControls() {
    // Intercept Publish & Discard buttons in capture phase so our unified state runs first
    const pubBtn = document.getElementById('publish-btn') || document.getElementById('m-publish-btn');
    if (pubBtn) pubBtn.addEventListener('click', publishChanges, true);

    const discBtn = document.getElementById('discard-btn');
    if (discBtn) discBtn.addEventListener('click', discardChanges, true);

    // Add Cloud Sync / Settings button to Desktop Topbar
    if (pubBtn && !isMobilePage && pubBtn.parentElement) {
      const settingsBtn = document.createElement('button');
      settingsBtn.type = 'button';
      settingsBtn.id = 'cms-cloud-settings-btn';
      settingsBtn.title = 'Cloud Sync (GitHub/Vercel), Backup JSON & Password';
      settingsBtn.className =
        'inline-flex items-center justify-center gap-1.5 rounded-full border border-light-outline bg-light-surface text-light-on-surface px-4 py-2 font-body text-label-lg transition-colors duration-state-change hover:border-primary';
      settingsBtn.innerHTML = `
        <span class="material-symbols-outlined text-body-md" aria-hidden="true">cloud_sync</span>
        <span class="hidden sm:inline">Cloud Sync</span>
      `;
      pubBtn.parentElement.insertBefore(settingsBtn, pubBtn.parentElement.firstChild);
      settingsBtn.addEventListener('click', openSettingsModal);
    }

    // Add Mobile CMS switch + Sign Out links to Desktop Sidebar Footer
    const sidebarFooter = document.querySelector('#cms-sidebar > div:last-child');
    if (sidebarFooter && !document.getElementById('cms-sidebar-extra-actions')) {
      const extra = document.createElement('div');
      extra.id = 'cms-sidebar-extra-actions';
      extra.className = 'flex items-center justify-between gap-2 pt-2 border-t border-dark-outline/30 px-1';
      extra.innerHTML = `
        <a href="mobile.html" class="inline-flex items-center gap-1 font-body text-label-sm uppercase text-dark-on-surface-variant hover:text-on-forest-shadow transition-colors">
          <span class="material-symbols-outlined" style="font-size:15px">smartphone</span>
          <span>Mobile CMS</span>
        </a>
        <button type="button" id="cms-signout-btn" class="inline-flex items-center gap-1 font-body text-label-sm uppercase text-dark-on-surface-variant hover:text-on-forest-shadow transition-colors">
          <span class="material-symbols-outlined" style="font-size:15px">logout</span>
          <span>Sign Out</span>
        </button>
      `;
      sidebarFooter.appendChild(extra);
    }

    // Add Desktop CMS switch + Cloud Sync + Sign Out to Mobile Top Header
    if (isMobilePage) {
      const mobileHeaderRight = document.getElementById('mobile-sync-badge')?.parentElement;
      if (mobileHeaderRight) {
        const cloudBtn = document.createElement('button');
        cloudBtn.type = 'button';
        cloudBtn.setAttribute('aria-label', 'Cloud Sync & Settings');
        cloudBtn.className =
          'inline-flex items-center justify-center w-8 h-8 rounded-full border border-dark-outline text-on-forest-shadow hover:bg-dark-surface-container';
        cloudBtn.innerHTML = '<span class="material-symbols-outlined text-body-md">cloud_sync</span>';
        cloudBtn.addEventListener('click', openSettingsModal);
        mobileHeaderRight.appendChild(cloudBtn);

        const deskLink = document.createElement('a');
        deskLink.href = 'index.html';
        deskLink.setAttribute('aria-label', 'Switch to Desktop CMS');
        deskLink.title = 'Desktop CMS';
        deskLink.className =
          'inline-flex items-center justify-center w-8 h-8 rounded-full border border-dark-outline text-on-forest-shadow hover:bg-dark-surface-container';
        deskLink.innerHTML = '<span class="material-symbols-outlined text-body-md">desktop_windows</span>';
        mobileHeaderRight.appendChild(deskLink);
      }
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('#cms-signout-btn')) {
        localStorage.removeItem(AUTH_KEY);
        sessionStorage.removeItem(AUTH_KEY);
        window.location.href = 'login.html';
      }
    });
  }

  function openSettingsModal() {
    let modal = document.getElementById('cms-settings-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cms-settings-modal';
      modal.className = 'fixed inset-0 z-50 bg-dark-surface/80 flex items-center justify-center p-4';
      modal.innerHTML = `
        <div class="bg-light-surface text-light-on-surface rounded-md border border-light-outline max-w-lg w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-2xl">
          <div class="flex items-center justify-between border-b border-light-outline/60 pb-3">
            <div>
              <span class="font-label text-label-sm uppercase text-accent">Studio Configuration</span>
              <h2 class="font-title text-headline-md text-light-on-surface">Cloud Sync, Backup &amp; Access</h2>
            </div>
            <button type="button" id="close-cms-settings" class="w-8 h-8 rounded-full border border-light-outline flex items-center justify-center">&times;</button>
          </div>

          <!-- GitHub -> Vercel Auto-Deploy -->
          <div class="rounded border border-light-outline bg-soft-mist/30 p-4 flex flex-col gap-2.5">
            <div class="flex items-center justify-between">
              <span class="font-body text-label-lg text-primary">GitHub → Vercel Global Auto-Deploy (Opsional)</span>
              <span id="gh-sync-pill" class="rounded-full px-2.5 py-0.5 font-label text-label-sm uppercase border border-light-outline">Browser Mode</span>
            </div>
            <p class="font-body text-body-md text-light-on-surface-variant">
              Secara default, <strong>Save &amp; Publish</strong> langsung memperbarui website di browser ini. Agar perubahan otomatis ter-deploy permanen ke Vercel untuk semua pengunjung, masukkan GitHub Fine-Grained Token (permission: <em>Contents: Read &amp; Write</em> pada repo <code>${DEFAULT_REPO}</code>).
            </p>
            <input id="gh-repo-input" type="text" placeholder="owner/repo" class="rounded border border-light-outline bg-light-surface px-3 py-1.5 font-body text-body-md">
            <input id="gh-token-input" type="password" placeholder="github_pat_... atau ghp_..." class="rounded border border-light-outline bg-light-surface px-3 py-1.5 font-body text-body-md">
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button type="button" id="save-gh-cfg-btn" class="rounded-full bg-primary text-on-primary px-4 py-1.5 font-body text-label-lg hover:bg-accent transition-colors">Simpan Token GitHub</button>
              <button type="button" id="clear-gh-cfg-btn" class="rounded-full border border-light-outline px-4 py-1.5 font-body text-label-lg hover:border-primary transition-colors">Hapus Token</button>
            </div>
          </div>

          <!-- Export / Import / Reset JSON -->
          <div class="rounded border border-light-outline p-4 flex flex-col gap-2.5">
            <span class="font-body text-label-lg text-light-on-surface">Backup &amp; Restore Data Website (JSON)</span>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="export-json-btn" class="rounded-full border border-primary text-primary px-4 py-1.5 font-body text-label-lg hover:bg-primary hover:text-on-primary transition-colors">Download site-data.json</button>
              <label class="rounded-full border border-light-outline px-4 py-1.5 font-body text-label-lg cursor-pointer hover:border-primary transition-colors">
                <span>Import JSON</span>
                <input id="import-json-input" type="file" accept="application/json,.json" class="sr-only">
              </label>
              <button type="button" id="reset-factory-btn" class="rounded-full border border-red-300 text-red-700 px-4 py-1.5 font-body text-label-lg hover:bg-red-50 transition-colors">Reset ke Default</button>
            </div>
          </div>

          <!-- Admin Credentials -->
          <div class="rounded border border-light-outline p-4 flex flex-col gap-2.5">
            <span class="font-body text-label-lg text-light-on-surface">Admin Login Credentials</span>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input id="admin-email-cfg" type="text" placeholder="Admin Email" class="rounded border border-light-outline px-3 py-1.5 font-body text-body-md">
              <input id="admin-pwd-cfg" type="text" placeholder="Admin Password" class="rounded border border-light-outline px-3 py-1.5 font-body text-body-md">
            </div>
            <div class="flex items-center justify-between pt-1">
              <button type="button" id="save-creds-btn" class="rounded-full border border-primary text-primary px-4 py-1.5 font-body text-label-lg hover:bg-primary hover:text-on-primary transition-colors">Update Login</button>
              <button type="button" id="cms-signout-btn" class="rounded-full border border-light-outline px-4 py-1.5 font-body text-label-lg hover:border-primary transition-colors">Sign Out</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('#close-cms-settings')) {
          modal.setAttribute('hidden', '');
        }
      });

      document.getElementById('save-gh-cfg-btn').addEventListener('click', () => {
        const repo = document.getElementById('gh-repo-input').value.trim() || DEFAULT_REPO;
        const token = document.getElementById('gh-token-input').value.trim();
        if (!token) {
          notifyToast('Masukkan GitHub Personal Access Token terlebih dahulu.');
          return;
        }
        localStorage.setItem(GH_CONFIG_KEY, JSON.stringify({ repo, token, branch: DEFAULT_BRANCH }));
        refreshSettingsModalFields();
        notifyToast('GitHub Auto-Deploy aktif! Klik Save & Publish untuk deploy.');
      });

      document.getElementById('clear-gh-cfg-btn').addEventListener('click', () => {
        localStorage.removeItem(GH_CONFIG_KEY);
        refreshSettingsModalFields();
        notifyToast('Token GitHub dihapus dari browser.');
      });

      document.getElementById('export-json-btn').addEventListener('click', () => {
        captureDomIntoWorkingState();
        const blob = new Blob([JSON.stringify(workingState, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'site-data.json';
        a.click();
        URL.revokeObjectURL(a.href);
      });

      document.getElementById('import-json-input').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const imported = JSON.parse(reader.result);
            workingState = mergeStates(baseData, imported);
            hydratePageFromState(workingState);
            saveDraft();
            modal.setAttribute('hidden', '');
            notifyToast('Data JSON berhasil di-import! Klik Save & Publish untuk menerapkan.');
          } catch (_) {
            notifyToast('File JSON tidak valid.');
          }
        };
        reader.readAsText(file);
      });

      document.getElementById('reset-factory-btn').addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(DRAFT_KEY);
        publishedState = cloneData(baseData);
        workingState = cloneData(baseData);
        hydratePageFromState(workingState);
        markDirty(false);
        if (syncChannel) syncChannel.postMessage({ type: 'cms-publish', state: publishedState });
        modal.setAttribute('hidden', '');
        notifyToast('CMS dikembalikan ke data default awal.');
      });

      document.getElementById('save-creds-btn').addEventListener('click', () => {
        const email = document.getElementById('admin-email-cfg').value.trim();
        const password = document.getElementById('admin-pwd-cfg').value;
        if (!email || !password) {
          notifyToast('Email & password tidak boleh kosong.');
          return;
        }
        localStorage.setItem(CREDS_KEY, JSON.stringify({ email, password }));
        notifyToast('Kredensial login Admin berhasil diperbarui.');
      });
    }

    refreshSettingsModalFields();
    modal.removeAttribute('hidden');
  }

  function refreshSettingsModalFields() {
    const ghCfg = getGhConfig();
    const repoInp = document.getElementById('gh-repo-input');
    const tokInp = document.getElementById('gh-token-input');
    const pill = document.getElementById('gh-sync-pill');
    if (repoInp) repoInp.value = (ghCfg && ghCfg.repo) || DEFAULT_REPO;
    if (tokInp) tokInp.value = (ghCfg && ghCfg.token) || '';
    if (pill) {
      if (ghCfg) {
        pill.textContent = 'GitHub Connected';
        pill.className = 'rounded-full px-2.5 py-0.5 font-label text-label-sm uppercase bg-primary text-on-primary';
      } else {
        pill.textContent = 'Browser Mode';
        pill.className = 'rounded-full px-2.5 py-0.5 font-label text-label-sm uppercase border border-light-outline';
      }
    }
    const creds = getStoredCreds();
    const emInp = document.getElementById('admin-email-cfg');
    const pwInp = document.getElementById('admin-pwd-cfg');
    if (emInp) emInp.value = creds.email;
    if (pwInp) pwInp.value = creds.password;
  }

  // =========================================================================
  // 8. BOOTSTRAP CMS WORKSPACE
  // =========================================================================
  async function initCmsWorkspace() {
    installRendererEnhancements();
    injectWorkspaceControls();

    const fallback = buildFallbackFromGlobals();
    try {
      const res = await fetch('../site-data.json?t=' + Date.now(), { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        baseData = mergeStates(fallback, json);
      } else {
        baseData = fallback;
      }
    } catch (_) {
      baseData = fallback;
    }

    let savedPublished = null;
    let savedDraft = null;
    try {
      savedPublished = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      savedDraft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    } catch (_) {}

    publishedState = mergeStates(baseData, savedPublished);
    if (savedDraft) {
      workingState = mergeStates(publishedState, savedDraft);
      hydratePageFromState(workingState);
      markDirty(true);
    } else {
      workingState = cloneData(publishedState);
      hydratePageFromState(workingState);
      markDirty(false);
    }

    // Keep open CMS tabs in sync when publishing from another tab
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          publishedState = mergeStates(baseData, JSON.parse(e.newValue));
          if (!localStorage.getItem(DRAFT_KEY)) {
            workingState = cloneData(publishedState);
            hydratePageFromState(workingState);
            markDirty(false);
          }
        } catch (_) {}
      }
    });
  }

  initCmsWorkspace();
})();
