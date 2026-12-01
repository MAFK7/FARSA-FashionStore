import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchFashionProducts,
  isFashionCategory,
  type Product,
} from '../services/productService';

export type SortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'name-asc'
  | 'name-desc'
  | 'rating-desc';

export interface UseProductsParams {
  search?: string;
  category?: string;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}

const VALID_SORT_OPTIONS = new Set<SortOption>([
  'default',
  'price-asc',
  'price-desc',
  'name-asc',
  'name-desc',
  'rating-desc',
]);

export function parseSortOption(value: string | null): SortOption {
  if (value && VALID_SORT_OPTIONS.has(value as SortOption)) {
    return value as SortOption;
  }
  return 'default';
}

export function useProducts(params: UseProductsParams = {}) {
  const {
    search = '',
    category = '',
    sort = 'default',
    page = 1,
    pageSize = 12,
  } = params;

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await fetchFashionProducts({
          forceRefresh: reloadToken > 0,
          signal: controller.signal,
        });
        setProducts(result);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memuat produk.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      controller.abort();
    };
  }, [reloadToken]);

  const retry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      counts[product.category] = (counts[product.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const activeCategory =
      category && isFashionCategory(category) ? category : '';

    const filtered = products.filter((product) => {
      if (activeCategory && product.category !== activeCategory) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      const haystack = [
        product.title,
        product.brand ?? '',
        product.description,
        ...(product.tags ?? []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedSearch);
    });

    const sorted = [...filtered];
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title, 'id'));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.title.localeCompare(a.title, 'id'));
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return sorted;
  }, [products, search, category, sort]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  return {
    products,
    filteredProducts,
    paginatedProducts,
    categoryCounts,
    totalItems,
    totalPages,
    currentPage,
    isLoading,
    error,
    retry,
  };
}
