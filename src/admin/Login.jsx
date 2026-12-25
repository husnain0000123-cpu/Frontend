import { Navigate, useSearchParams } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';
import usePageTitle from '../hooks/usePageTitle';
import AuthLayout from '../layouts/AuthLayout';
import { safeNext } from '../utils/format';

export default function Login() {
  usePageTitle('Admin sign in');
  const { user } = useAuth();
  const [params] = useSearchParams();
  if (user?.role === 'admin') return <Navigate to={safeNext(params.get('next'), '/admin')} replace />;
  return <AuthLayout centered title="Admin sign in" text="Manage products, orders and customers."><AuthForm mode="admin" /></AuthLayout>;
}
