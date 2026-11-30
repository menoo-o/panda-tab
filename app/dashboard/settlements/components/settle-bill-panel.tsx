// 'use client';

// import { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { CheckCircle2, AlertCircle } from 'lucide-react';
// import { ConfirmDialog } from '@/components/shared/confirm-dialog';
// import {
//   settleBillSchema,
//   type SettleBillInput,
// } from '../schemas/settlement-schema';
// import { settleBillAction } from '../actions';

// interface SettleBillPanelProps {
//   outstandingRs: number;
//   walletBalanceRs: number;
//   canSettle: boolean;
// }

// export function SettleBillPanel({
//   outstandingRs,
//   walletBalanceRs,
//   canSettle,
// }: SettleBillPanelProps) {
//   const [reviewData, setReviewData] = useState<SettleBillInput | null>(null);
//   const [serverError, setServerError] = useState<string | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const {
//     register,
//     handleSubmit,
//     reset,
//     formState: { errors },
//   } = useForm<SettleBillInput>({
//     resolver: zodResolver(settleBillSchema),
//     defaultValues: { notes: '' },
//   });

//   const shortfallRs = Math.max(0, outstandingRs - walletBalanceRs);
//   const excessAfterSettlementRs = Math.max(0, walletBalanceRs - outstandingRs);

//   const onReview = (values: SettleBillInput) => {
//     setServerError(null);
//     setReviewData(values);
//   };

//   const onConfirmSettle = async () => {
//     if (!reviewData) return;
//     setIsSubmitting(true);
//     setServerError(null);

//     const res = await settleBillAction(reviewData);
//     setIsSubmitting(false);

//     if (!res.success) {
//       setReviewData(null);
//       setServerError(res.error ?? 'Settlement failed.');
//       return;
//     }

//     reset();
//     setReviewData(null);
//   };

//   return (
//     <div className="card stack">
//       <div className="settlement-status-summary">
//         <div>
//           <span>Foodpanda Outstanding Bill</span>
//           <h2>Rs. {outstandingRs.toLocaleString()}</h2>
//         </div>
//         <div>
//           <span>Money Bank Balance</span>
//           <h2>Rs. {walletBalanceRs.toLocaleString()}</h2>
//         </div>
//       </div>

//       {serverError && (
//         <div role="alert" className="form-error-banner">
//           {serverError}
//         </div>
//       )}

//       {outstandingRs === 0 ? (
//         <p className="status-message">
//           <CheckCircle2 size={16} /> No outstanding Foodpanda bill to settle right now.
//         </p>
//       ) : !canSettle ? (
//         <p className="status-message">
//           <AlertCircle size={16} /> Settlement blocked — partial settlements are not permitted. You need{' '}
//           <strong>Rs. {shortfallRs.toLocaleString()}</strong> more in Money Bank.
//         </p>
//       ) : (
//         <form onSubmit={handleSubmit(onReview)} noValidate className="form-stack">
//           <div className="form-field">
//             <label htmlFor="notes">Settlement Notes (Optional)</label>
//             <input
//               id="notes"
//               type="text"
//               placeholder="e.g. November Foodpanda Postpaid full settlement"
//               {...register('notes')}
//             />
//             {errors.notes && <p className="field-error">{errors.notes.message}</p>}
//           </div>

//           <div className="form-actions">
//             <button type="submit" className="btn-primary">
//               Review Full-Bill Settlement (Rs. {outstandingRs.toLocaleString()})
//             </button>
//           </div>
//         </form>
//       )}

//       <ConfirmDialog
//         isOpen={Boolean(reviewData)}
//         title="Confirm Full-Bill Settlement"
//         description="This will deduct the full outstanding bill from Money Bank and clear your Postpaid balance."
//         confirmLabel="Confirm & Settle Bill"
//         cancelLabel="Cancel"
//         isSubmitting={isSubmitting}
//         onConfirm={onConfirmSettle}
//         onCancel={() => setReviewData(null)}
//       >
//         {reviewData && (
//           <dl className="review-summary">
//             <div>
//               <dt>Exact Deduction from Money Bank</dt>
//               <dd>
//                 <strong>Rs. {outstandingRs.toLocaleString()}</strong>
//               </dd>
//             </div>
//             <div>
//               <dt>Remaining Money Bank Balance (Excess Retained)</dt>
//               <dd>Rs. {excessAfterSettlementRs.toLocaleString()}</dd>
//             </div>
//             <div>
//               <dt>Postpaid Outstanding After Settlement</dt>
//               <dd>Rs. 0</dd>
//             </div>
//             {reviewData.notes && (
//               <div>
//                 <dt>Notes</dt>
//                 <dd>{reviewData.notes}</dd>
//               </div>
//             )}
//           </dl>
//         )}
//       </ConfirmDialog>
//     </div>
//   );
// }