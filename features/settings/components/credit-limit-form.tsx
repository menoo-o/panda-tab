//mukhtr/features/settings/components/credit-limit-form.tsx

'use client';

import { useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { updateCreditLimitAction } from '../actions';

export function CreditLimitForm({
  currentLimitRs,
  outstandingRs,
}: {
  currentLimitRs: number;
  outstandingRs: number;
}) {
  const [limitRs, setLimitRs] = useState<string>(String(currentLimitRs));
  const [reviewLimitRs, setReviewLimitRs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = Number(limitRs);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setError('Enter a valid whole number in Rs.');
      return;
    }
    if (parsed < outstandingRs) {
      setError(`Limit cannot be lower than current outstanding balance (Rs. ${outstandingRs.toLocaleString()}).`);
      return;
    }
    setReviewLimitRs(parsed);
  };

  const handleConfirm = async () => {
    if (reviewLimitRs === null) return;
    setIsSubmitting(true);
    const res = await updateCreditLimitAction(reviewLimitRs);
    setIsSubmitting(false);

    if (!res.success) {
      setReviewLimitRs(null);
      setError(res.error ?? 'Failed to update credit limit.');
      return;
    }

    setReviewLimitRs(null);
  };

  return (
    <div className="card stack">
      <h3>Foodpanda Postpaid Credit Limit</h3>
      <p>
        Current Limit: <strong>Rs. {currentLimitRs.toLocaleString()}</strong> | Current Outstanding:{' '}
        <strong>Rs. {outstandingRs.toLocaleString()}</strong>
      </p>

      <form onSubmit={handleReview} className="form-inline">
        <input
          type="number"
          step="1"
          min={Math.max(1, outstandingRs)}
          value={limitRs}
          onChange={(e) => setLimitRs(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          Review New Limit
        </button>
      </form>
      {error && <p className="field-error">{error}</p>}

      <ConfirmDialog
        isOpen={reviewLimitRs !== null}
        title="Confirm Credit Limit Change"
        description={
          reviewLimitRs !== null
            ? `Change Foodpanda Postpaid credit limit from Rs. ${currentLimitRs.toLocaleString()} to Rs. ${reviewLimitRs.toLocaleString()}?`
            : ''
        }
        confirmLabel="Confirm & Update Limit"
        isSubmitting={isSubmitting}
        onConfirm={handleConfirm}
        onCancel={() => setReviewLimitRs(null)}
      />
    </div>
  );
}