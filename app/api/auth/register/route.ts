import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createOrUpdateContact } from "@/lib/ghl";

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = await db.user.create({ data: { name, email, password: hashed } });

  if (process.env.GHL_API_KEY && process.env.GHL_LOCATION_ID) {
    const nameParts = (name ?? "").split(" ");
    const ghlContact = await createOrUpdateContact({
      firstName: nameParts[0],
      lastName: nameParts.slice(1).join(" ") || undefined,
      email,
      locationId: process.env.GHL_LOCATION_ID,
      tags: ["client-portal"],
    });
    if (ghlContact?.id) {
      await db.user.update({ where: { id: user.id }, data: { ghlContactId: ghlContact.id } });
    }
  }

  return NextResponse.json({ success: true });
}
