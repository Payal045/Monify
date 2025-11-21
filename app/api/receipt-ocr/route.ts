// app/api/receipt-ocr/route.ts
import { NextResponse } from "next/server";

const OCR_API_KEY = process.env.OCR_SPACE_API_KEY;

function detectCategory(text: string): string | null {
  const lower = text.toLowerCase();

  const rules: Record<string, string[]> = {
    Food: ["restaurant", "cafe", "zomato", "swiggy", "pizza", "burger", "meal"],
    Travel: ["uber", "ola", "fuel", "petrol", "diesel", "bus", "train", "flight"],
    Shopping: ["amazon", "flipkart", "store", "mall", "fashion"],
    Bills: ["electricity", "wifi", "internet", "water bill", "dth"],
    Entertainment: ["movie", "cinema", "bookmyshow"],
    Health: ["pharmacy", "medical", "hospital", "clinic"],
  };

  for (const [category, keys] of Object.entries(rules)) {
    if (keys.some((k) => lower.includes(k))) return category;
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Convert file to Blob for OCR API
    const arrayBuffer = await file.arrayBuffer();
    const blob = new Blob([arrayBuffer], { type: file.type });

    // OCR.space requires API key inside FormData (not headers)
    const fd = new FormData();
    fd.append("apikey", OCR_API_KEY!);
    fd.append("OCREngine", "2");
    fd.append("scale", "true");
    fd.append("file", blob, file.name);

    const ocrRes = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      body: fd,
    });

    const data = await ocrRes.json();
    const text = data?.ParsedResults?.[0]?.ParsedText || "";

    if (!text) {
      return NextResponse.json({ error: "OCR failed" }, { status: 500 });
    }

    // Extract data
    const amountMatch = text.match(/\b\d+(\.\d{1,2})?\b/);
    const amount = amountMatch ? Number(amountMatch[0]) : null;

    const dateMatch = text.match(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/);
    const date = dateMatch ? dateMatch[0] : null;

    const merchant = text.split("\n").map((l:any) => l.trim()).filter(Boolean)[0] || null;

    const category = detectCategory(text);

    return NextResponse.json({
      rawText: text,
      amount,
      date,
      merchant,
      category,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
