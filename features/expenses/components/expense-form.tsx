'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  createExpenseSchema,
  type CreateExpenseInput,
} from '../schemas/expense-schema';
import { recordExpenseAction } from '../actions';
import './expense-form.css';

interface CategoryOption {
  id: string;
  name: string;
}

interface ItemOption {
  id: string;
  category_id: string;
  name: string;
}

interface ExpenseFormProps {
  categories: CategoryOption[];
  items: ItemOption[];
  availableCreditRs: number;
}

export function ExpenseForm({
  categories,
  items,
  availableCreditRs,
}: ExpenseFormProps) {
  const router = useRouter();
  const [reviewData, setReviewData] = useState<CreateExpenseInput | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CreateExpenseInput>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: {
      categoryId: '',
      itemId: '',
      purchaseDate: '',
      notes: '',
    },
  });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setValue('purchaseDate', today);
  }, [setValue]);

  const selectedCategoryId = watch('categoryId');
  const filteredItems = items.filter((item) => item.category_id === selectedCategoryId);

  const onReview = (values: CreateExpenseInput) => {
    setServerError(null);

    if (values.amountRs > availableCreditRs) {
      setError('amountRs', {
        type: 'manual',
        message: `Exceeds available credit (Rs. ${availableCreditRs.toLocaleString('en-PK')})`,
      });
      return;
    }

    setReviewData(values);
  };

  const onConfirmSave = async () => {
    if (!reviewData) return;
    setIsSubmitting(true);
    setServerError(null);

    const result = await recordExpenseAction(reviewData);

    setIsSubmitting(false);

    if (!result.success) {
      setReviewData(null);
      setServerError(result.error ?? 'Could not save expense.');
      return;
    }

    setReviewData(null);
    router.push('/dashboard/expenses');
  };

  const selectedCategoryName =
    categories.find((c) => c.id === reviewData?.categoryId)?.name ?? '';
  const selectedItemName =
    items.find((i) => i.id === reviewData?.itemId)?.name ?? '';

  return (
    <>
      <form onSubmit={handleSubmit(onReview)} noValidate className="form-stack">
        {serverError && (
          <div role="alert" className="form-error-banner">
            {serverError}
          </div>
        )}

        <div className="form-row-2">
          <div className="form-field">
            <label htmlFor="categoryId">Category *</label>
            <select
              id="categoryId"
              aria-invalid={Boolean(errors.categoryId)}
              {...register('categoryId', {
                onChange: () => setValue('itemId', ''),
              })}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="field-error">{errors.categoryId.message}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="itemId">Item *</label>
            <select
              id="itemId"
              aria-invalid={Boolean(errors.itemId)}
              {...register('itemId')}
              disabled={!selectedCategoryId}
            >
              <option value="">
                {selectedCategoryId ? 'Select an item' : 'Select category first'}
              </option>
              {filteredItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {errors.itemId && <p className="field-error">{errors.itemId.message}</p>}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-field">
            <div className="form-label-row">
              <label htmlFor="amountRs">Amount (Rs.) *</label>
              <span className="form-hint pt-amount">
                Avail: Rs. {availableCreditRs.toLocaleString('en-PK')}
              </span>
            </div>
            <input
              id="amountRs"
              type="number"
              step="1"
              min="1"
              placeholder="e.g. 1250"
              className="pt-amount"
              aria-invalid={Boolean(errors.amountRs)}
              {...register('amountRs', { valueAsNumber: true })}
            />
            {errors.amountRs && <p className="field-error">{errors.amountRs.message}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="purchaseDate">Purchase Date *</label>
            <input
              id="purchaseDate"
              type="date"
              className="pt-amount"
              aria-invalid={Boolean(errors.purchaseDate)}
              {...register('purchaseDate')}
            />
            {errors.purchaseDate && <p className="field-error">{errors.purchaseDate.message}</p>}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="notes">Notes (Optional)</label>
          <textarea
            id="notes"
            rows={3}
            placeholder="Optional details (e.g. restaurant name or order note)..."
            {...register('notes')}
          />
          {errors.notes && <p className="field-error">{errors.notes.message}</p>}
        </div>

        <div className="form-actions">
          <button type="submit" className="pt-btn pt-btn-primary">
            Review Expense
          </button>
        </div>
      </form>

      {/* Step 2: Review Window before saving */}
      <ConfirmDialog
        isOpen={Boolean(reviewData)}
        title="Review Expense Before Saving"
        description="Please verify these details. Once saved, financial entries cannot be deleted."
        confirmLabel="Confirm & Save Expense"
        cancelLabel="Edit Details"
        isSubmitting={isSubmitting}
        onConfirm={onConfirmSave}
        onCancel={() => setReviewData(null)}
      >
        {reviewData && (
          <dl className="review-summary">
            <div>
              <dt>Category</dt>
              <dd>{selectedCategoryName}</dd>
            </div>
            <div>
              <dt>Item</dt>
              <dd>{selectedItemName}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd className="pt-amount">
                <strong>Rs. {reviewData.amountRs.toLocaleString('en-PK')}</strong>
              </dd>
            </div>
            <div>
              <dt>Purchase Date</dt>
              <dd className="pt-amount">{reviewData.purchaseDate}</dd>
            </div>
            {reviewData.notes && (
              <div>
                <dt>Notes</dt>
                <dd>{reviewData.notes}</dd>
              </div>
            )}
            <div className="review-summary-highlight">
              <dt>Remaining Credit After Save</dt>
              <dd className="pt-amount">
                Rs. {(availableCreditRs - reviewData.amountRs).toLocaleString('en-PK')}
              </dd>
            </div>
          </dl>
        )}
      </ConfirmDialog>
    </>
  );
}