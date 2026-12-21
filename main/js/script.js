// --- Global Utilities ---

/**
 * Membersihkan input dari karakter berbahaya (HTML entities).
 * @param {string} value Nilai input yang akan dibersihkan.
 * @returns {string} Nilai input yang sudah bersih.
 */
function sanitizeInput(value) {
  return value.trim().replace(/[<>'"&]/g, "");
}

/**
 * Memvalidasi format alamat email.
 * @param {string} email Alamat email yang akan divalidasi.
 * @returns {boolean} True jika format email valid.
 */
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Memvalidasi format nomor telepon.
 * @param {string} phone Nomor telepon yang akan divalidasi.
 * @returns {boolean} True jika format nomor telepon valid.
 */
function isValidPhoneNumber(phone) {
  const regex = /^[\d\s\+\(\)\-]{8,15}$/;
  return regex.test(phone) && /\d/.test(phone);
}

/**
 * Mengubah angka menjadi format mata uang Rupiah (IDR).
 * @param {number} number Angka harga.
 * @returns {string} Format mata uang Rp.
 */
function rupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
}
window.rupiah = rupiah;

function resolveImageUrl(img) {
  if (!img || typeof img !== "string") return "/img/header-bg.jpeg";
  const trimmed = img.trim();
  if (!trimmed) return "/img/header-bg.jpeg";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return "/img/header-bg.jpeg";
}
window.resolveImageUrl = resolveImageUrl;

/**
 * Merender ikon bintang berdasarkan nilai rating, mendukung bintang setengah.
 * @param {number} rating Nilai rating (1.0 - 5.0).
 * @returns {string} String HTML ikon bintang Feather dengan class star-full atau star-half.
 */
function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  let finalHtml = "";
  const totalStars = 5;

  for (let i = 0; i < totalStars; i++) {
    if (i < fullStars) {
      finalHtml += `<i data-feather="star" class="star-full"></i>`;
    } else if (i === fullStars && hasHalfStar) {
      finalHtml += `
            <span class="star-half-wrapper">
                <i data-feather="star" class="half-star-base"></i>
                <i data-feather="star" class="half-star-fill"></i>
            </span>
          `;
    } else {
      finalHtml += `<i data-feather="star"></i>`;
    }
  }
  return finalHtml;
}
window.renderStars = renderStars;

// --- Modal Helper for User ---
/**
 * Menampilkan modal pop-up untuk notifikasi (sukses atau error).
 */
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
  // Komponen untuk Menu
  Alpine.data("menuItems", () => ({
    items: [],
    async init() {
      try {
        const response = await fetch("/api/menu.php");
        if (!response.ok) {
          console.error("Gagal memuat menu, status:", response.status);
          return;
        }
        const data = await response.json();
        this.items = Array.isArray(data) ? data : [];
        this.$nextTick(() => {
          if (typeof feather !== "undefined") feather.replace();
        });
      } catch (error) {
        console.error("Gagal memuat menu:", error);
      }
    },
  }));

  // Komponen untuk Produk
  Alpine.data("products", () => ({
    items: [],
    async init() {
      try {
        const response = await fetch("/api/products.php");
        if (!response.ok) {
          console.error("Gagal memuat produk, status:", response.status);
          return;
        }
        const data = await response.json();
        this.items = Array.isArray(data)
          ? data.map((item) => ({
              ...item,
              price: Number(item.price),
              rating: Number(item.rating || 5),
            }))
          : [];
        this.$nextTick(() => {
          if (typeof feather !== "undefined") feather.replace();
        });
      } catch (error) {
        console.error("Gagal memuat produk:", error);
      }
    },
    rupiah(number) {
      return window.rupiah(number);
    },
  }));

  // Store keranjang belanja (dipulihkan dari commit sebelum 9de85bc)
  Alpine.store("cart", {
    items: JSON.parse(localStorage.getItem("cart_items")) || [],
    get total() {
      return this.items.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0,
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

/**
 * Menginisialisasi interaksi dasar navbar, termasuk toggle menu dan cart.
 */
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

  document.addEventListener("click", (e) => {
    if (
      navbar &&
      !navbar.contains(e.target) &&
      hamburger &&
      !hamburger.contains(e.target)
    ) {
      navbarNav?.classList.remove("active");
    }
  });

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

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || href === "#" || href === "#0") return;

      e.preventDefault();
      const targetElement = document.querySelector(href);
      if (targetElement) {
        navbarNav?.classList.remove("active");
        const offset = -30;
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

/**
 * Menginisialisasi logika form checkout dan validasi.
 */
function initCheckout() {
  const checkoutButton = document.querySelector(".checkout-button");
  const form = document.querySelector("#checkoutForm");

  if (!checkoutButton || !form) return;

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

  /**
   * Menangani submit form checkout dan mengirim pesanan ke server.
   */
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = sanitizeInput(form.querySelector('input[name="name"]').value);
    const email = sanitizeInput(
      form.querySelector('input[name="email"]').value,
    );
    const phone = sanitizeInput(
      form.querySelector('input[name="phone"]').value,
    );
    const items = document.getElementById("cart-items-json").value;
    const total = document.getElementById("cart-total-value").value;

    if (!isValidEmail(email) || !isValidPhoneNumber(phone)) {
      showModal(
        "Validation Error",
        "Please check your email and phone number.",
        false,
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
      const response = await fetch("/api/main/place-order.php", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (result.success) {
        showModal(
          "Success!",
          "Terima kasih! Pesanan Anda telah kami terima.",
          true,
        );

        Alpine.store("cart").items = [];
        Alpine.store("cart").save();

        form.reset();
        checkoutButton.disabled = true;
      } else {
        showModal(
          "Error",
          "Gagal: " + (result.error || "Unknown error"),
          false,
        );
      }
    } catch (err) {
      showModal("Error", "Kesalahan jaringan.", false);
    }
  });
}

/**
 * Menangani submission form kontak dan mengirim pesan ke database.
 */
function initContactForm() {
  const form = document.querySelector("#contactForm");
  const submitBtn = document.getElementById("submitContactBtn");

  if (!form || !submitBtn) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = "Sending...";
    submitBtn.disabled = true;

    const formData = new FormData(form);

    try {
      const response = await fetch("/api/main/submit-contact.php", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (result.success) {
        showModal(
          "Success!",
          "Terima kasih! Pesan Anda telah kami terima.",
          true,
        );
        form.reset();
      } else {
        showModal(
          "Error",
          "Gagal mengirim: " + (result.error || "Unknown error"),
          false,
        );
      }
    } catch (err) {
      showModal("Error", "Kesalahan jaringan.", false);
    } finally {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  });
}

/**
 * Dipanggil ketika DOM content sudah dimuat. Memulai semua inisialisasi.
 */
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initCheckout();
  initContactForm();
  if (typeof feather !== "undefined") feather.replace();
});
