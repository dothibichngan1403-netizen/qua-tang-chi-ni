(() => {
  'use strict';

  const TOTAL_PAGES = 6;
  let currentPage = 1;
  let fontScale = 1;
  let currentLightboxIndex = 0;

  const overlay = document.getElementById('welcome-overlay');
  const openGiftBtn = document.getElementById('open-gift-btn');
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');

  const pages = Array.from(document.querySelectorAll('.lucky-page'));
  const dots = Array.from(document.querySelectorAll('.dot'));
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const pageNextCtas = Array.from(document.querySelectorAll('.next-page-btn'));

  const fontDecBtn = document.getElementById('font-dec');
  const fontIncBtn = document.getElementById('font-inc');

  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  const copyPhoneBtns = [
    document.getElementById('copy-phone-btn'),
    document.getElementById('footer-copy-btn'),
  ].filter(Boolean);
  const toastEl = document.getElementById('toast');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function updateMusicUI(playing) {
    if (!musicToggle || !musicLabel) return;
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicLabel.textContent = playing ? 'Nhạc: Đang phát' : 'Nhạc: Tắt';
  }

  async function playMusic() {
    if (!bgMusic) return;
    try {
      bgMusic.volume = 0.65;
      await bgMusic.play();
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      playMusic();
    } else {
      bgMusic.pause();
      updateMusicUI(false);
    }
  }

  function goToPage(target) {
    const next = Math.max(1, Math.min(TOTAL_PAGES, Number(target)));
    if (next === currentPage && pages[next - 1]?.classList.contains('is-active')) return;
    currentPage = next;

    pages.forEach((sec) => {
      const p = Number(sec.dataset.page);
      sec.classList.toggle('is-active', p === currentPage);
    });

    dots.forEach((dot) => {
      const p = Number(dot.dataset.goto);
      const active = p === currentPage;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === TOTAL_PAGES;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyFontScale(nextScale) {
    fontScale = Math.max(0.85, Math.min(1.3, Number(nextScale.toFixed(2))));
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    showToast(`Cỡ chữ: ${Math.round(fontScale * 100)}%`);
  }

  function openLightbox(index) {
    if (!galleryCards.length || !lightbox) return;
    currentLightboxIndex = (index + galleryCards.length) % galleryCards.length;
    const card = galleryCards[currentLightboxIndex];
    const img = card.querySelector('img');
    const cap = card.querySelector('.gallery-caption');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = cap ? cap.textContent : img.alt;
    lightbox.hidden = false;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
  }

  // Welcome Card Event
  if (openGiftBtn) {
    openGiftBtn.addEventListener('click', () => {
      overlay?.classList.add('is-hidden');
      playMusic();
    });
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', toggleMusic);
  }

  // Page Navigation Events
  dots.forEach((dot) => {
    dot.addEventListener('click', () => goToPage(dot.dataset.goto));
  });
  prevBtn?.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => goToPage(currentPage + 1));
  pageNextCtas.forEach((btn) => {
    btn.addEventListener('click', () => goToPage(currentPage + 1));
  });

  // Font Accessibility
  fontDecBtn?.addEventListener('click', () => applyFontScale(fontScale - 0.08));
  fontIncBtn?.addEventListener('click', () => applyFontScale(fontScale + 0.08));

  // Gallery Lightbox Events
  galleryCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
  });
  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => openLightbox(currentLightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => openLightbox(currentLightboxIndex + 1));
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(currentLightboxIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(currentLightboxIndex + 1);
      return;
    }
    if (overlay && !overlay.classList.contains('is-hidden')) return;
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
  });

  // Touch Swipe Navigation for Mobile
  let touchStartX = 0;
  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (lightbox && !lightbox.hidden) return;
    if (overlay && !overlay.classList.contains('is-hidden')) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goToPage(currentPage + 1);
      else goToPage(currentPage - 1);
    }
  }, { passive: true });

  // Copy Phone Number
  copyPhoneBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const phone = '0902.65.2225';
      try {
        await navigator.clipboard.writeText(phone);
        showToast(`Đã sao chép số điện thoại: ${phone}`);
      } catch {
        showToast(`Số điện thoại Ngân Đỗ: ${phone}`);
      }
    });
  });

  // Init
  goToPage(1);
})();
