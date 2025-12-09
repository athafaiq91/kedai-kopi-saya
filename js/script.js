// --- Global Utilities ---
function sanitizeInput(value) {
  return value.trim().replace(/[<>'"&]/g, "");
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
window.rupiah = rupiah; // Make global for Alpine

// --- Modal Helper for User ---
function showModal(title, message, isSuccess = true) {
  const modal = document.getElementById("checkoutModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalMessage = document.getElementById("modalMessage");
  const modalOkBtn = document.getElementById("modalOkBtn");

  if (modal && modalTitle) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalOkBtn.className =
      "modal-btn " + (isSuccess ? "success-btn" : "error-btn");
    modal.classList.add("active");

    const closeModal = () => modal.classList.remove("active");
    modalOkBtn.onclick = closeModal;
    modal.onclick = (e) => e.target === modal && closeModal();
  } else {
    alert(title + "\n" + message);
  }
}

// --- Alpine.js Initialization ---
document.addEventListener("alpine:init", () => {
  // Store untuk Produk (Public)
  Alpine.data("products", () => ({
    items: [],
    async init() {
      try {
        // Tambahkan timestamp (?t=...) agar browser selalu ambil data terbaru
        const res = await fetch(`api/products.php?t=${new Date().getTime()}`);
        if (res.ok) {
          const rawData = await res.json();
          this.items = rawData.map((item) => ({
            ...item,
            price: Number(item.price),
          }));
          
          // Refresh icon feather setelah data masuk
          setTimeout(() => {
            if (typeof feather !== "undefined") feather.replace();
          }, 100);
        }
      } catch (err) {
        console.error("Gagal memuat produk:", err);
        this.items = [];
      }
    },
  }));

  // Store untuk Keranjang Belanja
  Alpine.store("cart", {
    items: JSON.parse(localStorage.getItem("cart_items")) || [],
    get total() {
      return this.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
    },
    get quantity() {
      return this.items.reduce((sum, item) => sum + item.quantity, 0);
    },
    save() {
      localStorage.setItem("cart_items", JSON.stringify(this.items));
    },
    add(newItem) {
      const existing = this.items.find((item) => item.id === newItem.id);
      if (existing) {
        existing.quantity++;
      } else {
        this.items.push({
          ...newItem,
          price: Number(newItem.price),
          quantity: 1,
        });
      }
      this.save();
    },
    remove(id) {
      const item = this.items.find((i) => i.id === id);
      if (!item) return;
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        this.items = this.items.filter((i) => i.id !== id);
      }
      this.save();
    },
  });
});

// --- UI Interactions ---
function initNavbar() {
  const navbar = document.querySelector(".navbar");
  const navbarNav = document.querySelector(".navbar-nav");
  const hamburger = document.querySelector("#hamburger-menu");
  const cartButton = document.querySelector("#shopping-cart-button");
  const shoppingCart = document.querySelector(".shopping-cart");

  if (hamburger) {
    hamburger.addEventListener("click", (e) => {
      navbarNav?.classList.toggle("active");
      e.preventDefault();
    });
  }

  // Klik di luar sidebar untuk menutup
  document.addEventListener("click", (e) => {
    if (
      navbar &&
      !navbar.contains(e.target) &&
      hamburger &&
      !hamburger.contains(e.target)
    ) {
      navbarNav?.classList.remove("active");
    }
    if (
      shoppingCart &&
      !shoppingCart.contains(e.target) &&
      cartButton &&
      !cartButton.contains(e.target)
    ) {
      // Logic handled by Alpine click.away, but kept for safety
    }
  });

  // Scroll effect
  const heroContent = document.querySelector(".hero .content");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 1) {
      heroContent?.classList.add("faded");
      navbar?.classList.add("scrolled");
    } else {
      heroContent?.classList.remove("faded");
      navbar?.classList.remove("scrolled");
    }
  });

  // Smooth Scroll
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || href === "#" || href === "#0") return;

      e.preventDefault();
      const targetElement = document.querySelector(href);
      if (targetElement) {
        navbarNav?.classList.remove("active");
        const offset = 80;
        const targetPosition = targetElement.offsetTop - offset;
        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });
      }
    });
  });
}

// --- Checkout Logic ---
function initCheckout() {
  const checkoutButton = document.querySelector(".checkout-button");
  const form = document.querySelector("#checkoutForm");

  if (!checkoutButton || !form) return;

  // Real-time validation
  form.addEventListener("input", function (e) {
    if (e.target.matches("input")) {
      const name = form.querySelector('input[name="name"]').value.trim();
      const email = form.querySelector('input[name="email"]').value.trim();
      const phone = form.querySelector('input[name="phone"]').value.trim();

      const isValid =
        name.length >= 2 && email.includes("@") && phone.length >= 8;

      checkoutButton.disabled = !isValid;
      checkoutButton.classList.toggle("disabled", !isValid);
    }
  });

  // Form Submit
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = sanitizeInput(form.querySelector('input[name="name"]').value);
    const email = sanitizeInput(
      form.querySelector('input[name="email"]').value
    );
    const phone = sanitizeInput(
      form.querySelector('input[name="phone"]').value
    );
    const items = document.getElementById("cart-items-json").value;
    const total = document.getElementById("cart-total-value").value;

    if (!isValidEmail(email) || !isValidPhoneNumber(phone)) {
      showModal(
        "Validation Error",
        "Please check your email and phone number.",
        false
      );
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("items", items);
    formData.append("total", total);

    try {
      const response = await fetch("php/placeOrder.php", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (result.success) {
        showModal(
          "Success!",
          "Terima kasih! Pesanan Anda telah kami terima.",
          true
        );

        // Reset Cart
        Alpine.store("cart").items = [];
        Alpine.store("cart").save();

        form.reset();
        checkoutButton.disabled = true;
      } else {
        showModal(
          "Error",
          "Gagal: " + (result.error || "Unknown error"),
          false
        );
      }
    } catch (err) {
      showModal("Error", "Kesalahan jaringan.", false);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initCheckout();
  if (typeof feather !== "undefined") feather.replace();
});
