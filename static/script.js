document.addEventListener('DOMContentLoaded', function() {
    const navList = document.getElementById('nav-list');
    const menuToggle = document.querySelector('.menu-toggle');
    const menuOverlay = document.getElementById('menu-overlay');

    // --- Mobile Menu Toggle ---
    function closeMenu() {
        navList.setAttribute('data-visible', 'false');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuOverlay.classList.remove('is-visible');
    }

    function openMenu() {
        navList.setAttribute('data-visible', 'true');
        menuToggle.setAttribute('aria-expanded', 'true');
        menuOverlay.classList.add('is-visible');
    }

    if (menuToggle && navList && menuOverlay) {
        menuToggle.addEventListener('click', () => {
            const isVisible = navList.getAttribute('data-visible') === 'true';
            isVisible ? closeMenu() : openMenu();
        });

        // Close menu when overlay is clicked
        menuOverlay.addEventListener('click', closeMenu);
    }

    // --- Shrink Header on Scroll ---
    const header = document.getElementById('top-header');
    if (header) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) { // Add class after scrolling 50px
                header.classList.add('header-scrolled');
            } else {
                header.classList.remove('header-scrolled');
            }
        });
    }

    // --- Active Navigation Link Highlighting ---
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-list-item a');

    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        // Handle the case for the homepage (index.html or empty path)
        if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
            link.classList.add('active-link');
        }
    });

    // --- Animate Section Titles on Scroll ---
    const titleObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // Stop observing after animation
            }
        });
    }, {
        rootMargin: '0px',
        threshold: 0.1 // Trigger when 10% of the title is visible
    });

    const titlesToAnimate = document.querySelectorAll('.section-title');
    titlesToAnimate.forEach(title => titleObserver.observe(title));


    // --- Basic FAQ Toggle (Optional) ---
    const faqTerms = document.querySelectorAll('.faq-list dt');
    faqTerms.forEach(dt => {
        dt.addEventListener('click', () => {
            // Toggle an 'active' class on the clicked question
            dt.classList.toggle('active');

            const dd = dt.nextElementSibling;
            // If the question is now active, expand the answer
            if (dt.classList.contains('active')) {
                dd.style.padding = '10px 15px'; // Restore padding
                // Use requestAnimationFrame to ensure padding is applied before measuring scrollHeight
                requestAnimationFrame(() => {
                    dd.style.maxHeight = dd.scrollHeight + 'px';
                });
            } else {
                // Otherwise, collapse it
                dd.style.maxHeight = null;
                dd.style.padding = '0 15px';
            }
        });
    });
});