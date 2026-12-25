import { Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import { NotFound } from '../pages/Info';
import Account from './Account';
import Banners from './Banners';
import { CustomerDetail, Customers } from './Customers';
import Dashboard from './Dashboard';
import { Inquiries, Reviews } from './Feedback';
import Inventory from './Inventory';
import { OrderDetail, Orders } from './Orders';
import ProductForm from './ProductForm';
import Products from './Products';
import Settings from './Settings';
import { Brands, Categories } from './Taxonomy';

/** Loaded on demand, so shoppers never download the dashboard. */
export default function AdminApp() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="orders" element={<Orders />} /><Route path="orders/:id" element={<OrderDetail />} />
        <Route path="customers" element={<Customers />} /><Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="inquiries" element={<Inquiries />} /><Route path="reviews" element={<Reviews />} />
        <Route path="products" element={<Products />} /><Route path="products/new" element={<ProductForm />} /><Route path="products/:id" element={<ProductForm />} />
        <Route path="categories" element={<Categories />} /><Route path="brands" element={<Brands />} /><Route path="inventory" element={<Inventory />} />
        <Route path="banners" element={<Banners />} /><Route path="settings" element={<Settings />} /><Route path="account" element={<Account />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
