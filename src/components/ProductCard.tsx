import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatRupiah,
  getCategoryLabel,
  getOriginalUsdPrice,
  type Product,
} from '../services/productService';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const showDiscount = product.discountPercentage >= 5;
  const originalPrice = showDiscount
    ? getOriginalUsdPrice(product.price, product.discountPercentage)
    : null;
  const discountRounded = Math.round(product.discountPercentage);

  return (
    <Link
      to={`/produk/${product.id}`}
      className="group flex flex-col text-left focus:outline-none"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-contain p-4 transition-transform duration-300 ease-out group-hover:scale-105"
        />
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute bottom-2 left-2 bg-white/90 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-neutral-900 uppercase">
            Stok Terbatas
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-500">
          <span className="truncate font-medium">
            {product.brand ?? getCategoryLabel(product.category)}
          </span>
          <span className="shrink-0">
            {product.stock > 0 ? `Stok ${product.stock}` : 'Habis'}
          </span>
        </div>

        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-snug font-medium text-neutral-900 transition-colors group-hover:text-neutral-600">
          {product.title}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span
            className={`text-sm font-bold tracking-tight ${
              showDiscount ? 'text-red-700' : 'text-neutral-900'
            }`}
          >
            {formatRupiah(product.price)}
          </span>
          {originalPrice !== null && (
            <span className="text-xs text-neutral-400 line-through">
              {formatRupiah(originalPrice)}
            </span>
          )}
        </div>

        {showDiscount && (
          <p className="mt-0.5 text-[11px] font-medium text-red-700">
            Penawaran Terbatas • Hemat {discountRounded}%
          </p>
        )}

        <div className="mt-1.5 flex items-center gap-1 text-xs text-neutral-600">
          <Star className="h-3.5 w-3.5 fill-neutral-900 text-neutral-900" />
          <span className="font-medium text-neutral-900">
            {product.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}
