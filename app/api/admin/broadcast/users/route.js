import prisma from "@/app/lib/prisma";
import { notifyUser } from "@/app/lib/notify";
import { getAdminFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  try {
    if (!getAdminFromRequest(req)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { message } = await req.json();

    if (!message) {
      return Response.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // 1️⃣ Get all USERS
    const users = await prisma.user.findMany({
      where: { role: "USER" },
      select: { id: true },
    });

    // 2️⃣ Send notification to each user
    for (const user of users) {
      await notifyUser(user.id, message);
    }

    return Response.json({
      success: true,
      sentTo: users.length,
    });
  } catch (err) {
    console.error("ADMIN BROADCAST ERROR:", err);
    return Response.json(
      { error: "Broadcast failed" },
      { status: 500 }
    );
  }
}
