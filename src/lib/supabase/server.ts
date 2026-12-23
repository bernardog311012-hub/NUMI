import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { randomUUID } from "node:crypto";
import { getSupabaseEnv } from "./config";

const profiledTables = new Set([
  "profiles", "transactions", "goals", "goal_contributions", "categories",
  "learning_modules", "learning_lessons", "user_lesson_progress", "badges",
]);

type ProfileScope =
  | "layout" | "dashboard" | "dinheiro" | "metas" | "evolucao"
  | "aprender" | "licao" | "perfil" | "profile-summary" | "other";

// A render-local identifier groups parallel fetches without recording user data.
const getRenderTrace = cache(() => randomUUID());

async function measureFetch(
  scope: ProfileScope,
  trace: string,
  input: RequestInfo | URL,
  init?: RequestInit
) {
  const url = new URL(input instanceof Request ? input.url : String(input));
  const lastSegment = url.pathname.split("/").at(-1) ?? "";
  const label = url.pathname.startsWith("/rest/v1/") && profiledTables.has(lastSegment)
    ? lastSegment
    : url.pathname.startsWith("/auth/v1/") ? "auth" : "other";
  const start = performance.now();
  const startMs = Math.round(performance.timeOrigin + start);
  const method = init?.method ?? (input instanceof Request ? input.method : "GET");
  try {
    const response = await fetch(input, init);
    const headersMs = Math.round(performance.now() - start);
    const report = (bodyMs: number | "error") => {
      console.info(`[numi-perf] trace=${trace} scope=${scope} ${method} ${label} status=${response.status} start_ms=${startMs} headers_ms=${headersMs} total_ms=${bodyMs}`);
    };
    if (response.body) {
      // Profiling only. Drain a clone without inspecting or retaining its content.
      const reader = response.clone().body!.getReader();
      void (async () => {
        try {
          while (!(await reader.read()).done) {}
          report(Math.round(performance.now() - start));
        } catch {
          report("error");
        }
      })();
    } else {
      report(headersMs);
    }
    return response;
  } catch (error) {
    console.info(`[numi-perf] trace=${trace} scope=${scope} ${method} ${label} status=error start_ms=${startMs} headers_ms=0 total_ms=${Math.round(performance.now() - start)}`);
    throw error;
  }
}

export async function createClient(scope: ProfileScope = "other") {
  const { url, anonKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    ...(process.env.NUMI_PROFILE_REQUESTS === "1"
      ? { global: { fetch: measureFetch.bind(null, scope, getRenderTrace()) } }
      : {}),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component — session refresh happens in middleware.
        }
      },
    },
  });
}
