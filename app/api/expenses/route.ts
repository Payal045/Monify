// app/api/expenses/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { getDb } from "../../../lib/mongodb";
import { ObjectId } from "mongodb";

type ExpenseDoc = {
  _id: any;
  userId: string;
  title: string;
  amount: number;
  category: string;
  categoryId?: any | null;
  date: string;
  notes?: string;
  kind: "expense" | "income";
  createdAt: string;
};

/* -------------------------------------------------------------------------- */
/*                               CREATE EXPENSE/INCOME                        */
/* -------------------------------------------------------------------------- */
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const body = await req.json();

    const title = String(body.title || "").trim();
    const amount = Number(body.amount);
    const kind = body.kind === "income" ? "income" : "expense";

    // For incomes we force category to empty string
    const category =
      kind === "income"
        ? ""
        : String(body.category ?? body.cat ?? "uncategorized").trim();

    const date = body.date
      ? new Date(body.date).toISOString()
      : new Date().toISOString();

    const notes = String(body.notes || "").trim();

    if (!title || !Number.isFinite(amount)) {
      return NextResponse.json(
        { error: "Invalid payload: missing title or amount" },
        { status: 400 }
      );
    }

    const db = await getDb();

    // Accept categoryId from client; if provided convert to ObjectId, otherwise null
    let categoryId: any = null;
    if (body.categoryId) {
      try {
        // if it's an ObjectId-like string convert; if it's already an ObjectId, preserve
        if (typeof body.categoryId === "string") {
          // only convert if it's a 24-hex string
          const s = String(body.categoryId);
          if (/^[a-fA-F0-9]{24}$/.test(s)) categoryId = new ObjectId(s);
          else categoryId = null;
        } else {
          // attempt conversion for other types
          categoryId = new ObjectId(String(body.categoryId));
        }
      } catch {
        // invalid id -> ignore and keep null
        categoryId = null;
      }
    }

    const doc: any = {
      userId: session.user.id,
      title,
      amount,
      category,
      categoryId,
      date,
      notes,
      kind,
      createdAt: new Date().toISOString(),
    };

    const res = await db.collection("expenses").insertOne(doc);

    // respond with categoryId as string|null so client can consume easily
    return NextResponse.json(
      {
        _id: res.insertedId.toString(),
        ...doc,
        categoryId: categoryId ? String(categoryId) : null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/expenses error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                                READ ENTRIES (EXPENSES ONLY)               */
/* -------------------------------------------------------------------------- */
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const db = await getDb();
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get("limit") || 100);

    // Return only expenses (exclude incomes from All Entries)
    const items = await db
      .collection("expenses")
      .find({ userId: session.user.id, kind: "expense" })
      .sort({ date: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json(
      items.map((i: ExpenseDoc) => ({
        ...i,
        _id: i._id.toString(),
        categoryId: i.categoryId ? String(i.categoryId) : null,
      }))
    );
  } catch (err) {
    console.error("GET /api/expenses error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                                DELETE ENTRY                                */
/* -------------------------------------------------------------------------- */
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const db = await getDb();

    const result = await db
      .collection("expenses")
      .deleteOne({ _id: new ObjectId(id), userId: session.user.id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Expense not found or unauthorized" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/expenses error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
