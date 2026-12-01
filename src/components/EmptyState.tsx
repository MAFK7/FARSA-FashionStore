import { PackageSearch } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = 'Produk tidak ditemukan',
  description = 'Coba ubah kata kunci pencarian atau pilih kategori lain.',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center border border-neutral-200 bg-neutral-50 px-6 py-12 text-center">
      <PackageSearch className="mb-3 h-10 w-10 text-neutral-400" />
      <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-neutral-600">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 border border-neutral-900 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-900 hover:text-white"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
