import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/ui/Loading';

export function RequireAuth({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="container-page py-16">
                <PageLoader />
            </div>
        );
    }

    if (!user) {
        const next = `${location.pathname}${location.search}`;
        return <Navigate to={`/masuk?next=${encodeURIComponent(next)}`} replace />;
    }

    return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen bg-mist">
                <PageLoader />
            </div>
        );
    }

    if (!user) {
        const next = `${location.pathname}${location.search}`;
        return <Navigate to={`/masuk?next=${encodeURIComponent(next)}`} replace />;
    }

    if (user.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}
