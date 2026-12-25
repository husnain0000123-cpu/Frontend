import { Link, Navigate, useSearchParams } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';
import usePageTitle from '../hooks/usePageTitle';
import AuthLayout from '../layouts/AuthLayout';
import { safeNext } from '../utils/format';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  usePageTitle(isLogin ? 'Sign in' : 'Create account');
  const { user } = useAuth();
  const [params] = useSearchParams();
  const next = params.get('next');
  if (user) return <Navigate to={safeNext(next, '/account')} replace />;
  const text = next?.startsWith('/checkout') ? `Your cart is saved. ${isLogin ? 'Sign in' : 'Create an account'} to finish your order.`
    : isLogin ? 'Track orders, save products and check out faster.' : 'Items already in your cart will be kept.';
  const query = params.size ? `?${params}` : '';
  return (
    <AuthLayout title={isLogin ? 'Welcome back' : 'Create your account'} text={text}
      footer={<>{isLogin ? 'New here?' : 'Already have an account?'} <Link to={(isLogin ? '/register' : '/login') + query} className="font-semibold text-white underline underline-offset-4">{isLogin ? 'Create an account' : 'Sign in'}</Link></>}>
      <AuthForm mode={mode} />
    </AuthLayout>
  );
}
