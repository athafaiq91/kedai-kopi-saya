// --- Global Utilities ---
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

function rupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
}

window.rupiah = rupiah;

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
  modal.onclick = (e) => e.target === modal && closeModal();
}

// --- Alpine.js ---
document.addEventListener('alpine:init', () => {
// Public products loader
Alpine.data('products', () => ({
  items: [],
  async init() {
    await this.loadPublicProducts();
  },
  async loadPublicProducts() { // <-- ADD THIS METHOD
    try {
      const res = await fetch('api/products.php');
      if (res.ok) {
        const data = await res.json();
        this.items = Array.isArray(data) ? data.map(item => ({
          ...item,
          price: Number(item.price)
        })) : [];
      }
    } catch (err) {
      console.error('Failed to load products:', err);
      this.items = [];
    }
  }
}));
  // Cart store
  Alpine.store('cart', {
    items: JSON.parse(localStorage.getItem('cart_items')) || [],
    get total() {
      return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    },
    get quantity() {
      return this.items.reduce((sum, item) => sum + item.quantity, 0);
    },
    save() {
      localStorage.setItem('cart_items', JSON.stringify(this.items));
    },
    add(newItem) {
      const existing = this.items.find(item => item.id === newItem.id);
      if (existing) {
        existing.quantity++;
      } else {
        this.items.push({
          ...newItem,
          price: Number(newItem.price),
          quantity: 1
        });
      }
      this.save();
    },
    remove(id) {
      const item = this.items.find(i => i.id === id);
      if (!item) return;
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        this.items = this.items.filter(i => i.id !== id);
      }
      this.save();
    }
  });
});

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

  // Hamburger menu
  if (hamburger) {
    hamburger.addEventListener('click', (e) => {
      navbarNav?.classList.toggle('active');
      e.preventDefault();
    });
  }

  // Admin modal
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

  // Cart toggle
  if (cartButton) {
    cartButton.addEventListener('click', (e) => {
      shoppingCart?.classList.toggle('active');
      e.preventDefault();
    });
  }

  // Hero fade effect 
  if (heroContent) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 1) {
        heroContent.classList.add('faded');
        navbar?.classList.add('scrolled');
      } else {
        heroContent.classList.remove('faded');
        navbar?.classList.remove('scrolled');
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

  // Set up all scroll links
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

// --- Checkout Form ---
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
const result = await response.json(); // <-- NEW: JSON response

if (result.success) { // <-- NEW: checking result.success
  showModal("Success!", "Terima kasih! Pesanan Anda telah kami terima.", true);
  
  // Clear cart - use Alpine's $store reactivity properly
  setTimeout(() => {
    Alpine.store('cart').items = [];
    Alpine.store('cart').save();
    
    // Force a page refresh on the cart elements
    if (Alpine.store('cart').items.length === 0) {
      console.log('Cart cleared successfully');
    }
  }, 100);
  
  form.reset();
  checkoutButton.disabled = true;
  checkoutButton.classList.add("disabled");
} else {
  showModal("Error", "Gagal: " + (result.error || "Unknown error"), false); // <-- NEW: use result.error
  console.error("PHP Error:", result.error);
}
    } catch (err) {
      console.error("Network Error:", err);
      showModal("Error", "Kesalahan jaringan.", false);
    }
  });

  checkoutButton.disabled = true;
  checkoutButton.classList.add("disabled");
}

// --- Admin Functions ---
async function loadProducts() {
  try {
    const res = await fetch('php/getProducts.php');
    const result = await res.json(); // <-- NEW: always parse as JSON
    
    if (res.ok) {
      // Assuming getProducts.php returns array directly, not {success: true, data: [...]}
      const list = document.getElementById('productList');
      if (!list) return;
      
      list.innerHTML = result.map(p => // <-- Use result directly
        `<li style="margin:0.5rem 0; padding:0.5rem; background:#eee; border-radius:4px;">
          ${p.name} – ${rupiah(p.price)}
          <button onclick="editProduct(${p.id}, ${JSON.stringify(p.name)}, ${JSON.stringify(p.img)}, ${p.price})">Edit</button>
          <button onclick="deleteProduct(${p.id})" style="color:red;">Delete</button>
        </li>`
      ).join('');
    } else {
      console.error('Failed to load products:', result.error || 'Unknown error');
    }
  } catch (err) {
    console.error('Failed to load admin products:', err);
  }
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

window.deleteProduct = async (id) => {
  if (!confirm('Delete this product?')) return;
  try {
    const res = await fetch('php/deleteProduct.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    
    const result = await res.json(); // <-- NEW: parse JSON
    
    if (result.success) { // <-- NEW: check result.success
      loadProducts();
    } else {
      alert('Delete failed: ' + (result.error || 'Unknown error'));
    }
  } catch (err) {
    console.error('Delete error:', err);
    alert('Network error occurred');
  }
};

function initAdmin() {
  const loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(loginForm);
  const msg = document.getElementById('adminLoginMessage');
  msg.textContent = ''; // Clear previous messages
  
  try {
    const res = await fetch('php/admin-login.php', { method: 'POST', body: formData });
    const data = await res.json(); // <-- NEW: JSON response
    
    if (data.success) { // <-- NEW: checking data.success
      document.getElementById('adminPanel').style.display = 'block';
      loadProducts();
      document.getElementById('adminLoginModal').classList.remove('active');
    } else {
      msg.textContent = data.error || 'Login failed'; // <-- NEW: use data.error
    }
  } catch (err) {
    console.error('Login error:', err);
    msg.textContent = 'Network error';
  }
});
  }

  // Admin product CRUD form
  const productForm = document.getElementById('productForm');
  if (productForm) {
productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('productId')?.value;
  const data = {
    name: document.getElementById('productName').value,
    img: document.getElementById('productImg').value,
    price: parseFloat(document.getElementById('productPrice').value)
  };
  if (id) data.id = parseInt(id);

  const url = id ? 'php/updateProduct.php' : 'php/addProduct.php';
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await res.json(); // <-- NEW: parse JSON
    
    if (result.success) { // <-- NEW: check result.success
      resetForm();
      loadProducts();
    } else {
      alert('Operation failed: ' + (result.error || 'Unknown error'));
    }
  } catch (err) {
    console.error('Product operation error:', err);
    alert('Network error occurred');
  }
});
  }
}

window.loadProducts = loadProducts;
window.editProduct = editProduct;
window.resetForm = resetForm;
window.deleteProduct = deleteProduct;

window.logoutAdmin = () => {
  if (confirm('Are you sure you want to log out?')) {
    window.location.href = 'php/admin-logout.php';
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCheckout();
  initAdmin();

  if (typeof feather !== 'undefined') feather.replace();
});