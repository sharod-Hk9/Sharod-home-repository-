import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAppointment, getAvailableSlots } from "@/lib/ghl";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { lessonType, preferredDate, notes, startTime, endTime } = await req.json();

  if (!lessonType) {
    return NextResponse.json({ error: "Lesson type required" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  let ghlAppointmentId: string | undefined;
  const calendarId = process.env.GHL_CALENDAR_ID;
  const locationId = process.env.GHL_LOCATION_ID;

  if (calendarId && locationId && user.ghlContactId && startTime && endTime) {
    const appt = await createAppointment({
      calendarId,
      locationId,
      contactId: user.ghlContactId,
      startTime,
      endTime,
      title: `${lessonType} Lesson - ${user.name ?? user.email}`,
      notes,
    });
    ghlAppointmentId = appt?.id;
  }

  const lessonRequest = await db.lessonRequest.create({
    data: {
      userId: session.user.id,
      lessonType,
      preferredDate,
      notes,
      status: ghlAppointmentId ? "scheduled" : "pending",
      ghlAppointmentId,
      ghlCalendarId: calendarId,
      scheduledAt: startTime ? new Date(startTime) : undefined,
    },
  });

  return NextResponse.json({ lessonRequest });
}
