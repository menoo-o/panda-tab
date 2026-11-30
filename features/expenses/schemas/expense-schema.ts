import { z } from 'zod';


export const createExpenseSchema = z.object({
  categoryId: z.uuid('Please select a category'),
  itemId: z.uuid('Please select an item'),
  amountRs: z
    .number('Enter a valid amount in Rs.')
    .int('Enter whole rupees only (no decimals)')
    .positive('Amount must be greater than Rs. 0'),
  purchaseDate: z.iso.date('Select a valid date'),
  notes: z.string().trim().max(300, 'Notes must be 300 characters or less').optional(),
});


export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;