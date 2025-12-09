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
  if (loginSection) loginSection.classList.remove("hidden");
  if (dashboardSection) dashboardSection.classList.add("hidden");
}

function showDashboard() {
  if (loginSection) loginSection.classList.add("hidden");
  if (dashboardSection) dashboardSection.classList.remove("hidden");
  loadProducts();
}

// --- Login Handler ---
const loginForm = document.getElementById("adminLoginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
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
}

// --- Logout Handler ---
window.logoutAdmin = async () => {
  if (!confirm("Yakin ingin keluar?")) return;
  try {
    await fetch("php/admin-logout.php");
    location.reload();
  } catch (err) {
    alert("Gagal logout");
  }
};

// --- CRUD: Read Products ---
async function loadProducts() {
  productTableBody.innerHTML =
    '<tr><td colspan="4" class="text-center">Memuat data...</td></tr>';
  try {
    const res = await fetch("php/getProducts.php");
    const products = await res.json();

    if (!Array.isArray(products) || products.length === 0) {
      productTableBody.innerHTML =
        '<tr><td colspan="4" class="text-center">Belum ada produk.</td></tr>';
      return;
    }

    productTableBody.innerHTML = products
      .map(
        (p) => `
        <tr>
            <td><img src="img/products/${p.img}?t=${new Date().getTime()}" alt="${p.name}" onerror="this.src='img/header-bg.jpeg'" style="width:50px; height:50px; object-fit:cover; border-radius:4px;"></td>
            <td>
                <strong>${p.name}</strong><br>
                <small style="color:#888;">${p.img}</small>
            </td>
            <td>${rupiah(p.price)}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editProduct(${p.id}, '${p.name.replace(/'/g, "\\'")}', '${p.img}', ${p.price})">Edit</button>
                <button class="action-btn btn-delete" onclick="deleteProduct(${p.id})">Hapus</button>
            </td>
        </tr>
    `
      )
      .join("");
  } catch (err) {
    console.error(err);
    productTableBody.innerHTML =
      '<tr><td colspan="4" class="text-center" style="color:red;">Gagal memuat data.</td></tr>';
  }
}

// --- CRUD: Create & Update (LOGIKA BARU 2 LANGKAH) ---
if (productForm) {
  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("productId").value;
    const name = document.getElementById("productName").value;
    const price = document.getElementById("productPrice").value;
    const fileInput = document.getElementById("productImg");
    
    // Ambil nama file lama jika sedang edit
    let finalImageName = fileInput.getAttribute("data-old-img") || "";
    const btn = document.getElementById("saveBtn");
    
    // Validasi Sederhana di Awal
    if (!id && fileInput.files.length === 0) {
        alert("Wajib pilih gambar untuk produk baru!");
        return;
    }

    const originalText = btn.innerHTML;
    btn.innerHTML = "Memproses...";
    btn.disabled = true;

    try {
      // --- LANGKAH 1: UPLOAD GAMBAR (Jika ada file baru dipilih) ---
      if (fileInput.files.length > 0) {
        const uploadData = new FormData();
        uploadData.append("image", fileInput.files[0]);

        const uploadRes = await fetch("php/uploadApi.php", {
            method: "POST",
            body: uploadData
        });
        
        // Cek jika respon bukan JSON (mencegah error "<")
        const uploadText = await uploadRes.text();
        try {
            var uploadJson = JSON.parse(uploadText);
        } catch (err) {
            throw new Error("Server Error (Upload): " + uploadText);
        }

        if (!uploadJson.success) {
          throw new Error(uploadJson.message || "Gagal upload gambar");
        }
        
        // Simpan nama file baru
        finalImageName = uploadJson.data.fileName;
      }

      // --- LANGKAH 2: SIMPAN DATA KE DATABASE ---
      const productData = {
        id: id,
        name: name,
        price: price,
        img: finalImageName // String nama file (contoh: "img_123.jpg")
      };

      const url = id ? "php/updateProduct.php" : "php/addProduct.php";
      
      const dbRes = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" }, // PENTING: Header JSON
        body: JSON.stringify(productData),
      });

      // Cek jika respon bukan JSON (mencegah error "<")
      const dbText = await dbRes.text();
      try {
          var dbJson = JSON.parse(dbText);
      } catch (err) {
          throw new Error("Server Error (Database): " + dbText);
      }

      if (dbJson.success) {
        alert("Berhasil menyimpan data!");
        resetForm();
        loadProducts(); // Refresh tabel
      } else {
        throw new Error(dbJson.error || "Gagal menyimpan ke database");
      }

    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan:\n" + err.message);
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  });
}

// --- Helper Functions ---
window.editProduct = (id, name, img, price) => {
  document.getElementById("productId").value = id;
  document.getElementById("productName").value = name;
  document.getElementById("productPrice").value = price;

  // Simpan nama gambar lama di attribute input file
  const fileInput = document.getElementById("productImg");
  fileInput.setAttribute("data-old-img", img);
  fileInput.value = ""; // Reset file selector

  // Tampilkan teks info
  const currentImgText = document.getElementById("currentImgText");
  if (currentImgText) {
    currentImgText.textContent = `Gambar saat ini: ${img}`;
    currentImgText.style.display = "block";
  }

  // Ubah tombol
  const saveBtn = document.getElementById("saveBtn");
  saveBtn.innerHTML = '<i data-feather="edit"></i> Update Produk';
  document.getElementById("cancelBtn").style.display = "inline-flex";

  window.scrollTo({ top: 0, behavior: "smooth" });
  if (typeof feather !== "undefined") feather.replace();
};

window.resetForm = () => {
  productForm.reset();
  document.getElementById("productId").value = "";
  document.getElementById("productImg").removeAttribute("data-old-img");

  const currentImgText = document.getElementById("currentImgText");
  if (currentImgText) currentImgText.style.display = "none";

  const saveBtn = document.getElementById("saveBtn");
  saveBtn.innerHTML = '<i data-feather="save"></i> Simpan Produk';
  document.getElementById("cancelBtn").style.display = "none";
  
  if (typeof feather !== "undefined") feather.replace();
};

window.deleteProduct = async (id) => {
  if (!confirm("Hapus produk ini secara permanen?")) return;
  try {
    const res = await fetch("php/deleteProduct.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id }),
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