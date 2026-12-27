import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const entries = await prisma.vaultEntry.findMany({
    where: { userId: session.userId },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ entries });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { encryptedData, iv } = await req.json();
  if (!encryptedData || !iv) {
    return NextResponse.json({ error: "Missing encrypted payload" }, { status: 400 });
  }

  const entry = await prisma.vaultEntry.create({
    data: { userId: session.userId, encryptedData, iv },
  });

  return NextResponse.json({ entry });
}
