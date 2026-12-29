"""
ClearChamber — Indian Kanoon Live Precedent Search Proxy (FastAPI)
Endpoint: GET /api/kanoon/search?q={query}
Uses Supabase `kanoon_search_cache` (7-day TTL) + `INDIANKANOON_API_TOKEN`.
"""

from __future__ import annotations

import html
import os
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List
from urllib.parse import quote_plus

import httpx
from fastapi import APIRouter, FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

CACHE_TTL = timedelta(days=7)

router = APIRouter(prefix="/api/kanoon", tags=["kanoon"])


def _strip_html(value: str) -> str:
    cleaned = re.sub(r"<[^>]+>", "", value or "")
    return re.sub(r"\s+", " ", html.unescape(cleaned)).strip()


def _supabase_headers(service_key: str) -> Dict[str, str]:
    headers = {
        "apikey": service_key,
        "Content-Type": "application/json",
        "Accept": "application/json",
    }
    if not service_key.startswith("sb_secret_"):
        headers["Authorization"] = f"Bearer {service_key}"
    return headers


async def _read_cache(query: str) -> List[Dict[str, Any]] | None:
    supa_url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    supa_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not supa_url or not supa_key:
        return None

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            res = await client.get(
                f"{supa_url}/rest/v1/kanoon_search_cache",
                params={"query": f"eq.{query}", "select": "results_json,cached_at"},
                headers=_supabase_headers(supa_key),
            )
            if res.status_code != 200:
                return None
            rows = res.json()
            if not rows:
                return None
            row = rows[0]
            cached_at = datetime.fromisoformat(row["cached_at"].replace("Z", "+00:00"))
            if datetime.now(timezone.utc) - cached_at < CACHE_TTL:
                return row.get("results_json") or []
    except Exception:
        return None
    return None


async def _write_cache(query: str, results: List[Dict[str, Any]]) -> None:
    supa_url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    supa_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not supa_url or not supa_key:
        return

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            headers = _supabase_headers(supa_key)
            headers["Prefer"] = "resolution=merge-duplicates"
            await client.post(
                f"{supa_url}/rest/v1/kanoon_search_cache",
                params={"on_conflict": "query"},
                headers=headers,
                json={
                    "query": query,
                    "results_json": results,
                    "cached_at": datetime.now(timezone.utc).isoformat(),
                },
            )
    except Exception:
        pass


@router.get("/search")
async def search_kanoon(q: str = Query(..., min_length=2, max_length=240)) -> Dict[str, Any]:
    query = q.strip()
    external_url = f"https://indiankanoon.org/search/?formInput={quote_plus(query)}"

    cached = await _read_cache(query)
    if cached is not None:
        return {
            "query": query,
            "source": "cache",
            "results": cached[:5],
            "external_url": external_url,
            "message": None,
        }

    api_token = os.environ.get("INDIANKANOON_API_TOKEN", "").strip()
    if not api_token:
        return {
            "query": query,
            "source": "fallback",
            "results": [],
            "external_url": external_url,
            "message": (
                "Live Indian Kanoon search requires INDIANKANOON_API_TOKEN on the server. "
                "Use the external button below to verify precedents directly on Indian Kanoon."
            ),
        }

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            res = await client.post(
                "https://api.indiankanoon.org/search/",
                params={"formInput": query, "pagenum": 0},
                headers={
                    "Authorization": f"Token {api_token}",
                    "Accept": "application/json",
                },
            )

        if res.status_code == 429:
            return {
                "query": query,
                "source": "fallback",
                "results": [],
                "external_url": external_url,
                "message": "Indian Kanoon API rate limit reached. Open the external link below to continue researching.",
            }

        if res.status_code >= 400:
            return {
                "query": query,
                "source": "fallback",
                "results": [],
                "external_url": external_url,
                "message": f"Indian Kanoon API returned HTTP {res.status_code}. Please verify directly on Indian Kanoon.",
            }

        data = res.json()
        raw_docs = data.get("docs") or []
        results: List[Dict[str, Any]] = []

        for doc in raw_docs[:5]:
            tid = doc.get("tid")
            url = (
                f"https://indiankanoon.org/doc/{tid}/"
                if tid is not None
                else external_url
            )
            results.append(
                {
                    "title": _strip_html(str(doc.get("title") or "Untitled Judgment")),
                    "citation": _strip_html(str(doc.get("citation") or doc.get("docsource") or "Indian Kanoon")),
                    "court": _strip_html(str(doc.get("docsource") or "Court Record")),
                    "date": _strip_html(str(doc.get("publishdate") or "")),
                    "snippet": _strip_html(str(doc.get("headline") or "")),
                    "url": url,
                }
            )

        await _write_cache(query, results)
        return {
            "query": query,
            "source": "live",
            "results": results,
            "external_url": external_url,
            "message": None if results else "No matching judgments returned for this query.",
        }
    except Exception as exc:
        return {
            "query": query,
            "source": "fallback",
            "results": [],
            "external_url": external_url,
            "message": f"Unable to reach Indian Kanoon API right now ({exc.__class__.__name__}).",
        }


# Standalone FastAPI app entrypoint for Render deployment (`uvicorn backend.kanoon_proxy:app`)
app = FastAPI(title="ClearChamber Indian Kanoon Search Proxy")
allowed_origins = [
    o.strip()
    for o in os.environ.get(
        "ALLOWED_ORIGINS",
        "https://clearchamber.vercel.app,http://localhost:3000,http://localhost:3001,http://localhost:3002",
    ).split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)
app.include_router(router)


@app.get("/health")
async def health() -> Dict[str, str]:
    return {"status": "ok"}
