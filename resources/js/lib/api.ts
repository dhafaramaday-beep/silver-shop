export const TOKEN_KEY = 'silver_shop_token';
export const UNAUTHORIZED_EVENT = 'silver-shop:unauthorized';

export class ApiError extends Error {
    status: number;
    errors: Record<string, string[]>;

    constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }

    firstError(field?: string): string | null {
        if (field) {
            return this.errors[field]?.[0] ?? null;
        }

        return Object.values(this.errors)[0]?.[0] ?? null;
    }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
    body?: unknown;
    auth?: boolean;
};

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
    if (token) {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        localStorage.removeItem(TOKEN_KEY);
    }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, auth = true, headers, ...rest } = options;
    const token = auth ? getToken() : null;
    const requestHeaders = new Headers(headers);

    requestHeaders.set('Accept', 'application/json');

    if (token) {
        requestHeaders.set('Authorization', `Bearer ${token}`);
    }

    let requestBody: BodyInit | undefined;

    if (body instanceof FormData) {
        requestBody = body;
    } else if (body !== undefined) {
        requestHeaders.set('Content-Type', 'application/json');
        requestBody = JSON.stringify(body);
    }

    const response = await fetch(`/api${path}`, {
        ...rest,
        headers: requestHeaders,
        body: requestBody,
    });

    if (response.status === 401) {
        setToken(null);
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    const contentType = response.headers.get('content-type') ?? '';
    const payload = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
        throw new ApiError(
            payload?.message ?? 'Terjadi kesalahan. Silakan coba lagi.',
            response.status,
            payload?.errors ?? {},
        );
    }

    return payload as T;
}

export function queryString(params: Record<string, string | number | boolean | null | undefined>): string {
    const search = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            search.set(key, String(value));
        }
    });

    const query = search.toString();

    return query ? `?${query}` : '';
}

export const api = {
    get<T>(path: string) {
        return apiRequest<T>(path);
    },
    post<T>(path: string, body?: unknown) {
        return apiRequest<T>(path, { method: 'POST', body });
    },
    put<T>(path: string, body?: unknown) {
        return apiRequest<T>(path, { method: 'PUT', body });
    },
    patch<T>(path: string, body?: unknown) {
        return apiRequest<T>(path, { method: 'PATCH', body });
    },
    delete<T>(path: string) {
        return apiRequest<T>(path, { method: 'DELETE' });
    },
};
