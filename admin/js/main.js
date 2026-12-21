// --- Konfigurasi Rupiah ---
/**
 * Mengubah angka menjadi format mata uang Rupiah (IDR).
 * Contoh: 25000 menjadi Rp25.000
 */
const rupiah = (number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
};

const FALLBACK_IMG = "/img/header-bg.jpeg";

function resolveImageUrl(img) {
  if (!img || typeof img !== "string") return FALLBACK_IMG;
  const trimmed = img.trim();
  if (!trimmed) return FALLBACK_IMG;
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return FALLBACK_IMG;
}

// --- Elemen DOM ---
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const productTableBody = document.getElementById("productTableBody");
const productForm = document.getElementById("productForm");
const orderTableBody = document.getElementById("orderTableBody");
const menuTableBody = document.getElementById("menuTableBody");
const menuForm = document.getElementById("menuForm");
const messageTableBody = document.getElementById("messageTableBody");

// --- Init & Navigasi ---
/**
 * Mengecek sesi admin saat DOM dimuat. Jika admin, tampilkan dashboard.
 */
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const res = await fetch("/api/admin/general/check-session.php");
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

/**
 * Menampilkan bagian login dan menyembunyikan dashboard.
 */
function showLogin() {
  if (loginSection) loginSection.classList.remove("hidden");
  if (dashboardSection) dashboardSection.classList.add("hidden");
}

/**
 * Menampilkan dashboard dan menyembunyikan bagian login. Memuat semua data.
 */
function showDashboard() {
  if (loginSection) loginSection.classList.add("hidden");
  if (dashboardSection) dashboardSection.classList.remove("hidden");
  loadProducts();
  loadOrders();
  loadMenu();
  loadMessages();
}

// --- Login & Logout ---
/**
 * Menangani proses login admin.
 */
const loginForm = document.getElementById("adminLoginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      username: String(formData.get("username") || "").trim(),
      password: String(formData.get("password") || ""),
    };
    const msg = document.getElementById("loginMessage");
    msg.textContent = "Memproses...";

    try {
      const res = await fetch("/api/admin/general/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        msg.textContent = "Server error: respons tidak valid.";
        console.error("Login raw response:", text);
        return;
      }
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

/**
 * Menangani proses logout admin.
 */
window.logoutAdmin = async () => {
  if (!confirm("Yakin ingin keluar?")) return;
  try {
    await fetch("/api/admin/general/logout.php");
    location.reload();
  } catch (err) {
    alert("Gagal logout");
  }
};

// =========================================================
//                  CRUD PRODUK
// =========================================================

/**
 * Memuat dan menampilkan daftar produk dari database ke tabel (termasuk rating).
 */
async function loadProducts() {
  productTableBody.innerHTML =
    '<tr><td colspan="4" class="text-center">Memuat data...</td></tr>';
  try {
    const res = await fetch("/api/admin/product/get-products.php");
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
            <td><img src="${resolveImageUrl(p.img)}" alt="${
              p.name
            }" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" style="width:50px; height:50px; object-fit:cover; border-radius:4px;"></td>
            <td>
                <strong>${p.name}</strong><br>
                <small style="color:#888;">Rating: ${Number(p.rating || 5.0).toFixed(1)} ★</small>
            </td>
            <td>${rupiah(p.price)}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editProduct(${
                  p.id
                }, '${String(p.name).replace(/'/g, "\\'")}', '${String(p.img || "").replace(/'/g, "\\'")}', ${p.price}, ${
                  p.rating || 5.0
                })">Edit</button>
                <button class="action-btn btn-delete" onclick="deleteProduct(${
                  p.id
                })">Hapus</button>
            </td>
        </tr>
    `,
      )
      .join("");
  } catch (err) {
    console.error("Gagal memuat produk:", err);
    productTableBody.innerHTML =
      '<tr><td colspan="4" class="text-center" style="color:red;">Gagal memuat data.</td></tr>';
  }
}

/**
 * Menangani submit form untuk membuat atau mengupdate produk (termasuk upload gambar).
 */
if (productForm) {
  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("productId").value;
    const name = document.getElementById("productName").value;
    const price = document.getElementById("productPrice").value;

    const rating = document.getElementById("productRating").value || "5.0";

    const fileInput = document.getElementById("productImg");

    let finalImageName = fileInput.getAttribute("data-old-img") || "";
    const btn = document.getElementById("saveBtn");

    if (!id && fileInput.files.length === 0) {
      alert("Wajib pilih gambar untuk produk baru!");
      return;
    }

    const originalText = btn.innerHTML;
    btn.innerHTML = "Memproses...";
    btn.disabled = true;

    try {
      if (fileInput.files.length > 0) {
        const uploadData = new FormData();
        uploadData.append("image", fileInput.files[0]);
        const uploadRes = await fetch(
          "/api/admin/product/upload-product-image.php",
          {
            method: "POST",
            body: uploadData,
          },
        );

        const uploadText = await uploadRes.text();
        try {
          var uploadJson = JSON.parse(uploadText);
        } catch (err) {
          throw new Error("Server Error (Upload): " + uploadText);
        }

        if (!uploadJson.success) {
          throw new Error(uploadJson.message || "Gagal upload gambar");
        }

        finalImageName = uploadJson.data.url || uploadJson.data.fileName;
        if (!finalImageName) {
          throw new Error("URL gambar tidak ditemukan pada respons server.");
        }
      }
      const productData = {
        id: id,
        name: name,
        price: price,
        img: finalImageName,
        rating: rating,
      };
      const url = id
        ? "/api/admin/product/update-product.php"
        : "/api/admin/product/add-product.php";
      const dbRes = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      const dbText = await dbRes.text();
      try {
        var dbJson = JSON.parse(dbText);
      } catch (err) {
        throw new Error("Server Error (Database): " + dbText);
      }

      if (dbJson.success) {
        alert("Berhasil menyimpan data!");
        resetForm();
        loadProducts();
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

/**
 * Mengisi form produk dengan data produk yang akan diedit dan scroll ke form.
 */
window.editProduct = (id, name, img, price, rating) => {
  document.getElementById("productId").value = id;
  document.getElementById("productName").value = name;
  document.getElementById("productPrice").value = price;
  document.getElementById("productRating").value = rating;

  const fileInput = document.getElementById("productImg");
  fileInput.setAttribute("data-old-img", img);
  fileInput.value = "";

  const currentImgText = document.getElementById("currentImgText");
  if (currentImgText) {
    currentImgText.textContent = `Gambar saat ini: ${img}`;
    currentImgText.style.display = "block";
  }

  const saveBtn = document.getElementById("saveBtn");
  saveBtn.innerHTML = '<i data-feather="edit"></i> Update Produk';
  document.getElementById("cancelBtn").style.display = "inline-flex";

  const formElement = document.getElementById("productForm");
  const targetPosition = formElement.offsetTop - 200;
  window.scrollTo({ top: targetPosition, behavior: "smooth" });

  if (typeof feather !== "undefined") feather.replace();
};

/**
 * Mereset form produk ke kondisi awal.
 */
window.resetForm = () => {
  productForm.reset();
  document.getElementById("productId").value = "";
  document.getElementById("productImg").removeAttribute("data-old-img");
  document.getElementById("productRating").value = 5.0;

  const currentImgText = document.getElementById("currentImgText");
  if (currentImgText) currentImgText.style.display = "none";

  const saveBtn = document.getElementById("saveBtn");
  saveBtn.innerHTML = '<i data-feather="save"></i> Simpan Produk';
  document.getElementById("cancelBtn").style.display = "none";

  if (typeof feather !== "undefined") feather.replace();
};

/**
 * Menghapus produk dari database.
 */
window.deleteProduct = async (id) => {
  if (!confirm("Hapus produk ini secara permanen?")) return;
  try {
    const res = await fetch("/api/admin/product/delete-product.php", {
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

// =========================================================
//                  CRUD MENU MINUMAN
// =========================================================

/**
 * Memuat dan menampilkan daftar menu minuman dari database ke tabel.
 */
async function loadMenu() {
  if (!menuTableBody) return;
  menuTableBody.innerHTML =
    '<tr><td colspan="3" class="text-center">Memuat data menu...</td></tr>';
  try {
    const res = await fetch("/api/admin/menu/get-menu.php");
    const menuItems = await res.json();

    if (!Array.isArray(menuItems) || menuItems.length === 0) {
      menuTableBody.innerHTML =
        '<tr><td colspan="3" class="text-center">Belum ada menu.</td></tr>';
      return;
    }

    menuTableBody.innerHTML = menuItems
      .map(
        (m) => `
        <tr>
            <td><img src="${resolveImageUrl(m.img)}" alt="${
              m.name
            }" onerror="this.onerror=null;this.src='${FALLBACK_IMG}'" style="width:50px; height:50px; object-fit:cover; border-radius:4px;"></td>
            <td>
                <strong>${m.name}</strong><br>
                <small style="color:#888;">${m.img || ""}</small>
            </td>
            <td>
                <button class="action-btn btn-edit" onclick="editMenu(${
                  m.id
                }, '${String(m.name).replace(/'/g, "\\'")}', '${String(m.img || "").replace(/'/g, "\\'")}')">Edit</button>
                <button class="action-btn btn-delete" onclick="deleteMenu(${
                  m.id
                })">Hapus</button>
            </td>
        </tr>
    `,
      )
      .join("");
  } catch (err) {
    console.error("Gagal memuat menu:", err);
    menuTableBody.innerHTML =
      '<tr><td colspan="3" class="text-center" style="color:red;">Gagal memuat data menu.</td></tr>';
  }
}

/**
 * Menangani submit form untuk membuat atau mengupdate menu (termasuk upload gambar).
 */
if (menuForm) {
  menuForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("menuId").value;
    const name = document.getElementById("menuName").value;
    const fileInput = document.getElementById("menuImg");

    let finalImageName = fileInput.getAttribute("data-old-img") || "";
    const btn = document.getElementById("saveMenuBtn");

    if (!id && fileInput.files.length === 0) {
      alert("Wajib pilih gambar untuk menu baru!");
      return;
    }

    const originalText = btn.innerHTML;
    btn.innerHTML = "Memproses...";
    btn.disabled = true;

    try {
      if (fileInput.files.length > 0) {
        const uploadData = new FormData();
        uploadData.append("image", fileInput.files[0]);

        const uploadRes = await fetch("/api/admin/menu/upload-menu-image.php", {
          method: "POST",
          body: uploadData,
        });

        const uploadText = await uploadRes.text();
        try {
          var uploadJson = JSON.parse(uploadText);
        } catch (err) {
          throw new Error("Server Error (Upload Menu): " + uploadText);
        }

        if (!uploadJson.success) {
          throw new Error(uploadJson.message || "Gagal upload gambar menu");
        }

        finalImageName = uploadJson.data.url || uploadJson.data.fileName;
        if (!finalImageName) {
          throw new Error("URL gambar menu tidak ditemukan pada respons server.");
        }
      }

      const menuData = {
        id: id,
        name: name,
        img: finalImageName,
      };

      const url = id
        ? "/api/admin/menu/update-menu.php"
        : "/api/admin/menu/add-menu.php";

      const dbRes = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(menuData),
      });

      const dbText = await dbRes.text();
      try {
        var dbJson = JSON.parse(dbText);
      } catch (err) {
        throw new Error("Server Error (Database Menu): " + dbText);
      }

      if (dbJson.success) {
        alert("Berhasil menyimpan data menu!");
        resetMenuForm();
        loadMenu();
      } else {
        throw new Error(dbJson.error || "Gagal menyimpan menu ke database");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan:\n" + err.message);
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
      if (typeof feather !== "undefined") feather.replace();
    }
  });
}

/**
 * Mengisi form menu dengan data menu yang akan diedit dan scroll ke form.
 */
window.editMenu = (id, name, img) => {
  document.getElementById("menuId").value = id;
  document.getElementById("menuName").value = name;

  const fileInput = document.getElementById("menuImg");
  fileInput.setAttribute("data-old-img", img);
  fileInput.value = "";

  const currentImgText = document.getElementById("currentMenuImgText");
  if (currentImgText) {
    currentImgText.textContent = `Gambar saat ini: ${img}`;
    currentImgText.style.display = "block";
  }

  const saveBtn = document.getElementById("saveMenuBtn");
  saveBtn.innerHTML = '<i data-feather="edit"></i> Update Menu';
  document.getElementById("cancelMenuBtn").style.display = "inline-flex";

  const formElement = document.getElementById("menuForm");
  const targetPosition = formElement.offsetTop - 200;
  window.scrollTo({ top: targetPosition, behavior: "smooth" });

  if (typeof feather !== "undefined") feather.replace();
};

/**
 * Mereset form menu ke kondisi awal.
 */
window.resetMenuForm = () => {
  menuForm.reset();
  document.getElementById("menuId").value = "";
  document.getElementById("menuImg").removeAttribute("data-old-img");

  const currentImgText = document.getElementById("currentMenuImgText");
  if (currentImgText) currentImgText.style.display = "none";

  const saveBtn = document.getElementById("saveMenuBtn");
  saveBtn.innerHTML = '<i data-feather="save"></i> Simpan Menu';
  document.getElementById("cancelMenuBtn").style.display = "none";

  if (typeof feather !== "undefined") feather.replace();
};

/**
 * Menghapus item menu dari database.
 */
window.deleteMenu = async (id) => {
  if (!confirm("Hapus menu ini secara permanen?")) return;
  try {
    const res = await fetch("/api/admin/menu/delete-menu.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id }),
    });
    const result = await res.json();
    if (result.success) {
      loadMenu();
    } else {
      alert("Gagal menghapus: " + result.error);
    }
  } catch (err) {
    alert("Error koneksi");
  }
};

// =========================================================
//                  CRUD PESANAN (ORDERS)
// =========================================================

/**
 * Memuat dan menampilkan daftar pesanan (orders) dari database.
 */
async function loadOrders() {
  if (!orderTableBody) return;
  orderTableBody.innerHTML =
    '<tr><td colspan="6" class="text-center">Memuat data pesanan...</td></tr>';
  try {
    const res = await fetch("/api/admin/order/get-orders.php");
    const orders = await res.json();

    if (!Array.isArray(orders) || orders.length === 0) {
      orderTableBody.innerHTML =
        '<tr><td colspan="6" class="text-center">Belum ada pesanan masuk.</td></tr>';
      return;
    }

    orderTableBody.innerHTML = orders
      .map((o) => {
        let itemsHtml = '<ul style="min-width: 150px;">';
        try {
          const items = JSON.parse(o.items);
          items.forEach((item) => {
            if (item.name && item.quantity) {
              itemsHtml += `<li>${item.quantity}x ${item.name}</li>`;
            }
          });
          if (items.length === 0) {
            itemsHtml += "<li>Pesanan kosong.</li>";
          }
        } catch (e) {
          itemsHtml += "<li>Format pesanan tidak valid.</li>";
        }
        itemsHtml += "</ul>";

        const statusClass =
          o.status === "completed" ? "status-completed" : "status-pending";
        const formattedDate = new Date(o.created_at + "Z").toLocaleString(
          "id-ID",
          {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          },
        );

        return `
            <tr>
                <td>${o.id}</td>
                <td>
                    <strong>${o.name}</strong><br>
                    <small style="color:#888;">${o.email}</small><br>
                    <small style="color:#888;">${o.phone}</small>
                    <small style="color:#aaa; display:block; margin-top:5px; font-size: 0.8em;">Tgl: ${formattedDate}</small>
                </td>
                <td>${itemsHtml}</td>
                <td>${rupiah(o.total_price)}</td>
                <td>
                    <span class="status-badge ${statusClass}">${o.status}</span>
                    <button class="action-btn btn-edit" onclick="showChangeStatusModal(${
                      o.id
                    }, '${o.status}')">Ubah</button>
                </td>
                <td class="text-center">
                    <button class="action-btn btn-delete" onclick="deleteOrder(${
                      o.id
                    })">Hapus</button>
                </td>
            </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Gagal memuat pesanan:", err);
    orderTableBody.innerHTML =
      '<tr><td colspan="6" class="text-center" style="color:red;">Gagal memuat data pesanan.</td></tr>';
  }
}

/**
 * Menampilkan prompt untuk mengubah status pesanan.
 */
window.showChangeStatusModal = async (id, currentStatus) => {
  const newStatusPrompt = `Ubah status Order ID ${id}? (Status saat ini: ${currentStatus}).\n\nMasukkan nomor status baru:\n1. completed\n2. pending\n\n(Abaikan input jika ingin membatalkan)`;
  const input = prompt(newStatusPrompt);

  if (input === null || input.trim() === "") return;

  let newStatus;
  if (input.trim() === "1" || input.trim().toLowerCase() === "completed") {
    newStatus = "completed";
  } else if (input.trim() === "2" || input.trim().toLowerCase() === "pending") {
    newStatus = "pending";
  } else {
    alert(
      "Input tidak valid. Harap masukkan '1', '2', 'completed', atau 'pending'.",
    );
    return;
  }

  if (newStatus === currentStatus) {
    alert(`Status Order ID ${id} sudah ${currentStatus}. Tidak ada perubahan.`);
    return;
  }

  if (
    !confirm(
      `Yakin ingin mengubah status Order ID ${id} menjadi '${newStatus}'?`,
    )
  )
    return;

  try {
    const res = await fetch("/api/admin/order/update-order-status.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id, status: newStatus }),
    });

    const result = await res.json();
    if (result.success) {
      alert("Status berhasil diubah!");
      loadOrders();
    } else {
      alert("Gagal mengubah status: " + result.error);
    }
  } catch (err) {
    alert("Error koneksi");
  }
};

/**
 * Menghapus pesanan dari database.
 */
window.deleteOrder = async (id) => {
  if (
    !confirm(
      "Hapus pesanan ini secara permanen? Aksi ini tidak bisa dibatalkan.",
    )
  )
    return;
  try {
    const res = await fetch("/api/admin/order/delete-order.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id }),
    });
    const result = await res.json();
    if (result.success) {
      loadOrders();
    } else {
      alert("Gagal menghapus: " + result.error);
    }
  } catch (err) {
    alert("Error koneksi");
  }
};

// =========================================================
//                  KELOLA PESAN KONTAK
// =========================================================

/**
 * Memuat dan menampilkan daftar pesan kontak dari database ke tabel.
 */
async function loadMessages() {
  if (!messageTableBody) return;
  messageTableBody.innerHTML =
    '<tr><td colspan="5" class="text-center">Memuat pesan...</td></tr>';
  try {
    const res = await fetch("/api/admin/message/get-messages.php");
    const messages = await res.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      messageTableBody.innerHTML =
        '<tr><td colspan="5" class="text-center">Belum ada pesan kontak.</td></tr>';
      return;
    }

    messageTableBody.innerHTML = messages
      .map((m) => {
        const rawDate = m.created_at.split(" ")[0];
        const formattedTime = m.created_at.split(" ")[1].substring(0, 5);
        const isReadStyle = m.is_read == 1 ? 'style="opacity: 0.6;"' : "";

        return `
            <tr ${isReadStyle}>
                <td>${m.id}</td>
                <td>
                    <strong>${m.name}</strong><br>
                    <small style="color:#888;">${m.email}</small>
                </td>
                <td onclick="alert('Pesan dari ${m.name}:\\nKontak: ${
                  m.phone || "Tidak Ada"
                }\\nTanggal: ${rawDate}\\nJam: ${formattedTime}\\n\\n${
                  m.message
                }')" style="cursor: pointer;">
                    ${m.message.substring(0, 50)}...
                </td>
                <td>${rawDate}</td>
                <td class="text-center">
                    <button class="action-btn btn-delete" onclick="deleteMessage(${
                      m.id
                    })">Hapus</button>
                </td>
            </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Gagal memuat pesan:", err);
    messageTableBody.innerHTML =
      '<tr><td colspan="5" class="text-center" style="color:red;">Gagal memuat data pesan. Cek Console untuk error JS.</td></tr>';
  }
}

/**
 * Menghapus pesan kontak dari database.
 */
window.deleteMessage = async (id) => {
  if (!confirm("Hapus pesan ini secara permanen?")) return;
  try {
    const res = await fetch("/api/admin/message/delete-message.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id }),
    });
    const result = await res.json();
    if (result.success) {
      loadMessages();
    } else {
      alert("Gagal menghapus: " + result.error);
    }
  } catch (err) {
    alert("Error koneksi");
  }
};
