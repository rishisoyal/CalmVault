import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, authHash, salt } = await req.json();
  if (!email || !authHash || !salt) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ error: "Account already exists" }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: { email: normalizedEmail, authHash, salt },
  });

  await createSession(user.id, user.email);
  return NextResponse.json({ ok: true, email: user.email });
}
