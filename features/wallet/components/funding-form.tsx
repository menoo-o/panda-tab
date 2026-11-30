'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  createFundingSchema,
  type CreateFundingInput,
} from '../schemas/funding-schema';
import { recordFundingAction } from '../actions';

export function FundingForm({ currentWalletRs }: { currentWalletRs: number }) {
  const router = useRouter();
  const [reviewData, setReviewData] = useState<CreateFundingInput | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFundingInput>({
    resolver: zodResolver(createFundingSchema),
    defaultValues: {
      source: 'HDM',
      notes: '',
    },
  });

  const onReview = (values: CreateFundingInput) => {
    setServerError(null);
    setReviewData(values);
  };

  const onConfirmSave = async () => {
    if (!reviewData) return;
    setIsSubmitting(true);
    setServerError(null);

    const res = await recordFundingAction(reviewData);
    setIsSubmitting(false);

    if (!res.success) {
      setReviewData(null);
      setServerError(res.error ?? 'Could not record funding batch.');
      return;
    }

    setReviewData(null);
    router.push('/dashboard/wallet');
  };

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
            <div className="form-label-row">
              <label htmlFor="amountRs">Batch Amount (Rs.) *</label>
              <span className="form-hint pt-amount">
                Current: Rs. {currentWalletRs.toLocaleString('en-PK')}
              </span>
            </div>
            <input
              id="amountRs"
              type="number"
              step="1"
              min="1"
              placeholder="e.g. 5000"
              className="pt-amount"
              aria-invalid={Boolean(errors.amountRs)}
              {...register('amountRs', { valueAsNumber: true })}
            />
            {errors.amountRs && <p className="field-error">{errors.amountRs.message}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="source">Funding Source *</label>
            <input
              id="source"
              type="text"
              aria-invalid={Boolean(errors.source)}
              {...register('source')}
            />
            {errors.source && <p className="field-error">{errors.source.message}</p>}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="notes">Notes (Optional)</label>
          <textarea
            id="notes"
            rows={3}
            placeholder="e.g. Batch 1 for November Foodpanda bill"
            {...register('notes')}
          />
          {errors.notes && <p className="field-error">{errors.notes.message}</p>}
        </div>

        <div className="form-actions">
          <button type="submit" className="pt-btn pt-btn-primary">
            Review Funding Batch
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={Boolean(reviewData)}
        title="Review HDM Funding Batch"
        description="Confirm this incoming deposit into the Money Bank."
        confirmLabel="Confirm & Save Deposit"
        cancelLabel="Edit Details"
        isSubmitting={isSubmitting}
        onConfirm={onConfirmSave}
        onCancel={() => setReviewData(null)}
      >
        {reviewData && (
          <dl className="review-summary">
            <div>
              <dt>Deposit Amount</dt>
              <dd className="pt-amount">
                <strong>Rs. {reviewData.amountRs.toLocaleString('en-PK')}</strong>
              </dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{reviewData.source}</dd>
            </div>
            {reviewData.notes && (
              <div>
                <dt>Notes</dt>
                <dd>{reviewData.notes}</dd>
              </div>
            )}
            <div className="review-summary-highlight">
              <dt>New Money Bank Balance After Deposit</dt>
              <dd className="pt-amount">
                Rs. {(currentWalletRs + reviewData.amountRs).toLocaleString('en-PK')}
              </dd>
            </div>
          </dl>
        )}
      </ConfirmDialog>
    </>
  );
}