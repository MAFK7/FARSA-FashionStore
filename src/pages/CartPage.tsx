import {
  ArrowLeft,
  Check,
  Copy,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import type { CartItem } from '../context/cartStore';
import { useCart } from '../hooks/useCart';
import {
  convertUsdToIdr,
  formatIdrAmount,
  formatRupiah,
  getCategoryLabel,
} from '../services/productService';

interface CheckoutFormValues {
  name: string;
  email: string;
  address: string;
}

interface CheckoutFormErrors {
  name?: string;
  email?: string;
  address?: string;
}

interface SubmittedOrder {
  customer: CheckoutFormValues;
  items: CartItem[];
  totalItems: number;
  totalPriceIdr: number;
  summaryText: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCheckoutForm(values: CheckoutFormValues): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Nama wajib diisi.';
  }

  if (!values.email.trim()) {
    errors.email = 'Email wajib diisi.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Format email tidak valid.';
  }

  if (values.address.trim().length < 10) {
    errors.address = 'Alamat lengkap minimal 10 karakter.';
  }

  return errors;
}

function buildOrderSummaryText(
  customer: CheckoutFormValues,
  items: CartItem[],
  totalPriceIdr: number,
): string {
  const itemLines = items.map((item, index) => {
    const subtotal = convertUsdToIdr(item.product.price) * item.quantity;
    return `${index + 1}. ${item.product.title} (${item.quantity}x) - ${formatIdrAmount(subtotal)}`;
  });

  return [
    'Halo FARSA, saya ingin memesan:',
    '',
    'Data Penerima:',
    `Nama: ${customer.name.trim()}`,
    `Email: ${customer.email.trim()}`,
    `Alamat: ${customer.address.trim()}`,
    '',
    'Daftar Pesanan:',
    ...itemLines,
    '',
    `Total: ${formatIdrAmount(totalPriceIdr)}`,
  ].join('\n');
}

export function CartPage() {
  const {
    items,
    totalItems,
    totalPriceIdr,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [formValues, setFormValues] = useState<CheckoutFormValues>({
    name: '',
    email: '',
    address: '',
  });
  const [formErrors, setFormErrors] = useState<CheckoutFormErrors>({});
  const [hasSubmittedAttempt, setHasSubmittedAttempt] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(
    null,
  );
  const [isCopied, setIsCopied] = useState(false);

  const rawTelegramUsername = String(
    import.meta.env.VITE_TELEGRAM_USERNAME ?? '',
  );
  const telegramUsername = rawTelegramUsername.replace(/^@/, '').trim();

  const handleFieldChange = (
    field: keyof CheckoutFormValues,
    value: string,
  ) => {
    const updatedValues = { ...formValues, [field]: value };
    setFormValues(updatedValues);

    if (hasSubmittedAttempt) {
      setFormErrors(validateCheckoutForm(updatedValues));
    }
  };

  const handleCheckoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmittedAttempt(true);

    const errors = validateCheckoutForm(formValues);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0 || items.length === 0) {
      return;
    }

    const cleanCustomer: CheckoutFormValues = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      address: formValues.address.trim(),
    };

    const summaryText = buildOrderSummaryText(
      cleanCustomer,
      items,
      totalPriceIdr,
    );

    setSubmittedOrder({
      customer: cleanCustomer,
      items: [...items],
      totalItems,
      totalPriceIdr,
      summaryText,
    });
    setIsCopied(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopySummary = async () => {
    if (!submittedOrder) {
      return;
    }

    try {
      await navigator.clipboard.writeText(submittedOrder.summaryText);
      setIsCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = submittedOrder.summaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setIsCopied(true);
    }
  };

  const handleResetAfterOrder = () => {
    clearCart();
    setSubmittedOrder(null);
    setFormValues({ name: '', email: '', address: '' });
    setFormErrors({});
    setHasSubmittedAttempt(false);
    setIsCopied(false);
  };

  if (submittedOrder) {
    const telegramUrl = `https://t.me/${encodeURIComponent(
      telegramUsername,
    )}?text=${encodeURIComponent(submittedOrder.summaryText)}`;

    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="border border-neutral-200 bg-white p-6 sm:p-8">
          <div className="border-b border-neutral-200 pb-5">
            <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              Ringkasan Pesanan
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
              Pesanan Siap Dikirim
            </h1>
            <p className="mt-1.5 text-sm text-neutral-600">
              Periksa kembali rincian pesanan Anda sebelum mengirim ke Telegram
              FARSA.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-b border-neutral-200 pb-6 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium tracking-wider text-neutral-500 uppercase">
                Nama Penerima
              </p>
              <p className="mt-1 font-medium text-neutral-900">
                {submittedOrder.customer.name}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wider text-neutral-500 uppercase">
                Email
              </p>
              <p className="mt-1 font-medium text-neutral-900">
                {submittedOrder.customer.email}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium tracking-wider text-neutral-500 uppercase">
                Alamat Pengiriman
              </p>
              <p className="mt-1 whitespace-pre-line font-medium text-neutral-900">
                {submittedOrder.customer.address}
              </p>
            </div>
          </div>

          <div className="mt-6 border-b border-neutral-200 pb-6">
            <h2 className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
              Daftar Item ({submittedOrder.totalItems} item)
            </h2>
            <ul className="mt-3 divide-y divide-neutral-100">
              {submittedOrder.items.map((item) => {
                const lineTotal =
                  convertUsdToIdr(item.product.price) * item.quantity;
                return (
                  <li
                    key={item.product.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-14 w-12 shrink-0 bg-neutral-100 p-1">
                        <img
                          src={item.product.thumbnail}
                          alt={item.product.title}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-neutral-900">
                          {item.product.title}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {item.quantity} x {formatRupiah(item.product.price)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-neutral-900">
                      {formatIdrAmount(lineTotal)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-600">
              Total Pembayaran
            </span>
            <span className="text-xl font-bold tracking-tight text-neutral-950">
              {formatIdrAmount(submittedOrder.totalPriceIdr)}
            </span>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-neutral-950 px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                <Send className="h-4 w-4" />
                Kirim lewat Telegram
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex h-12 items-center justify-center gap-2 border border-neutral-900 bg-white px-6 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100"
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Pesanan disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Salin pesanan
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-neutral-500">
              Kolom pesan kosong? Salin pesanan, lalu tempel di chat.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-6">
            <button
              type="button"
              onClick={() => setSubmittedOrder(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ubah pesanan
            </button>

            <button
              type="button"
              onClick={handleResetAfterOrder}
              className="text-xs font-medium text-neutral-600 underline underline-offset-4 hover:text-neutral-950"
            >
              Selesai &amp; kosongkan keranjang
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-6">
        <div>
          <p className="text-xs font-medium tracking-widest text-neutral-500 uppercase">
            Belanja Anda
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
            Keranjang Belanja
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-neutral-500 underline underline-offset-4 hover:text-red-700"
          >
            Kosongkan Keranjang
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Keranjang belanja masih kosong"
            description="Tambahkan pakaian, sepatu, atau aksesori favorit Anda dari katalog FARSA."
          />
          <div className="mt-6 flex justify-center">
            <Link
              to="/produk"
              className="inline-flex items-center gap-2 bg-neutral-950 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
            >
              <ShoppingBag className="h-4 w-4" />
              Mulai Belanja
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
              {items.map((item) => {
                const lineSubtotal =
                  convertUsdToIdr(item.product.price) * item.quantity;
                const maxStock =
                  item.product.stock > 0 ? item.product.stock : item.quantity + 1;

                return (
                  <li
                    key={item.product.id}
                    className="flex gap-4 py-5 sm:gap-6"
                  >
                    <Link
                      to={`/produk/${item.product.id}`}
                      className="h-28 w-24 shrink-0 overflow-hidden bg-neutral-100 p-2"
                    >
                      <img
                        src={item.product.thumbnail}
                        alt={item.product.title}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">
                            {item.product.brand ??
                              getCategoryLabel(item.product.category)}
                          </p>
                          <Link
                            to={`/produk/${item.product.id}`}
                            className="mt-0.5 block text-sm font-medium text-neutral-900 hover:underline sm:text-base"
                          >
                            {item.product.title}
                          </Link>
                          <p className="mt-1 text-xs text-neutral-500">
                            {formatRupiah(item.product.price)} / item
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Hapus ${item.product.title}`}
                          className="p-1.5 text-neutral-400 transition-colors hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex h-9 items-center border border-neutral-300 bg-white">
                          <button
                            type="button"
                            onClick={() => decreaseQuantity(item.product.id)}
                            aria-label={`Kurangi jumlah ${item.product.title}`}
                            className="flex h-full w-9 items-center justify-center text-neutral-700 transition-colors hover:bg-neutral-100"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-semibold text-neutral-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => increaseQuantity(item.product.id)}
                            disabled={item.quantity >= maxStock}
                            aria-label={`Tambah jumlah ${item.product.title}`}
                            className="flex h-full w-9 items-center justify-center text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-neutral-900">
                          {formatIdrAmount(lineSubtotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5">
              <Link
                to="/produk"
                className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 hover:text-neutral-950"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Lanjut pilih produk lain
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-neutral-200 bg-neutral-50 p-6">
              <h2 className="text-base font-semibold tracking-tight text-neutral-900">
                Checkout Pesanan
              </h2>

              <div className="mt-4 space-y-2 border-y border-neutral-200 py-4 text-sm">
                <div className="flex items-center justify-between text-neutral-600">
                  <span>Total Item</span>
                  <span className="font-medium text-neutral-900">
                    {totalItems} produk
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-bold text-neutral-950">
                  <span>Total Harga</span>
                  <span>{formatIdrAmount(totalPriceIdr)}</span>
                </div>
              </div>

              <form
                onSubmit={handleCheckoutSubmit}
                noValidate
                className="mt-5 space-y-4"
              >
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold tracking-wider text-neutral-800 uppercase"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={formValues.name}
                    onChange={(event) =>
                      handleFieldChange('name', event.target.value)
                    }
                    placeholder="Masukkan nama lengkap Anda"
                    aria-invalid={Boolean(formErrors.name)}
                    className={`mt-1.5 h-10 w-full border bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none ${
                      formErrors.name
                        ? 'border-red-700 focus:border-red-700'
                        : 'border-neutral-300 focus:border-neutral-900'
                    }`}
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-red-700">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold tracking-wider text-neutral-800 uppercase"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={formValues.email}
                    onChange={(event) =>
                      handleFieldChange('email', event.target.value)
                    }
                    placeholder="nama@contoh.com"
                    aria-invalid={Boolean(formErrors.email)}
                    className={`mt-1.5 h-10 w-full border bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none ${
                      formErrors.email
                        ? 'border-red-700 focus:border-red-700'
                        : 'border-neutral-300 focus:border-neutral-900'
                    }`}
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-xs text-red-700">
                      {formErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold tracking-wider text-neutral-800 uppercase"
                  >
                    Alamat Pengiriman
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    value={formValues.address}
                    onChange={(event) =>
                      handleFieldChange('address', event.target.value)
                    }
                    placeholder="Jalan, nomor rumah, kecamatan, kota, dan kode pos"
                    aria-invalid={Boolean(formErrors.address)}
                    className={`mt-1.5 w-full border bg-white p-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none ${
                      formErrors.address
                        ? 'border-red-700 focus:border-red-700'
                        : 'border-neutral-300 focus:border-neutral-900'
                    }`}
                  />
                  {formErrors.address && (
                    <p className="mt-1 text-xs text-red-700">
                      {formErrors.address}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="h-12 w-full bg-neutral-950 px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
                >
                  Buat Ringkasan Pesanan
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
