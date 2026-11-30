import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';

export default function ItemsSettingsPage() {
  return (
    <section>
      <PageHeader
        title="Catalog Items"
        description="Manage predefined items linked to categories."
        actions={
          <Link href="/dashboard/settings" className="btn-ghost">
            <ArrowLeft size={16} />
            <span>Back to Settings</span>
          </Link>
        }
      />

      <div className="card">
        <p>Expense items management list & add form placeholder.</p>
      </div>
    </section>
  );
}