import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

/**
 * Mencegah satu error render mengosongkan seluruh situs.
 * Menampilkan pesan dan tombol muat ulang sebagai gantinya.
 */
export class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Error tampilan:', error, info.componentStack);
    }

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }

        return (
            <div role="alert" style={{ padding: '4rem 1.5rem', textAlign: 'center', fontFamily: 'inherit' }}>
                <h1 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Halaman gagal ditampilkan</h1>
                <p style={{ marginBottom: '1.5rem' }}>Terjadi masalah saat memuat tampilan. Muat ulang halaman untuk mencoba lagi.</p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    style={{ padding: '0.75rem 1.5rem', border: '1px solid currentColor', cursor: 'pointer', background: 'transparent', color: 'inherit' }}
                >
                    Muat ulang
                </button>
            </div>
        );
    }
}
