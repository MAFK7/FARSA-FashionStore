# Penjelasan Teknis Proyek FARSA

Dokumen ini merangkum arsitektur dan implementasi kode pada toko fashion online **FARSA** berdasarkan struktur dan file aktual di dalam proyek.

---

## 1. Struktur Folder

Semua kode sumber berada di dalam folder `src/` dengan pemisahan tanggung jawab antara akses API, state global, logika hook, komponen UI, dan halaman:

- `src/services/` — Akses REST API DummyJSON, pemetaan kategori fashion, dan utilitas konversi harga ke Rupiah (`productService.ts`).
- `src/context/` — Definisi konteks keranjang (`cartStore.ts`) dan provider global (`CartContext.tsx`).
- `src/hooks/` — Custom hooks untuk server state dan konsumsi context (`useProducts.ts`, `useProductDetail.ts`, `useCart.ts`).
- `src/components/` — Komponen UI yang dapat digunakan ulang (`Layout.tsx`, `Navbar.tsx`, `Footer.tsx`, `ProductCard.tsx`, `Pagination.tsx`, `LoadingSpinner.tsx`, `ErrorMessage.tsx`, `EmptyState.tsx`).
- `src/pages/` — Halaman rute aplikasi (`HomePage.tsx`, `CatalogPage.tsx`, `ProductDetailPage.tsx`, `CartPage.tsx`, `NotFoundPage.tsx`).

Konfigurasi routing SPA untuk deployment tersedia di `vercel.json` dengan rewrite semua path ke `/index.html`.

---

## 2. Routing

Routing sisi klien dikonfigurasi di `src/App.tsx` menggunakan `BrowserRouter`, `Routes`, dan `Route` dari `react-router-dom`:

- **Nested Route & Layout**: Rute induk menggunakan `<Route element={<Layout />}>` di `src/components/Layout.tsx`, yang merender `Navbar`, `<Outlet />`, dan `Footer` secara persisten tanpa reload saat berpindah halaman.
- **Daftar Rute**:
  - `/` → `HomePage` (Beranda)
  - `/produk` → `CatalogPage` (Katalog)
  - `/produk/:id` → `ProductDetailPage` (Detail produk dinamis berdasarkan parameter `:id`)
  - `/keranjang` → `CartPage` (Keranjang, form checkout, dan ringkasan pesanan)
  - `*` → `NotFoundPage` (Halaman 404)
- Navigasi antarmenu menggunakan `Link` dan `NavLink` di `Navbar.tsx`, `Footer.tsx`, `ProductCard.tsx`, serta halaman-halaman terkait.

---

## 3. State Management

Aplikasi memisahkan lima jenis state sesuai kebutuhannya:

1. **Local State (`useState`)**:
   - `isMobileMenuOpen` di `Navbar.tsx` untuk buka/tutup menu navigasi mobile.
   - `activeStripTab` di `HomePage.tsx` untuk tab sorotan kategori.
   - `selectedImage` dan `quantityState` di `ProductDetailPage.tsx` untuk galeri gambar dan jumlah beli sebelum masuk keranjang.
2. **Global State (React Context API)**:
   - `CartProvider` (`src/context/CartContext.tsx`) dan `CartContext` (`src/context/cartStore.ts`) menyimpan `items`, `totalItems`, dan `totalPriceIdr`, serta menyediakan aksi `addToCart`, `increaseQuantity`, `decreaseQuantity`, `removeFromCart`, dan `clearCart`. Data keranjang juga disinkronkan dengan `localStorage` (`farsa_cart_v1`).
3. **Server State**:
   - `products`, `isLoading`, `error` pada `useProducts.ts` serta `product`, `relatedProducts`, `isLoading`, `error` pada `useProductDetail.ts`.
4. **URL State (`useSearchParams`)**:
   - `CatalogPage.tsx` menyimpan parameter pencarian (`q`), filter kategori (`kategori`), pengurutan (`sort`), dan halaman (`page`) langsung di query string URL.
5. **Form State (Controlled Components)**:
   - `CartPage.tsx` mengelola input `formValues` (`name`, `email`, `address`) dan `formErrors` secara terkontrol, lengkap dengan validasi nama wajib diisi, format email valid, dan alamat minimal 10 karakter (pesan error tampil tepat di bawah input yang salah).

---

## 4. Layanan API (`src/services/productService.ts`)

Seluruh komunikasi ke `https://dummyjson.com` ditempatkan di `src/services/productService.ts` menggunakan `fetch` native:

- `fetchFashionProducts`: Mengambil seluruh produk sekali melalui `GET /products?limit=0`, menyaring hanya 10 kategori fashion (`mens-shirts`, `mens-shoes`, `mens-watches`, `womens-bags`, `womens-dresses`, `womens-jewellery`, `womens-shoes`, `womens-watches`, `tops`, `sunglasses`), lalu menyimpan hasilnya di cache memori (`cachedFashionProducts`) agar perpindahan halaman tetap cepat, dengan dukungan `forceRefresh` saat tombol coba lagi ditekan.
- `fetchProductById`: Mengambil detail produk tunggal via `GET /products/{id}` (atau dari cache detail bila sudah dimuat) dan memvalidasi bahwa ID serta kategorinya termasuk koleksi fashion.
- Utilitas harga: `convertUsdToIdr` dan `formatRupiah` mengonversi harga USD ke IDR dengan kurs tetap `1 USD = 16.000`.

---

## 5. Custom Hooks (`src/hooks/`)

- **`useProducts`** (`src/hooks/useProducts.ts`): Mengelola fetch daftar produk fashion dengan `AbortController`, menangani state loading, error, dan fungsi `retry`, serta memproses pencarian, filter kategori, pengurutan (`price-asc`, `price-desc`, `name-asc`, `name-desc`, `rating-desc`), dan paginasi di sisi klien.
- **`useProductDetail`** (`src/hooks/useProductDetail.ts`): Mengambil detail produk berdasarkan parameter `id` dari URL beserta daftar produk serupa (`relatedProducts`) pada kategori yang sama, lengkap dengan penanganan loading, error, dan `retry`.
- **`useCart`** (`src/hooks/useCart.ts`): Hook pembungkus `useContext(CartContext)` yang memastikan akses ke state dan aksi keranjang hanya dilakukan di dalam `CartProvider`.
