/**
 * Keeps count of what a run spends, so the cost of the daily summaries is a
 * measured number in the run's log and not a guess.
 */
import Anthropic from "@anthropic-ai/sdk";

/** US dollars per million tokens, from Anthropic's price list as read on 2026-12-10. */
const PRICES: Record<string, { input: number; output: number }> = {
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
};

type Usage = {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_read_input_tokens?: number | null;
};

const totals = { calls: 0, input: 0, output: 0, dollars: 0, priced: true };

/** What one response cost in US dollars, or null when the model has no price on file. */
export function costOf(model: string, usage: Usage): number | null {
  const price = PRICES[model];
  if (!price) return null;
  const fresh = usage.input_tokens ?? 0;
  const written = usage.cache_creation_input_tokens ?? 0;
  const read = usage.cache_read_input_tokens ?? 0;
  const output = usage.output_tokens ?? 0;
  // Cache writes cost 1.25 times the input price and cache reads 0.05 times it on these models.
  return ((fresh + written * 1.25 + read * 0.05) * price.input + output * price.output) / 1_000_000;
}

/** Add one model response to the run's total. */
export function recordUsage(model: string, usage: Usage | undefined): void {
  if (!usage) return;
  totals.calls++;
  totals.input += (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
  totals.output += usage.output_tokens ?? 0;
  const cost = costOf(model, usage);
  if (cost === null) totals.priced = false;
  else totals.dollars += cost;
}

/** One line for the end of the run's log. */
export function usageReport(): string {
  if (totals.calls === 0) return "No AI calls were completed, so this run cost nothing.";
  const tokens = `${totals.calls} AI calls, ${totals.input.toLocaleString("en-GB")} tokens read, ${totals.output.toLocaleString("en-GB")} tokens written`;
  return totals.priced
    ? `Cost of this run: about $${totals.dollars.toFixed(2)} (${tokens}).`
    : `Cost of this run: unknown, the model has no price on file (${tokens}).`;
}

/**
 * True when Anthropic refuses the account itself: a wrong key, no permission
 * or no credit left. Trying the next study cannot help, so the run must stop.
 */
export function isAccountProblem(err: unknown): boolean {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) return true;
  if (err instanceof Anthropic.APIError) {
    return err.status === 402 || /credit balance|billing|purchase credits/i.test(err.message);
  }
  return false;
}

/** What to tell the person who reads the log when the account is refused. */
export function accountProblemMessage(err: unknown): string {
  const text = err instanceof Error ? err.message : String(err);
  return /credit balance|billing|purchase credits/i.test(text)
    ? "The Anthropic account has no credit left, so no summaries can be written. Add credit at https://platform.claude.com/spending/billing and the next run will work again."
    : `Anthropic rejected the API key (${text.slice(0, 120)}). Check the ANTHROPIC_API_KEY secret.`;
}
