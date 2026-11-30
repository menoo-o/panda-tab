'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  settleBillSchema,
  type SettleBillInput,
} from '@/features/settlements/components/schemas/settlement-schema';
import { settleBillAction } from '../actions';

interface SettleBillPanelProps {
  outstandingRs: number;
  walletBalanceRs: number;
  canSettle: boolean;
}

export function SettleBillPanel({
  outstandingRs,
  walletBalanceRs,
  canSettle,
}: SettleBillPanelProps) {
  const [reviewData, setReviewData] = useState<SettleBillInput | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettleBillInput>({
    resolver: zodResolver(settleBillSchema),
    defaultValues: { notes: '' },
  });

  const shortfallRs = Math.max(0, outstandingRs - walletBalanceRs);
  const excessAfterSettlementRs = Math.max(0, walletBalanceRs - outstandingRs);

  const onReview = (values: SettleBillInput) => {
    setServerError(null);
    setReviewData(values);
  };

  const onConfirmSettle = async () => {
    if (!reviewData) return;
    setIsSubmitting(true);
    setServerError(null);

    const res = await settleBillAction(reviewData);
    setIsSubmitting(false);

    if (!res.success) {
      setReviewData(null);
      setServerError(res.error ?? 'Settlement failed.');
      return;
    }

    reset();
    setReviewData(null);
  };

  return (
    <div className="pt-card settle-panel">
      {/* 3-Box Comparison Grid: Bill vs. Money Bank vs. Net Outcome */}
      <div className="settle-panel-metrics">
        <div className="settle-metric-box">
          <span className="pt-label">Foodpanda Outstanding Bill</span>
          <h2 className="settle-metric-val pt-amount">
            Rs. {outstandingRs.toLocaleString('en-PK')}
          </h2>
        </div>

        <div className="settle-metric-box">
          <span className="pt-label">Money Bank Balance</span>
          <h2 className="settle-metric-val pt-amount">
            Rs. {walletBalanceRs.toLocaleString('en-PK')}
          </h2>
        </div>

        <div className="settle-metric-box is-highlight">
          <span className="pt-label">
            {canSettle || outstandingRs === 0 ? 'Retained Excess After Settle' : 'Funding Shortfall'}
          </span>
          <h2 className="settle-metric-val pt-amount">
            Rs.{' '}
            {(canSettle || outstandingRs === 0
              ? excessAfterSettlementRs
              : shortfallRs
            ).toLocaleString('en-PK')}
          </h2>
        </div>
      </div>

      {serverError && (
        <div role="alert" className="form-error-banner">
          {serverError}
        </div>
      )}

      {outstandingRs === 0 ? (
        <div role="status" className="settle-status-bar is-clear">
          <span className="pt-row">
            <CheckCircle2 size={18} />
            <span>No outstanding Foodpanda bill to settle right now.</span>
          </span>
        </div>
      ) : !canSettle ? (
        <div role="status" className="settle-status-bar is-shortfall">
          <span className="pt-row">
            <AlertCircle size={18} />
            <span>
              Settlement blocked — partial settlements are not permitted. You need{' '}
              <strong className="pt-amount">Rs. {shortfallRs.toLocaleString('en-PK')}</strong> more
              in Money Bank.
            </span>
          </span>
        </div>
      ) : (
        <>
          <div role="status" className="settle-status-bar is-ready">
            <span className="pt-row">
              <CheckCircle2 size={18} className="text-oxblood" />
              <span>
                Full bill covered. Confirm below to clear{' '}
                <strong className="pt-amount">Rs. {outstandingRs.toLocaleString('en-PK')}</strong>{' '}
                from Money Bank.
              </span>
            </span>
          </div>

          <form onSubmit={handleSubmit(onReview)} noValidate className="form-stack">
            <div className="form-field">
              <label htmlFor="notes">Settlement Notes (Optional)</label>
              <input
                id="notes"
                type="text"
                placeholder="e.g. November Foodpanda Postpaid full settlement"
                aria-invalid={Boolean(errors.notes)}
                {...register('notes')}
              />
              {errors.notes && <p className="field-error">{errors.notes.message}</p>}
            </div>

            <div className="form-actions">
              <button type="submit" className="pt-btn pt-btn-primary pt-amount">
                Review Full-Bill Settlement (Rs. {outstandingRs.toLocaleString('en-PK')})
              </button>
            </div>
          </form>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(reviewData)}
        title="Confirm Full-Bill Settlement"
        description="This will deduct the full outstanding bill from Money Bank and clear your Postpaid balance."
        confirmLabel="Confirm & Settle Bill"
        cancelLabel="Cancel"
        isSubmitting={isSubmitting}
        onConfirm={onConfirmSettle}
        onCancel={() => setReviewData(null)}
      >
        {reviewData && (
          <dl className="review-summary">
            <div>
              <dt>Exact Deduction from Money Bank</dt>
              <dd className="pt-amount">
                <strong>Rs. {outstandingRs.toLocaleString('en-PK')}</strong>
              </dd>
            </div>
            <div>
              <dt>Remaining Money Bank Balance (Excess Retained)</dt>
              <dd className="pt-amount">
                Rs. {excessAfterSettlementRs.toLocaleString('en-PK')}
              </dd>
            </div>
            <div>
              <dt>Postpaid Outstanding After Settlement</dt>
              <dd className="pt-amount">Rs. 0</dd>
            </div>
            {reviewData.notes && (
              <div>
                <dt>Notes</dt>
                <dd>{reviewData.notes}</dd>
              </div>
            )}
          </dl>
        )}
      </ConfirmDialog>
    </div>
  );
}