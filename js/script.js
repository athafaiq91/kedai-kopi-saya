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

function showToast(message, isError = false) {
  const existingToast = document.querySelector('.admin-toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = `admin-toast ${isError ? 'error' : ''}`;
  toast.innerHTML = `<span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Admin State Management ---
let isAdminLoggedIn = false;

function updateAdminButtonState(loggedIn) {
  isAdminLoggedIn = loggedIn;
  const adminBtn = document.getElementById('admin');
  
  if (adminBtn) {
    if (loggedIn) {
      adminBtn.innerHTML = '<i data-feather="settings"></i>';
      feather.replace();
      adminBtn.title = 'Manage Products';
      adminBtn.onclick = openAdminCrudModal;
    } else {
      adminBtn.innerHTML = '<i data-feather="user-check"></i>';
      feather.replace();
      adminBtn.title = 'Admin Login';
      adminBtn.onclick = openAdminLoginModal;
    }
  }
}

// --- Admin Modal Functions ---
function openAdminLoginModal() {
  const modal = document.getElementById('adminLoginModal');
  if (modal) {
    modal.classList.add('active');
  }
}

function openAdminCrudModal() {
  const modal = document.getElementById('adminCrudModal');
  if (modal) {
    modal.classList.add('active');
    loadProducts();
  }
}

function closeAdminCrudModal() {
  const modal = document.getElementById('adminCrudModal');
  if (modal) {
    modal.classList.remove('active');
    resetProductForm();
  }
}

function resetProductForm() {
  const form = document.getElementById('adminProductForm');
  if (form) form.reset();
  document.getElementById('productId').value = '';
  document.getElementById('saveProductBtn').textContent = 'Save Product';
  document.getElementById('cancelEditBtn').style.display = 'none';
  document.getElementById('adminCrudMessage').textContent = '';
}

// --- Alpine.js ---
document.addEventListener('alpine:init', () => {
  Alpine.data('products', () => ({
    items: [],
    async init() {
      try {
        const res = await fetch('api/products.php');
        if (res.ok) {
          this.items = (await res.json()).map(item => ({
            ...item,
            price: Number(item.price)
          }));
        }
      } catch (err) {
        console.error('Failed to load products:', err);
        this.items = [];
      }
    }
  }));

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

function initNavbar() {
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

  document.addEventListener('click', (e) => {
    if (navbar && !navbar.contains(e.target) && hamburger && !hamburger.contains(e.target)) {
      navbarNav?.classList.remove('active');
    }
    if (shoppingCart && !shoppingCart.contains(e.target) && cartButton && !cartButton.contains(e.target)) {
      shoppingCart?.classList.remove('active');
    }
  });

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
      const result = await response.json();

      if (result.success) {
        showModal("Success!", "Terima kasih! Pesanan Anda telah kami terima.", true);

        Alpine.store('cart').items = [];
        Alpine.store('cart').save();
        
        form.reset();
        checkoutButton.disabled = true;
        checkoutButton.classList.add("disabled");
      } else {
        showModal("Error", "Gagal: " + (result.error || "Unknown error"), false);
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

// --- Admin CRUD Functions ---
async function loadProducts() {
  const list = document.getElementById('adminProductList');
  if (!list) {
    console.error('adminProductList element not found in DOM');
    return;
  }

  list.innerHTML = '<li style="text-align: center; padding: 2rem; color: #666;">Loading products...</li>';
  
  try {
    const response = await fetch('php/getProducts.php');
    
    if (response.status === 403) {
      // Not authenticated
      list.innerHTML = '<li style="text-align: center; padding: 2rem; color: #dc3545;">Access denied. Please login as admin.</li>';
      showToast('Please login as admin first', true);
      return;
    }
    
    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }
    
    const text = await response.text();
    
    let products;
    try {
      products = JSON.parse(text);
    } catch (parseError) {
      console.error('JSON parse error:', parseError.message);
      console.error('Response that failed to parse:', text);
      throw new Error('Invalid JSON from server');
    }

    if (products && products.error) {
      console.error('Server returned error:', products);
      list.innerHTML = `<li style="text-align: center; padding: 2rem; color: #dc3545;">Server Error: ${products.error}</li>`;
      return;
    }
    
    if (!Array.isArray(products)) {
      console.error('Products is not an array:', typeof products, products);
      list.innerHTML = '<li style="text-align: center; padding: 2rem; color: #dc3545;">Invalid data format from server</li>';
      return;
    }
    
    if (products.length === 0) {
      list.innerHTML = '<li style="text-align: center; padding: 2rem; color: #666;">No products found. Add your first product!</li>';
      return;
    }

    list.innerHTML = products.map(p => {
      const id = p.id || '?';
      const name = p.name || 'Unnamed Product';
      const img = p.img || 'default.jpg';
      const price = p.price || 0;

      const safeName = name.replace(/'/g, "\\'").replace(/"/g, '&quot;');
      const safeImg = img.replace(/'/g, "\\'").replace(/"/g, '&quot;');
      
      return `
        <li>
          <div class="product-info">
            <div class="product-name">${name}</div>
            <div class="product-details">
              Image: <code>${img}</code> • 
              Price: <span class="product-price">${rupiah(price)}</span>
            </div>
          </div>
          <div class="product-actions">
            <button class="edit-btn" onclick="editProduct(${id}, '${safeName}', '${safeImg}', ${price})">
              Edit
            </button>
            <button class="delete-btn" onclick="deleteProduct(${id})">
              Delete
            </button>
          </div>
        </li>
      `;
    }).join('');
    
  } catch (err) {
    console.error('Failed to load admin products:', err);
    list.innerHTML = `<li style="text-align: center; padding: 2rem; color: #dc3545;">Error: ${err.message}</li>`;
  }
}

window.editProduct = (id, name, img, price) => {
  const priceNum = typeof price === 'string' ? parseFloat(price) : price;
  
  document.getElementById('productId').value = id;
  document.getElementById('productName').value = name;
  document.getElementById('productImg').value = img;
  document.getElementById('productPrice').value = priceNum;
  document.getElementById('saveProductBtn').textContent = 'Update Product';
  document.getElementById('cancelEditBtn').style.display = 'inline';
  
  setTimeout(() => {
    document.querySelector('.admin-form').scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  }, 100);
  
  showToast(`Editing "${name}"`);
};

window.handleProductSubmit = async function(e) {
  e.preventDefault();
  const id = document.getElementById('productId')?.value;
  const name = document.getElementById('productName').value;
  const img = document.getElementById('productImg').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  
  if (!name || !img || !price || price <= 0) {
    showToast('Please fill all fields correctly', true);
    return;
  }
  
  const data = { name, img, price };
  if (id) data.id = parseInt(id);
  
  const url = id ? 'php/updateProduct.php' : 'php/addProduct.php';
  const messageEl = document.getElementById('adminCrudMessage');
  messageEl.textContent = '';
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const text = await res.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      showToast('Server returned invalid response', true);
      return;
    }
    
    if (result.success) {
      const action = id ? 'updated' : 'added';
      showToast(`Product ${action} successfully!`);
      resetProductForm();
      loadProducts();
    } else {
      const errorMsg = result.error || 'Operation failed';
      messageEl.textContent = errorMsg;
      showToast(`${errorMsg}`, true);
    }
    
  } catch (err) {
    console.error('Network error:', err);
    messageEl.textContent = 'Network error occurred';
    showToast('Network error occurred', true);
  }
};  

window.deleteProduct = async (id) => {
  if (!confirm('Are you sure you want to delete this product?\nThis action cannot be undone.')) return;

  try {
    const res = await fetch('php/deleteProduct.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    
    const responseText = await res.text();
    
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      showToast('Server returned invalid response', true);
      return;
    }
    
    if (result.success) {
      showToast('Product deleted successfully!');
      loadProducts();
    } else {
      const errorMsg = result.error || 'Delete failed';
      showToast(`${errorMsg}`, true);
    }
  } catch (err) {
    console.error('Delete network error:', err);
    showToast('Network error occurred', true);
  }
};

function initAdmin() {
  const loginForm = document.getElementById('adminLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(loginForm);
      const msg = document.getElementById('adminLoginMessage');
      msg.textContent = '';
      
      try {
        const res = await fetch('php/admin-login.php', { method: 'POST', body: formData });
        const data = await res.json();
        
        if (data.success) {
          showToast('Login successful!');
          
          updateAdminButtonState(true);
          
          document.getElementById('adminLoginModal').classList.remove('active');
          setTimeout(() => openAdminCrudModal(), 300);
          
        } else {
          msg.textContent = data.error || 'Login failed';
          showToast((data.error || 'Login failed'), true);
        }
      } catch (err) {
        console.error('Login error:', err);
        msg.textContent = 'Network error';
        showToast('Network error', true);
      }
    });
  }

async function safeJsonParse(response) {
  const text = await response.text();
  
  try {
    return JSON.parse(text);
  } catch (parseError) {
    console.error('JSON parse error:', parseError.message);

    const jsonMatch = text.match(/\{.*\}/s);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e) {
      }
    }

    if (text.includes('<br />') || text.includes('<html>')) {
      return {
        success: false,
        error: 'Server returned HTML instead of JSON. Check PHP files for errors.'
      };
    }

    return {
      success: false,
      error: `Invalid server response: ${text.substring(0, 100)}...`
    };
  }
}

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const id = document.getElementById('productId')?.value;
  const name = document.getElementById('productName').value;
  const img = document.getElementById('productImg').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  
  if (!name || !img || !price || price <= 0) {
    showToast('Please fill all fields correctly', true);
    return;
  }
  
  const data = { name, img, price };
  if (id) data.id = parseInt(id);
  
  const url = id ? 'php/updateProduct.php' : 'php/addProduct.php';
  const messageEl = document.getElementById('adminCrudMessage');
  messageEl.textContent = '';
  
  try {
    
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await safeJsonParse(res);
    
    if (result.success) {
      const action = id ? 'updated' : 'added';
      showToast(`Product ${action} successfully!`);
      resetProductForm();
      loadProducts();
    } else {
      const errorMsg = result.error || 'Operation failed';
      messageEl.textContent = errorMsg;
      showToast(`${errorMsg}`, true);
    }
    
  } catch (err) {
    console.error('Network error:', err);
    messageEl.textContent = 'Network error occurred';
    showToast('Network error occurred', true);
  }
});
  }

window.logoutAdmin = () => {
  if (confirm('Are you sure you want to log out?\nYou will need to login again to manage products.')) {
    fetch('php/admin-logout.php')
      .then(() => {
        showToast('Logged out successfully');
        updateAdminButtonState(false);
        closeAdminCrudModal();
      })
      .catch(err => {
        console.error('Logout error:', err);
        showToast('Logout failed', true);
      });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCheckout();
  initAdmin();

  fetch('php/check-admin.php')
    .then(res => res.json())
    .then(data => {
      if (data.isAdmin) {
        updateAdminButtonState(true);
      } else {
        updateAdminButtonState(false);
      }
    })
    .catch(err => {
      updateAdminButtonState(false);
    });

  if (typeof feather !== 'undefined') feather.replace();
});