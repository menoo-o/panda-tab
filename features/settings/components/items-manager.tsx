'use client';

import { useState } from 'react';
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
    <div className="stack">
      {categories.length === 0 ? (
        <p>Create at least one active category before adding catalog items.</p>
      ) : (
        <form onSubmit={handleReviewCreate} className="form-inline">
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="New item (e.g. Atta, Coffee, Rice, Milk)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button type="submit" className="btn-primary">
            Review & Add
          </button>
        </form>
      )}
      {error && <p className="field-error">{error}</p>}

      {items.length === 0 ? (
        <p>No catalog items created yet.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{categoryMap.get(item.category_id) ?? '—'}</td>
                  <td>{item.is_active ? 'Active' : 'Inactive'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-ghost"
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