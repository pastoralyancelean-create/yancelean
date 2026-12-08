// Init icons
if (window.lucide) {
    lucide.createIcons();
}

// Media fallback: show a styled placeholder when an image fails to load
document.querySelectorAll('.media-fallback img').forEach((image) => {
    const showFallback = () => image.parentElement.classList.add('image-unavailable');
    image.addEventListener('error', showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
});

// Open a selected hero artwork in a modal preview.
const heroPhotoDialog = document.getElementById('heroPhotoDialog');
const heroPhotoPreview = heroPhotoDialog?.querySelector('.hero-photo-preview');
const heroPhotoClose = document.getElementById('heroPhotoClose');
const heroArtworkGallery = document.getElementById('heroGallery');

if (heroPhotoDialog && heroPhotoPreview && heroPhotoClose && heroArtworkGallery) {
    const heroArtworkImages = [...document.querySelectorAll('.hero-artwork img')];

    function openHeroPhoto(image) {
        heroPhotoPreview.src = image.currentSrc || image.src;
        heroPhotoPreview.alt = image.alt;
        heroPhotoDialog.showModal();
    }

    heroArtworkImages.forEach((image) => {
        image.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            openHeroPhoto(image);
        });
    });

    heroArtworkGallery.addEventListener('dblclick', (event) => {
        let image = event.target instanceof Element
            ? event.target.closest('.hero-artwork img')
            : null;
        if (!image) {
            const hitTarget = document.elementFromPoint(event.clientX, event.clientY);
            image = hitTarget instanceof Element ? hitTarget.closest('.hero-artwork img') : null;
        }
        if (!image) return;
        event.preventDefault();
        openHeroPhoto(image);
    });

    heroPhotoClose.addEventListener('click', () => heroPhotoDialog.close());
    heroPhotoDialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        heroPhotoDialog.close();
    });
    heroPhotoDialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        heroPhotoDialog.close();
    });
    heroPhotoDialog.addEventListener('click', (event) => {
        if (event.target === heroPhotoDialog) heroPhotoDialog.close();
    });
}

// Open one achievement file at a time.
const achievementCardButtons = [...document.querySelectorAll('.achievement-card-toggle')];

achievementCardButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const shouldOpen = button.getAttribute('aria-expanded') !== 'true';

        achievementCardButtons.forEach((cardButton) => {
            const isOpen = cardButton === button && shouldOpen;
            cardButton.setAttribute('aria-expanded', String(isOpen));
            const front = cardButton.querySelector('.achievement-face-front');
            front.setAttribute('aria-hidden', String(isOpen));
            cardButton.querySelector('.achievement-face-back').setAttribute('aria-hidden', String(!isOpen));
            cardButton.closest('.achievement-card').classList.toggle('is-open', isOpen);
            cardButton.setAttribute(
                'aria-label',
                `${isOpen ? 'Close' : 'Open'} ${front.querySelector('.achievement-title').textContent.trim()} details`,
            );
        });
    });
});

// Flip project cards while keeping the hidden side out of keyboard navigation.
const projectFlipCards = [...document.querySelectorAll('.project-flip-card')];

projectFlipCards.forEach((card) => {
    const front = card.querySelector('.project-flip-front');
    const back = card.querySelector('.project-flip-back');
    const toggles = [...card.querySelectorAll('.project-flip-toggle')];

    function setProjectCardFlipped(isFlipped, moveFocus) {
        card.classList.toggle('is-flipped', isFlipped);
        front.setAttribute('aria-hidden', String(isFlipped));
        back.setAttribute('aria-hidden', String(!isFlipped));
        toggles.forEach((toggle, index) => {
            toggle.disabled = index !== (isFlipped ? 1 : 0);
            toggle.setAttribute('aria-expanded', String(isFlipped));
        });
        if (moveFocus) toggles[isFlipped ? 1 : 0].focus({ preventScroll: true });
    }

    card.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        if (event.target.closest('.project-flip-toggle')) return;
        if (!event.target.closest('.project-flip-face')) return;
        setProjectCardFlipped(!card.classList.contains('is-flipped'), false);
    });

    toggles.forEach((button) => {
        button.addEventListener('click', () => {
            setProjectCardFlipped(!card.classList.contains('is-flipped'), true);
        });
    });
});

// Reading progress bar
const progressBar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const height = doc.scrollHeight - doc.clientHeight;
    const scrolled = height > 0 ? (doc.scrollTop / height) * 100 : 0;
    progressBar.style.width = scrolled + '%';
}, { passive: true });

// Rotate the home artwork ring with the wheel or a horizontal drag.
const heroGallery = document.getElementById('heroGallery');
const heroOrbit = document.getElementById('heroOrbit');

if (heroGallery && heroOrbit) {
    let rotation = 0;
    let dragX = null;

    function rotateArtwork(amount) {
        rotation += amount;
        heroOrbit.style.transform = `rotateY(${rotation}deg)`;
    }

    heroGallery.addEventListener('wheel', (event) => {
        const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (Math.abs(delta) > 0) rotateArtwork(delta * 0.18);
    }, { passive: true });

    heroGallery.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        rotateArtwork(event.key === 'ArrowRight' ? -72 : 72);
    });

    heroGallery.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        dragX = event.clientX;
        heroGallery.setPointerCapture(event.pointerId);
    });

    heroGallery.addEventListener('pointermove', (event) => {
        if (dragX === null) return;
        const delta = event.clientX - dragX;
        dragX = event.clientX;
        rotateArtwork(-delta * 0.35);
    });

    heroGallery.addEventListener('pointerup', () => { dragX = null; });
    heroGallery.addEventListener('pointercancel', () => { dragX = null; });
}

// ===== Artwork carousel =====
const track = document.getElementById('carouselTrack');

if (track) {
    const slides = [...track.querySelectorAll('.carousel-slide')];
    const dotsWrap = document.getElementById('carouselDots');
    const counter = document.getElementById('carouselCounter');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    let current = 0;

    // Build dots
    slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot';
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Go to artwork ${index + 1}`);
        dot.addEventListener('click', () => goTo(index));
        dotsWrap.appendChild(dot);
    });
    const dots = [...dotsWrap.children];

    function goTo(index) {
        current = (index + slides.length) % slides.length;
        const target = slides[current].offsetLeft - track.offsetLeft;
        track.scrollTo({ left: target, behavior: 'smooth' });
        slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== current)));
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === current);
            dot.setAttribute('aria-selected', String(i === current));
        });
        counter.textContent = `${current + 1} / ${slides.length}`;
    }

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));

    let wheelLocked = false;
    track.addEventListener('wheel', (event) => {
        const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (Math.abs(delta) < 8) return;

        event.preventDefault();
        if (wheelLocked) return;

        wheelLocked = true;
        goTo(current + (delta > 0 ? 1 : -1));
        window.setTimeout(() => { wheelLocked = false; }, 450);
    }, { passive: false });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
    });

    // Keep UI in sync when the user swipes / scrolls manually
    const onScroll = () => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index !== current && index >= 0 && index < slides.length) goTo(index);
    };
    track.addEventListener('scroll', onScroll, { passive: true });

    // Touch swipe (scroll-snap handles most cases; this covers trackpad drags too)
    let touchStartX = null;
    track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const delta = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 40) goTo(current + (delta > 0 ? 1 : -1));
        touchStartX = null;
    }, { passive: true });

    goTo(0);
}

// ===== Contact form (EmailJS) =====
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    const contactStatus = document.getElementById('contactStatus');
    const contactSubmit = contactForm.querySelector('button[type="submit"]');

    if (window.emailjs) {
        emailjs.init('r-OZq0GDLQ9hb2B51');
    }

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            return;
        }

        if (!window.emailjs) {
            contactStatus.textContent = 'The mail service is unavailable right now. Please try again later.';
            contactStatus.dataset.state = 'error';
            return;
        }

        contactStatus.textContent = 'Sending your message...';
        contactStatus.dataset.state = 'sending';
        contactSubmit.disabled = true;

        emailjs.sendForm('service_jrpotlg', 'template_iuqcskk', contactForm)
            .then(() => {
                contactStatus.textContent = 'Thanks! Your message has been sent.';
                contactStatus.dataset.state = 'success';
                contactForm.reset();
            }, (error) => {
                contactStatus.textContent = `Message could not be sent: ${error.text || 'Please try again.'}`;
                contactStatus.dataset.state = 'error';
            })
            .finally(() => {
                contactSubmit.disabled = false;
            });
    });
}
