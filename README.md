# FARSA

**FARSA** adalah aplikasi web toko online fashion berbasis React, TypeScript, Vite, Tailwind CSS, dan React Router dengan tampilan editorial minimalis, tampilan harga dalam Rupiah (`1 USD = Rp 16.000`), serta alur pemesanan langsung melalui Telegram.

- **Live Demo:** [farsa.nugasgas.my.id](https://farsa.nugasgas.my.id)
- **Website Pribadi:** [nugasgas.my.id](https://nugasgas.my.id)

---

## Tangkapan Layar

| Beranda | Katalog Produk |
| :---: | :---: |
| ![Halaman Beranda FARSA](./docs/beranda.webp) | ![Halaman Katalog FARSA](./docs/katalog.webp) |

| Detail Produk | Keranjang & Checkout |
| :---: | :---: |
| ![Halaman Detail Produk FARSA](./docs/detail.webp) | ![Halaman Keranjang dan Checkout FARSA](./docs/keranjang.webp) |

---

## Arsitektur & Penjelasan Singkat

### 1. Routing

Routing sisi klien dikonfigurasi di `src/App.tsx` menggunakan `BrowserRouter`, `Routes`, dan `Route` dari `react-router-dom`:

- **Nested Route & Layout:** Rute induk menggunakan `<Route element={<Layout />}>` (`src/components/Layout.tsx`) yang menjaga `Navbar` dan `Footer` tetap tampil konsisten bersama `<Outlet />` tanpa reload halaman.
- **Daftar Rute:**
  - `/` — `HomePage` (Beranda)
  - `/produk` — `CatalogPage` (Katalog produk dengan filter, pencarian, urutan, dan paginasi)
  - `/produk/:id` — `ProductDetailPage` (Detail produk dinamis berdasarkan ID di URL)
  - `/keranjang` — `CartPage` (Keranjang belanja, form checkout tervalidasi, dan ringkasan pesanan)
  - `*` — `NotFoundPage` (Halaman 404)
- **SPA Rewrite:** `vercel.json` mengarahkan semua path ke `/index.html` agar reload langsung di rute seperti `/produk/1` tetap berjalan normal.

### 2. State Management

Pengelolaan state dibagi sesuai cakupan masing-masing:

- **Local State (`useState`):** Buka/tutup menu navigasi mobile (`isMobileMenuOpen` di `Navbar.tsx`), tab sorotan di `HomePage.tsx`, serta pilihan galeri gambar dan jumlah beli di `ProductDetailPage.tsx`.
- **Global State (`Context API`):** `CartProvider` (`src/context/CartContext.tsx`) dan `CartContext` (`src/context/cartStore.ts`) menyimpan daftar item keranjang, total item, dan total harga Rupiah (tersinkron ke `localStorage`), lengkap dengan aksi tambah, tambah/kurang jumlah, hapus item, dan kosongkan keranjang.
- **Server State:** State `products`, `product`, `relatedProducts`, `isLoading`, dan `error` dari DummyJSON API dikelola oleh `useProducts.ts` dan `useProductDetail.ts`.
- **URL State (`useSearchParams`):** Kata kunci pencarian (`q`), kategori (`kategori`), urutan (`sort`), dan halaman (`page`) pada `CatalogPage.tsx` disimpan langsung di query string URL.
- **Form State (Controlled Components):** Input `name`, `email`, dan `address` pada form checkout di `CartPage.tsx` dikelola secara terkontrol beserta validasi (nama wajib diisi, email valid, alamat minimal 10 karakter) dengan pesan error di bawah input terkait.

### 3. API

Seluruh akses data ke `https://dummyjson.com` terisolasi di `src/services/productService.ts` menggunakan `fetch` native:

- `fetchFashionProducts` mengambil data produk sekali melalui `GET /products?limit=0`, menyaring 10 kategori fashion (`mens-shirts`, `mens-shoes`, `mens-watches`, `womens-bags`, `womens-dresses`, `womens-jewellery`, `womens-shoes`, `womens-watches`, `tops`, `sunglasses`), dan menyimpannya di cache memori.
- `fetchProductById` mengambil detail produk tunggal melalui `GET /products/{id}` (dengan dukungan cache dan validasi kategori fashion).
- Pencarian, filter kategori, pengurutan, paginasi, serta konversi kurs `1 USD = 16.000` (`convertUsdToIdr`, `formatRupiah`) diproses di sisi klien.

### 4. Custom Hooks

- `useProducts` (`src/hooks/useProducts.ts`) — Mengambil daftar produk fashion dengan `AbortController`, menangani loading, error, `retry`, serta memproses pencarian, filter kategori, pengurutan, dan paginasi.
- `useProductDetail` (`src/hooks/useProductDetail.ts`) — Mengambil detail produk berdasarkan parameter `:id` di URL dan memuat produk serupa pada kategori yang sama.
- `useCart` (`src/hooks/useCart.ts`) — Mengakses state dan aksi `CartContext` dengan aman di dalam `CartProvider`.

### 5. Struktur Folder

```text
toko-fashion/
├── docs/                  # Screenshot tampilan aplikasi (.webp)
├── public/                # Aset statis publik
├── src/
│   ├── components/        # Komponen UI reusable (Layout, Navbar, Footer, ProductCard, Pagination, LoadingSpinner, ErrorMessage, EmptyState)
│   ├── context/           # Context keranjang global (CartContext.tsx, cartStore.ts)
│   ├── hooks/             # Custom hooks (useProducts.ts, useProductDetail.ts, useCart.ts)
│   ├── pages/             # Halaman aplikasi (HomePage, CatalogPage, ProductDetailPage, CartPage, NotFoundPage)
│   ├── services/          # Layanan API DummyJSON & utilitas format Rupiah (productService.ts)
│   ├── App.tsx            # Konfigurasi routing utama & CartProvider
│   ├── index.css          # Konfigurasi Tailwind CSS
│   └── main.tsx           # Entry point React
├── .env.example           # Contoh konfigurasi environment variable
├── vercel.json            # Konfigurasi rewrite SPA untuk Vercel
└── package.json
```

---

## Menjalankan Proyek Secara Lokal

1. Instal dependensi:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env` dan isi username Telegram toko (tanpa `@`):

   ```env
   VITE_TELEGRAM_USERNAME=usernamekamu
   ```

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

4. Build produksi:

   ```bash
   npm run build
   ```
