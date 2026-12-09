import type { User } from '@/types';

export function safeNextPath(value: string | null): string | null {
    if (!value) return null;
    if (!value.startsWith('/') || value.startsWith('//')) return null;
    if (value.startsWith('/masuk') || value.startsWith('/daftar')) return null;

    return value;
}

export function destinationFor(user: Pick<User, 'role'>, next: string | null): string {
    return safeNextPath(next) ?? (user.role === 'admin' ? '/admin' : '/akun');
}

export function authQuery(next: string | null): string {
    const safe = safeNextPath(next);

    return safe ? `?next=${encodeURIComponent(safe)}` : '';
}
