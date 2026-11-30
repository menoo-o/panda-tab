'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { createExpenseItemAction, toggleItemActiveAction } from '../actions';

interface Category {
  id: string;
  name: string;
}

interface ExpenseItem {
  id: string;
  name: string;
  is_active: boolean;
  category_id: string;
}

export function ItemsManager({
  categories,
  items,
}: {
  categories: Category[];
  items: ExpenseItem[];
}) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [name, setName] = useState('');
  const [reviewItem, setReviewItem] = useState<{ categoryId: string; name: string } | null>(null);
  const [toggleTarget, setToggleTarget] = useState<ExpenseItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReviewCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!categoryId) {
      setError('Select an active category first.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Enter an item name (at least 2 characters).');
      return;
    }
    setReviewItem({ categoryId, name: name.trim() });
  };

  const handleConfirmCreate = async () => {
    if (!reviewItem) return;
    setIsSubmitting(true);
    const res = await createExpenseItemAction(reviewItem);
    setIsSubmitting(false);

    if (!res.success) {
      setReviewItem(null);
      setError(res.error ?? 'Failed to add item.');
      return;
    }

    setName('');
    setReviewItem(null);
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setIsSubmitting(true);
    const res = await toggleItemActiveAction(toggleTarget.id, !toggleTarget.is_active);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error ?? 'Failed to update item status.');
    }
    setToggleTarget(null);
  };

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="manager-stack">
      {categories.length === 0 ? (
        <div className="pt-well manager-empty">
          <p className="text-muted">
            Create at least one active category before adding catalog items.
          </p>
        </div>
      ) : (
        <form onSubmit={handleReviewCreate} className="manager-add-bar" noValidate>
          <div className="manager-add-fields">
            <div className="form-field">
              <label htmlFor="itemCategorySelect">Category</label>
              <select
                id="itemCategorySelect"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="newItemName">New Item Name</label>
              <input
                id="newItemName"
                type="text"
                placeholder="e.g. Atta, Coffee, Rice, Milk"
                value={name}
                aria-invalid={Boolean(error)}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="pt-btn pt-btn-primary">
            <PlusCircle size={16} />
            <span>Review & Add</span>
          </button>
        </form>
      )}

      {error && <p className="field-error">{error}</p>}

      {items.length === 0 ? (
        <div className="pt-well manager-empty">
          <p className="text-muted">No catalog items created yet. Add your first item above.</p>
        </div>
      ) : (
        <div className="pt-table-wrap manager-table-box">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Status</th>
                <th className="manager-col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={item.is_active ? undefined : 'is-inactive-row'}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>
                    <span className="manager-category-pill">
                      {categoryMap.get(item.category_id) ?? '—'}
                    </span>
                  </td>
                  <td>
                    {item.is_active ? (
                      <span className="pt-badge pt-badge-clear">Active</span>
                    ) : (
                      <span className="pt-badge pt-badge-shortfall">Inactive</span>
                    )}
                  </td>
                  <td className="manager-col-action">
                    <button
                      type="button"
                      className="pt-btn pt-btn-secondary manager-toggle-btn"
                      onClick={() => setToggleTarget(item)}
                    >
                      {item.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Create Dialog */}
      <ConfirmDialog
        isOpen={Boolean(reviewItem)}
        title="Review New Catalog Item"
        description={
          reviewItem
            ? `Add "${reviewItem.name}" under "${categoryMap.get(reviewItem.categoryId)}"?`
            : ''
        }
        confirmLabel="Confirm & Save"
        cancelLabel="Edit"
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmCreate}
        onCancel={() => setReviewItem(null)}
      />

      {/* Review Status Toggle Dialog */}
      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        title={toggleTarget?.is_active ? 'Deactivate Item' : 'Activate Item'}
        description={
          toggleTarget
            ? `${toggleTarget.is_active ? 'Deactivate' : 'Activate'} "${toggleTarget.name}"?`
            : ''
        }
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmToggle}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}