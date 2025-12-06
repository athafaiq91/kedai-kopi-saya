window.rupiah = (number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};

document.addEventListener("alpine:init", function () {
  Alpine.data("products", () => ({
    items: [], // Kosongkan array awal
    menus: [], // Array untuk menu

    async init() {
      // Fetch data dari PHP saat website dimuat
      const response = await fetch("php/get_data.php");
      const data = await response.json();

      // Masukkan data dari database ke variabel Alpine
      this.items = data.products.map((item) => ({
        id: parseInt(item.id),
        name: item.name,
        img: item.image,
        price: parseInt(item.price),
      }));

      // Jika Anda ingin menampilkan menu secara dinamis juga
      this.menus = data.menu;
    },
  }));

  Alpine.store("cart", {
    items: [],
    total: 0,
    quantity: 0,

    add(newItem) {
      const found = this.items.find((item) => item.id === newItem.id);
      if (found) {
        found.quantity++;
        found.total = found.price * found.quantity;
        this.total += found.price;
        this.quantity++;
      } else {
        this.items.push({ ...newItem, quantity: 1, total: newItem.price });
        this.total += newItem.price;
        this.quantity++;
      }
    },

    remove(id) {
      const item = this.items.find((i) => i.id === id);
      if (!item) return;
      if (item.quantity > 1) {
        item.quantity--;
        item.total = item.price * item.quantity;
        this.total -= item.price;
        this.quantity--;
      } else {
        this.items = this.items.filter((i) => i.id !== id);
        this.total -= item.price;
        this.quantity--;
      }
    },
  });
});

function showModal(title, message, isSuccess = true) {
  const modal = document.getElementById("checkoutModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalMessage = document.getElementById("modalMessage");
  const modalOkBtn = document.getElementById("modalOkBtn");

  modalTitle.textContent = title;
  modalMessage.textContent = message;
  modalOkBtn.className =
    "modal-btn " + (isSuccess ? "success-btn" : "error-btn");
  modal.classList.add("active");

  const closeModal = () => modal.classList.remove("active");
  modalOkBtn.onclick = closeModal;
  const closeBtn = document.querySelector(".close-modal");
  if (closeBtn) closeBtn.onclick = closeModal;
  modal.onclick = (e) => e.target === modal && closeModal();
}

document.addEventListener("DOMContentLoaded", function () {
  const checkoutButton = document.querySelector(".checkout-button");
  const form = document.querySelector("#checkoutForm");

  if (!checkoutButton || !form) {
    console.warn("Checkout elements not found");
    return;
  }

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

  function validateForm() {
    const nameInput = form.querySelector('input[name="name"]');
    const emailInput = form.querySelector('input[name="email"]');
    const phoneInput = form.querySelector('input[name="phone"]');

    if (!nameInput || !emailInput || !phoneInput) {
      return { isValid: false, errors: ["Form fields not found"] };
    }

    const name = sanitizeInput(nameInput.value);
    const email = sanitizeInput(emailInput.value);
    const phone = sanitizeInput(phoneInput.value);

    let errors = [];
    let isValid = true;

    if (!name || name.length < 2) {
      errors.push("Name must be at least 2 characters long.");
      isValid = false;
    }
    if (!email || !isValidEmail(email)) {
      errors.push("Please enter a valid email address.");
      isValid = false;
    }
    if (!phone || !isValidPhoneNumber(phone)) {
      errors.push("Please enter a valid phone number (e.g., 6281234567890).");
      isValid = false;
    }

    return { isValid, errors, name, email, phone };
  }

  form.addEventListener("input", function (e) {
    if (
      e.target.matches(
        'input[name="name"], input[name="email"], input[name="phone"]'
      )
    ) {
      const name = form.querySelector('input[name="name"]').value.trim();
      const email = form.querySelector('input[name="email"]').value.trim();
      const phone = form.querySelector('input[name="phone"]').value.trim();

      if (name.length >= 2 && email.length > 0 && phone.length >= 8) {
        checkoutButton.disabled = false;
        checkoutButton.classList.remove("disabled");
      } else {
        checkoutButton.disabled = true;
        checkoutButton.classList.add("disabled");
      }
    }
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const { isValid, errors, name, email, phone } = validateForm();
    if (!isValid) {
      showModal("Validation Error", errors.join("\n"), false);
      return;
    }

    const cartItems = Alpine.store("cart").items;
    const cartTotal = Alpine.store("cart").total;

    if (!cartItems.length || cartTotal <= 0) {
      showModal("Error", "Cart is empty.", false);
      return;
    }

    const itemsInput = document.getElementById("cart-items-json");
    const totalInput = document.getElementById("cart-total-value");

    if (!itemsInput || !totalInput) {
      console.error("Hidden input fields not found");
      showModal("Error", "Form inputs missing.", false);
      return;
    }

    try {
      const serializedItems = JSON.stringify(cartItems);
      itemsInput.value = serializedItems;
      totalInput.value = cartTotal;

      console.log("Serialized items:", serializedItems);
      console.log("Total value:", cartTotal);
    } catch (error) {
      console.error("Error serializing items:", error);
      showModal("Error", "Failed to process order data.", false);
      return;
    }

    console.log("Submitting:", {
      name,
      email,
      phone,
      items: cartItems,
      total: cartTotal,
    });

    try {
      const formData = new FormData();
      formData.append("name", sanitizeInput(name));
      formData.append("email", sanitizeInput(email));
      formData.append("phone", sanitizeInput(phone));
      formData.append("items", itemsInput.value);
      formData.append("total", totalInput.value);

      const response = await fetch("php/placeOrder.php", {
        method: "POST",
        body: formData,
      });

      const result = (await response.text()).trim();

      if (result === "success") {
        showModal(
          "Success!",
          "Terima kasih! Pesanan Anda telah kami terima.",
          true
        );
        Alpine.store("cart").items = [];
        Alpine.store("cart").total = 0;
        Alpine.store("cart").quantity = 0;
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
});

document.addEventListener("DOMContentLoaded", () => {
  if (typeof feather !== "undefined") feather.replace();
});
