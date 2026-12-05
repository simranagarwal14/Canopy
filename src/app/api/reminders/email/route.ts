import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const authed = await getAuthUser();
    if (!authed) {
      return NextResponse.json({ error: "Please log in first." }, { status: 401 });
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "Missing RESEND_API_KEY in .env.local." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const to = typeof body?.to === "string" ? body.to.trim() : "";
    const plantName = typeof body?.plantName === "string" ? body.plantName.trim() : "your plant";
    const task = typeof body?.task === "string" ? body.task.trim() : "care check";
    const dueText = typeof body?.dueText === "string" ? body.dueText.trim() : "today";

    if (!to || !to.includes("@")) {
      return NextResponse.json({ error: "Please provide a valid recipient email." }, { status: 400 });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/+$/, "");
    const from = process.env.REMINDER_FROM_EMAIL || "Canopy Garden <onboarding@resend.dev>";

    const { data, error } = await resend.emails.send({
      from,
      to,
      subject: `Canopy Reminder: ${plantName} — ${task} (${dueText})`,
      text: `Hi gardener,\n\nRootly & Canopy remind you that "${plantName}" has a care reminder: ${task} (${dueText}).\n\nOpen your garden: ${siteUrl}/dashboard/care-log`,
    });

    if (error) {
      return NextResponse.json({ error: error.message || "Could not send reminder email." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, id: data?.id });
  } catch {
    return NextResponse.json({ error: "Unexpected error while sending reminder email." }, { status: 500 });
  }
}