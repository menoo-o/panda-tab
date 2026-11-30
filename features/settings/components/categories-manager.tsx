'use client';

import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { createCategoryAction, toggleCategoryActiveAction } from '../actions';

interface Category {
  id: string;
  name: string;
  is_active: boolean;
}

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const [name, setName] = useState('');
  const [reviewName, setReviewName] = useState<string | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReviewCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Enter a category name (at least 2 characters).');
      return;
    }
    setReviewName(trimmed);
  };

  const handleConfirmCreate = async () => {
    if (!reviewName) return;
    setIsSubmitting(true);
    const res = await createCategoryAction({ name: reviewName });
    setIsSubmitting(false);

    if (!res.success) {
      setReviewName(null);
      setError(res.error ?? 'Failed to add category.');
      return;
    }

    setName('');
    setReviewName(null);
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    setIsSubmitting(true);
    const res = await toggleCategoryActiveAction(toggleTarget.id, !toggleTarget.is_active);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error ?? 'Failed to update category status.');
    }
    setToggleTarget(null);
  };

  return (
    <div className="manager-stack">
      <form onSubmit={handleReviewCreate} className="form-inline" noValidate>
        <div className="form-field manager-grow-field">
          <label htmlFor="newCategoryName">New Category Name</label>
          <input
            id="newCategoryName"
            type="text"
            placeholder="e.g. Grocery, Takeout, Snacks"
            value={name}
            aria-invalid={Boolean(error)}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <button type="submit" className="pt-btn pt-btn-primary">
          <PlusCircle size={16} />
          <span>Review & Add</span>
        </button>
      </form>

      {error && <p className="field-error">{error}</p>}

      {categories.length === 0 ? (
        <div className="pt-well manager-empty">
          <p className="text-muted">No categories created yet. Add your first category above.</p>
        </div>
      ) : (
        <div className="pt-table-wrap manager-table-box">
          <table className="pt-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Status</th>
                <th className="manager-col-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className={cat.is_active ? undefined : 'is-inactive-row'}>
                  <td>
                    <strong>{cat.name}</strong>
                  </td>
                  <td>
                    {cat.is_active ? (
                      <span className="pt-badge pt-badge-clear">Active</span>
                    ) : (
                      <span className="pt-badge pt-badge-shortfall">Inactive</span>
                    )}
                  </td>
                  <td className="manager-col-action">
                    <button
                      type="button"
                      className="pt-btn pt-btn-secondary manager-toggle-btn"
                      onClick={() => setToggleTarget(cat)}
                    >
                      {cat.is_active ? 'Deactivate' : 'Activate'}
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
        isOpen={Boolean(reviewName)}
        title="Review New Category"
        description={`Add "${reviewName}" to Foodpanda expense categories?`}
        confirmLabel="Confirm & Save"
        cancelLabel="Edit"
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmCreate}
        onCancel={() => setReviewName(null)}
      />

      {/* Review Status Toggle Dialog */}
      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        title={toggleTarget?.is_active ? 'Deactivate Category' : 'Activate Category'}
        description={
          toggleTarget
            ? `${toggleTarget.is_active ? 'Deactivate' : 'Activate'} "${toggleTarget.name}"? Inactive categories are hidden from new expense forms.`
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