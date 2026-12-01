import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage } from '../components/ErrorMessage';
import { ProductCard } from '../components/ProductCard';
import { useProducts } from '../hooks/useProducts';
import {
  CATEGORY_LABELS,
  type FashionCategory,
  type Product,
} from '../services/productService';

const HERO_STRIP_TABS: Array<{ id: string; label: string; category?: FashionCategory }> = [
  { id: 'all', label: 'Pilihan Utama' },
  { id: 'mens-shirts', label: 'Kemeja Pria', category: 'mens-shirts' },
  { id: 'womens-dresses', label: 'Gaun Wanita', category: 'womens-dresses' },
  { id: 'mens-shoes', label: 'Sepatu Pria', category: 'mens-shoes' },
];

const ICONIC_CATEGORIES: Array<{
  category: FashionCategory;
  title: string;
}> = [
  { category: 'mens-shirts', title: 'KEMEJA PRIA' },
  { category: 'womens-dresses', title: 'GAUN WANITA' },
  { category: 'mens-shoes', title: 'SEPATU PRIA' },
  { category: 'sunglasses', title: 'KACAMATA HITAM' },
];

const SPOTLIGHT_TILES: Array<{
  category: FashionCategory;
  label: string;
  subtitle: string;
  surfaceClass: string;
}> = [
  {
    category: 'mens-watches',
    label: 'JAM PRIA',
    subtitle: 'Presisi Klasik',
    surfaceClass: 'bg-neutral-950',
  },
  {
    category: 'womens-bags',
    label: 'TAS WANITA',
    subtitle: 'Siluet Fungsional',
    surfaceClass: 'bg-stone-800',
  },
  {
    category: 'womens-watches',
    label: 'JAM WANITA',
    subtitle: 'Minimalis Elegan',
    surfaceClass: 'bg-slate-900',
  },
  {
    category: 'womens-jewellery',
    label: 'PERHIASAN',
    subtitle: 'Detail Halus',
    surfaceClass: 'bg-zinc-900',
  },
  {
    category: 'tops',
    label: 'ATASAN',
    subtitle: 'Nyaman Seharian',
    surfaceClass: 'bg-stone-900',
  },
];

const EDITORIAL_STORIES: Array<{
  category: FashionCategory;
  title: string;
  description: string;
  ctaLabel: string;
}> = [
  {
    category: 'womens-shoes',
    title: 'Langkah Ringan Sepanjang Hari',
    description: 'Pilihan sepatu wanita dengan bantalan nyaman dan desain bersih.',
    ctaLabel: 'Belanja sekarang',
  },
  {
    category: 'mens-shirts',
    title: 'Kemeja Kasual & Rapi',
    description: 'Potongan serbaguna untuk agenda kerja hingga akhir pekan.',
    ctaLabel: 'Belanja sekarang',
  },
  {
    category: 'womens-bags',
    title: 'Tas Harian Berstruktur',
    description: 'Ruang lega untuk kebutuhan harian tanpa mengorbankan gaya.',
    ctaLabel: 'Belanja sekarang',
  },
  {
    category: 'sunglasses',
    title: 'Kacamata Pelindung Sinar',
    description: 'Bingkai ringan yang melengkapi tampilan luar ruangan Anda.',
    ctaLabel: 'Belanja sekarang',
  },
];

function findSampleByCategory(
  products: Product[],
  category: FashionCategory,
): Product | undefined {
  return products.find((item) => item.category === category);
}

function ProductStripSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:gap-x-5">
      {[1, 2, 3, 4].map((slot) => (
        <div key={slot} className="animate-pulse">
          <div className="aspect-[4/5] w-full bg-neutral-200" />
          <div className="mt-3 h-3 w-20 bg-neutral-200" />
          <div className="mt-2 h-4 w-full bg-neutral-200" />
          <div className="mt-2 h-4 w-24 bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const { products, isLoading, error, retry } = useProducts();
  const [activeStripTab, setActiveStripTab] = useState<string>('all');

  const heroItems = useMemo(() => {
    const picked: Product[] = [];
    const targetCategories: FashionCategory[] = [
      'mens-shirts',
      'womens-dresses',
      'mens-shoes',
    ];
    for (const cat of targetCategories) {
      const found = findSampleByCategory(products, cat);
      if (found) {
        picked.push(found);
      }
    }
    return picked;
  }, [products]);

  const stripProducts = useMemo(() => {
    const selectedTab = HERO_STRIP_TABS.find((t) => t.id === activeStripTab);
    if (selectedTab?.category) {
      return products
        .filter((item) => item.category === selectedTab.category)
        .slice(0, 4);
    }
    return products.slice(0, 4);
  }, [products, activeStripTab]);

  const topRatedProducts = useMemo(() => {
    return [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  }, [products]);

  const bannerWatch = useMemo(
    () =>
      findSampleByCategory(products, 'mens-watches') ??
      findSampleByCategory(products, 'womens-bags'),
    [products],
  );

  const activeTabConfig = HERO_STRIP_TABS.find((t) => t.id === activeStripTab);
  const stripViewAllUrl = activeTabConfig?.category
    ? `/produk?kategori=${activeTabConfig.category}`
    : '/produk';

  return (
    <div>
      {/* Hero Split Collage */}
      <section className="relative overflow-hidden bg-neutral-900 text-white">
        <div className="grid min-h-[430px] grid-cols-1 sm:min-h-[490px] md:grid-cols-3">
          {[0, 1, 2].map((panelIndex) => {
            const item = heroItems[panelIndex];
            const surfaceShade =
              panelIndex === 0
                ? 'bg-neutral-800'
                : panelIndex === 1
                  ? 'bg-stone-800'
                  : 'bg-zinc-800';

            return (
              <div
                key={panelIndex}
                className={`relative flex items-center justify-center overflow-hidden border-r border-neutral-800/80 last:border-r-0 ${surfaceShade} ${
                  panelIndex > 0 ? 'hidden md:flex' : ''
                }`}
              >
                {item ? (
                  <img
                    src={item.images[0] ?? item.thumbnail}
                    alt={item.title}
                    className="h-full max-h-[490px] w-full object-contain p-10 opacity-85 transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="h-full min-h-[430px] w-full sm:min-h-[490px]" />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-950/75 via-neutral-950/20 to-neutral-950/30" />
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-6xl items-end px-4 pb-10 sm:px-6 sm:pb-12">
          <div className="pointer-events-auto max-w-md">
            <span className="inline-block bg-white px-3 py-1 text-xs font-bold tracking-widest text-neutral-950 uppercase">
              KOLEKSI FARSA
            </span>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Gaya Harian yang Rapi &amp; Fungsional
            </h1>
            <p className="mt-2 inline-block bg-neutral-950/80 px-3 py-1.5 text-xs leading-relaxed text-neutral-200 sm:text-sm">
              Kurasi kemeja, gaun, sepatu, hingga jam tangan dengan harga
              transparan dalam Rupiah.
            </p>
            <div className="mt-4">
              <Link
                to="/produk"
                className="inline-flex items-center gap-2 bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-neutral-950 uppercase transition-colors hover:bg-neutral-200 sm:text-sm"
              >
                Belanja sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tabbed Featured Product Strip */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter sorotan beranda"
          >
            {HERO_STRIP_TABS.map((tab) => {
              const isSelected = activeStripTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStripTab(tab.id)}
                  className={`border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-neutral-950 bg-neutral-950 text-white'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-950 hover:text-neutral-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            to={stripViewAllUrl}
            className="text-xs font-bold tracking-wider text-neutral-950 uppercase underline underline-offset-4 hover:text-neutral-600"
          >
            Lihat semua
          </Link>
        </div>

        {isLoading ? (
          <ProductStripSkeleton />
        ) : error ? (
          <ErrorMessage
            title="Gagal memuat produk pilihan"
            message={error}
            onRetry={retry}
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:gap-x-5">
            {stripProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Secondary Editorial Banner */}
      <section className="bg-stone-900 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="md:col-span-7">
            <span className="inline-block bg-white px-2.5 py-1 text-[11px] font-bold tracking-widest text-neutral-950 uppercase">
              PILIHAN AKSESORI
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              DETAIL PENUNJANG GAYA SEHARI-HARI
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-stone-300">
              Lengkapi penampilan Anda dengan koleksi jam tangan berkarakter,
              tas wanita fungsional, dan kacamata hitam pilihan dari katalog
              FARSA.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/produk?kategori=mens-watches"
                className="inline-flex items-center gap-2 bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-neutral-950 uppercase transition-colors hover:bg-neutral-200"
              >
                Jelajahi Jam Tangan
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/produk?kategori=womens-bags"
                className="inline-flex items-center gap-2 border border-white px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-white hover:text-neutral-950"
              >
                Lihat Tas Wanita
              </Link>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="flex aspect-[4/3] items-center justify-center bg-stone-800/80 p-6">
              {bannerWatch ? (
                <img
                  src={bannerWatch.images[0] ?? bannerWatch.thumbnail}
                  alt={bannerWatch.title}
                  className="h-full max-h-64 w-full object-contain transition-transform duration-300 hover:scale-105"
                />
              ) : (
                <div className="h-48 w-48" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Iconic Circular Category Row */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-xl font-bold tracking-tight text-neutral-950 uppercase sm:text-2xl">
          Temukan Gaya Anda
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {ICONIC_CATEGORIES.map((item) => {
            const sample = findSampleByCategory(products, item.category);
            return (
              <Link
                key={item.category}
                to={`/produk?kategori=${item.category}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="flex aspect-square w-full max-w-[200px] items-center justify-center overflow-hidden rounded-full bg-stone-200/75 p-6 transition-colors group-hover:bg-stone-300/75">
                  {sample ? (
                    <img
                      src={sample.thumbnail}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full" />
                  )}
                </div>
                <span className="mt-4 text-xs font-bold tracking-wider text-neutral-950 uppercase underline underline-offset-4 group-hover:text-neutral-600">
                  {item.title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Dark Contrast Spotlight Tiles */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <h2 className="text-xl font-bold tracking-tight text-neutral-950 uppercase sm:text-2xl">
          Sorotan Kategori
        </h2>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SPOTLIGHT_TILES.map((tile) => (
            <Link
              key={tile.category}
              to={`/produk?kategori=${tile.category}`}
              className={`group flex min-h-[168px] flex-col justify-between p-5 text-white transition-opacity hover:opacity-95 ${tile.surfaceClass}`}
            >
              <div>
                <p className="text-[11px] font-medium tracking-wider text-neutral-300 uppercase">
                  {tile.subtitle}
                </p>
                <h3 className="mt-1.5 text-lg font-bold tracking-wide text-white">
                  {tile.label}
                </h3>
              </div>

              <span className="inline-block w-fit bg-white px-3 py-1 text-[11px] font-bold tracking-wider text-neutral-950 uppercase transition-colors group-hover:bg-neutral-200">
                Jelajahi
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Rated Product Strip */}
      <section className="mx-auto max-w-6xl border-t border-neutral-200 px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-neutral-950 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
              Rating Tertinggi
            </span>
            <Link
              to="/produk?sort=rating-desc"
              className="border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-950 hover:text-neutral-950"
            >
              Urutkan Rating
            </Link>
          </div>

          <Link
            to="/produk?sort=rating-desc"
            className="text-xs font-bold tracking-wider text-neutral-950 uppercase underline underline-offset-4 hover:text-neutral-600"
          >
            Lihat semua
          </Link>
        </div>

        {isLoading ? (
          <ProductStripSkeleton />
        ) : error ? (
          <ErrorMessage
            title="Gagal memuat produk unggulan"
            message={error}
            onRetry={retry}
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:gap-x-5">
            {topRatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Stories ("Pilihan Editor") */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <h2 className="text-xl font-bold tracking-tight text-neutral-950 uppercase sm:text-2xl">
          Pilihan Editor
        </h2>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-5">
          {EDITORIAL_STORIES.map((story) => {
            const sample = findSampleByCategory(products, story.category);
            return (
              <Link
                key={story.category}
                to={`/produk?kategori=${story.category}`}
                className="group flex flex-col"
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-100 p-4">
                  {sample ? (
                    <img
                      src={sample.images[0] ?? sample.thumbnail}
                      alt={story.title}
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full" />
                  )}
                </div>
                <h3 className="mt-3 text-sm font-bold text-neutral-950">
                  {story.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                  {story.description}
                </p>
                <span className="mt-2 text-xs font-bold text-neutral-950 underline underline-offset-4 group-hover:text-neutral-600">
                  {story.ctaLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Directory Links */}
      <section className="border-t border-neutral-200 bg-neutral-50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 text-xs sm:grid-cols-4 sm:px-6">
          <div>
            <h3 className="font-bold tracking-wider text-neutral-950 uppercase">
              Atasan &amp; Busana
            </h3>
            <ul className="mt-3 space-y-2 text-neutral-600">
              <li>
                <Link
                  to="/produk?kategori=mens-shirts"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['mens-shirts']}
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-dresses"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['womens-dresses']}
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=tops"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS.tops}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold tracking-wider text-neutral-950 uppercase">
              Alas Kaki
            </h3>
            <ul className="mt-3 space-y-2 text-neutral-600">
              <li>
                <Link
                  to="/produk?kategori=mens-shoes"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['mens-shoes']}
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-shoes"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['womens-shoes']}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold tracking-wider text-neutral-950 uppercase">
              Jam Tangan
            </h3>
            <ul className="mt-3 space-y-2 text-neutral-600">
              <li>
                <Link
                  to="/produk?kategori=mens-watches"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['mens-watches']}
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-watches"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['womens-watches']}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold tracking-wider text-neutral-950 uppercase">
              Tas &amp; Aksesori
            </h3>
            <ul className="mt-3 space-y-2 text-neutral-600">
              <li>
                <Link
                  to="/produk?kategori=womens-bags"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['womens-bags']}
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=womens-jewellery"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS['womens-jewellery']}
                </Link>
              </li>
              <li>
                <Link
                  to="/produk?kategori=sunglasses"
                  className="hover:text-neutral-950"
                >
                  {CATEGORY_LABELS.sunglasses}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Brand Manifesto Band */}
      <section className="border-b border-neutral-800 bg-neutral-950 px-4 py-14 text-center text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-xl font-bold tracking-wide uppercase sm:text-2xl">
            FARSA — BUSANA HARIAN DENGAN POTONGAN BERSIH &amp; HARGA JUJUR
          </h2>
          <p className="mt-4 text-xs leading-relaxed text-neutral-300 sm:text-sm">
            FARSA menghadirkan pilihan pakaian pria, pakaian wanita, alas kaki,
            serta aksesori esensial yang mudah dipadupadankan untuk keseharian.
            Setiap item dipilih berdasarkan kenyamanan, detail material, dan
            ketahanan pakai.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-neutral-400 sm:text-sm">
            Jelajahi seluruh koleksi melalui katalog kami, pilih ukuran dan
            jumlah sesuai kebutuhan, lalu selesaikan pemesanan dengan praktis
            langsung ke tim FARSA melalui Telegram.
          </p>
        </div>
      </section>
    </div>
  );
}
