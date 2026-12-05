const flag = process.env.NEXT_PUBLIC_DEV_AUTH_BYPASS;

/**
 * Local-dev bypass (mock gardener + mock plants, NOTHING is written to Supabase).
 * Opt-in only: set NEXT_PUBLIC_DEV_AUTH_BYPASS=true. It never turns itself on
 * (a missing/placeholder key used to enable it silently, which made signups and
 * plants look like they were "not saving"), and never runs in production.
 */
export const isDevAuthBypass =
  process.env.NODE_ENV !== "production" && flag === "true";
