const KEY_MENU = "kks_menu_v1";
const KEY_CUSTOMERS = "kks_customers_v1";
const KEY_TRANSACTIONS = "kks_transactions_v1";
const KEY_CART = "kks_cart_v1";

const menuAwal = [
    {
        id: 1,
        nama: "Espresso",
        kategori: "Kopi",
        harga: 12000,
        gambar: "image/espresso.jpg"
    },
    {
        id: 2,
        nama: "Americano",
        kategori: "Kopi",
        harga: 15000,
        gambar: "image/americano.jpg"
    },
    {
        id: 3,
        nama: "Es Kopi Susu",
        kategori: "Kopi",
        harga: 15000,
        gambar: "image/kopi susu.jpg"
    },
    {
        id: 4,
        nama: "Cappuccino",
        kategori: "Kopi",
        harga: 20000,
        gambar: "image/cappucino.jpg"
    },
    {
        id: 5,
        nama: "Coklat Panas",
        kategori: "Non Kopi",
        harga: 18000,
        gambar: "image/coklat.jpg"
    },
    {
        id: 6,
        nama: "Lychee Tea",
        kategori: "Non Kopi",
        harga: 18000,
        gambar: "image/lychee tea.jpg"
    },
    {
        id: 7,
        nama: "Croffle",
        kategori: "Snack",
        harga: 20000,
        gambar: "image/croffel.jpg"
    },
    {
        id: 8,
        nama: "Lava Toast",
        kategori: "Snack",
        harga: 22000,
        gambar: "image/lava toast.jpg"
    }
];

const pelangganAwal = [
    {
        id: 1,
        nama: "Andi",
        telepon: "081234567890"
    },
    {
        id: 2,
        nama: "Nita",
        telepon: "082345678901"
    }
];

function baca(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));

        return Array.isArray(data) ? data : fallback;

    } catch (error) {
        return fallback;
    }
}

function simpan(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getMenu() {
    let data = baca(KEY_MENU, null);

    if (!data) {
        data = menuAwal;
        simpan(KEY_MENU, data);
    }

    return data;
}

function getPelanggan() {
    let data = baca(KEY_CUSTOMERS, null);

    if (!data) {
        data = pelangganAwal;
        simpan(KEY_CUSTOMERS, data);
    }

    return data;
}

function getTransaksi() {
    return baca(KEY_TRANSACTIONS, []);
}

function getCart() {
    return baca(KEY_CART, []);
}

function rupiah(angka) {
    return "Rp " + Number(angka || 0).toLocaleString("id-ID");
}

function nextId(data) {
    if (data.length === 0) {
        return 1;
    }

    return Math.max(...data.map(item => Number(item.id) || 0)) + 1;
}

function aman(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, function (karakter) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[karakter];
    });
}


function renderMenu() {
    const grid = document.querySelector("#daftarKartuMenu");

    if (!grid) return;

    const semuaMenu = getMenu();

    const pencarian = (
        document.querySelector("#cariMenu")?.value || ""
    ).toLowerCase();

    const kategori = document.querySelector("#filterKategori")?.value || "";

    const hasil = semuaMenu.filter(menu => {
        return menu.nama.toLowerCase().includes(pencarian) &&
            (!kategori || menu.kategori === kategori);
    });

    if (hasil.length === 0) {
        grid.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    Menu tidak ditemukan.
                </div>
            </div>
        `;
    } else {
        grid.innerHTML = hasil.map(menu => `
            <div class="col-sm-6 col-lg-4">
                <div class="card h-100">

                    <img
                        class="gambar-menu"
                        src="${aman(menu.gambar || "")}"
                        alt="${aman(menu.nama)}"
                        onerror="this.onerror=null;this.src='https://placehold.co/600x400?text=Foto+Menu'"
                    >

                    <div class="card-body d-flex flex-column">

                        <span class="badge text-bg-secondary align-self-start">
                            ${aman(menu.kategori)}
                        </span>

                        <h5 class="mt-2">
                            ${aman(menu.nama)}
                        </h5>

                        <strong class="mb-3">
                            ${rupiah(menu.harga)}
                        </strong>

                        <button
                            class="btn tombol mt-auto"
                            onclick="tambahKeranjang(${menu.id})"
                        >
                            Tambah ke Pesanan
                        </button>

                    </div>
                </div>
            </div>
        `).join("");
    }

    renderTabelMenu();
}

function renderTabelMenu() {
    const tabel = document.querySelector("#tabelMenu");

    if (!tabel) return;

    const pencarian = (
        document.querySelector("#cariTabelMenu")?.value || ""
    ).toLowerCase();

    const kategori = (
        document.querySelector("#filterTabelKategori")?.value || ""
    );

    const hasil = getMenu().filter(menu => {
        return menu.nama.toLowerCase().includes(pencarian) &&
            (!kategori || menu.kategori === kategori);
    });

    tabel.innerHTML = hasil.map((menu, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${aman(menu.nama)}</td>
            <td>${aman(menu.kategori)}</td>
            <td>${rupiah(menu.harga)}</td>

            <td>
                <button
                    class="btn btn-sm btn-outline-danger"
                    onclick="hapusMenu(${menu.id})"
                >
                    Hapus
                </button>
            </td>
        </tr>
    `).join("") || `
        <tr>
            <td colspan="5" class="text-center">
                Menu tidak ditemukan.
            </td>
        </tr>
    `;
}

function initMenu() {
    const form = document.querySelector("#formMenu");

    if (!form) return;

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const nama = document.querySelector("#namaMenu").value.trim();

        const kategori = document.querySelector("#kategoriMenu").value;

        const harga = Number(
            document.querySelector("#hargaMenu").value
        );

        const file = document.querySelector("#gambarMenu").files[0];

        if (!nama || !kategori || harga <= 0) {
            alert("Lengkapi data menu dengan benar.");
            return;
        }

        const simpanMenuBaru = function (gambar) {

            const data = getMenu();

            data.push({
                id: nextId(data),
                nama: nama,
                kategori: kategori,
                harga: harga,
                gambar: gambar || "https://placehold.co/600x400?text=Menu"
            });

            simpan(KEY_MENU, data);

            form.reset();

            renderMenu();

            alert("Menu berhasil ditambahkan!");
        };

        if (file) {

            const reader = new FileReader();

            reader.onload = function () {
                simpanMenuBaru(reader.result);
            };

            reader.readAsDataURL(file);

        } else {

            simpanMenuBaru("");

        }

    });

    document.querySelector("#cariMenu")
        ?.addEventListener("input", renderMenu);

    document.querySelector("#filterKategori")
        ?.addEventListener("change", renderMenu);

    document.querySelector("#cariTabelMenu")
        ?.addEventListener("input", renderTabelMenu);

    document.querySelector("#filterTabelKategori")
        ?.addEventListener("change", renderTabelMenu);

    renderMenu();
}


function hapusMenu(id) {

    const konfirmasi = confirm("Apakah kamu yakin ingin menghapus menu ini?");

    if (!konfirmasi) return;

    const data = getMenu().filter(menu => menu.id !== id);

    simpan(KEY_MENU, data);

    renderMenu();

    alert("Menu berhasil dihapus.");
}

function tambahKeranjang(id) {

    const menu = getMenu().find(item => item.id === Number(id));

    if (!menu) return;

    const keranjang = getCart();

    const ditemukan = keranjang.find(item => item.menuId === menu.id);

    if (ditemukan) {

        ditemukan.jumlah++;

    } else {

        keranjang.push({
            menuId: menu.id,
            nama: menu.nama,
            harga: Number(menu.harga),
            gambar: menu.gambar,
            jumlah: 1
        });

    }

    simpan(KEY_CART, keranjang);

    alert(menu.nama + " berhasil ditambahkan ke keranjang.");
}

function ubahJumlah(id, perubahan) {

    let keranjang = getCart();

    const item = keranjang.find(menu => menu.menuId === Number(id));

    if (!item) return;

    item.jumlah += perubahan;

    if (item.jumlah <= 0) {

        keranjang = keranjang.filter(menu => menu.menuId !== Number(id));

    }

    simpan(KEY_CART, keranjang);

    renderKeranjang();
}

function renderKeranjang() {

    const tabel = document.querySelector("#isiKeranjang");

    if (!tabel) return;

    const keranjang = getCart();

    if (keranjang.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">
                    Keranjang masih kosong.
                    Silakan pilih menu terlebih dahulu.
                </td>
            </tr>
        `;

    } else {

        tabel.innerHTML = keranjang.map(item => `
            <tr>

                <td>${aman(item.nama)}</td>

                <td>${rupiah(item.harga)}</td>

                <td>
                    <div class="cart-qty">

                        <button
                            class="btn btn-sm btn-outline-secondary"
                            onclick="ubahJumlah(${item.menuId}, -1)"
                        >
                            −
                        </button>

                        <b>${item.jumlah}</b>

                        <button
                            class="btn btn-sm btn-outline-secondary"
                            onclick="ubahJumlah(${item.menuId}, 1)"
                        >
                            +
                        </button>

                    </div>
                </td>

                <td>
                    ${rupiah(item.harga * item.jumlah)}
                </td>

            </tr>
        `).join("");

    }

    const total = keranjang.reduce((jumlah, item) => {
        return jumlah + item.harga * item.jumlah;
    }, 0);

    document.querySelector("#totalKeranjang").textContent = rupiah(total);

    const tombol = document.querySelector("#btnCheckout");

    if (tombol) {
        tombol.disabled = keranjang.length === 0;
    }
}

function buatKodeVA(idTransaksi) {

    const nomor = String(idTransaksi).padStart(6, "0");

    return "8808" + nomor + "123456";
}

function tampilkanPembayaran(transaksi) {

    const hasil = document.querySelector("#hasilPembayaran");

    if (!hasil) return;

    hasil.classList.remove("d-none");

    if (transaksi.metodePembayaran === "Bayar di Kasir") {

        hasil.innerHTML = `
            <h3 class="mb-3">Pesanan Berhasil Dibuat!</h3>

            <div class="payment-box">

                <p class="mb-1">Kode Pesanan:</p>

                <h2 class="va-code">
                    KS-${String(transaksi.id).padStart(4, "0")}
                </h2>

                <hr>

                <p>
                    Total Pembayaran:
                    <strong>${rupiah(transaksi.total)}</strong>
                </p>

                <span class="badge text-bg-warning">
                    Menunggu Pembayaran
                </span>

                <p class="mt-3 mb-0">
                    Silakan tunjukkan kode pesanan kepada kasir
                    dan lakukan pembayaran secara langsung.
                </p>

            </div>
        `;

    } else {

        hasil.innerHTML = `
            <h3 class="mb-3">Pesanan Berhasil Dibuat!</h3>

            <div class="payment-box">

                <p class="mb-1">Nomor Virtual Account:</p>

                <h2 class="va-code" id="kodeVA">
                    ${transaksi.kodeVA}
                </h2>

                <button
                    class="btn btn-outline-dark btn-sm mt-2"
                    onclick="salinKodeVA()"
                >
                    Salin Kode VA
                </button>

                <hr>

                <p>
                    Total Pembayaran:
                    <strong>${rupiah(transaksi.total)}</strong>
                </p>

                <span class="badge text-bg-warning">
                    Menunggu Pembayaran
                </span>

                <p class="mt-3 mb-0">
                    Silakan gunakan kode Virtual Account tersebut
                    pada simulasi pembayaran bank.
                </p>

                <small class="text-muted d-block mt-2">
                    Catatan: Kode VA ini hanya simulasi dan
                    tidak dapat digunakan untuk transfer sungguhan.
                </small>

            </div>
        `;

    }

    hasil.scrollIntoView({
        behavior: "smooth"
    });
}

function salinKodeVA() {

    const kode = document.querySelector("#kodeVA")?.textContent.trim();

    if (!kode) return;

    navigator.clipboard.writeText(kode)
        .then(() => alert("Kode VA berhasil disalin."))
        .catch(() => alert("Gagal menyalin kode VA."));
}

function initPesan() {

    renderKeranjang();

    const form = document.querySelector("#formCheckout");

    if (!form) return;

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const keranjang = getCart();

        if (keranjang.length === 0) {
            alert("Keranjang masih kosong.");
            return;
        }

        const nama = document.querySelector("#namaPelanggan")
            .value.trim();

        const telepon = document.querySelector("#teleponPelanggan")
            .value.trim();

        const metode = document.querySelector("#metodePembayaran")
            .value;

        if (!nama || !/^[0-9]{10,15}$/.test(telepon)) {

            alert("Isi nama dan nomor telepon dengan benar.");

            return;
        }

        if (!metode) {

            alert("Silakan pilih metode pembayaran.");

            return;
        }

        let pelanggan = getPelanggan();

        const dataPelanggan = pelanggan.find(item => {
            return item.telepon === telepon;
        });

        if (dataPelanggan) {

            dataPelanggan.nama = nama;

        } else {

            pelanggan.push({
                id: nextId(pelanggan),
                nama: nama,
                telepon: telepon
            });

        }

        simpan(KEY_CUSTOMERS, pelanggan);


        const total = keranjang.reduce((jumlah, item) => {
            return jumlah + item.harga * item.jumlah;
        }, 0);

        const transaksi = getTransaksi();

        const idTransaksi = nextId(transaksi);

        const dataTransaksi = {
            id: idTransaksi,
            tanggal: new Date().toISOString(),
            nama: nama,
            telepon: telepon,
            items: keranjang,
            total: total,
            metodePembayaran: metode,
            statusPembayaran: "Menunggu Pembayaran",
            kodeVA: metode === "Transfer Bank / Virtual Account"
                ? buatKodeVA(idTransaksi)
                : ""
        };

        transaksi.push(dataTransaksi);

        simpan(KEY_TRANSACTIONS, transaksi);


        simpan(KEY_CART, []);

        tampilkanPembayaran(dataTransaksi);


        form.reset();

        renderKeranjang();

    });
}

function renderPelanggan() {

    const tabel = document.querySelector("#tabelPelanggan");

    if (!tabel) return;

    const pencarian = (
        document.querySelector("#cariPelanggan")?.value || ""
    ).toLowerCase();

    const transaksi = getTransaksi();

    const hasil = getPelanggan().filter(pelanggan => {

        return (
            pelanggan.nama + " " + pelanggan.telepon
        ).toLowerCase().includes(pencarian);

    });

    tabel.innerHTML = hasil.map((pelanggan, index) => {

        const transaksiPelanggan = transaksi.filter(item => {
            return item.telepon === pelanggan.telepon;
        });

        const total = transaksiPelanggan.reduce((jumlah, item) => {
            return jumlah + item.total;
        }, 0);

        return `
            <tr>

                <td>${index + 1}</td>

                <td>${aman(pelanggan.nama)}</td>

                <td>${aman(pelanggan.telepon)}</td>

                <td>${transaksiPelanggan.length}</td>

                <td>${rupiah(total)}</td>

            </tr>
        `;

    }).join("") || `
        <tr>
            <td colspan="5" class="text-center">
                Pelanggan tidak ditemukan.
            </td>
        </tr>
    `;
}


function tanggalLokal(tanggal) {

    return new Date(tanggal).toLocaleDateString("id-ID");

}

function dataLaporan() {

    const transaksi = getTransaksi();

    const mulai = document.querySelector("#tanggalMulai")?.value;

    const akhir = document.querySelector("#tanggalAkhir")?.value;

    return transaksi.filter(item => {

        const tanggal = item.tanggal.slice(0, 10);

        return (!mulai || tanggal >= mulai) &&
            (!akhir || tanggal <= akhir);

    });

}

function renderLaporan() {

    const tabel = document.querySelector("#tabelLaporan");

    if (!tabel) return;

    const data = dataLaporan();

    const jumlahProduk = data.reduce((total, transaksi) => {

        return total + transaksi.items.reduce((jumlah, item) => {
            return jumlah + item.jumlah;
        }, 0);

    }, 0);

    const totalPendapatan = data.reduce((total, transaksi) => {
        return total + transaksi.total;
    }, 0);

    document.querySelector("#jumlahTransaksi").textContent = data.length;

    document.querySelector("#jumlahProduk").textContent = jumlahProduk;

    document.querySelector("#totalPendapatan").textContent =
        rupiah(totalPendapatan);

    if (data.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    Belum ada transaksi pada periode ini.
                </td>
            </tr>
        `;

        return;
    }

    tabel.innerHTML = data.map(transaksi => {

        return transaksi.items.map(item => {

            return `
                <tr>

                    <td>
                        KS-${String(transaksi.id).padStart(4, "0")}
                    </td>

                    <td>${tanggalLokal(transaksi.tanggal)}</td>

                    <td>${aman(transaksi.nama)}</td>

                    <td>${aman(item.nama)}</td>

                    <td>${item.jumlah}</td>

                    <td>${rupiah(item.harga * item.jumlah)}</td>

                    <td>${aman(transaksi.metodePembayaran)}</td>

                    <td>
                        <span class="badge ${
                            transaksi.statusPembayaran === "Lunas"
                                ? "text-bg-success"
                                : "text-bg-warning"
                        }">
                            ${aman(transaksi.statusPembayaran)}
                        </span>
                    </td>

                </tr>
            `;

        }).join("");

    }).join("");

}

function exportExcel() {

    const data = dataLaporan();

    let baris = [
        [
            "No Transaksi",
            "Tanggal",
            "Pelanggan",
            "Telepon",
            "Menu",
            "Jumlah",
            "Harga Satuan",
            "Total",
            "Metode Pembayaran",
            "Status Pembayaran"
        ]
    ];

    data.forEach(transaksi => {

        transaksi.items.forEach(item => {

            baris.push([
                transaksi.id,
                tanggalLokal(transaksi.tanggal),
                transaksi.nama,
                transaksi.telepon,
                item.nama,
                item.jumlah,
                item.harga,
                item.harga * item.jumlah,
                transaksi.metodePembayaran,
                transaksi.statusPembayaran
            ]);

        });

    });

    const csv = "\uFEFF" + baris.map(row => {

        return row.map(value => {

            return '"' + String(value ?? "").replace(/"/g, '""') + '"';

        }).join(";");

    }).join("\r\n");

    const blob = new Blob(
        [csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "laporan-kedai-kopi-senja.csv";

    link.click();

    URL.revokeObjectURL(url);

}

document.addEventListener("DOMContentLoaded", function () {

    getMenu();

    getPelanggan();

    initMenu();

    initPesan();

    renderPelanggan();

    renderLaporan();

    document.querySelector("#cariPelanggan")
        ?.addEventListener("input", renderPelanggan);

    document.querySelector("#btnFilter")
        ?.addEventListener("click", renderLaporan);

    document.querySelector("#btnReset")
        ?.addEventListener("click", function () {

            document.querySelector("#tanggalMulai").value = "";

            document.querySelector("#tanggalAkhir").value = "";

            renderLaporan();

        });

    document.querySelector("#btnExport")
        ?.addEventListener("click", exportExcel);

});
