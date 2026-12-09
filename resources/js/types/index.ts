export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    image_url: string | null;
    is_active?: boolean;
    products_count?: number;
}

export interface Product {
    id: number;
    name: string;
    slug: string;
    brand: string;
    sku: string;
    tagline: string | null;
    description: string;
    price: number;
    compare_at_price: number | null;
    discount_percentage: number;
    stock: number;
    in_stock: boolean;
    sold_count: number;
    image_url: string;
    gallery: string[];
    specs: Record<string, string>;
    is_featured: boolean;
    is_active: boolean;
    category: Category | null;
    created_at: string;
    updated_at: string;
}

export interface ProductDetailData {
    product: Product;
    related: Product[];
}

export interface Promotion {
    id: number;
    title: string;
    subtitle: string | null;
    description: string | null;
    badge: string | null;
    discount_label: string | null;
    cta_label: string | null;
    cta_url: string | null;
    image_url: string;
    is_featured: boolean;
    is_active: boolean;
    is_live: boolean;
    starts_at: string | null;
    ends_at: string | null;
    sort_order: number;
}

export interface Faq {
    id: number;
    category: string;
    question: string;
    answer: string;
    sort_order: number;
    is_active: boolean;
}

export interface HomeData {
    hero: Promotion | null;
    promotions: Promotion[];
    featured_products: Product[];
    new_products: Product[];
    categories: Category[];
}

export interface ShopMeta {
    categories: Category[];
    brands: string[];
    price_range: {
        min: number;
        max: number;
    };
}

export interface Meta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface Paginated<T> {
    data: T[];
    meta: Meta;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'admin';
    phone: string | null;
    address: string | null;
    city: string | null;
    province: string | null;
    postal_code: string | null;
    created_at: string;
}

export type OrderStatus =
    | 'pending_payment'
    | 'paid'
    | 'processing'
    | 'shipped'
    | 'completed'
    | 'cancelled'
    | 'refunded';

export interface OrderItem {
    id: number;
    product_id: number | null;
    product_name: string;
    product_slug: string;
    sku: string;
    image_url: string;
    unit_price: number;
    quantity: number;
    line_total: number;
    specs: Record<string, string>;
}

export interface OrderHistory {
    id: number;
    status: OrderStatus;
    status_label: string;
    note: string | null;
    changed_by?: string | null;
    created_at: string;
}

export interface StatusOption {
    value: OrderStatus;
    label: string;
}

export interface Order {
    id: number;
    order_number: string;
    status: OrderStatus;
    status_label: string;
    payment_status: 'unpaid' | 'paid' | 'refunded';
    payment_method: 'bank_transfer' | 'qris' | 'cod';
    payment_method_label: string;
    shipping_method: 'reguler' | 'express' | 'sameday';
    shipping_method_label: string;
    subtotal: number;
    shipping_cost: number;
    discount_amount: number;
    total: number;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    address: string;
    city: string;
    province: string;
    postal_code: string;
    notes: string | null;
    items?: OrderItem[];
    items_count?: number;
    histories?: OrderHistory[];
    available_statuses?: StatusOption[];
    user?: User;
    paid_at: string | null;
    completed_at: string | null;
    cancelled_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface ShippingOption {
    value: 'reguler' | 'express' | 'sameday';
    label: string;
    description: string;
    cost: number;
    original_cost: number;
    is_free: boolean;
}

export interface PaymentMethod {
    value: 'bank_transfer' | 'qris' | 'cod';
    label: string;
    description: string;
}

export interface QuoteLine {
    product_id: number;
    name: string;
    slug: string;
    brand: string;
    image_url: string;
    price: number;
    quantity: number;
    stock: number;
    line_total: number;
}

export interface QuoteIssue {
    type: 'stock' | 'unavailable' | string;
    product_id: number;
    message: string;
}

export interface CheckoutQuote {
    items: QuoteLine[];
    count: number;
    subtotal: number;
    shipping_method: 'reguler' | 'express' | 'sameday';
    shipping_cost: number;
    discount_amount: number;
    total: number;
    shipping_options: ShippingOption[];
    issues: QuoteIssue[];
    free_shipping_threshold: number;
    shipping_remaining: number;
    payment_methods: PaymentMethod[];
}

export interface AdminStats {
    revenue_total: number;
    orders_total: number;
    orders_today: number;
    pending_orders: number;
    customers_total: number;
    products_total: number;
    low_stock_count: number;
    average_order_value: number;
}

export interface RevenuePoint {
    date: string;
    label: string;
    revenue: number;
}

export interface StatusCount {
    status: OrderStatus;
    label: string;
    count: number;
}

export interface AdminDashboardData {
    stats: AdminStats;
    revenue_series: RevenuePoint[];
    status_counts: StatusCount[];
    recent_orders: Order[];
    low_stock_products: Product[];
    low_stock_threshold: number;
}

export interface AuthResponse {
    token: string;
    token_type: string;
    user: User;
}

export interface CartItem {
    product_id: number;
    slug: string;
    name: string;
    brand: string;
    image_url: string;
    price: number;
    stock: number;
    quantity: number;
}
