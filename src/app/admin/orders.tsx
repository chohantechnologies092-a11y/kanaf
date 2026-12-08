import React from 'react';
import InvoicesScreen from '../../screens/InvoicesScreen';

export default function AdminOrdersRoute() {
  return <InvoicesScreen userRole="admin" backRoute="/admin/dashboard" />;
}
