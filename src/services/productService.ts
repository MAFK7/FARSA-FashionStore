const BASE_URL = 'https://dummyjson.com';

export const USD_TO_IDR_RATE = 16000;

export const FASHION_CATEGORIES = [
  'mens-shirts',
  'mens-shoes',
  'mens-watches',
  'womens-bags',
  'womens-dresses',
  'womens-jewellery',
  'womens-shoes',
  'womens-watches',
  'tops',
  'sunglasses',
] as const;

export type FashionCategory = (typeof FASHION_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<FashionCategory, string> = {
  'mens-shirts': 'Kemeja Pria',
  'mens-shoes': 'Sepatu Pria',
  'mens-watches': 'Jam Tangan Pria',
  'womens-bags': 'Tas Wanita',
  'womens-dresses': 'Gaun Wanita',
  'womens-jewellery': 'Perhiasan Wanita',
  'womens-shoes': 'Sepatu Wanita',
  'womens-watches': 'Jam Tangan Wanita',
  tops: 'Atasan Wanita',
  sunglasses: 'Kacamata Hitam',
};

export interface Product {
  id: number;
  title: string;
  description: string;
  category: FashionCategory;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags?: string[];
  brand?: string;
  sku?: string;
  availabilityStatus?: string;
  shippingInformation?: string;
  returnPolicy?: string;
  warrantyInformation?: string;
  minimumOrderQuantity?: number;
  thumbnail: string;
  images: string[];
}

interface DummyJsonProductsResponse {
  products: Array<Omit<Product, 'category'> & { category: string }>;
  total: number;
  skip: number;
  limit: number;
}

const FASHION_CATEGORY_SET = new Set<string>(FASHION_CATEGORIES);

let cachedFashionProducts: Product[] | null = null;
const cachedProductDetails = new Map<number, Product>();

export function isFashionCategory(category: string): category is FashionCategory {
  return FASHION_CATEGORY_SET.has(category);
}

export function getCategoryLabel(category: string): string {
  if (isFashionCategory(category)) {
    return CATEGORY_LABELS[category];
  }
  return category;
}

export function convertUsdToIdr(usdPrice: number): number {
  return Math.round(usdPrice * USD_TO_IDR_RATE);
}

export function formatIdrAmount(idrAmount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(idrAmount);
}

export function formatRupiah(usdPrice: number): string {
  return formatIdrAmount(convertUsdToIdr(usdPrice));
}

export function getOriginalUsdPrice(
  price: number,
  discountPercentage: number,
): number | null {
  if (discountPercentage <= 0 || discountPercentage >= 100) {
    return null;
  }
  return price / (1 - discountPercentage / 100);
}

export async function fetchFashionProducts(
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
): Promise<Product[]> {
  const { forceRefresh = false, signal } = options;

  if (!forceRefresh && cachedFashionProducts) {
    return cachedFashionProducts;
  }

  const response = await fetch(`${BASE_URL}/products?limit=0`, { signal });

  if (!response.ok) {
    throw new Error(`Gagal memuat daftar produk (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as DummyJsonProductsResponse;

  const fashionProducts: Product[] = data.products
    .filter((item): item is Product => isFashionCategory(item.category))
    .map((item) => ({
      ...item,
      images: item.images?.length ? item.images : [item.thumbnail],
    }));

  cachedFashionProducts = fashionProducts;
  for (const product of fashionProducts) {
    cachedProductDetails.set(product.id, product);
  }

  return fashionProducts;
}

export async function fetchProductById(
  id: number,
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
): Promise<Product> {
  const { forceRefresh = false, signal } = options;

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('ID produk tidak valid.');
  }

  if (!forceRefresh && cachedProductDetails.has(id)) {
    return cachedProductDetails.get(id)!;
  }

  const response = await fetch(`${BASE_URL}/products/${id}`, { signal });

  if (response.status === 404) {
    throw new Error('Produk tidak ditemukan.');
  }

  if (!response.ok) {
    throw new Error(`Gagal memuat detail produk (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as Omit<Product, 'category'> & {
    category: string;
  };

  if (!isFashionCategory(data.category)) {
    throw new Error('Produk ini tidak termasuk dalam koleksi fashion kami.');
  }

  const product: Product = {
    ...data,
    category: data.category,
    images: data.images?.length ? data.images : [data.thumbnail],
  };

  cachedProductDetails.set(id, product);
  return product;
}
