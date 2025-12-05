document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.querySelector('.navbar');
  const navbarNav = document.querySelector('.navbar-nav');
  const navbarHeight = navbar ? navbar.offsetHeight : 80;
  const heroContent = document.querySelector('.hero .content');

  const hamburger = document.querySelector('#hamburger-menu');
  const cartButton = document.querySelector('#shopping-cart-button');
  const shoppingCart = document.querySelector('.shopping-cart');

  if (hamburger) {
    hamburger.addEventListener('click', (e) => {
      navbarNav?.classList.toggle('active');
      e.preventDefault();
    });
  }

  if (cartButton) {
    cartButton.addEventListener('click', (e) => {
      shoppingCart?.classList.toggle('active');
      e.preventDefault();
    });
  }

  if (heroContent) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 1) {
        heroContent.classList.add('faded');
        navbar.classList.add('scrolled');
      } else {
        heroContent.classList.remove('faded');
        navbar.classList.remove('scrolled');
      }
    });
  }

  document.addEventListener('click', (e) => {
    const clickInsideNavbar = navbar?.contains(e.target);
    const clickInsideCart = shoppingCart?.contains(e.target);

    if (!clickInsideNavbar && !hamburger?.contains(e.target)) {
      navbarNav?.classList.remove('active');
    }
    if (!clickInsideCart && !cartButton?.contains(e.target)) {
      shoppingCart?.classList.remove('active');
    }
  });

  const getAllScrollLinks = () => {
    const navLinks = Array.from(document.querySelectorAll('.navbar-nav a[href^="#"]'));
    const footerLinks = Array.from(document.querySelectorAll('footer a[href^="#"]'));

    const hashLinks = [...navLinks, ...footerLinks];

    const logo = document.querySelector('.navbar-logo');
    if (logo) {
      logo.addEventListener('click', (e) => {
        e.preventDefault();
        smoothScrollTo(0);
        navbarNav?.classList.remove('active');
      });
    }

    hashLinks.forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#' || href === '#0') return;

        const targetElement = document.querySelector(href);
        if (!targetElement) return;

        e.preventDefault();
        navbarNav?.classList.remove('active');

        const extraOffset = -80;
        const targetTop = targetElement.offsetTop - navbarHeight - extraOffset;
        smoothScrollTo(targetTop);
      });
    });
  };

  let scrollAnimationId = null;

  const smoothScrollTo = (targetY) => {
    if (scrollAnimationId) {
      cancelAnimationFrame(scrollAnimationId);
    }

    const start = window.pageYOffset;
    const startTime = performance.now();
    const duration = 1500;

    const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const animateScroll = (currentTime) => {
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = easeInOutQuad(progress);
      const scrollTo = start + (targetY - start) * ease;

      window.scrollTo(0, scrollTo);

      if (progress < 1) {
        scrollAnimationId = requestAnimationFrame(animateScroll);
      } else {
        scrollAnimationId = null;
      }
    };

    scrollAnimationId = requestAnimationFrame(animateScroll);
  };

  getAllScrollLinks();
});