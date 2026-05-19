import { lazy } from 'react';

// Lazy load pages
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ProductListPage = lazy(() => import('./pages/ProductListPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderDetailPage = lazy(() => import('./pages/OrderDetailPage'));
const OrderHistoryPage = lazy(() => import('./pages/OrderHistoryPage')); // Assuming this is the old name, will use MyOrdersPage
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage')); // New component
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const SellerDashboard = lazy(() => import('./pages/seller/SellerDashboard'));
const SellerOrdersPage = lazy(() => import('./pages/seller/SellerOrdersPage'));

// Use the new component name consistently
export const routes = [
    { path: '/', element: <HomePage />, exact: true },
    { path: '/login', element: <LoginPage /> },
    { path: '/register', element: <RegisterPage /> },
    { path: '/products', element: <ProductListPage /> },
    { path: '/products/:id', element: <ProductDetailPage /> },
    { path: '/cart', element: <CartPage /> },
    { path: '/checkout', element: <CheckoutPage /> },
    { path: '/orders/:orderId', element: <OrderDetailPage /> },
    // Removed OrderHistoryPage, replaced by MyOrdersPage
    { path: '/orders', element: <MyOrdersPage /> }, // Route for My Orders
    { path: '/profile', element: <ProfilePage /> },
    { path: '/admin', element: <AdminDashboard />, adminOnly: true },
    { path: '/seller', element: <SellerDashboard />, sellerOnly: true },
    { path: '/seller/orders', element: <SellerOrdersPage />, sellerOnly: true },
    { path: '*', element: <NotFoundPage /> },
];
