// Modul Alpine.js untuk Produk dan Keranjang Belanja
document.addEventListener("alpine:init", () => {
  Alpine.data("products", () => ({
    items: [
      { id: 1, name: "Robusta Brazil", img: "1.jpg", price: 20000 },
      { id: 2, name: "Arabica Blend", img: "2.jpg", price: 25000 },
      { id: 3, name: "Primo Passo", img: "3.jpg", price: 30000 },
      { id: 4, name: "Aceh Gayo", img: "4.jpg", price: 35000 },
      { id: 5, name: "Sumatra Mandheling", img: "5.jpg", price: 40000 },
      { id: 6, name: "Nusa Tenggara Sumba", img: "6.jpg", price: 45000 },
    ],
  }));

  Alpine.store("cart", {
    items: [],
    total: 0,
    quantity: 0,
    add(newItem) {
      const cartItem = this.items.find((item) => item.id === newItem.id);

      if (!cartItem) {
        this.items.push({ ...newItem, quantity: 1, total: newItem.price });
        this.quantity++;
        this.total += newItem.price;
      } else {
        this.items = this.items.map((item) => {
          if (item.id !== newItem.id) {
            return item;
          } else {
            item.quantity++;
            item.total = item.price * item.quantity;
            this.quantity++;
            this.total += item.price;
            return item;
          }
        });
      }
    },
    remove(id) {
      const cartItem = this.items.find((item) => item.id === id);

      if (cartItem.quantity > 1) {
        this.items = this.items.map((item) => {
          if (item.id !== id) {
            return item;
          } else {
            item.quantity--;
            item.total = item.price * item.quantity;
            this.quantity--;
            this.total -= item.price;
            return item;
          }
        });
      } else if (cartItem.quantity === 1) {
        this.items = this.items.filter((item) => item.id !== id);
        this.quantity--;
        this.total -= cartItem.price;
      }
    },
  });
});

// Form Validation dan Pengiriman Data Checkout
const checkoutButton = document.querySelector(".checkout-button");
checkoutButton.disabled = true;

// Ambil elemen form
const form = document.querySelector("#checkoutForm");

// Validasi form setiap kali ada input
form.addEventListener("keyup", function () {
  let isFilled = true;
  for (let i = 0; i < form.elements.length; i++) {
    if (form.elements[i].value.length === 0) {
      isFilled = false;
      break;
    }
  }

  if (isFilled) {
    checkoutButton.disabled = false;
    checkoutButton.classList.remove("disabled");
  } else {
    checkoutButton.disabled = true;
    checkoutButton.classList.add("disabled");
  }
});

// Kirim data ketika tombol di klik
checkoutButton.addEventListener("click", async function (e) {
  e.preventDefault();
  const formData = new FormData(form);
  const data = new URLSearchParams(formData);

  try {
    const response = await fetch("php/placeOrder.php", {
      method: "POST",
      body: data,
    });

    const result = await response.text();

    if (result.trim() === "success") {
      alert("Terima kasih! Pesanan Anda telah kami terima.");

      Alpine.store("cart").items = [];
      Alpine.store("cart").total = 0;
      Alpine.store("cart").quantity = 0;

      form.reset();
      checkoutButton.disabled = true;
      checkoutButton.classList.add("disabled");
    } else {
      alert("Gagal menyimpan pesanan: " + result);
    }
  } catch (err) {
    console.log(err.message);
    alert("Terjadi kesalahan pada server.");
  }
});

// Konversi ke Rupiah
const rupiah = (number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};
