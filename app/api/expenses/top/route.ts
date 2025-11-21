import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { getDb } from "../../../../lib/mongodb";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }
    const db = await getDb();
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get("limit") || 5);

    const items = await db
      .collection("expenses")
      .find({ userId: session.user.id, kind: "expense" })
      .sort({ amount: -1 })
      .limit(limit)
      .toArray();

    return NextResponse.json(items.map((i:any) => ({ ...i, _id: i._id.toString() })));
  } catch (err) {
    console.error("GET /api/expenses/top error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
