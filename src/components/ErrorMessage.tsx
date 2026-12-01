import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({
  title = 'Gagal memuat data',
  message,
  onRetry,
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="flex min-h-[420px] flex-col items-center justify-center border border-neutral-200 bg-neutral-50 px-6 py-12 text-center"
    >
      <AlertCircle className="mb-3 h-9 w-9 text-red-700" />
      <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-neutral-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          <RefreshCw className="h-4 w-4" />
          Coba lagi
        </button>
      )}
    </div>
  );
}
