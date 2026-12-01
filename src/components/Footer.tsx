import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 border-b border-neutral-800 pb-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Link
              to="/"
              className="text-lg font-bold tracking-[0.22em] text-white"
            >
              FARSA
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-neutral-400">
              Rumah mode kurasi harian untuk busana pria, wanita, alas kaki,
              serta aksesori modern yang rapi dan nyaman dikenakan sepanjang
              hari.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-widest text-white uppercase">
              Koleksi Pria
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>
                <Link
                  to="/produk?kategori=mens-shirts"
                  className="hover:text-white"
                >
                  Kemeja Pria
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=mens-shoes"
                  className="hover:text-white"
                >
                  Sepatu Pria
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=mens-watches"
                  className="hover:text-white"
                >
                  Jam Tangan Pria
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-widest text-white uppercase">
              Koleksi Wanita
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>
                <Link
                  to="/produk?kategori=womens-dresses"
                  className="hover:text-white"
                >
                  Gaun Wanita
                </Link>
              </li>
              <li>
                <Link to="/produk?kategori=tops" className="hover:text-white">
                  Atasan Wanita
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-bags"
                  className="hover:text-white"
                >
                  Tas Wanita
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-shoes"
                  className="hover:text-white"
                >
                  Sepatu Wanita
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-widest text-white uppercase">
              Belanja &amp; Layanan
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>
                <Link to="/produk" className="hover:text-white">
                  Semua Produk
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=sunglasses"
                  className="hover:text-white"
                >
                  Kacamata Hitam
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-jewellery"
                  className="hover:text-white"
                >
                  Perhiasan Wanita
                </Link>
              </li>
              <li>
                <Link to="/keranjang" className="hover:text-white">
                  Keranjang &amp; Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 pt-6 text-xs text-neutral-500 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} FARSA. Seluruh hak cipta dilindungi.</p>
          <p>Kurasi Busana &amp; Aksesori Harian</p>
        </div>
      </div>
    </footer>
  );
}
