import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { PageHeader } from '@/components/shared/page-header';
import { CategoriesManager } from '@/features/settings/components/categories-manager';

async function CategoriesBlock() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from('categories')
    .select('id, name, is_active')
    .order('name');

  return <CategoriesManager categories={data ?? []} />;
}

export default function CategoriesSettingsPage() {
  return (
    <section>
      <PageHeader
        title="Expense Categories"
        description="Manage database-backed expense categories."
        actions={
          <Link href="/dashboard/settings" className="btn-ghost">
            <ArrowLeft size={16} />
            <span>Back to Settings</span>
          </Link>
        }
      />

      <div className="card">
        <Suspense fallback={<p>Loading categories...</p>}>
          <CategoriesBlock />
        </Suspense>
      </div>
    </section>
  );
}