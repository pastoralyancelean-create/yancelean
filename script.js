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

// Theme toggle
const themeToggle = document.getElementById('themeToggle');

function updateThemeButton() {
    const isDark = document.documentElement.classList.contains('dark');
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    if (window.lucide) lucide.createIcons();
}

const storedTheme = localStorage.getItem('theme');
if (storedTheme === 'dark') {
    document.documentElement.classList.add('dark');
}

updateThemeButton();
themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeButton();
});

// Reading progress bar
const progressBar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const height = doc.scrollHeight - doc.clientHeight;
    const scrolled = height > 0 ? (doc.scrollTop / height) * 100 : 0;
    progressBar.style.width = scrolled + '%';
}, { passive: true });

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
