// ============================================================
// KONSEP OOP: INHERITANCE (PEWARISAN)
// Class Induk: LaporanBarang
// Class Anak: BarangHilang & BarangTemuan (extends LaporanBarang)
// ============================================================

class LaporanBarang {
    constructor({ id, type, nama, kategori, lokasi, tanggal, kontak, deskripsi, foto = "", selesai = false }) {
        this.id = id;
        this.type = type;
        this.nama = nama;
        this.kategori = kategori;
        this.lokasi = lokasi;
        this.tanggal = tanggal;
        this.kontak = kontak;
        this.deskripsi = deskripsi;
        this.foto = foto;
        this.selesai = selesai;
    }

    getBadgeClass() {
        return this.selesai ? "badge-selesai" : "";
    }

    getBadgeText() {
        return this.selesai ? "✓ Sudah Selesai" : this.type;
    }

    getRingkasan() {
        return `${this.nama} (${this.kategori}) — ${this.lokasi}`;
    }

    toggleSelesai() {
        this.selesai = !this.selesai;
    }

    toJSON() {
        return {
            id: this.id,
            type: this.type,
            nama: this.nama,
            kategori: this.kategori,
            lokasi: this.lokasi,
            tanggal: this.tanggal,
            kontak: this.kontak,
            deskripsi: this.deskripsi,
            foto: this.foto,
            selesai: this.selesai
        };
    }
}

// Class Anak 1: BarangHilang mewarisi LaporanBarang
class BarangHilang extends LaporanBarang {
    constructor(data) {
        super({ ...data, type: "Hilang" });
    }

    getBadgeClass() {
        return this.selesai ? "badge-selesai" : "badge-hilang";
    }

    getBadgeText() {
        return this.selesai ? "✓ Sudah Ditemukan" : "Barang Hilang";
    }
}

// Class Anak 2: BarangTemuan mewarisi LaporanBarang
class BarangTemuan extends LaporanBarang {
    constructor(data) {
        super({ ...data, type: "Temuan" });
    }

    getBadgeClass() {
        return this.selesai ? "badge-selesai" : "badge-temuan";
    }

    getBadgeText() {
        return this.selesai ? "✓ Sudah Dikembalikan" : "Barang Temuan";
    }
}

// Factory helper untuk membuat instance class anak yang sesuai
function buatLaporanInstance(data) {
    if (data.type === "Temuan") {
        return new BarangTemuan(data);
    }
    return new BarangHilang(data);
}

// ============================================================
// KONFIGURASI PENYIMPANAN & ADMIN
// ============================================================

const STORAGE_KEY = "lost_and_found_campus_data_v9";
const ADMIN_SESSION_KEY = "lost_and_found_admin_logged_in";

const ADMIN_CREDENTIAL = {
    username: "admin",
    password: "admin123"
};

function buatIlustrasiSvg(judul, warna1, warna2, ikon) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
        <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="${warna1}"/>
                <stop offset="100%" stop-color="${warna2}"/>
            </linearGradient>
        </defs>
        <rect width="600" height="360" fill="url(#g)"/>
        <text x="50%" y="46%" dominant-baseline="middle" text-anchor="middle" font-size="68">${ikon}</text>
        <text x="50%" y="68%" dominant-baseline="middle" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="22" font-weight="bold" fill="#ffffff">${judul}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const defaultDataRaw = [
    {
        id: "LF-101",
        type: "Hilang",
        nama: "Flashdisk Sandisk 64GB Hitam",
        kategori: "Elektronik",
        lokasi: "Lab Komputer Gedung Sains",
        tanggal: "2026-12-15",
        kontak: "Rizky - 08126001122",
        deskripsi: "Ada gantungan kunci biru kecil bertuliskan Ilmu Komputer.",
        foto: buatIlustrasiSvg("Flashdisk Sandisk 64GB", "#1e3a8a", "#3b82f6", "💾"),
        selesai: false
    },
    {
        id: "LF-102",
        type: "Temuan",
        nama: "KTM & Kartu ATM Bank Mandiri",
        kategori: "Dokumen",
        lokasi: "Kantin Utama Kampus",
        tanggal: "2026-12-16",
        kontak: "Pos Satpam Gerbang Utama (081377889900)",
        deskripsi: "Ditemukan di meja sudut dekat penjual jus, diamankan di pos satpam.",
        foto: buatIlustrasiSvg("KTM & Kartu ATM", "#065f46", "#10b981", "🪪"),
        selesai: false
    },
    {
        id: "LF-103",
        type: "Temuan",
        nama: "Tumbler Stainless Biru Tua",
        kategori: "Aksesoris",
        lokasi: "Perpustakaan Pusat Lt. 1",
        tanggal: "2026-12-14",
        kontak: "Meja Informasi Perpustakaan",
        deskripsi: "Ukuran 500ml, terdapat stiker bulat di bagian bawah botol.",
        foto: buatIlustrasiSvg("Tumbler Stainless Biru", "#3730a3", "#6366f1", "🧴"),
        selesai: true
    }
];

let daftarData = [];
let filterStatus = "Semua";
let kontakAktif = "";
let fotoBase64SaatIni = "";
let cameraStream = null;
let useFrontCamera = false;
let isAdmin = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";

// ELEMEN UI
const daftarBarangEl = document.getElementById("daftarBarang");
const emptyMessageEl = document.getElementById("emptyMessage");
const searchInput = document.getElementById("searchInput");
const kategoriFilter = document.getElementById("kategoriFilter");
const formEl = document.getElementById("barangForm");
const toastEl = document.getElementById("toast");

const roleBadge = document.getElementById("roleBadge");
const btnAuthAction = document.getElementById("btnAuthAction");
const adminPanel = document.getElementById("adminPanel");
const statsBar = document.getElementById("statsBar");
const sectionBarang = document.getElementById("barang");
const navBarang = document.getElementById("navBarang");
const heroBtnBarang = document.getElementById("heroBtnBarang");
const heroTitle = document.getElementById("heroTitle");
const heroDesc = document.getElementById("heroDesc");

const submitSuccessBox = document.getElementById("submitSuccessBox");
const submitSuccessText = document.getElementById("submitSuccessText");

const loginModal = document.getElementById("loginModal");
const adminLoginForm = document.getElementById("adminLoginForm");
const loginError = document.getElementById("loginError");

const fotoInput = document.getElementById("fotoInput");
const photoPreviewWrap = document.getElementById("photoPreviewWrap");
const photoPreview = document.getElementById("photoPreview");
const removePhotoBtn = document.getElementById("removePhotoBtn");

const openCameraBtn = document.getElementById("openCameraBtn");
const liveCameraWrap = document.getElementById("liveCameraWrap");
const cameraVideo = document.getElementById("cameraVideo");
const captureBtn = document.getElementById("captureBtn");
const switchCameraBtn = document.getElementById("switchCameraBtn");
const closeCameraBtn = document.getElementById("closeCameraBtn");

function showToast(pesan) {
    toastEl.textContent = pesan;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2800);
}

// PENGATURAN PERAN ADMIN VS PELAPOR
function perbaruiTampilanPeran() {
    if (isAdmin) {
        roleBadge.textContent = "Mode: Administrator";
        roleBadge.className = "role-badge role-admin";
        btnAuthAction.textContent = "🚪 Logout Admin";
        btnAuthAction.classList.add("is-admin");

        adminPanel.hidden = false;
        statsBar.hidden = false;
        sectionBarang.hidden = false;
        navBarang.hidden = false;
        heroBtnBarang.hidden = false;
        heroTitle.innerHTML = "Panel Administrator<br>Lost & Found Campus";
        heroDesc.textContent = "Kelola seluruh laporan barang hilang dan temuan masuk, verifikasi status pengembalian, serta kelola cadangan data.";
        renderBarang();
    } else {
        roleBadge.textContent = "Mode: Pelapor / Mahasiswa";
        roleBadge.className = "role-badge role-pelapor";
        btnAuthAction.textContent = "🔐 Login Admin";
        btnAuthAction.classList.remove("is-admin");

        adminPanel.hidden = true;
        statsBar.hidden = true;
        sectionBarang.hidden = true;
        navBarang.hidden = true;
        heroBtnBarang.hidden = true;
        heroTitle.innerHTML = "Barang Hilang?<br>Laporkan di Sini!";
        heroDesc.textContent = "Platform pelaporan barang hilang dan temuan di lingkungan kampus. Isi formulir di bawah untuk mengirim laporan langsung ke Administrator kampus.";
        daftarBarangEl.innerHTML = "";
    }
}

document.getElementById("btnCloseSuccess").addEventListener("click", () => {
    submitSuccessBox.hidden = true;
});

btnAuthAction.addEventListener("click", () => {
    if (isAdmin) {
        isAdmin = false;
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        perbaruiTampilanPeran();
        showToast("Anda telah keluar dari mode Admin.");
    } else {
        loginError.hidden = true;
        adminLoginForm.reset();
        loginModal.classList.add("open");
        document.getElementById("adminUser").focus();
    }
});

function tutupLoginModal() {
    loginModal.classList.remove("open");
}

document.getElementById("closeLoginModal").addEventListener("click", tutupLoginModal);
document.getElementById("cancelLoginBtn").addEventListener("click", tutupLoginModal);
loginModal.addEventListener("click", e => {
    if (e.target.id === "loginModal") tutupLoginModal();
});

adminLoginForm.addEventListener("submit", e => {
    e.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value;

    if (user === ADMIN_CREDENTIAL.username && pass === ADMIN_CREDENTIAL.password) {
        isAdmin = true;
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
        tutupLoginModal();
        perbaruiTampilanPeran();
        showToast("Login berhasil! Selamat datang, Admin.");
        sectionBarang.scrollIntoView({ behavior: "smooth" });
    } else {
        loginError.hidden = false;
    }
});

// LIVE KAMERA
async function mulaiKamera() {
    hentikankamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast("Browser tidak mendukung live kamera. Gunakan tombol Pilih dari Galeri.");
        return;
    }

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: useFrontCamera ? "user" : "environment",
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        });
        cameraVideo.srcObject = cameraStream;
        liveCameraWrap.hidden = false;
    } catch {
        showToast("Izin kamera ditolak atau kamera tidak ditemukan.");
    }
}

function hentikankamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    cameraVideo.srcObject = null;
    liveCameraWrap.hidden = true;
}

openCameraBtn.addEventListener("click", mulaiKamera);

switchCameraBtn.addEventListener("click", () => {
    useFrontCamera = !useFrontCamera;
    mulaiKamera();
});

closeCameraBtn.addEventListener("click", hentikankamera);

captureBtn.addEventListener("click", () => {
    if (!cameraVideo.videoWidth) return;

    const maxWidth = 800;
    let width = cameraVideo.videoWidth;
    let height = cameraVideo.videoHeight;

    if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(cameraVideo, 0, 0, width, height);

    fotoBase64SaatIni = canvas.toDataURL("image/jpeg", 0.8);
    photoPreview.src = fotoBase64SaatIni;
    photoPreviewWrap.hidden = false;

    hentikankamera();
    showToast("Foto berhasil dijepret dari kamera!");
});

// UNGGAH FILE GAMBAR
function kompresGambar(file, maxWidth = 800, quality = 0.78) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.onerror = reject;
            img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

fotoInput.addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
        showToast("Pilih file gambar yang valid (JPG/PNG).");
        fotoInput.value = "";
        return;
    }
    try {
        hentikankamera();
        fotoBase64SaatIni = await kompresGambar(file);
        photoPreview.src = fotoBase64SaatIni;
        photoPreviewWrap.hidden = false;
    } catch {
        showToast("Gagal memproses gambar.");
    }
});

function resetFotoForm() {
    hentikankamera();
    fotoBase64SaatIni = "";
    fotoInput.value = "";
    photoPreview.src = "";
    photoPreviewWrap.hidden = true;
}

removePhotoBtn.addEventListener("click", resetFotoForm);

function muatData() {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (tersimpan) {
        try {
            const parsed = JSON.parse(tersimpan);
            daftarData = parsed.map(item => buatLaporanInstance(item));
        } catch {
            daftarData = defaultDataRaw.map(item => buatLaporanInstance(item));
        }
    } else {
        daftarData = defaultDataRaw.map(item => buatLaporanInstance(item));
        simpanData();
    }
}

function simpanData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarData));
        updateStatistik();
        return true;
    } catch {
        showToast("Penyimpanan browser penuh! Minta Admin menghapus laporan lama.");
        return false;
    }
}

function updateStatistik() {
    document.getElementById("statTotal").textContent = daftarData.length;
    document.getElementById("statHilang").textContent =
        daftarData.filter(d => d instanceof BarangHilang && !d.selesai).length;
    document.getElementById("statTemuan").textContent =
        daftarData.filter(d => d instanceof BarangTemuan && !d.selesai).length;
    document.getElementById("statSelesai").textContent =
        daftarData.filter(d => d.selesai).length;
}

function renderBarang() {
    if (!isAdmin) return;

    const keyword = searchInput.value.toLowerCase().trim();
    const kat = kategoriFilter.value;

    const hasil = daftarData.filter(item => {
        const cocokTab =
            filterStatus === "Semua" ? true :
            filterStatus === "Selesai" ? item.selesai :
            (item.type === filterStatus && !item.selesai);

        const cocokKat = kat === "Semua" || item.kategori === kat;

        const cocokCari =
            item.nama.toLowerCase().includes(keyword) ||
            item.lokasi.toLowerCase().includes(keyword) ||
            item.kategori.toLowerCase().includes(keyword) ||
            (item.kontak && item.kontak.toLowerCase().includes(keyword)) ||
            (item.deskripsi && item.deskripsi.toLowerCase().includes(keyword));

        return cocokTab && cocokKat && cocokCari;
    });

    daftarBarangEl.innerHTML = "";
    emptyMessageEl.hidden = hasil.length > 0;

    hasil.forEach(item => {
        const card = document.createElement("article");
        card.className = "barang-card";

        // Menggunakan method polimorfik dari class anak (inheritance)
        const badgeClass = item.getBadgeClass();
        const badgeText = item.getBadgeText();

        const mediaHtml = item.foto
            ? `<img class="card-thumb" src="${item.foto}" alt="${escapeHtml(item.nama)}" onclick="bukaDetail('${item.id}')">`
            : `<div class="card-thumb-placeholder">📷 Tanpa Foto</div>`;

        card.innerHTML = `
            ${mediaHtml}
            <div class="card-body">
                <div>
                    <div class="card-top">
                        <span class="badge ${badgeClass}">${badgeText}</span>
                        <small style="color: var(--muted);">${escapeHtml(item.tanggal)}</small>
                    </div>
                    <h3>${escapeHtml(item.nama)}</h3>
                    <ul class="meta-list">
                        <li><strong>Kategori:</strong> ${escapeHtml(item.kategori)}</li>
                        <li><strong>Lokasi:</strong> ${escapeHtml(item.lokasi)}</li>
                        <li><strong>Kontak:</strong> ${escapeHtml(item.kontak || "-")}</li>
                    </ul>
                </div>
                <div class="card-actions">
                    <button type="button" class="btn-sm" onclick="bukaDetail('${item.id}')">🔍 Detail</button>
                    <button type="button" class="btn-sm btn-done" onclick="toggleSelesai('${item.id}')">
                        ${item.selesai ? "Buka Lagi" : "Tandai Selesai"}
                    </button>
                    <button type="button" class="btn-sm btn-del" onclick="hapusBarang('${item.id}')" title="Hapus Laporan">✕</button>
                </div>
            </div>
        `;
        daftarBarangEl.appendChild(card);
    });
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

formEl.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(formEl);
    const idBaru = "LF-" + Date.now().toString().slice(-5);

    const laporanBaru = buatLaporanInstance({
        id: idBaru,
        type: fd.get("type"),
        nama: fd.get("nama").trim(),
        kategori: fd.get("kategori"),
        lokasi: fd.get("lokasi").trim(),
        tanggal: fd.get("tanggal"),
        kontak: fd.get("kontak").trim(),
        deskripsi: fd.get("deskripsi").trim(),
        foto: fotoBase64SaatIni,
        selesai: false
    });

    daftarData.unshift(laporanBaru);
    if (simpanData()) {
        formEl.reset();
        resetFotoForm();
        document.getElementById("tanggal").valueAsDate = new Date();

        if (isAdmin) {
            renderBarang();
            showToast("Laporan baru berhasil ditambahkan!");
            sectionBarang.scrollIntoView({ behavior: "smooth" });
        } else {
            submitSuccessText.textContent = `Terima kasih. Laporan dengan ID ${idBaru} telah tersimpan dan hanya dapat dilihat serta ditindaklanjuti oleh Administrator kampus.`;
            submitSuccessBox.hidden = false;
            showToast("Laporan berhasil dikirim ke Admin!");
            document.getElementById("lapor").scrollIntoView({ behavior: "smooth" });
        }
    } else {
        daftarData.shift();
    }
});

document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelector(".filter-btn.active")?.classList.remove("active");
        btn.classList.add("active");
        filterStatus = btn.dataset.filter;
        renderBarang();
    });
});

searchInput.addEventListener("input", renderBarang);
kategoriFilter.addEventListener("change", renderBarang);

window.toggleSelesai = function(id) {
    if (!isAdmin) return;
    const target = daftarData.find(d => d.id === id);
    if (!target) return;
    target.toggleSelesai();
    simpanData();
    renderBarang();
    showToast(target.selesai ? "Status diubah menjadi Selesai." : "Laporan dibuka kembali.");
};

window.hapusBarang = function(id) {
    if (!isAdmin) return;
    if (!confirm("Yakin ingin menghapus laporan ini secara permanen?")) return;
    daftarData = daftarData.filter(d => d.id !== id);
    simpanData();
    renderBarang();
    showToast("Laporan telah dihapus oleh Admin.");
};

window.bukaDetail = function(id) {
    if (!isAdmin) return;
    const item = daftarData.find(d => d.id === id);
    if (!item) return;
    kontakAktif = item.kontak || "";
    document.getElementById("modalTitle").textContent = item.nama;
    const fotoHtml = item.foto
        ? `<img class="modal-photo" src="${item.foto}" alt="${escapeHtml(item.nama)}">`
        : "";
    document.getElementById("modalBody").innerHTML = `
        ${fotoHtml}
        <p><strong>ID Laporan:</strong> ${escapeHtml(item.id)}</p>
        <p><strong>Jenis:</strong> ${escapeHtml(item.type)}</p>
        <p><strong>Kategori:</strong> ${escapeHtml(item.kategori)}</p>
        <p><strong>Lokasi:</strong> ${escapeHtml(item.lokasi)}</p>
        <p><strong>Tanggal:</strong> ${escapeHtml(item.tanggal)}</p>
        <p><strong>Kontak Pelapor:</strong> ${escapeHtml(item.kontak || "-")}</p>
        <p><strong>Status:</strong> ${item.getBadgeText()}</p>
        <p><strong>Deskripsi:</strong><br>${escapeHtml(item.deskripsi || "Tidak ada deskripsi tambahan.")}</p>
    `;
    document.getElementById("detailModal").classList.add("open");
};

function tutupModal() {
    document.getElementById("detailModal").classList.remove("open");
}

document.getElementById("closeModal").addEventListener("click", tutupModal);
document.getElementById("closeModalBtn").addEventListener("click", tutupModal);
document.getElementById("detailModal").addEventListener("click", e => {
    if (e.target.id === "detailModal") tutupModal();
});

document.getElementById("copyKontakBtn").addEventListener("click", () => {
    if (!kontakAktif) return;
    navigator.clipboard.writeText(kontakAktif);
    showToast("Kontak berhasil disalin: " + kontakAktif);
});

// AKSI KHUSUS ADMIN PANEL
document.getElementById("btnExport").addEventListener("click", () => {
    if (!isAdmin) return;
    const blob = new Blob([JSON.stringify(daftarData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data-lost-and-found.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("File JSON berhasil diunduh.");
});

document.getElementById("btnResetSample").addEventListener("click", () => {
    if (!isAdmin) return;
    if (!confirm("Kembalikan daftar ke data contoh awal?")) return;
    daftarData = defaultDataRaw.map(item => buatLaporanInstance(item));
    simpanData();
    renderBarang();
    showToast("Data contoh berhasil dipulihkan.");
});

document.getElementById("btnClearAll").addEventListener("click", () => {
    if (!isAdmin) return;
    if (!confirm("PERINGATAN: Hapus seluruh laporan barang yang tersimpan?")) return;
    daftarData = [];
    simpanData();
    renderBarang();
    showToast("Seluruh data laporan telah dikosongkan.");
});

document.getElementById("tanggal").valueAsDate = new Date();
muatData();
updateStatistik();
perbaruiTampilanPeran();
