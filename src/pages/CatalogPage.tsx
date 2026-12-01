import { ArrowUpDown, RotateCcw, Search, X } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import {
  parseSortOption,
  useProducts,
  type SortOption,
} from '../hooks/useProducts';
import {
  CATEGORY_LABELS,
  FASHION_CATEGORIES,
  getCategoryLabel,
  isFashionCategory,
} from '../services/productService';

const PAGE_SIZE = 12;

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'default', label: 'Urutan Bawaan' },
  { value: 'price-asc', label: 'Harga: Termurah' },
  { value: 'price-desc', label: 'Harga: Termahal' },
  { value: 'name-asc', label: 'Nama: A–Z' },
  { value: 'name-desc', label: 'Nama: Z–A' },
  { value: 'rating-desc', label: 'Rating Tertinggi' },
];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') ?? '';
  const rawCategory = searchParams.get('kategori') ?? '';
  const activeCategory = isFashionCategory(rawCategory) ? rawCategory : '';
  const activeSort = parseSortOption(searchParams.get('sort'));
  const rawPage = Number(searchParams.get('page') ?? '1');
  const requestedPage =
    Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const {
    products,
    paginatedProducts,
    categoryCounts,
    totalItems,
    totalPages,
    currentPage,
    isLoading,
    error,
    retry,
  } = useProducts({
    search: searchQuery,
    category: activeCategory,
    sort: activeSort,
    page: requestedPage,
    pageSize: PAGE_SIZE,
  });

  const categoryThumbnails = useMemo(() => {
    const map: Record<string, string> = {};
    for (const product of products) {
      if (!map[product.category]) {
        map[product.category] = product.thumbnail;
      }
    }
    return map;
  }, [products]);

  const updateParams = useCallback(
    (
      updates: Partial<{
        q: string;
        kategori: string;
        sort: SortOption;
        page: number;
      }>,
      replace = false,
    ) => {
      const next = new URLSearchParams(searchParams);

      if (updates.q !== undefined) {
        if (updates.q.trim() || updates.q.length > 0) {
          next.set('q', updates.q);
        } else {
          next.delete('q');
        }
      }

      if (updates.kategori !== undefined) {
        if (updates.kategori && isFashionCategory(updates.kategori)) {
          next.set('kategori', updates.kategori);
        } else {
          next.delete('kategori');
        }
      }

      if (updates.sort !== undefined) {
        if (updates.sort !== 'default') {
          next.set('sort', updates.sort);
        } else {
          next.delete('sort');
        }
      }

      if (updates.page !== undefined) {
        if (updates.page > 1) {
          next.set('page', String(updates.page));
        } else {
          next.delete('page');
        }
      }

      setSearchParams(next, { replace });
    },
    [searchParams, setSearchParams],
  );

  const handleSearchChange = (value: string) => {
    updateParams({ q: value, page: 1 }, true);
  };

  const handleCategoryChange = (category: string) => {
    updateParams({ kategori: category, page: 1 });
  };

  const handleSortChange = (sort: SortOption) => {
    updateParams({ sort, page: 1 });
  };

  const handlePageChange = (nextPage: number) => {
    updateParams({ page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    activeCategory !== '' ||
    activeSort !== 'default';

  const headingTitle = activeCategory
    ? getCategoryLabel(activeCategory)
    : 'Koleksi Fashion';

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
          {headingTitle}
        </h1>
      </div>

      {/* Category Thumbnail Strip (aligned with katalog-ref.png) */}
      <div
        className="flex gap-3 overflow-x-auto pb-4"
        role="tablist"
        aria-label="Filter kategori produk"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === ''}
          onClick={() => handleCategoryChange('')}
          className={`group flex w-20 shrink-0 flex-col text-left sm:w-24 ${
            activeCategory === ''
              ? 'border-b-2 border-neutral-950 pb-2'
              : 'border-b-2 border-transparent pb-2'
          }`}
        >
          <div
            className={`aspect-square w-full overflow-hidden bg-neutral-100 p-2 transition-colors ${
              activeCategory === ''
                ? 'ring-1 ring-neutral-950'
                : 'group-hover:bg-neutral-200/70'
            }`}
          >
            {products[0] ? (
              <img
                src={products[0].thumbnail}
                alt="Semua Produk"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="h-full w-full" />
            )}
          </div>
          <span
            className={`mt-2 text-xs leading-tight ${
              activeCategory === ''
                ? 'font-semibold text-neutral-950'
                : 'text-neutral-600 group-hover:text-neutral-950'
            }`}
          >
            Semua
            {!isLoading && products.length > 0 ? ` (${products.length})` : ''}
          </span>
        </button>

        {FASHION_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          const count = categoryCounts[category] ?? 0;
          const thumb = categoryThumbnails[category];

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCategoryChange(category)}
              className={`group flex w-20 shrink-0 flex-col text-left sm:w-24 ${
                isActive
                  ? 'border-b-2 border-neutral-950 pb-2'
                  : 'border-b-2 border-transparent pb-2'
              }`}
            >
              <div
                className={`aspect-square w-full overflow-hidden bg-neutral-100 p-2 transition-colors ${
                  isActive
                    ? 'ring-1 ring-neutral-950'
                    : 'group-hover:bg-neutral-200/70'
                }`}
              >
                {thumb ? (
                  <img
                    src={thumb}
                    alt={CATEGORY_LABELS[category]}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="h-full w-full" />
                )}
              </div>
              <span
                className={`mt-2 text-xs leading-tight ${
                  isActive
                    ? 'font-semibold text-neutral-950'
                    : 'text-neutral-600 group-hover:text-neutral-950'
                }`}
              >
                {CATEGORY_LABELS[category]}
                {!isLoading && count > 0 ? ` (${count})` : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter / Search / Sort Bar */}
      <div className="flex flex-col gap-3 border-y border-neutral-200 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs font-medium text-neutral-600 sm:text-sm">
            {isLoading ? 'Memuat katalog...' : `Hasil: ${totalItems} produk`}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 underline underline-offset-4 hover:text-neutral-950"
            >
              <RotateCcw className="h-3 w-3" />
              Hapus semua filter
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Cari produk atau merek..."
              aria-label="Cari produk"
              className="h-9 w-full border border-neutral-300 bg-white pr-8 pl-9 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-950"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="relative flex items-center">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-neutral-500"
              aria-hidden="true"
            />
            <select
              value={activeSort}
              onChange={(event) =>
                handleSortChange(parseSortOption(event.target.value))
              }
              aria-label="Urutkan produk"
              className="h-9 w-full border border-neutral-300 bg-white pr-8 pl-8 text-xs font-medium text-neutral-900 focus:border-neutral-950 focus:outline-none sm:w-auto sm:text-sm"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="pt-6">
        {isLoading ? (
          <LoadingSpinner message="Mengambil koleksi fashion..." />
        ) : error ? (
          <ErrorMessage
            title="Gagal memuat katalog"
            message={error}
            onRetry={retry}
          />
        ) : paginatedProducts.length === 0 ? (
          <EmptyState
            title="Tidak ada produk yang cocok"
            description="Coba kata kunci lain atau hapus filter kategori untuk melihat seluruh koleksi."
            actionLabel={hasActiveFilters ? 'Reset filter' : undefined}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-10">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </section>
  );
}
