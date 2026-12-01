import { useCallback, useEffect, useState } from 'react';
import {
  fetchFashionProducts,
  fetchProductById,
  type Product,
} from '../services/productService';

export function useProductDetail(idParam: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const numericId = Number(idParam);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetail() {
      setIsLoading(true);
      setError(null);

      try {
        const detail = await fetchProductById(numericId, {
          forceRefresh: reloadToken > 0,
          signal: controller.signal,
        });
        setProduct(detail);

        try {
          const allProducts = await fetchFashionProducts({
            signal: controller.signal,
          });
          const related = allProducts
            .filter(
              (item) =>
                item.category === detail.category && item.id !== detail.id,
            )
            .slice(0, 4);
          setRelatedProducts(related);
        } catch {
          if (!controller.signal.aborted) {
            setRelatedProducts([]);
          }
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        setProduct(null);
        setRelatedProducts([]);
        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memuat detail produk.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      controller.abort();
    };
  }, [numericId, reloadToken]);

  const retry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  return {
    product,
    relatedProducts,
    isLoading,
    error,
    retry,
  };
}
