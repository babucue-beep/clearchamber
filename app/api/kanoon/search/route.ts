import { NextRequest, NextResponse } from "next/server";

export interface KanoonPrecedent {
  title: string;
  citation: string;
  court: string;
  date: string;
  snippet: string;
  url: string;
}

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function getSupabaseHeaders(key: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

async function readCache(query: string): Promise<KanoonPrecedent[] | null> {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "") ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!url || !key) return null;

  try {
    const res = await fetch(
      `${url}/rest/v1/kanoon_search_cache?query=eq.${encodeURIComponent(query)}&select=results_json,cached_at`,
      { headers: getSupabaseHeaders(key), cache: "no-store" },
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{
      results_json?: KanoonPrecedent[];
      cached_at?: string;
    }>;
    const row = rows[0];
    if (!row?.cached_at || !Array.isArray(row.results_json)) return null;
    const ageMs = Date.now() - Date.parse(row.cached_at);
    if (Number.isFinite(ageMs) && ageMs < CACHE_TTL_MS) {
      return row.results_json.slice(0, 5);
    }
  } catch {
    return null;
  }
  return null;
}

async function writeCache(query: string, results: KanoonPrecedent[]): Promise<void> {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "") ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!url || !key) return;

  try {
    await fetch(
      `${url}/rest/v1/kanoon_search_cache?on_conflict=query`,
      {
        method: "POST",
        headers: {
          ...getSupabaseHeaders(key),
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          query,
          results_json: results,
          cached_at: new Date().toISOString(),
        }),
        cache: "no-store",
      },
    );
  } catch {
    // Non-fatal cache write error
  }
}

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.trim().slice(0, 240);

  if (query.length < 2) {
    return NextResponse.json(
      { error: "Query parameter `q` must be at least 2 characters." },
      { status: 400 },
    );
  }

  const externalUrl = `https://indiankanoon.org/search/?formInput=${encodeURIComponent(query)}`;

  // 1. Optional FastAPI backend delegation if configured
  const fastapiBase = process.env.CLEARCHAMBER_API_URL?.trim().replace(/\/+$/, "");
  if (fastapiBase) {
    try {
      const upstream = await fetch(
        `${fastapiBase}/api/kanoon/search?q=${encodeURIComponent(query)}`,
        { cache: "no-store" },
      );
      if (upstream.ok) {
        const data = await upstream.json();
        return NextResponse.json(data, { status: 200 });
      }
    } catch {
      // Fall through to local cache/API handling
    }
  }

  // 2. Supabase 7-day cache check
  const cached = await readCache(query);
  if (cached !== null) {
    return NextResponse.json(
      {
        query,
        source: "cache",
        results: cached,
        external_url: externalUrl,
        message: null,
      },
      { status: 200 },
    );
  }

  // 3. Direct Indian Kanoon API fetch
  const token = process.env.INDIANKANOON_API_TOKEN?.trim() ?? "";
  if (!token) {
    return NextResponse.json(
      {
        query,
        source: "fallback",
        results: [],
        external_url: externalUrl,
        message:
          "Live precedent search is ready — add INDIANKANOON_API_TOKEN in Vercel/Render to load top Indian Kanoon judgments directly inside this drawer.",
      },
      { status: 200 },
    );
  }

  try {
    const res = await fetch(
      `https://api.indiankanoon.org/search/?formInput=${encodeURIComponent(query)}&pagenum=0`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    if (res.status === 429) {
      return NextResponse.json(
        {
          query,
          source: "fallback",
          results: [],
          external_url: externalUrl,
          message:
            "Indian Kanoon API rate limit reached. Open the external button below to verify directly on Indian Kanoon.",
        },
        { status: 200 },
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        {
          query,
          source: "fallback",
          results: [],
          external_url: externalUrl,
          message: `Indian Kanoon API returned HTTP ${res.status}. Open the external link below to continue verifying.`,
        },
        { status: 200 },
      );
    }

    const data = (await res.json()) as {
      docs?: Array<{
        tid?: number | string;
        title?: string;
        citation?: string;
        docsource?: string;
        publishdate?: string;
        headline?: string;
      }>;
    };

    const results: KanoonPrecedent[] = (data.docs ?? []).slice(0, 5).map((doc) => ({
      title: stripHtml(String(doc.title ?? "Untitled Judgment")),
      citation: stripHtml(String(doc.citation ?? doc.docsource ?? "Indian Kanoon")),
      court: stripHtml(String(doc.docsource ?? "Court Record")),
      date: stripHtml(String(doc.publishdate ?? "")),
      snippet: stripHtml(String(doc.headline ?? "")),
      url:
        doc.tid !== undefined && doc.tid !== null
          ? `https://indiankanoon.org/doc/${doc.tid}/`
          : externalUrl,
    }));

    await writeCache(query, results);

    return NextResponse.json(
      {
        query,
        source: "live",
        results,
        external_url: externalUrl,
        message: results.length === 0 ? "No matching judgments returned for this query." : null,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        query,
        source: "fallback",
        results: [],
        external_url: externalUrl,
        message:
          "Unable to reach Indian Kanoon API right now. Use the external link below to open the search directly.",
      },
      { status: 200 },
    );
  }
}
