import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowLeft } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { PageHeader } from '@/components/shared/page-header';
import { ItemsManager } from '@/features/settings/components/items-manager';

async function ItemsBlock() {
  await connection();
  const supabase = await createClient();
  const [catRes, itemRes] = await Promise.all([
    supabase.from('categories').select('id, name').eq('is_active', true).order('name'),
    supabase.from('expense_items').select('id, category_id, name, is_active').order('name'),
  ]);

  return <ItemsManager categories={catRes.data ?? []} items={itemRes.data ?? []} />;
}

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
        <Suspense fallback={<p>Loading items...</p>}>
          <ItemsBlock />
        </Suspense>
      </div>
    </section>
  );
}