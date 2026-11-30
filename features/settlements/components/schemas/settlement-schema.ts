import { z } from 'zod';

export const settleBillSchema = z.object({
  notes: z.string().trim().max(300, 'Notes must be 300 characters or less').optional(),
});

export type SettleBillInput = z.infer<typeof settleBillSchema>;