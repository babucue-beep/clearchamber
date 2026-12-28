import { NextResponse } from "next/server";
import { z } from "zod";
import { getCourtLanguage } from "@/lib/indianLanguages";

const TranslateRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(3, "Please analyze a notice before translating.")
    .max(6000, "Please keep the text under 6,000 characters."),
  targetLanguage: z.string().trim().min(1).max(80),
  targetCode: z.string().trim().min(1).max(16),
});

function buildGoogleTranslateUrl(text: string, googleCode: string): string {
  const snippet = text.length > 4200 ? `${text.slice(0, 4200)}...` : text;
  return `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(googleCode)}&text=${encodeURIComponent(snippet)}&op=translate`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = TranslateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid translation request." },
      { status: 400 },
    );
  }

  const { text, targetLanguage, targetCode } = parsed.data;
  const langMeta = getCourtLanguage(targetCode);
  const googleTranslateUrl = buildGoogleTranslateUrl(text, langMeta.googleCode);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        mode: "fallback",
        targetLanguage,
        targetCode,
        dir: langMeta.dir,
        message:
          "Server translation API key (GEMINI_API_KEY) is not configured in this environment. Use the one-click Google Translate link below for instant translation, and always re-verify legal terms with a qualified advocate.",
        googleTranslateUrl,
      },
      { status: 200 },
    );
  }

  const prompt = [
    `Translate the following Indian legal notice summary into ${targetLanguage} (${langMeta.nativeName}).`,
    "Strict legal translation rules:",
    "- Preserve ALL section numbers, Article numbers, CPC Order/Rule references, case numbers, dates, monetary figures, party names, and Act abbreviations EXACTLY unchanged (for example: Sec 482 CrPC, Sec 420 IPC, Sec 318(4) BNS, Article 226, 15/01/2027).",
    "- Keep the tone formal, clear, and accurate for court preparation.",
    "- Return ONLY the translated text with no preamble, notes, or markdown code fences.",
    "",
    text,
  ].join("\n");

  const callGemini = async (model: string) =>
    fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.15 },
        }),
        cache: "no-store",
      },
    );

  try {
    let response = await callGemini("gemini-2.5-flash");
    if (response.status === 404 || response.status === 429) {
      response = await callGemini("gemini-2.0-flash-lite");
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          mode: "fallback",
          targetLanguage,
          targetCode,
          dir: langMeta.dir,
          message:
            "Translation service is temporarily unavailable. Use the one-click Google Translate link below for instant translation.",
          googleTranslateUrl,
        },
        { status: 200 },
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const translatedText =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => (typeof part.text === "string" ? part.text : ""))
        .join("")
        .trim() ?? "";

    if (!translatedText) {
      return NextResponse.json(
        {
          mode: "fallback",
          targetLanguage,
          targetCode,
          dir: langMeta.dir,
          message:
            "No translation text was returned. Use the one-click Google Translate link below instead.",
          googleTranslateUrl,
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      {
        mode: "translated",
        targetLanguage,
        targetCode,
        dir: langMeta.dir,
        translatedText,
        googleTranslateUrl,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        mode: "fallback",
        targetLanguage,
        targetCode,
        dir: langMeta.dir,
        message:
          "Could not reach the translation service. Use the one-click Google Translate link below for instant translation.",
        googleTranslateUrl,
      },
      { status: 200 },
    );
  }
}
