import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api, getToken, setToken, TOKEN_KEY, UNAUTHORIZED_EVENT } from '@/lib/api';
import type { AuthResponse, User } from '@/types';

interface LoginPayload {
    email: string;
    password: string;
}

interface RegisterPayload {
    name: string;
    email: string;
    phone?: string;
    password: string;
    password_confirmation: string;
}

interface UpdateProfilePayload {
    name: string;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    province?: string | null;
    postal_code?: string | null;
}

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (payload: LoginPayload) => Promise<User>;
    register: (payload: RegisterPayload) => Promise<User>;
    logout: () => Promise<void>;
    updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        const token = getToken();

        if (!token) {
            setLoading(false);
            return;
        }

        api.get<{ data: User }>('/auth/me')
            .then((response) => {
                if (mounted) setUser(response.data);
            })
            .catch(() => {
                setToken(null);
                if (mounted) setUser(null);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        const handleUnauthorized = () => {
            setToken(null);
            setUser(null);
        };

        const handleStorage = (event: StorageEvent) => {
            if (event.key === TOKEN_KEY && !event.newValue) {
                setUser(null);
            }
        };

        window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
        window.addEventListener('storage', handleStorage);

        return () => {
            window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    const login = useCallback(async (payload: LoginPayload) => {
        const response = await api.post<AuthResponse>('/auth/login', payload);
        setToken(response.token);
        setUser(response.user);

        return response.user;
    }, []);

    const register = useCallback(async (payload: RegisterPayload) => {
        const response = await api.post<AuthResponse>('/auth/register', payload);
        setToken(response.token);
        setUser(response.user);

        return response.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } finally {
            setToken(null);
            setUser(null);
        }
    }, []);

    const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
        const response = await api.put<{ data: User }>('/auth/profile', payload);
        setUser(response.data);

        return response.data;
    }, []);

    const refreshUser = useCallback(async () => {
        const response = await api.get<{ data: User }>('/auth/me');
        setUser(response.data);
    }, []);

    const value = useMemo(
        () => ({ user, loading, login, register, logout, updateProfile, refreshUser }),
        [user, loading, login, register, logout, updateProfile, refreshUser],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth harus digunakan di dalam AuthProvider.');
    }

    return context;
}
