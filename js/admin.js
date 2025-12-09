// --- Konfigurasi Rupiah ---
const rupiah = (number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
};

// --- Elemen DOM ---
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const productTableBody = document.getElementById("productTableBody");
const productForm = document.getElementById("productForm");

// --- Inisialisasi (Cek Login) ---
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const res = await fetch("php/check-admin.php");
    const data = await res.json();

    if (data.isAdmin) {
      showDashboard();
    } else {
      showLogin();
    }
  } catch (err) {
    console.error("Gagal cek sesi:", err);
  }
});

function showLogin() {
  loginSection.classList.remove("hidden");
  dashboardSection.classList.add("hidden");
}

function showDashboard() {
  loginSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");
  loadProducts(); // Muat data tabel
}

// --- Login Handler ---
document
  .getElementById("adminLoginForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const msg = document.getElementById("loginMessage");
    msg.textContent = "Memproses...";

    try {
      const res = await fetch("php/admin-login.php", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        showDashboard();
        e.target.reset();
        msg.textContent = "";
      } else {
        msg.textContent = data.error || "Login gagal";
      }
    } catch (err) {
      msg.textContent = "Error jaringan";
    }
  });

// --- Logout Handler ---
window.logoutAdmin = async () => {
  if (!confirm("Yakin ingin keluar dari dashboard?")) return;
  try {
    await fetch("php/admin-logout.php");
    showLogin();
  } catch (err) {
    alert("Gagal logout");
  }
};

// --- CRUD: Read Products ---
async function loadProducts() {
  productTableBody.innerHTML =
    '<tr><td colspan="4" style="text-align:center;">Memuat data...</td></tr>';

  try {
    const res = await fetch("php/getProducts.php");
    const products = await res.json();

    if (!Array.isArray(products) || products.length === 0) {
      productTableBody.innerHTML =
        '<tr><td colspan="4" style="text-align:center;">Belum ada produk.</td></tr>';
      return;
    }

    productTableBody.innerHTML = products
      .map(
        (p) => `
            <tr>
                <td><img src="img/products/${p.img}" alt="${
          p.name
        }" onerror="this.src='img/menu/1.jpg'"></td>
                <td>
                    <strong style="font-size: 1.1em;">${p.name}</strong><br>
                    <small style="color: #888;">File: ${p.img}</small>
                </td>
                <td style="color: var(--primary); font-weight: bold;">${rupiah(
                  p.price
                )}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="editProduct(${
                      p.id
                    }, '${p.name.replace(/'/g, "\\'")}', '${p.img}', ${
          p.price
        })">Edit</button>
                    <button class="btn-action btn-delete" onclick="deleteProduct(${
                      p.id
                    })">Hapus</button>
                </td>
            </tr>
        `
      )
      .join("");
  } catch (err) {
    console.error(err);
    productTableBody.innerHTML =
      '<tr><td colspan="4" style="text-align:center; color: red;">Gagal memuat data produk.</td></tr>';
  }
}

// --- CRUD: Add & Update Product ---
productForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("productId").value;
  const name = document.getElementById("productName").value;
  const img = document.getElementById("productImg").value;
  const price = document.getElementById("productPrice").value;

  const data = { name, img, price };
  if (id) data.id = id;

  const url = id ? "php/updateProduct.php" : "php/addProduct.php";
  const btnText = document.getElementById("saveBtn");
  const originalText = btnText.textContent;
  btnText.textContent = "Menyimpan...";
  btnText.disabled = true;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();

    if (result.success) {
      alert(
        id ? "Produk berhasil diperbarui!" : "Produk berhasil ditambahkan!"
      );
      resetForm();
      loadProducts();
    } else {
      alert("Gagal: " + (result.error || "Unknown error"));
    }
  } catch (err) {
    alert("Terjadi kesalahan jaringan");
  } finally {
    btnText.textContent = originalText;
    btnText.disabled = false;
  }
});

// --- CRUD: Delete Product ---
window.deleteProduct = async (id) => {
  if (!confirm("Hapus produk ini secara permanen?")) return;

  try {
    const res = await fetch("php/deleteProduct.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const result = await res.json();

    if (result.success) {
      loadProducts();
    } else {
      alert("Gagal menghapus: " + result.error);
    }
  } catch (err) {
    alert("Error koneksi");
  }
};

// --- Helper Functions ---
window.editProduct = (id, name, img, price) => {
  document.getElementById("productId").value = id;
  document.getElementById("productName").value = name;
  document.getElementById("productImg").value = img;
  document.getElementById("productPrice").value = price;

  document.getElementById("saveBtn").textContent = "Update Produk";
  document.getElementById("saveBtn").style.backgroundColor = "#007bff";

  const cancelBtn = document.getElementById("cancelBtn");
  cancelBtn.style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.resetForm = () => {
  productForm.reset();
  document.getElementById("productId").value = "";

  const saveBtn = document.getElementById("saveBtn");
  saveBtn.textContent = "Simpan Produk";
  saveBtn.style.backgroundColor = ""; // Reset ke warna CSS asli

  document.getElementById("cancelBtn").style.display = "none";
};
