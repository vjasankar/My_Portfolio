(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ----------------------------------------------------------------------
       1. Mobile Hamburger Menu
       ---------------------------------------------------------------------- */
    function initMobileNav() {
        const toggle = document.getElementById('nav-toggle');
        const menu = document.getElementById('nav-menu');
        if (!toggle || !menu) return;

        function setOpen(open) {
            toggle.setAttribute('aria-expanded', String(open));
            menu.classList.toggle('is-open', open);
        }

        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            setOpen(!isOpen);
        });

        menu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && menu.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. Active Navigation Link Highlight on Scroll
       ---------------------------------------------------------------------- */
    function initActiveNavHighlight() {
        const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
        if (!navLinks.length || !('IntersectionObserver' in window)) return;

        const sectionMap = new Map();
        navLinks.forEach((link) => {
            const targetId = link.getAttribute('href').slice(1);
            const sectionEl = document.getElementById(targetId);
            if (sectionEl) sectionMap.set(sectionEl, link);
        });

        function setActiveLink(activeLink) {
            navLinks.forEach((link) => link.classList.toggle('active', link === activeLink));
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const matchedLink = sectionMap.get(entry.target);
                        if (matchedLink) setActiveLink(matchedLink);
                    }
                });
            },
            { rootMargin: '-35% 0px -50% 0px', threshold: 0 }
        );

        sectionMap.forEach((_, sectionEl) => observer.observe(sectionEl));
    }

    /* ----------------------------------------------------------------------
       3. Scroll Reveal Animations (IntersectionObserver)
       ---------------------------------------------------------------------- */
    function initScrollReveals() {
        const elements = document.querySelectorAll('.reveal');
        if (!elements.length) return;

        if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
            elements.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
        );

        elements.forEach((el) => observer.observe(el));
    }

    /* ----------------------------------------------------------------------
       4. Toast Feedback Helper & Placeholder Repository Links
       ---------------------------------------------------------------------- */
    let toastTimer = null;

    function showToast(message) {
        const toast = document.getElementById('toast-notice');
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;

        clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            toast.hidden = true;
        }, 2800);
    }

    function initRepoPlaceholders() {
        document.querySelectorAll('.repo-placeholder-link').forEach((link) => {
            link.addEventListener('click', (event) => {
                const href = (link.getAttribute('href') || '').trim();
                if (href && !href.startsWith('#')) {
                    return;
                }
                event.preventDefault();
                const repoName = link.dataset.repoName || 'This project';
                showToast(`${repoName}: GitHub repository link will be added soon.`);
            });
        });
    }

    /* ----------------------------------------------------------------------
       5. Copy Email Interaction
       ---------------------------------------------------------------------- */
    function initCopyEmail() {
        const copyBtn = document.getElementById('copy-email-btn');
        if (!copyBtn) return;

        let resetTimer = null;

        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.dataset.email || 'vjasankar2007@gmail.com';
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                }
                showToast('Email copied to clipboard.');
            } catch (_) {
                showToast(email);
            }

            copyBtn.textContent = 'Copied';
            clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => {
                copyBtn.textContent = 'Copy';
            }, 2000);
        });
    }

    /* ----------------------------------------------------------------------
       6. Work Page Category Filter
       ---------------------------------------------------------------------- */
    function initWorkFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
        const cards = document.querySelectorAll('.project-card[data-category]');
        if (!filterBtns.length || !cards.length) return;

        filterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                filterBtns.forEach((b) => {
                    const isActive = b === btn;
                    b.classList.toggle('active', isActive);
                    b.setAttribute('aria-pressed', String(isActive));
                });

                cards.forEach((card) => {
                    const match = filter === 'all' || card.dataset.category === filter;
                    card.hidden = !match;
                    if (match) card.classList.add('is-visible');
                });
            });
        });
    }

    /* ----------------------------------------------------------------------
       7. Contact Page Direct Gmail Composer
       ---------------------------------------------------------------------- */
    function initContactForm() {
        const form = document.getElementById('contact-mailto-form');
        if (!form) return;

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = (form.elements.name.value || '').trim();
            const subject = (form.elements.subject.value || '').trim();
            const message = (form.elements.message.value || '').trim();

            const mailSubject = encodeURIComponent(subject || `Portfolio Inquiry from ${name}`);
            const mailBody = encodeURIComponent(`Hi Vijayasankar,\n\n${message}\n\nBest regards,\n${name}`);
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=vjasankar2007@gmail.com&su=${mailSubject}&body=${mailBody}`;

            showToast('Opening Gmail in a new tab...');
            window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        });
    }

    /* ----------------------------------------------------------------------
       8. Back to Top Smooth Action
       ---------------------------------------------------------------------- */
    function initBackToTop() {
        const backToTop = document.getElementById('back-to-top');
        if (!backToTop) return;

        backToTop.addEventListener('click', (event) => {
            event.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
            });
        });
    }

    /* ----------------------------------------------------------------------
       Initialize All Features
       ---------------------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', () => {
        initMobileNav();
        initActiveNavHighlight();
        initScrollReveals();
        initRepoPlaceholders();
        initCopyEmail();
        initWorkFilters();
        initContactForm();
        initBackToTop();
    });
})();
