// app/api/register/route.ts
import { NextResponse } from "next/server";
import clientPromise from "../../../lib/mongodb";
import { hashPassword } from "../../../lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, password } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db("monify"); // db name
  const users = db.collection("users");

  const existing = await users.findOne({ email: email.toLowerCase() });
  if (existing) {
    return NextResponse.json({ error: "User already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);

  const newUser = {
    name,
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date(),
  };

  const result = await users.insertOne(newUser);
  // avoid returning password hash
  return NextResponse.json({ ok: true, userId: result.insertedId });
}
