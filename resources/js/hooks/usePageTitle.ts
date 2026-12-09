import { useEffect } from 'react';

export function usePageTitle(title?: string) {
    useEffect(() => {
        document.title = title ? `${title} — Silver Shop` : 'Silver Shop — Waktu, dengan karakter';
    }, [title]);
}
