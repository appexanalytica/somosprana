// Smooth scrolling para los enlaces de navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80, // Ajuste para el header fijo
                behavior: 'smooth'
            });
        }
    });
});

// Manejo del formulario de contacto
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Aquí puedes agregar la lógica para enviar el formulario
        // Por ejemplo, usando fetch para enviar los datos a un servidor
        
        // Mostrar mensaje de éxito
        alert('¡Gracias por tu mensaje! Nos pondremos en contacto contigo pronto.');
        this.reset();
    });
}

// Menú lateral móvil
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
const mobileLinks = document.querySelectorAll('.mobile-nav-link');

const toggleMobileMenu = () => {
    const isOpen = mobileMenu.classList.toggle('open');
    menuToggle?.setAttribute('aria-expanded', isOpen);
    if (mobileMenuOverlay) {
        mobileMenuOverlay.hidden = !isOpen;
    }
    mobileMenu?.setAttribute('aria-hidden', !isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
};

const closeMobileMenu = () => {
    if (!mobileMenu?.classList.contains('open')) return;
    mobileMenu.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    if (mobileMenuOverlay) {
        mobileMenuOverlay.hidden = true;
    }
    mobileMenu?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
};

menuToggle?.addEventListener('click', () => {
    toggleMobileMenu();
});

mobileMenuOverlay?.addEventListener('click', () => {
    closeMobileMenu();
});

mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        closeMobileMenu();
    });
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeMobileMenu();
    }
});

// Parallax para Portada 2 (Hero 2) también en móviles
const portada2 = document.querySelector('.portada-2');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let portada2Raf = null;

const updatePortada2Parallax = () => {
    portada2Raf = null;
    if (!portada2 || reduceMotion.matches) return;

    const rect = portada2.getBoundingClientRect();
    const viewportH = window.innerHeight || document.documentElement.clientHeight;

    // Progreso 0..1 mientras la sección atraviesa el viewport
    const total = viewportH + rect.height;
    const progressed = viewportH - rect.top;
    const t = Math.min(1, Math.max(0, progressed / total));

    // Dirección "no invertida": al bajar, el fondo se desplaza hacia arriba (efecto lag)
    const maxOffset = 90;
    const offset = Math.round(-t * maxOffset);

    portada2.style.setProperty('--p2-parallax-offset', `${offset}px`);
};

const requestPortada2Parallax = () => {
    if (!portada2 || reduceMotion.matches) return;
    if (portada2Raf) return;
    portada2Raf = window.requestAnimationFrame(updatePortada2Parallax);
};

if (portada2 && !reduceMotion.matches) {
    updatePortada2Parallax();
    window.addEventListener('scroll', requestPortada2Parallax, { passive: true });
    window.addEventListener('resize', requestPortada2Parallax);
    reduceMotion.addEventListener('change', () => {
        if (reduceMotion.matches) {
            portada2.style.removeProperty('--p2-parallax-offset');
        } else {
            requestPortada2Parallax();
        }
    });
}

// Carrusel de videos (Alcance)
const reachTrack = document.getElementById('reachTrack');
const reachCarousel = document.getElementById('reachCarousel');
const reachVideoTitle = document.getElementById('reachVideoTitle');
const reachVideoProgress = document.getElementById('reachVideoProgress');
const reachNavButtons = document.querySelectorAll('.reach-nav');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const reachPlaylist = [
    { src: 'videos/alcance-1.mp4', title: 'Sesión de respiración consciente' },
    { src: 'videos/alcance-2.mp4', title: 'Entrenamiento funcional guiado' },
    { src: 'videos/alcance-3.mp4', title: 'Testimonio de transformación' },
    { src: 'videos/alcance-4.mp4', title: 'Rutina de estiramientos' }
];

let currentVideoIndex = 0;

const buildReachCarousel = () => {
    if (!reachTrack) return;
    reachTrack.innerHTML = '';
    reachPlaylist.forEach(({ src, title }, index) => {
        const item = document.createElement('div');
        item.className = 'reach-item';
        if (index === currentVideoIndex) item.classList.add('is-active');

        const video = document.createElement('video');
        video.src = src;
        video.playsInline = true;
        video.preload = 'metadata';
        video.dataset.index = index;
        video.tabIndex = 0;
        video.addEventListener('ended', () => {
            if (Number(video.dataset.index) === currentVideoIndex) {
                moveReachCarousel(1);
            }
        });

        item.appendChild(video);
        reachTrack.appendChild(item);
    });
    updateReachCarousel();
};

const updateReachCarousel = () => {
    const items = reachTrack?.querySelectorAll('.reach-item') ?? [];
    items.forEach((item, index) => {
        item.classList.toggle('is-active', index === currentVideoIndex);
        const video = item.querySelector('video');
        if (!video) return;
        video.muted = index !== currentVideoIndex;
        video.controls = false;
        if (index === currentVideoIndex) {
            const playVideo = () => video.play().catch(() => {});
            if (video.readyState >= 3) {
                playVideo();
            } else {
                video.addEventListener('loadeddata', playVideo, { once: true });
            }
        } else {
            video.pause();
        }
    });

    if (reachVideoTitle) {
        reachVideoTitle.textContent = '';
    }
    if (reachVideoProgress) {
        reachVideoProgress.textContent = `${currentVideoIndex + 1} / ${reachPlaylist.length}`;
    }

    const activeItem = items[currentVideoIndex];
    const viewport = reachCarousel?.querySelector('.reach-carousel-viewport');
    if (activeItem && viewport && reachTrack) {
        window.requestAnimationFrame(() => {
            const viewportWidth = viewport.clientWidth;
            const maxTranslate = Math.max(0, reachTrack.scrollWidth - viewportWidth);
            const desiredTranslate = activeItem.offsetLeft + activeItem.offsetWidth / 2 - viewportWidth / 2;
            const clampedTranslate = clamp(desiredTranslate, 0, maxTranslate);
            reachTrack.style.transform = `translateX(${-clampedTranslate}px)`;
        });
    }
};

const moveReachCarousel = (direction) => {
    currentVideoIndex = (currentVideoIndex + direction + reachPlaylist.length) % reachPlaylist.length;
    updateReachCarousel();
};

reachNavButtons.forEach(button => {
    button.addEventListener('click', () => {
        const direction = Number(button.dataset.direction) || 1;
        moveReachCarousel(direction);
    });
});

if (reachCarousel) {
    buildReachCarousel();

    window.addEventListener('resize', () => {
        updateReachCarousel();
    });

    reachTrack?.addEventListener('click', (event) => {
        const video = event.target.closest('video');
        if (!video) return;
        if (video.paused) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    });

    reachTrack?.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const video = event.target.closest('video');
        if (!video) return;
        event.preventDefault();
        if (video.paused) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    });
}

// Animación al hacer scroll
document.addEventListener('DOMContentLoaded', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = 'none';
    }
});

window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = 'none';
    }
});

// Efecto parallax en las secciones hero
const initParallax = (element) => {
    if (!element) return;
    
    const parallaxFactor = 0.2; // Reducido para un efecto más sutil
    const updateBackground = () => {
        const rect = element.getBoundingClientRect();
        const isInView = rect.top <= window.innerHeight && rect.bottom >= 0;
        
        if (isInView) {
            const offset = window.scrollY * parallaxFactor;
            // Invertimos la dirección del desplazamiento para el efecto parallax
            element.style.backgroundPosition = `center calc(50% - ${offset * 0.5}px)`;
        }
    };
    
    // Usamos requestAnimationFrame para mejor rendimiento
    let ticking = false;
    const onScroll = () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateBackground();
                ticking = false;
            });
            ticking = true;
        }
    };
    
    // Inicializamos el efecto
    updateBackground();
    window.addEventListener('scroll', onScroll, { passive: true });
};

// Aplicar el efecto a ambas secciones hero
const heroSection = document.querySelector('.hero');
const hero2Section = document.querySelector('.hero-2');

initParallax(heroSection);
initParallax(hero2Section);

// Control de cantidad en productos destacados
document.querySelectorAll('.product-card').forEach((card) => {
    const input = card.querySelector('input[type="number"]');
    const buttons = card.querySelectorAll('.quantity-btn');
    if (!input) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            let value = Number(input.value) || 1;
            if (action === 'increase') {
                value += 1;
            } else if (action === 'decrease' && value > 1) {
                value -= 1;
            }
            input.value = value;
        });
    });

    input.addEventListener('change', () => {
        if (input.value === '' || Number(input.value) < 1) {
            input.value = 1;
        }
    });

    const buyButton = card.querySelector('.buy-button');
    if (buyButton) {
        buyButton.addEventListener('click', () => {
            openQrModal({
                product: card.dataset.product ?? 'Producto Prana',
                paymentUrl: card.dataset.paymentUrl ?? '#',
                quantity: Number(input.value) || 1
            });
        });
    }
});

// Modal de pago QR
const qrModal = document.getElementById('qrModal');
const qrModalClose = qrModal?.querySelector('.qr-modal__close');
const qrModalProduct = qrModal?.querySelector('.qr-modal__product');
const qrModalImage = qrModal?.querySelector('.qr-modal__image');
const qrModalLink = qrModal?.querySelector('.qr-modal__link');

const openQrModal = ({ product, paymentUrl, quantity }) => {
    if (!qrModal || !qrModalImage || !qrModalProduct || !qrModalLink) return;

    const qrData = `${paymentUrl}?cantidad=${quantity}`;
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(qrData)}`;

    qrModalProduct.textContent = `${product} · Cantidad: ${quantity}`;
    qrModalImage.src = qrSrc;
    qrModalImage.alt = `QR de pago para ${product}`;
    qrModalLink.href = paymentUrl;

    qrModal.hidden = false;
    document.body.style.overflow = 'hidden';
};

const closeQrModal = () => {
    if (!qrModal || !qrModalImage) return;
    qrModal.hidden = true;
    qrModalImage.src = '';
    document.body.style.overflow = '';
};

qrModalClose?.addEventListener('click', closeQrModal);

qrModal?.addEventListener('click', (event) => {
    if (event.target === qrModal) {
        closeQrModal();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !qrModal?.hidden) {
        closeQrModal();
    }
});

// Toggle de tema claro/oscuro
const themeToggle = document.getElementById('themeToggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

const applyTheme = (isDark) => {
    document.body.classList.toggle('dark-theme', isDark);
    if (themeToggle) {
        themeToggle.textContent = isDark ? '☀️' : '🌙';
        themeToggle.setAttribute('aria-pressed', isDark);
        themeToggle.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    }
    localStorage.setItem('preferredTheme', isDark ? 'dark' : 'light');
};

const savedTheme = localStorage.getItem('preferredTheme');
const initialDark = savedTheme ? savedTheme === 'dark' : prefersDark.matches;
applyTheme(initialDark);

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-theme');
        applyTheme(isDark);
    });
}

prefersDark.addEventListener('change', (event) => {
    if (!localStorage.getItem('preferredTheme')) {
        applyTheme(event.matches);
    }
});
