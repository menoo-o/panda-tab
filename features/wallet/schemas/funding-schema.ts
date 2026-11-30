import { z } from 'zod';

export const createFundingSchema = z.object({
  amountRs: z
    .number({ error: 'Enter a valid amount in Rs.' })
    .int('Enter whole rupees only (no decimals)')
    .positive('Funding amount must be greater than Rs. 0'),
  source: z.string().trim().min(1, 'Source is required').max(60),
  notes: z.string().trim().max(300, 'Notes must be 300 characters or less').optional(),
});

export type CreateFundingInput = z.infer<typeof createFundingSchema>;
