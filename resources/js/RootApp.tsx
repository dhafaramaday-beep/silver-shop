import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { StoreLayout } from '@/components/layout/StoreLayout';
import { RequireAdmin, RequireAuth } from '@/components/RouteGuards';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { HomePage } from '@/pages/HomePage';
import { ShopPage } from '@/pages/ShopPage';
import { ProductPage } from '@/pages/ProductPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderConfirmationPage } from '@/pages/OrderConfirmationPage';
import { FaqPage } from '@/pages/FaqPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AccountPage } from '@/pages/AccountPage';
import { AccountOrdersPage } from '@/pages/AccountOrdersPage';
import { OrderDetailPage } from '@/pages/OrderDetailPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { AdminProductsPage } from '@/pages/AdminProductsPage';
import { AdminOrdersPage } from '@/pages/AdminOrdersPage';
import { AdminOrderDetailPage } from '@/pages/AdminOrderDetailPage';
import { AdminPromotionsPage } from '@/pages/AdminPromotionsPage';
import { AdminFaqPage } from '@/pages/AdminFaqPage';

export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <ScrollToTop />
                <Routes>
                    <Route element={<StoreLayout />}>
                        <Route index element={<HomePage />} />
                        <Route path="shop" element={<ShopPage />} />
                        <Route path="produk/:slug" element={<ProductPage />} />
                        <Route path="keranjang" element={<CartPage />} />
                        <Route path="faq" element={<FaqPage />} />
                        <Route
                            path="checkout"
                            element={
                                <RequireAuth>
                                    <CheckoutPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="checkout/selesai/:orderNumber"
                            element={
                                <RequireAuth>
                                    <OrderConfirmationPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="akun"
                            element={
                                <RequireAuth>
                                    <AccountPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="akun/pesanan"
                            element={
                                <RequireAuth>
                                    <AccountOrdersPage />
                                </RequireAuth>
                            }
                        />
                        <Route
                            path="akun/pesanan/:orderNumber"
                            element={
                                <RequireAuth>
                                    <OrderDetailPage />
                                </RequireAuth>
                            }
                        />
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    <Route path="masuk" element={<LoginPage />} />
                    <Route path="daftar" element={<RegisterPage />} />

                    <Route
                        path="admin"
                        element={
                            <RequireAdmin>
                                <AdminLayout />
                            </RequireAdmin>
                        }
                    >
                        <Route index element={<AdminDashboardPage />} />
                        <Route path="produk" element={<AdminProductsPage />} />
                        <Route path="pesanan" element={<AdminOrdersPage />} />
                        <Route path="pesanan/:orderNumber" element={<AdminOrderDetailPage />} />
                        <Route path="promosi" element={<AdminPromotionsPage />} />
                        <Route path="faq" element={<AdminFaqPage />} />
                        <Route path="*" element={<Navigate to="/admin" replace />} />
                    </Route>
                </Routes>
                <Toaster position="top-center" richColors closeButton />
            </CartProvider>
        </AuthProvider>
    );
}
