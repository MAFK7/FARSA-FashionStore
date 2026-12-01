import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
}

export function LoadingSpinner({
  message = 'Memuat produk...',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[420px] flex-col items-center justify-center gap-3 py-16 text-neutral-600"
    >
      <Loader2 className="h-8 w-8 animate-spin text-neutral-900" />
      <p className="text-sm font-medium tracking-wide">{message}</p>
    </div>
  );
}
