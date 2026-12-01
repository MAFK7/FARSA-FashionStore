import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../hooks/useCart';

const PRIMARY_NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/produk', label: 'Katalog' },
  { to: '/keranjang', label: 'Keranjang' },
];

const CATEGORY_SHORTCUTS = [
  { to: '/produk?kategori=mens-shirts', label: 'Pria' },
  { to: '/produk?kategori=womens-dresses', label: 'Wanita' },
  { to: '/produk?kategori=sunglasses', label: 'Aksesori' },
];

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
      <div className="bg-neutral-950 px-4 py-2 text-center text-[11px] font-medium tracking-widest text-white uppercase">
        KOLEKSI MUSIM INI TERSEDIA • PENGIRIMAN CEPAT KE SELURUH INDONESIA
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="text-xl font-bold tracking-[0.22em] text-neutral-950"
        >
          FARSA
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Menu utama">
          {PRIMARY_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-xs tracking-wider uppercase transition-colors ${
                  isActive
                    ? 'font-bold text-neutral-950 underline decoration-2 underline-offset-8'
                    : 'font-medium text-neutral-600 hover:text-neutral-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <span className="h-4 w-px bg-neutral-200" aria-hidden="true" />

          {CATEGORY_SHORTCUTS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-neutral-950"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/produk"
            aria-label="Cari di katalog"
            className="p-2 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
          >
            <Search className="h-5 w-5" />
          </Link>

          <Link
            to="/keranjang"
            aria-label={`Buka keranjang (${totalItems} item)`}
            className="relative p-2 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-bold text-white">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={isMobileMenuOpen}
            className="p-2 text-neutral-700 transition-colors hover:bg-neutral-100 md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav
          className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden"
          aria-label="Menu mobile"
        >
          <ul className="flex flex-col gap-1">
            {PRIMARY_NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 text-sm tracking-wide uppercase transition-colors ${
                      isActive
                        ? 'bg-neutral-100 font-semibold text-neutral-950'
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950'
                    }`
                  }
                >
                  {item.label}
                  {item.to === '/keranjang' && totalItems > 0
                    ? ` (${totalItems})`
                    : ''}
                </NavLink>
              </li>
            ))}
            <li className="my-1 border-t border-neutral-100 pt-2">
              <span className="px-3 text-[11px] font-semibold tracking-widest text-neutral-400 uppercase">
                Kategori Pilihan
              </span>
            </li>
            {CATEGORY_SHORTCUTS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
