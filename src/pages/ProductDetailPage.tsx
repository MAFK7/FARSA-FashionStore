import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../hooks/useCart';
import { useProductDetail } from '../hooks/useProductDetail';
import {
  formatRupiah,
  getCategoryLabel,
  getOriginalUsdPrice,
} from '../services/productService';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { product, relatedProducts, isLoading, error, retry } =
    useProductDetail(id);
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState<{
    id: string | undefined;
    index: number;
  }>({ id, index: 0 });
  const [quantityState, setQuantityState] = useState<{
    id: string | undefined;
    count: number;
  }>({ id, count: 1 });
  const [addedForId, setAddedForId] = useState<string | undefined>(undefined);

  const selectedImageIndex = selectedImage.id === id ? selectedImage.index : 0;
  const quantity = quantityState.id === id ? quantityState.count : 1;
  const isJustAdded = addedForId === id;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <LoadingSpinner message="Memuat detail produk..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          to="/produk"
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
        <ErrorMessage
          title="Gagal memuat detail produk"
          message={error}
          onRetry={retry}
        />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          to="/produk"
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
        <EmptyState
          title="Produk tidak ditemukan"
          description="Produk yang Anda cari tidak tersedia atau telah dihapus dari katalog."
        />
      </div>
    );
  }

  const images = product.images.length ? product.images : [product.thumbnail];
  const activeImage = images[selectedImageIndex] ?? product.thumbnail;
  const showDiscount = product.discountPercentage >= 5;
  const originalPrice = showDiscount
    ? getOriginalUsdPrice(product.price, product.discountPercentage)
    : null;
  const categoryLabel = getCategoryLabel(product.category);
  const maxStock = product.stock > 0 ? product.stock : 1;

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      return;
    }
    addToCart(product, quantity);
    setAddedForId(id);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-500"
      >
        <Link to="/" className="hover:text-neutral-900">
          Beranda
        </Link>
        <span>/</span>
        <Link to="/produk" className="hover:text-neutral-900">
          Katalog
        </Link>
        <span>/</span>
        <Link
          to={`/produk?kategori=${product.category}`}
          className="hover:text-neutral-900"
        >
          {categoryLabel}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-neutral-900">
          {product.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
            <img
              src={activeImage}
              alt={product.title}
              className="h-full w-full object-contain p-6 transition-opacity duration-200"
            />
            {showDiscount && (
              <span className="absolute top-4 left-4 bg-red-700 px-2.5 py-1 text-xs font-semibold tracking-wide text-white">
                Hemat {Math.round(product.discountPercentage)}%
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {images.map((imageUrl, index) => {
                const isSelected = index === selectedImageIndex;
                return (
                  <button
                    key={imageUrl}
                    type="button"
                    onClick={() => setSelectedImage({ id, index })}
                    aria-label={`Lihat gambar ${index + 1}`}
                    className={`aspect-square overflow-hidden border bg-neutral-100 p-1.5 transition-colors ${
                      isSelected
                        ? 'border-neutral-900'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <img
                      src={imageUrl}
                      alt={`${product.title} ${index + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-neutral-500 uppercase">
            <span>{categoryLabel}</span>
            {product.brand && (
              <>
                <span>•</span>
                <span>{product.brand}</span>
              </>
            )}
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
            {product.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5 font-medium text-neutral-900">
              <Star className="h-4 w-4 fill-neutral-900 text-neutral-900" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-neutral-300">|</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                product.stock > 0 ? 'text-neutral-700' : 'text-red-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {product.stock > 0
                ? `Tersedia (${product.stock} unit)`
                : 'Stok habis'}
            </span>
          </div>

          <div className="mt-6 border-y border-neutral-200 py-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span
                className={`text-2xl font-bold tracking-tight ${
                  showDiscount ? 'text-red-700' : 'text-neutral-900'
                }`}
              >
                {formatRupiah(product.price)}
              </span>
              {originalPrice !== null && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatRupiah(originalPrice)}
                </span>
              )}
            </div>
            {showDiscount && (
              <p className="mt-1.5 text-xs font-medium text-red-700">
                Penawaran Terbatas • Hemat {Math.round(product.discountPercentage)}%
              </p>
            )}
          </div>

          <div className="mt-6">
            <h2 className="text-xs font-semibold tracking-wider text-neutral-900 uppercase">
              Deskripsi Produk
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              {product.description}
            </p>
          </div>

          <dl className="mt-6 space-y-3 border-t border-neutral-200 pt-6 text-sm">
            {product.sku && (
              <div className="flex items-start gap-3">
                <Package className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                <div>
                  <dt className="text-xs text-neutral-500">Kode Produk (SKU)</dt>
                  <dd className="font-medium text-neutral-900">{product.sku}</dd>
                </div>
              </div>
            )}
            {product.shippingInformation && (
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                <div>
                  <dt className="text-xs text-neutral-500">Pengiriman</dt>
                  <dd className="font-medium text-neutral-900">
                    {product.shippingInformation}
                  </dd>
                </div>
              </div>
            )}
            {(product.warrantyInformation || product.returnPolicy) && (
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                <div>
                  <dt className="text-xs text-neutral-500">
                    Jaminan &amp; Pengembalian
                  </dt>
                  <dd className="font-medium text-neutral-900">
                    {[product.warrantyInformation, product.returnPolicy]
                      .filter(Boolean)
                      .join(' • ')}
                  </dd>
                </div>
              </div>
            )}
          </dl>

          <div className="mt-8 space-y-3 border-t border-neutral-200 pt-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex h-12 items-center justify-between border border-neutral-300 bg-white sm:w-36">
                <button
                  type="button"
                  onClick={() =>
                    setQuantityState({
                      id,
                      count: Math.max(1, quantity - 1),
                    })
                  }
                  disabled={quantity <= 1 || product.stock <= 0}
                  aria-label="Kurangi jumlah"
                  className="flex h-full w-11 items-center justify-center text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-semibold text-neutral-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantityState({
                      id,
                      count: Math.min(maxStock, quantity + 1),
                    })
                  }
                  disabled={quantity >= maxStock || product.stock <= 0}
                  aria-label="Tambah jumlah"
                  className="flex h-full w-11 items-center justify-center text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 border border-neutral-950 bg-neutral-950 px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock > 0 ? 'Tambah ke Keranjang' : 'Stok Habis'}
              </button>
            </div>

            {isJustAdded && (
              <div className="flex items-center justify-between border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-xs text-neutral-800">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-4 w-4 text-neutral-900" />
                  Produk ditambahkan ke keranjang.
                </span>
                <Link
                  to="/keranjang"
                  className="font-semibold text-neutral-950 underline underline-offset-4"
                >
                  Lihat Keranjang
                </Link>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Link
                to={`/produk?kategori=${product.category}`}
                className="inline-flex flex-1 items-center justify-center border border-neutral-300 px-5 py-2.5 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-900"
              >
                Lihat {categoryLabel} Lainnya
              </Link>
              <Link
                to="/produk"
                className="inline-flex items-center justify-center border border-neutral-300 px-5 py-2.5 text-xs font-medium text-neutral-900 transition-colors hover:border-neutral-900"
              >
                Semua Katalog
              </Link>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-16 border-t border-neutral-200 pt-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
              Produk Serupa
            </h2>
            <Link
              to={`/produk?kategori=${product.category}`}
              className="text-xs font-medium text-neutral-700 underline underline-offset-4 hover:text-neutral-900"
            >
              Lihat semua
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
