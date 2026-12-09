import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './RootApp';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const root = document.getElementById('root');

if (!root) {
    throw new Error('Elemen #root tidak ditemukan.');
}

createRoot(root).render(
    <StrictMode>
        <BrowserRouter>
            <ErrorBoundary>
                <App />
            </ErrorBoundary>
        </BrowserRouter>
    </StrictMode>,
);
