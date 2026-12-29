import { AdminSectionPlaceholder } from '@/features/admin/AdminSectionPlaceholder';

export function AdminQuotationsPage() {
  return (
    <AdminSectionPlaceholder
      title="Quotation Management"
      description="Custom order quotations, pricing proposals, and status tracking will be managed here."
      routePath="/admin/quotations"
    />
  );
}
