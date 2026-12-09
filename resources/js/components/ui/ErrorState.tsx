import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function ErrorState({
    message = 'Kami tidak berhasil memuat data saat ini.',
    onRetry,
}: {
    message?: string;
    onRetry?: () => void;
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-rose-100 bg-rose-50/60 px-6 py-14 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-rose-500 shadow-sm">
                <AlertCircle className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-navy">Terjadi kendala</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-silver-600">{message}</p>
            {onRetry && (
                <Button variant="outline" size="sm" className="mt-6" onClick={onRetry}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Coba lagi
                </Button>
            )}
        </div>
    );
}
