import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return true;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${cronSecret}`;
  const actualBuf = Buffer.from(authHeader);
  const expectedBuf = Buffer.from(expected);

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

async function pingSupabase(request: NextRequest) {
  if (!isAuthorized(request)) {
    return {
      status: 401,
      body: { ok: false, error: "Unauthorized" },
    };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return {
      status: 500,
      body: {
        ok: false,
        error: "Supabase environment variables are not configured",
      },
    };
  }

  const startedAt = Date.now();
  const timestamp = new Date().toISOString();

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Lightweight HEAD SELECT hits PostgreSQL (evaluating RLS) without reading user rows,
    // which counts as real database activity and prevents Supabase Free Tier auto-pausing.
    const { error } = await supabase
      .from("cards")
      .select("french_word", { count: "exact", head: true })
      .limit(1);

    const latencyMs = Date.now() - startedAt;

    if (error) {
      return {
        status: 503,
        body: {
          ok: false,
          error: error.message,
          latencyMs,
          timestamp,
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        status: "alive",
        latencyMs,
        timestamp,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach Supabase";
    return {
      status: 503,
      body: {
        ok: false,
        error: message,
        latencyMs: Date.now() - startedAt,
        timestamp,
      },
    };
  }
}

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function GET(request: NextRequest) {
  const result = await pingSupabase(request);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: NO_STORE_HEADERS,
  });
}

export async function HEAD(request: NextRequest) {
  const result = await pingSupabase(request);
  return new NextResponse(null, {
    status: result.status,
    headers: NO_STORE_HEADERS,
  });
}
