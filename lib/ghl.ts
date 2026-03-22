import axios from "axios";

const GHL_BASE = "https://services.leadconnectorhq.com";

const ghlClient = axios.create({
  baseURL: GHL_BASE,
  headers: {
    Authorization: `Bearer ${process.env.GHL_API_KEY}`,
    "Content-Type": "application/json",
    Version: "2021-07-28",
  },
});

export interface GHLContact {
  id?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  locationId: string;
  tags?: string[];
}

export interface GHLSlot {
  startTime: string;
  endTime: string;
  slots: string[];
}

export interface GHLAppointment {
  calendarId: string;
  locationId: string;
  contactId: string;
  startTime: string;
  endTime: string;
  title: string;
  notes?: string;
}

export async function createOrUpdateContact(contact: GHLContact) {
  try {
    // Search for existing contact by email
    const search = await ghlClient.get("/contacts/search/duplicate", {
      params: { locationId: contact.locationId, email: contact.email },
    });
    const existing = search.data?.contact;

    if (existing?.id) {
      const res = await ghlClient.put(`/contacts/${existing.id}`, contact);
      return res.data.contact;
    }

    const res = await ghlClient.post("/contacts/", contact);
    return res.data.contact;
  } catch (err: unknown) {
    console.error("GHL contact error:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function getAvailableSlots(
  calendarId: string,
  startDate: string,
  endDate: string,
  timezone = "America/New_York"
) {
  try {
    const res = await ghlClient.get(`/calendars/${calendarId}/free-slots`, {
      params: { startDate, endDate, timezone },
    });
    return res.data?.data?.slots ?? {};
  } catch (err: unknown) {
    console.error("GHL slots error:", err instanceof Error ? err.message : err);
    return {};
  }
}

export async function createAppointment(appointment: GHLAppointment) {
  try {
    const res = await ghlClient.post("/calendars/events/appointments", appointment);
    return res.data;
  } catch (err: unknown) {
    console.error("GHL appointment error:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function getCalendars(locationId: string) {
  try {
    const res = await ghlClient.get("/calendars/", {
      params: { locationId },
    });
    return res.data?.calendars ?? [];
  } catch (err: unknown) {
    console.error("GHL calendars error:", err instanceof Error ? err.message : err);
    return [];
  }
}
