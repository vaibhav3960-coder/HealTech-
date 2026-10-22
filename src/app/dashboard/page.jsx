'use client';
import dynamic from 'next/dynamic';

const Dashboard = dynamic(
  () => import('@/app/components/Dashboard'),
  { ssr: false }
);

export default function UserDashboard() {
  return <Dashboard />;
}
