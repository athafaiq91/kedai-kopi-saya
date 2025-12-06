// --- Utilities ---
function sanitizeInput(value) {
  return value.trim().replace(/[<>'"&]/g, '');
}

function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

function isValidPhoneNumber(phone) {
  const regex = /^[\d\s\+\(\)\-]{8,15}$/;
  return regex.test(phone) && /\d/.test(phone);
}

function showModal(title, message, isSuccess = true) {
  const modal = document.getElementById('checkoutModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalMessage = document.getElementById('modalMessage');
  const modalOkBtn = document.getElementById('modalOkBtn');

  modalTitle.textContent = title;
  modalMessage.textContent = message;
  modalOkBtn.className = 'modal-btn ' + (isSuccess ? 'success-btn' : 'error-btn');
  modal.classList.add('active');

  const closeModal = () => modal.classList.remove('active');
  modalOkBtn.onclick = closeModal;
  const closeBtn = document.querySelector('.close-modal');
  if (closeBtn) closeBtn.onclick = closeModal;
  modal.onclick = (e) => e.target === modal && closeModal();
}

// --- Navbar & Smooth Scroll ---
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const navbarNav = document.querySelector('.navbar-nav');
  const navbarHeight = navbar ? navbar.offsetHeight : 80;
  const heroContent = document.querySelector('.hero .content');
  const hamburger = document.querySelector('#hamburger-menu');
  const cartButton = document.querySelector('#shopping-cart-button');
  const shoppingCart = document.querySelector('.shopping-cart');
  const adminButton = document.querySelector('#admin');
  const adminModal = document.getElementById('adminLoginModal');

  if (hamburger) {
    hamburger.addEventListener('click', (e) => {
      navbarNav?.classList.toggle('active');
      e.preventDefault();
    });
  }

  if (adminButton && adminModal) {
    adminButton.addEventListener('click', (e) => {
      e.preventDefault();
      adminModal.classList.add('active');
    });

    const closeModalBtn = adminModal.querySelector('.close-modal');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => {
        adminModal.classList.remove('active');
      });
    }

    adminModal.addEventListener('click', (e) => {
      if (e.target === adminModal) {
        adminModal.classList.remove('active');
      }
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
    if (navbar && !navbar.contains(e.target) && hamburger && !hamburger.contains(e.target)) {
      navbarNav?.classList.remove('active');
    }
    if (shoppingCart && !shoppingCart.contains(e.target) && cartButton && !cartButton.contains(e.target)) {
      shoppingCart?.classList.remove('active');
    }
  });

  const smoothScrollTo = (targetY) => {
    let scrollAnimationId = null;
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

    if (scrollAnimationId) cancelAnimationFrame(scrollAnimationId);
    scrollAnimationId = requestAnimationFrame(animateScroll);
  };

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

  getAllScrollLinks();
}

// --- Checkout ---
function initCheckout() {
  const checkoutButton = document.querySelector(".checkout-button");
  const form = document.querySelector("#checkoutForm");

  if (!checkoutButton || !form) return;

  function validateForm() {
    const nameInput = form.querySelector('input[name="name"]');
    const emailInput = form.querySelector('input[name="email"]');
    const phoneInput = form.querySelector('input[name="phone"]');

    if (!nameInput || !emailInput || !phoneInput) {
      return { isValid: false, errors: ['Form fields not found'] };
    }

    const name = sanitizeInput(nameInput.value);
    const email = sanitizeInput(emailInput.value);
    const phone = sanitizeInput(phoneInput.value);

    let errors = [];
    let isValid = true;

    if (!name || name.length < 2) {
      errors.push('Name must be at least 2 characters long.');
      isValid = false;
    }
    if (!email || !isValidEmail(email)) {
      errors.push('Please enter a valid email address.');
      isValid = false;
    }
    if (!phone || !isValidPhoneNumber(phone)) {
      errors.push('Please enter a valid phone number (e.g., 6281234567890).');
      isValid = false;
    }

    return { isValid, errors, name, email, phone };
  }

  form.addEventListener("input", function (e) {
    if (e.target.matches('input[name="name"], input[name="email"], input[name="phone"]')) {
      const name = form.querySelector('input[name="name"]').value.trim();
      const email = form.querySelector('input[name="email"]').value.trim();
      const phone = form.querySelector('input[name="phone"]').value.trim();
      checkoutButton.disabled = !(name.length >= 2 && email.length > 0 && phone.length >= 8);
      checkoutButton.classList.toggle("disabled", checkoutButton.disabled);
    }
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const { isValid, errors, name, email, phone } = validateForm();
    if (!isValid) {
      showModal("Validation Error", errors.join('\n'), false);
      return;
    }

    const cart = Alpine.store('cart');
    if (!cart.items.length || cart.total <= 0) {
      showModal("Error", "Cart is empty.", false);
      return;
    }

    const itemsInput = document.getElementById('cart-items-json');
    const totalInput = document.getElementById('cart-total-value');
    if (!itemsInput || !totalInput) {
      showModal("Error", "Form inputs missing.", false);
      return;
    }

    try {
      itemsInput.value = JSON.stringify(cart.items);
      totalInput.value = cart.total;

      const formData = new FormData();
      formData.append('name', sanitizeInput(name));
      formData.append('email', sanitizeInput(email));
      formData.append('phone', sanitizeInput(phone));
      formData.append('items', itemsInput.value);
      formData.append('total', totalInput.value);

      const response = await fetch("php/placeOrder.php", { method: "POST", body: formData });
      const result = (await response.text()).trim();

      if (result === "success") {
        showModal("Success!", "Terima kasih! Pesanan Anda telah kami terima.", true);
        cart.items = []; cart.total = 0; cart.quantity = 0;
        form.reset();
        checkoutButton.disabled = true;
        checkoutButton.classList.add("disabled");
      } else {
        showModal("Error", "Gagal: " + result, false);
        console.error("PHP Error:", result);
      }
    } catch (err) {
      console.error("Network Error:", err);
      showModal("Error", "Kesalahan jaringan.", false);
    }
  });

  checkoutButton.disabled = true;
  checkoutButton.classList.add("disabled");
}

// --- Admin Panel (optional) ---
async function loadProducts() {
  const res = await fetch('php/getProducts.php');
  const products = await res.json();
  const list = document.getElementById('productList');
  if (!list) return;
  list.innerHTML = products.map(p =>
    `<li style="margin:0.5rem 0; padding:0.5rem; background:#eee; border-radius:4px;">
      ${p.name} – ${rupiah(p.price)}
      <button onclick="editProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}', '${p.img}', ${p.price})">Edit</button>
      <button onclick="deleteProduct(${p.id})" style="color:red;">Delete</button>
    </li>`
  ).join('');
}

function editProduct(id, name, img, price) {
  document.getElementById('productId').value = id;
  document.getElementById('productName').value = name;
  document.getElementById('productImg').value = img;
  document.getElementById('productPrice').value = price;
  document.getElementById('saveProductBtn').textContent = 'Update';
  document.getElementById('cancelEditBtn').style.display = 'inline';
}

function resetForm() {
  const form = document.getElementById('productForm');
  if (form) form.reset();
  document.getElementById('productId').value = '';
  document.getElementById('saveProductBtn').textContent = 'Save Product';
  document.getElementById('cancelEditBtn').style.display = 'none';
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  await fetch('php/deleteProduct.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  });
  loadProducts();
}

function initAdmin() {
  const loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const msg = document.getElementById('adminLoginMessage');
      try {
        const res = await fetch('php/admin-login.php', { method: 'POST', body: formData });
        const text = await res.text();
        if (text === 'success') {
          alert('Login successful!');
          location.reload();
        } else {
          msg.textContent = 'Login failed';
        }
      } catch (err) {
        msg.textContent = 'Network error';
      }
    });
  }

  const productForm = document.getElementById('productForm');
  if (productForm) {
    productForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('productId')?.value;
      const data = {
        name: document.getElementById('productName').value,
        img: document.getElementById('productImg').value,
        price: document.getElementById('productPrice').value
      };
      if (id) data.id = id;

      const url = id ? 'php/updateProduct.php' : 'php/addProduct.php';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (res.ok) {
        resetForm();
        loadProducts();
      } else {
        alert('Operation failed');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCheckout();
  initAdmin();

  // Optional: show admin panel if authed
  fetch('php/getProducts.php')
    .then(res => {
      if (res.ok) {
        const panel = document.getElementById('adminPanel');
        if (panel) panel.style.display = 'block';
        loadProducts();
      }
    })
    .catch(() => {});

  // Feather icons
  if (typeof feather !== 'undefined') feather.replace();
});