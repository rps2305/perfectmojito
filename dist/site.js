// Mobile menu toggle with accessibility
const menuToggle = document.getElementById('menu-toggle');
const menuClose = document.getElementById('menu-close');
const mobileMenu = document.getElementById('mobile-menu');
const menuBackdrop = document.getElementById('mobile-menu-backdrop');

function closeMobileMenu() {
  mobileMenu.inert = true;
  mobileMenu?.classList.add('translate-x-full');
  menuBackdrop?.classList.add('opacity-0', 'pointer-events-none');
  menuBackdrop?.classList.remove('opacity-100');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.focus();
  document.body.style.overflow = '';
}

function openMobileMenu() {
  mobileMenu.inert = false;
  mobileMenu?.classList.remove('translate-x-full');
  menuBackdrop?.classList.remove('opacity-0', 'pointer-events-none');
  menuBackdrop?.classList.add('opacity-100');
  menuToggle?.setAttribute('aria-expanded', 'true');
  mobileMenu?.querySelector('a')?.focus();
  document.body.style.overflow = 'hidden';
}

menuToggle?.addEventListener('click', () => {
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  if (isExpanded) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
});

menuClose?.addEventListener('click', closeMobileMenu);

// Close mobile menu on backdrop click
menuBackdrop?.addEventListener('click', closeMobileMenu);

// Close mobile menu on link click
mobileMenu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// Close mobile menu on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu && !mobileMenu.classList.contains('translate-x-full')) {
    closeMobileMenu();
    return;
  }

  if (!galleryLightbox || galleryLightbox.classList.contains('hidden')) {
    return;
  }

  if (e.key === 'Escape') {
    closeGallery();
  } else if (e.key === 'ArrowLeft') {
    stepGallery(-1);
  } else if (e.key === 'ArrowRight') {
    stepGallery(1);
  }
});

// Focus trap for mobile menu
mobileMenu?.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    const focusableElements = mobileMenu.querySelectorAll('button, a, [tabindex]:not([tabindex="-1"])');
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement?.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement?.focus();
    }
  }
});

// Scroll animations with reduced motion support
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    el.classList.add('visible'); // Show immediately if reduced motion
    observer.observe(el);
  });
} else {
  // Show all animations immediately for reduced motion
  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    el.classList.add('visible');
  });
}

// Navbar background on scroll
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    nav.classList.add('shadow-lg', 'shadow-rum-200/30');
  } else {
    nav.classList.remove('shadow-lg', 'shadow-rum-200/30');
  }
});

// Fullscreen gallery viewer
const galleryItems = [
  {
    webp: 'images/webp/mojito01-480.webp 480w, images/webp/mojito01-960.webp 960w, images/webp/mojito01-1600.webp 1600w',
    alt: 'Mojito in hoog glas met limoenschijf en veel ijs',
    caption: 'Klassieke opbouw: hoog glas, veel ijs en een limoenaccent dat fris blijft ogen.'
  },
  {
    webp: 'images/webp/mojito02-480.webp 480w, images/webp/mojito02-960.webp 960w, images/webp/mojito02-1600.webp 1600w',
    alt: 'Frisse mojito met munt, limoen en transparant glas op een lichte tafel',
    caption: 'Een lichte, open presentatie waarin munt en citrus de hoofdrol pakken zonder drukte.'
  },
  {
    webp: 'images/webp/mojito03-480.webp 480w, images/webp/mojito03-960.webp 960w, images/webp/mojito03-1600.webp 1600w',
    alt: 'Mojito met royale muntgarnish en sprankelend ijs in close-up',
    caption: 'De garnish mag royaal zijn, zolang hij de geur versterkt en het glas niet overneemt.'
  },
  {
    webp: 'images/webp/mojito04-480.webp 480w, images/webp/mojito04-960.webp 960w, images/webp/mojito04-1600.webp 1600w',
    alt: 'Mojito met limoenpartjes en munt in een zomerse setting',
    caption: 'Limoenpartjes geven visuele energie, maar de presentatie blijft schoon en helder.'
  },
  {
    webp: 'images/webp/mojito06-480.webp 480w, images/webp/mojito06-960.webp 960w, images/webp/mojito06-1600.webp 1600w',
    alt: 'Lange mojito met munt en limoen in helder daglicht',
    caption: 'Een lange, luchtige serve die goed laat zien hoeveel ruimte ijs en aroma nodig hebben.'
  }
];

const galleryLightbox = document.getElementById('gallery-lightbox');
const gallerySource = document.getElementById('gallery-lightbox-source');
const galleryImage = document.getElementById('gallery-lightbox-image');
const galleryCaption = document.getElementById('gallery-caption');
const galleryCounter = document.getElementById('gallery-counter');
const galleryClose = document.getElementById('gallery-close');
const galleryPrev = document.getElementById('gallery-prev');
const galleryNext = document.getElementById('gallery-next');
const galleryTriggers = Array.from(document.querySelectorAll('[data-gallery-trigger]'));
const galleryThumbs = Array.from(document.querySelectorAll('[data-gallery-thumb]'));
let activeGalleryIndex = 0;
let lastGalleryTrigger = null;

function updateGallery(index) {
  const item = galleryItems[index];
  if (!item || !galleryImage || !gallerySource || !galleryCaption || !galleryCounter) return;

  activeGalleryIndex = index;
  gallerySource.srcset = item.webp;
  galleryImage.src = item.webp.split(' ')[0];
  galleryImage.alt = item.alt;
  galleryCaption.textContent = item.caption;
  galleryCounter.textContent = `Foto ${index + 1} / ${galleryItems.length}`;

  galleryThumbs.forEach((thumb, thumbIndex) => {
    thumb.classList.toggle('ring-rum-300', thumbIndex === index);
    thumb.classList.toggle('ring-2', thumbIndex === index);
    thumb.classList.toggle('opacity-100', thumbIndex === index);
    thumb.classList.toggle('opacity-60', thumbIndex !== index);
    thumb.setAttribute('aria-current', thumbIndex === index ? 'true' : 'false');
  });
}

function openGallery(index, trigger) {
  if (!galleryLightbox) return;
  lastGalleryTrigger = trigger ?? null;
  updateGallery(index);
  galleryLightbox.classList.remove('hidden');
  galleryLightbox.inert = false;
  document.body.style.overflow = 'hidden';
  galleryClose?.focus();
}

function closeGallery() {
  if (!galleryLightbox) return;
  galleryLightbox.classList.add('hidden');
  galleryLightbox.inert = true;
  document.body.style.overflow = '';
  lastGalleryTrigger?.focus();
}

function stepGallery(direction) {
  const nextIndex = (activeGalleryIndex + direction + galleryItems.length) % galleryItems.length;
  updateGallery(nextIndex);
}

galleryTriggers.forEach((trigger, index) => {
  trigger.addEventListener('click', () => openGallery(index, trigger));
});

galleryThumbs.forEach((thumb, index) => {
  thumb.addEventListener('click', () => updateGallery(index));
});

galleryClose?.addEventListener('click', closeGallery);
galleryPrev?.addEventListener('click', () => stepGallery(-1));
galleryNext?.addEventListener('click', () => stepGallery(1));
galleryLightbox?.addEventListener('click', (event) => {
  if (event.target === galleryLightbox) {
    closeGallery();
  }
});
