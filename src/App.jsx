import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { Loading } from './components/ui';
import { useAuth } from './context/AuthContext';
import AccountLayout from './layouts/AccountLayout';
import StoreLayout from './layouts/StoreLayout';
import Home from './pages/Home';
import { NotFound, Policy } from './pages/Info';
import Product from './pages/Product';
import Shop from './pages/Shop';

const named = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const AdminApp = lazy(() => import('./admin/AdminApp'));
const AdminLogin = lazy(() => import('./admin/Login'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Auth = lazy(() => import('./pages/Auth'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const Profile = named(() => import('./pages/account/Profile'), 'Profile');
const Password = named(() => import('./pages/account/Profile'), 'Password');
const Orders = named(() => import('./pages/account/Orders'), 'Orders');
const OrderDetail = named(() => import('./pages/account/Orders'), 'OrderDetail');
const Wishlist = named(() => import('./pages/account/Saved'), 'Wishlist');
const Addresses = named(() => import('./pages/account/Saved'), 'Addresses');

/** Only decides what to show. The API checks every request on its own. */
function Protected({ admin, children }) {
  const { user, ready } = useAuth();
  const { pathname, search } = useLocation();
  if (!ready) return <Loading className="min-h-[60vh]" />;
  if (!user || (admin && user.role !== 'admin')) return <Navigate to={`${admin ? '/admin/login' : '/login'}?next=${encodeURIComponent(pathname + search)}`} replace />;
  return children;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useEffect(() => { if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname, type]);
  return null;
}

export default function App() {
  return (
    <Suspense fallback={<Loading className="min-h-[60vh]" />}>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={<Protected admin><AdminApp /></Protected>} />
        <Route path="/login" element={<Auth key="login" mode="login" />} />
        <Route path="/register" element={<Auth key="register" mode="register" />} />
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="order-success/:id" element={<Protected><OrderSuccess /></Protected>} />
          <Route path="account" element={<Protected><AccountLayout /></Protected>}>
            <Route index element={<Profile />} /><Route path="orders" element={<Orders />} /><Route path="orders/:id" element={<OrderDetail />} />
            <Route path="wishlist" element={<Wishlist />} /><Route path="addresses" element={<Addresses />} /><Route path="password" element={<Password />} />
          </Route>
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="policies/:key" element={<Policy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
