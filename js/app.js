// ============================================================
//  P. Narayana Rao - Premium Retirement Celebration Engine
// ============================================================

document.addEventListener("DOMContentLoaded", () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── Force scroll top on load ──────────────────────────────
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    // ══════════════════════════════════════════════════════════
    //  1. CUSTOM CURSOR
    // ══════════════════════════════════════════════════════════
    const cursor     = document.querySelector(".custom-cursor");
    const cursorGlow = document.querySelector(".custom-cursor-glow");
    let mouseX = 0, mouseY = 0;
    let dotX = 0,   dotY = 0;
    let glowX = 0,  glowY = 0;
    let cursorVisible = false;

    if (!reducedMotion) {
        document.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!cursorVisible) {
                cursorVisible = true;
                if (cursor)     cursor.style.opacity     = "1";
                if (cursorGlow) cursorGlow.style.opacity = "1";
            }
        });
    }

    function tickCursor() {
        dotX  += (mouseX - dotX)  * 0.25;
        dotY  += (mouseY - dotY)  * 0.25;
        glowX += (mouseX - glowX) * 0.08;
        glowY += (mouseY - glowY) * 0.08;
        if (cursor)     { cursor.style.left = `${dotX}px`;  cursor.style.top = `${dotY}px`;  }
        if (cursorGlow) { cursorGlow.style.left = `${glowX}px`; cursorGlow.style.top = `${glowY}px`; }
        requestAnimationFrame(tickCursor);
    }
    if (!reducedMotion) requestAnimationFrame(tickCursor);

    // Cursor hover reactions
    function bindCursorHovers() {
        const targets = document.querySelectorAll(
            "a, button, .wax-seal, .details-card, .milestone-card, .marquee-item, .v-timeline-card"
        );
        targets.forEach((el) => {
            el.addEventListener("mouseenter", () => document.body.classList.add("hovered-element"));
            el.addEventListener("mouseleave", () => document.body.classList.remove("hovered-element"));
        });
    }
    bindCursorHovers();


    // ══════════════════════════════════════════════════════════
    //  1. BACKGROUND MUSIC
    // ══════════════════════════════════════════════════════════
    const backgroundMusic = document.getElementById("background-music");
    const musicControl = document.getElementById("music-control");
    const musicPreferenceKey = "musicEnabled";
    let musicEnabled = localStorage.getItem(musicPreferenceKey) !== "false";

    function updateMusicControl() {
        if (!musicControl) return;
        const isPlaying = backgroundMusic && !backgroundMusic.paused;
        musicControl.classList.toggle("is-playing", isPlaying);
        musicControl.setAttribute("aria-label", isPlaying ? "Turn music off" : "Turn music on");
        musicControl.setAttribute("title", isPlaying ? "Turn music off" : "Turn music on");
    }

    function startMusic() {
        if (!backgroundMusic || !musicEnabled || (!backgroundMusic.currentSrc && !backgroundMusic.src)) {
            updateMusicControl();
            return;
        }

        const playAttempt = backgroundMusic.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
            playAttempt.catch(() => updateMusicControl());
        }
    }

    if (backgroundMusic) {
        backgroundMusic.volume = 0.28;
        backgroundMusic.addEventListener("play", updateMusicControl);
        backgroundMusic.addEventListener("pause", updateMusicControl);
        backgroundMusic.addEventListener("ended", updateMusicControl);
        backgroundMusic.addEventListener("error", updateMusicControl);
    }

    if (musicControl) {
        musicControl.addEventListener("click", () => {
            if (!backgroundMusic) return;

            if (backgroundMusic.paused) {
                musicEnabled = true;
                localStorage.setItem(musicPreferenceKey, "true");
                startMusic();
            } else {
                musicEnabled = false;
                localStorage.setItem(musicPreferenceKey, "false");
                backgroundMusic.pause();
            }
            updateMusicControl();
        });
    }


    // ══════════════════════════════════════════════════════════
    //  2. OPENING INVITATION SCREEN
    // ══════════════════════════════════════════════════════════
    const openingScreen = document.getElementById("opening-screen");
    const openBtn       = document.getElementById("open-invitation-btn");

    function revealContent() {
        const content = document.querySelector(".invitation-content");
        if (content) content.classList.add("revealed");
        document.body.classList.remove("lock-scroll");
        document.body.classList.add("gsap-active");
        window.dispatchEvent(new Event('resize'));
        initGSAPAnimations();
        startRevealObserver();
        startCountdown();
        startGalleryDots();
        startGalleryLightbox();

        // Safety fallback to guarantee visibility of all cards after layout settles
        setTimeout(() => {
            document.querySelectorAll(".reveal-card").forEach(el => el.classList.add("is-visible"));
            if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        }, 1000);
    }

    if (openBtn && openingScreen) {
        setTimeout(() => window.scrollTo(0, 0), 10);

        // Keyboard support for wax seal
        openBtn.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBtn.click(); }
        });

        openBtn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "instant" });
            openingScreen.classList.add("opened");
            if (musicControl) musicControl.hidden = false;
            startMusic();
            setTimeout(() => {
                openingScreen.style.display = "none";
                revealContent();
            }, 1800);
        });
    }


    // ══════════════════════════════════════════════════════════
    //  4. FLOATING GOLD BOKEH PARTICLES (Canvas)
    // ══════════════════════════════════════════════════════════
    const particleCanvases = document.querySelectorAll(".particle-canvas");
    particleCanvases.forEach((canvas) => {
        if (reducedMotion) return;
        const ctx = canvas.getContext("2d");
        let particles = [];
        const COUNT = 30;

        function resize() {
            canvas.width  = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        }
        resize();
        window.addEventListener("resize", resize);

        class Particle {
            constructor() { this.reset(); }
            reset() {
                this.x    = Math.random() * canvas.width;
                this.y    = canvas.height + Math.random() * 80;
                this.r    = Math.random() * 16 + 4;
                this.vy   = -(Math.random() * 0.4 + 0.15);
                this.vx   = (Math.random() - 0.5) * 0.2;
                this.op   = Math.random() * 0.35 + 0.08;
            }
            update() {
                this.y += this.vy;
                this.x += this.vx;
                if (this.y < canvas.height * 0.2) this.op -= 0.003;
                if (this.y < 0 || this.op <= 0) this.reset();
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r);
                g.addColorStop(0,   `rgba(232, 204, 138, ${this.op})`);
                g.addColorStop(0.4, `rgba(197, 165, 90,  ${this.op * 0.5})`);
                g.addColorStop(1,   `rgba(197, 165, 90,  0)`);
                ctx.fillStyle = g;
                ctx.fill();
            }
        }

        for (let i = 0; i < COUNT; i++) {
            const p = new Particle();
            p.y = Math.random() * canvas.height;
            particles.push(p);
        }

        function tick() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });


    // ══════════════════════════════════════════════════════════
    //  5. NAVIGATION - Sticky Shrink, Active Link, Hamburger
    // ══════════════════════════════════════════════════════════
    const mainNav     = document.getElementById("main-nav");
    const navLinks    = document.getElementById("nav-links");
    const hamburger   = document.getElementById("nav-hamburger");
    const allNavLinks = document.querySelectorAll(".nav-link");

    // Sticky shrink on scroll
    window.addEventListener("scroll", () => {
        if (mainNav) {
            if (window.scrollY > 60) mainNav.classList.add("scrolled");
            else                     mainNav.classList.remove("scrolled");
        }
        updateActiveNavLink();
    }, { passive: true });

    // Hamburger toggle
    if (hamburger && navLinks) {
        hamburger.addEventListener("click", () => {
            const isOpen = hamburger.classList.toggle("open");
            navLinks.classList.toggle("mobile-open");
            hamburger.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // Close mobile menu on link click
    allNavLinks.forEach((link) => {
        link.addEventListener("click", () => {
            if (navLinks)  navLinks.classList.remove("mobile-open");
            if (hamburger) { hamburger.classList.remove("open"); hamburger.setAttribute("aria-expanded", "false"); }
        });
    });

    // Active section highlighting
    function updateActiveNavLink() {
        const sections = ["hero", "memories", "celebration", "details"];
        let currentId = "hero";
        sections.forEach((id) => {
            const el = document.getElementById(id);
            if (el && el.getBoundingClientRect().top <= 100) currentId = id;
        });
        allNavLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.section === currentId);
        });
    }


    // ══════════════════════════════════════════════════════════
    //  6. COUNTDOWN TIMER - September 6, 2026
    // ══════════════════════════════════════════════════════════
    function startCountdown() {
        const eventDate    = new Date("2026-09-06T11:00:00+05:30");
        const cdDays       = document.getElementById("cd-days");
        const cdHours      = document.getElementById("cd-hours");
        const cdMinutes    = document.getElementById("cd-minutes");
        const cdSeconds    = document.getElementById("cd-seconds");
        const cdWrap       = document.getElementById("countdown-wrap");
        const cdEnded      = document.getElementById("countdown-ended");

        function pad(n) { return String(n).padStart(2, "0"); }

        function tick() {
            const now  = new Date();
            const diff = eventDate - now;

            if (diff <= 0) {
                // Event has passed or is happening now
                if (cdWrap)  cdWrap.style.display  = "none";
                if (cdEnded) cdEnded.style.display  = "block";
                return;
            }

            const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            if (cdDays)    cdDays.textContent    = pad(days);
            if (cdHours)   cdHours.textContent   = pad(hours);
            if (cdMinutes) cdMinutes.textContent = pad(minutes);
            if (cdSeconds) cdSeconds.textContent = pad(seconds);

            setTimeout(tick, 1000);
        }

        tick();
    }


    // ══════════════════════════════════════════════════════════
    //  7. NUMBER COUNTER ANIMATION
    // ══════════════════════════════════════════════════════════
    function animateCounter(el) {
        const target   = parseInt(el.dataset.target, 10);
        const duration = 2200; // ms
        const start    = performance.now();

        function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

        function step(now) {
            const elapsed  = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const value    = Math.round(easeOut(progress) * target);
            el.textContent = value;
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = target;
        }
        requestAnimationFrame(step);
    }

    // Trigger counters when section enters viewport
    const counterEls = document.querySelectorAll(".years-counter");
    let   countersStarted = false;

    function checkCounters() {
        if (countersStarted) return;
        counterEls.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.85) {
                countersStarted = true;
                counterEls.forEach((c) => animateCounter(c));
            }
        });
    }

    window.addEventListener("scroll", checkCounters, { passive: true });


    // ══════════════════════════════════════════════════════════
    //  8. SCROLL REVEAL (IntersectionObserver for .reveal-card)
    // ══════════════════════════════════════════════════════════
    function startRevealObserver() {
        // Respect reduced motion
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            document.querySelectorAll(".reveal-card").forEach(el => el.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: "0px 0px 60px 0px" });

        document.querySelectorAll(".reveal-card").forEach(el => observer.observe(el));
    }


    // ══════════════════════════════════════════════════════════
    //  9. GALLERY - Drag / Swipe / Pause on Hover
    // ══════════════════════════════════════════════════════════
    const marqueeContent = document.getElementById("marquee-content");
    const marqueeWrapper = document.querySelector(".marquee-wrapper");

    if (marqueeContent && marqueeWrapper) {
        let isDragging = false;
        let startX     = 0;
        let scrollLeft = 0;
        let dragOffset = 0;

        function updateMarqueeLoopDistance() {
            const firstClone = marqueeContent.children[5];
            if (firstClone) {
                marqueeContent.style.setProperty(
                    "--marquee-loop-distance",
                    `${firstClone.offsetLeft - marqueeContent.children[0].offsetLeft}px`
                );
            }
        }

        updateMarqueeLoopDistance();
        window.addEventListener("resize", updateMarqueeLoopDistance);

        // Pause on hover (desktop)
        marqueeWrapper.addEventListener("mouseenter", () => marqueeContent.classList.add("paused"));
        marqueeWrapper.addEventListener("mouseleave", () => {
            if (!isDragging) marqueeContent.classList.remove("paused");
        });

        // Drag support (desktop)
        marqueeWrapper.addEventListener("mousedown", (e) => {
            isDragging = true;
            startX = e.pageX;
            dragOffset = 0;
            marqueeContent.classList.add("paused");
            marqueeWrapper.style.cursor = "grabbing";
        });

        document.addEventListener("mousemove", (e) => {
            if (!isDragging) return;
            dragOffset = e.pageX - startX;
        });

        document.addEventListener("mouseup", () => {
            if (isDragging) {
                isDragging = false;
                marqueeWrapper.style.cursor = "grab";
                if (Math.abs(dragOffset) < 5) {
                    marqueeContent.classList.remove("paused");
                } else {
                    setTimeout(() => marqueeContent.classList.remove("paused"), 800);
                }
            }
        });

        // Touch / swipe support (mobile)
        let touchStartX = 0;
        marqueeWrapper.addEventListener("touchstart", (e) => {
            touchStartX = e.touches[0].clientX;
            marqueeContent.classList.add("paused");
        }, { passive: true });

        marqueeWrapper.addEventListener("touchend", (e) => {
            const diff = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(diff) > 30) {
                setTimeout(() => marqueeContent.classList.remove("paused"), 1200);
            } else {
                marqueeContent.classList.remove("paused");
            }
        }, { passive: true });
    }


    // ══════════════════════════════════════════════════════════
    //  10. GALLERY PROGRESS DOTS
    // ══════════════════════════════════════════════════════════
    function startGalleryDots() {
        const dots = document.querySelectorAll(".gallery-dot");
        if (dots.length === 0) return;
        const galleryCycleMs = 7000;
        let activeDot = 0;
        setInterval(() => {
            dots.forEach(d => d.classList.remove("active"));
            activeDot = (activeDot + 1) % dots.length;
            dots[activeDot].classList.add("active");
        }, galleryCycleMs / dots.length);
    }


    // ══════════════════════════════════════════════════════════
    //  11. GALLERY LIGHTBOX
    // ══════════════════════════════════════════════════════════
    function startGalleryLightbox() {
        const lightbox = document.getElementById("gallery-lightbox");
        const lightboxImage = document.getElementById("gallery-lightbox-img");
        const closeButton = lightbox?.querySelector(".gallery-lightbox-close");
        const previousButton = lightbox?.querySelector(".gallery-lightbox-prev");
        const nextButton = lightbox?.querySelector(".gallery-lightbox-next");
        const counter = document.getElementById("gallery-lightbox-counter");
        const galleryImages = document.querySelectorAll(".marquee-img");
        const sourceImages = Array.from(galleryImages).slice(0, galleryImages.length / 2);
        let currentIndex = 0;
        let lastTrigger = null;
        let touchStartX = 0;

        if (!lightbox || !lightboxImage || !closeButton || !previousButton || !nextButton || !counter || sourceImages.length === 0) return;

        function showImage(index) {
            currentIndex = (index + sourceImages.length) % sourceImages.length;
            const image = sourceImages[currentIndex];
            lightboxImage.src = image.currentSrc || image.src;
            lightboxImage.alt = image.alt;
            counter.textContent = `${currentIndex + 1} / ${sourceImages.length}`;
        }

        function closeLightbox() {
            if (!lightbox.open) return;
            lightbox.classList.remove("is-visible");
            window.setTimeout(() => {
                if (!lightbox.classList.contains("is-visible") && lightbox.open) lightbox.close();
                document.body.classList.remove("lock-scroll");
                marqueeContent.classList.remove("paused");
                lastTrigger?.focus();
            }, 180);
        }

        galleryImages.forEach((image, imageIndex) => {
            const isClone = imageIndex >= sourceImages.length;
            image.setAttribute("tabindex", isClone ? "-1" : "0");
            image.setAttribute("role", isClone ? "presentation" : "button");
            image.addEventListener("click", () => {
                lastTrigger = image;
                showImage(imageIndex % sourceImages.length);
                marqueeContent.classList.add("paused");
                document.body.classList.add("lock-scroll");
                lightbox.showModal();
                requestAnimationFrame(() => lightbox.classList.add("is-visible"));
                closeButton.focus();
            });
            image.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    image.click();
                }
            });
        });

        previousButton.addEventListener("click", () => showImage(currentIndex - 1));
        nextButton.addEventListener("click", () => showImage(currentIndex + 1));
        closeButton.addEventListener("click", closeLightbox);
        lightbox.addEventListener("click", (event) => {
            if (event.target === lightbox) closeLightbox();
        });
        lightbox.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") showImage(currentIndex - 1);
            if (event.key === "ArrowRight") showImage(currentIndex + 1);
            if (event.key === "Escape") {
                event.preventDefault();
                closeLightbox();
            }
        });
        lightbox.addEventListener("cancel", (event) => {
            event.preventDefault();
            closeLightbox();
        });
        lightbox.addEventListener("touchstart", (event) => {
            touchStartX = event.changedTouches[0].clientX;
        }, { passive: true });
        lightbox.addEventListener("touchend", (event) => {
            const swipeDistance = event.changedTouches[0].clientX - touchStartX;
            if (Math.abs(swipeDistance) > 40) {
                showImage(currentIndex + (swipeDistance < 0 ? 1 : -1));
            }
        });
    }


    // ══════════════════════════════════════════════════════════
    //  12. GSAP CINEMATIC ANIMATIONS
    // ══════════════════════════════════════════════════════════
    function initGSAPAnimations() {
        if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
            console.warn("GSAP not loaded - falling back to CSS reveals.");
            startRevealObserver();
            return;
        }

        gsap.registerPlugin(ScrollTrigger);

        // A. Hero entrance
        const hero = gsap.timeline({ delay: 0.2 });
        hero
            .from(".hero-monogram",    { opacity: 0, y: -20, filter: "blur(4px)", duration: 1, ease: "power4.out" })
            .from(".hero-main-name",   { opacity: 0, y: 25,  letterSpacing: "16px", filter: "blur(6px)", duration: 1.2, ease: "power3.out" }, "-=0.7")
            .from(".hero-years-badge", { opacity: 0, y: 15,  duration: 0.8, ease: "power3.out" }, "-=0.9")
            .from(".hero-orgs-row",    { opacity: 0, y: 12,  duration: 0.8, ease: "power3.out" }, "-=0.6")
            .from(".hero-event-glass", { opacity: 0, y: 15,  scale: 0.98, duration: 0.9, ease: "power3.out" }, "-=0.6")
            .from(".hero-portrait-frame", { opacity: 0, x: 30, scale: 0.95, duration: 1.2, ease: "power3.out" }, "-=1.1")
            .from(".scroll-indicator", { opacity: 0, y: 10, duration: 0.8, ease: "power3.out" }, "-=0.4");

        // B. Section titles
        gsap.utils.toArray(".section-title").forEach((el) => {
            gsap.from(el, {
                scrollTrigger: { trigger: el, start: "top 92%" },
                opacity: 0, y: 20, filter: "blur(4px)",
                duration: 0.8, ease: "power3.out",
                clearProps: "all"
            });
        });

        // C. Quote section
        gsap.from(".quote-english", {
            scrollTrigger: { trigger: ".intro-section", start: "top 90%" },
            opacity: 0, y: 20, filter: "blur(4px)", duration: 0.9, ease: "power3.out",
            clearProps: "all"
        });

        // D. Years big number
        gsap.from(".years-big-number", {
            scrollTrigger: { trigger: ".years-section", start: "top 85%" },
            opacity: 0, scale: 0.92, filter: "blur(6px)",
            duration: 1.2, ease: "power3.out",
            onStart: checkCounters,
            clearProps: "all"
        });

        // E. Milestone cards staggered (fast 0.5s-0.8s reveal)
        gsap.from(".milestone-card", {
            scrollTrigger: { trigger: ".milestone-cards-row", start: "top 92%" },
            opacity: 0, y: 30, stagger: 0.12, duration: 0.8, ease: "power3.out",
            clearProps: "all"
        });

        // F. Timeline items staggered
        gsap.utils.toArray(".v-timeline-item").forEach((item, i) => {
            gsap.from(item, {
                scrollTrigger: { trigger: item, start: "top 90%" },
                opacity: 0, x: -25, duration: 0.8,
                delay: i * 0.08,
                ease: "power3.out",
                clearProps: "all"
            });
        });

        // G. Achievement frame
        gsap.from(".achievement-frame", {
            scrollTrigger: { trigger: ".achievement-section", start: "top 85%" },
            opacity: 0, y: 35, scale: 0.97, duration: 1, ease: "power4.out",
            clearProps: "all"
        });

        // H. Family photo
        gsap.from(".family-split-photo", {
            scrollTrigger: { trigger: ".family-section", start: "top 92%" },
            opacity: 0, x: -30, duration: 1, ease: "power3.out",
            clearProps: "all"
        });

        gsap.from(".family-split-text > *", {
            scrollTrigger: { trigger: ".family-section", start: "top 92%" },
            opacity: 0, x: 25, stagger: 0.1, duration: 0.8, ease: "power3.out",
            clearProps: "all"
        });

        // I. New chapter split
        gsap.from(".new-chapter-text > *", {
            scrollTrigger: { trigger: ".new-chapter-section", start: "top 92%" },
            opacity: 0, x: -25, stagger: 0.1, duration: 0.8, ease: "power3.out",
            clearProps: "all"
        });

        gsap.from(".new-chapter-photo", {
            scrollTrigger: { trigger: ".new-chapter-section", start: "top 92%" },
            opacity: 0, x: 30, duration: 1, ease: "power3.out",
            clearProps: "all"
        });

        // J. Countdown cards
        gsap.from(".countdown-item", {
            scrollTrigger: { trigger: ".countdown-section", start: "top 90%" },
            opacity: 0, y: 25, scale: 0.94, stagger: 0.08, duration: 0.8, ease: "power3.out",
            clearProps: "all"
        });

        // K. Detail cards (instant smooth 0.5s - 0.8s reveal)
        gsap.from(".details-card", {
            scrollTrigger: { trigger: ".details-grid", start: "top 92%" },
            opacity: 0, y: 30, stagger: 0.1, duration: 0.8, ease: "power3.out",
            clearProps: "all"
        });

        // L. Lunch card
        gsap.from(".lunch-card", {
            scrollTrigger: { trigger: ".lunch-section", start: "top 92%" },
            opacity: 0, y: 25, scale: 0.98, duration: 0.9, ease: "power3.out",
            clearProps: "all"
        });

        // M. Map wrapper
        gsap.from(".map-wrapper", {
            scrollTrigger: { trigger: ".map-section", start: "top 90%" },
            opacity: 0, y: 30, duration: 1, ease: "power3.out",
            clearProps: "all"
        });

        // N. Invite message
        gsap.from(".invite-message-wrap > *", {
            scrollTrigger: { trigger: ".invite-message-section", start: "top 90%" },
            opacity: 0, y: 20, stagger: 0.1, duration: 0.8, ease: "power3.out",
            clearProps: "all"
        });

        // O. Thank you
        gsap.from(".thankyou-content > *", {
            scrollTrigger: { trigger: ".thankyou-section", start: "top 90%" },
            opacity: 0, y: 20, stagger: 0.1, duration: 0.9, ease: "power3.out",
            clearProps: "all"
        });

        ScrollTrigger.refresh();
    }

}); // end DOMContentLoaded
