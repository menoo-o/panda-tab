// ── Auth ──────────────────────────────────────────────────────
export type LoginState = {
  error: string | null;
  issues: Record<string, string[]>;
};
