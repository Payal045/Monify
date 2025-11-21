import { NextResponse } from "next/server";

// Optional: set this in your .env.local
// OCR_SPACE_API_KEY=your_key_here

export const runtime = "nodejs"; // ensure Node features available

export async function POST(req: Request) {
  try {
    // Parse uploaded file directly from the Request (Next.js built-in)
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Read file bytes
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Optional OCR integration
    const OCR_KEY = process.env.OCR_SPACE_API_KEY;

    // If no OCR key, return fallback
    if (!OCR_KEY) {
      const text =
        "No OCR key provided. Set OCR_SPACE_API_KEY in .env.local to enable OCR.";
      return NextResponse.json({
        extractedText: text,
        title: file.name.replace(/\.[^/.]+$/, ""), // filename (without extension)
        amount: undefined,
      });
    }

    // Prepare form data for OCR.Space
    const form = new FormData();
    form.append("apikey", OCR_KEY);
    form.append("isOverlayRequired", "false");
    form.append("file", new Blob([buffer]), file.name);

    // Send to OCR.Space
    const ocrResp = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      body: form,
    });

    if (!ocrResp.ok) {
      return NextResponse.json(
        { error: "OCR service failed" },
        { status: 500 }
      );
    }

    // Type-safe response structure
    interface OCRResponse {
      ParsedResults?: { ParsedText: string }[];
      OCRExitCode?: number;
      [key: string]: any;
    }

    const json: OCRResponse = await ocrResp.json();

    const parsedText = Array.isArray(json.ParsedResults)
      ? json.ParsedResults.map((r) => r.ParsedText).join("\n")
      : "";

    // Try extracting an amount
    const amtMatch =
      parsedText.match(/₹?\s?([0-9,]+(?:\.[0-9]{1,2})?)/) ||
      parsedText.match(/([0-9,]+(?:\.[0-9]{1,2})?)/);
    const amount = amtMatch
      ? Number(String(amtMatch[1]).replace(/,/g, ""))
      : undefined;

    // Pick the first non-empty line as a possible title
    const firstLine = parsedText
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.length > 3);

    return NextResponse.json({
      extractedText: parsedText || "No readable text detected.",
      title: firstLine || undefined,
      amount: amount || undefined,
    });
  } catch (err) {
    console.error("scan error", err);
    return NextResponse.json(
      { error: "Bill scan failed. Try again later." },
      { status: 500 }
    );
  }
}
