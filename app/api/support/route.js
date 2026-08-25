import prisma from "@/app/lib/prisma";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subject, message } = await req.json();

    if (!subject || !message) {
      return Response.json(
        { error: "Subject and message are required" },
        { status: 400 }
      );
    }

    await prisma.supportTicket.create({
      data: {
        subject,
        message,
        userId: decoded.id,
      },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("SUPPORT ERROR:", err);
    return Response.json(
      { error: "Failed to submit support ticket" },
      { status: 500 }
    );
  }
}
