import "server-only";

const OIDC_CONTEXT = Symbol.for("@vercel/request-context");

type RequestContext = {
  headers?: Record<string, string | undefined>;
  [key: string]: unknown;
};

type ContextHolder = {
  get: () => RequestContext;
};

/**
 * The AI SDK gateway provider reads the OIDC token via `getVercelOidcToken()`,
 * which looks at Vercel's request-context headers, then `VERCEL_OIDC_TOKEN`.
 * Next.js App Router request headers are not always copied into that context,
 * so seed it for the duration of a Gateway call.
 */
export async function bindOidcHeader<T>(
  token: string,
  run: () => Promise<T>,
): Promise<T> {
  const trimmed = token.trim();
  if (!trimmed) return run();

  const g = globalThis as unknown as Record<symbol, ContextHolder | undefined>;
  const previous = g[OIDC_CONTEXT];
  const snapshot = previous?.get?.() ?? {};
  g[OIDC_CONTEXT] = {
    get: () => ({
      ...snapshot,
      headers: {
        ...snapshot.headers,
        "x-vercel-oidc-token": trimmed,
      },
    }),
  };
  try {
    return await run();
  } finally {
    if (previous) g[OIDC_CONTEXT] = previous;
    else delete g[OIDC_CONTEXT];
  }
}
