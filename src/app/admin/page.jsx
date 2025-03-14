'use client';
import dynamic from 'next/dynamic';

// Dynamically import AdminDashboard with no SSR
const AdminDashboard = dynamic(
  () => import('../components/admin/AdminDashboard'),
  { ssr: false }
);

export default function AdminPage() {
  return <AdminDashboard />;
}