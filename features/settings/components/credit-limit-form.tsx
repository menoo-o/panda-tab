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
      setError(
        `Limit cannot be lower than current outstanding balance (Rs. ${outstandingRs.toLocaleString('en-PK')}).`
      );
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
    <div className="pt-card credit-limit-card">
      <div className="credit-limit-header">
        <div>
          <h3>Foodpanda Postpaid Credit Limit</h3>
          <p className="credit-limit-sub">
            Total monthly postpaid cap before new expenses are blocked
          </p>
        </div>

        <div className="credit-limit-pills">
          <span className="credit-meta-pill">
            <span className="pt-label">Current Limit</span>
            <strong className="pt-amount">
              Rs. {currentLimitRs.toLocaleString('en-PK')}
            </strong>
          </span>
          <span className="credit-meta-pill">
            <span className="pt-label">Outstanding</span>
            <strong className="pt-amount">
              Rs. {outstandingRs.toLocaleString('en-PK')}
            </strong>
          </span>
        </div>
      </div>

      <form onSubmit={handleReview} className="form-inline" noValidate>
        <div className="form-field credit-limit-field">
          <label htmlFor="creditLimitInput">New Credit Limit (Rs.)</label>
          <input
            id="creditLimitInput"
            type="number"
            step="1"
            min={Math.max(1, outstandingRs)}
            value={limitRs}
            className="pt-amount"
            aria-invalid={Boolean(error)}
            onChange={(e) => setLimitRs(e.target.value)}
          />
        </div>

        <button type="submit" className="pt-btn pt-btn-primary">
          Review New Limit
        </button>
      </form>

      {error && <p className="field-error">{error}</p>}

      <ConfirmDialog
        isOpen={reviewLimitRs !== null}
        title="Confirm Credit Limit Change"
        description="Verify the updated Foodpanda Postpaid facility cap below."
        confirmLabel="Confirm & Update Limit"
        cancelLabel="Cancel"
        isSubmitting={isSubmitting}
        onConfirm={handleConfirm}
        onCancel={() => setReviewLimitRs(null)}
      >
        {reviewLimitRs !== null && (
          <dl className="review-summary">
            <div>
              <dt>Previous Credit Limit</dt>
              <dd className="pt-amount">
                Rs. {currentLimitRs.toLocaleString('en-PK')}
              </dd>
            </div>
            <div className="review-summary-highlight">
              <dt>New Credit Limit</dt>
              <dd className="pt-amount">
                <strong>Rs. {reviewLimitRs.toLocaleString('en-PK')}</strong>
              </dd>
            </div>
            <div>
              <dt>New Available Credit</dt>
              <dd className="pt-amount">
                Rs. {Math.max(0, reviewLimitRs - outstandingRs).toLocaleString('en-PK')}
              </dd>
            </div>
          </dl>
        )}
      </ConfirmDialog>
    </div>
  );
}