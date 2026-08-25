import { notifyUser } from "@/app/lib/notify";
import { getAdminFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  try {
    if (!getAdminFromRequest(req)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { userId, message } = await req.json();

    if (!userId || !message) {
      return Response.json(
        { error: "userId and message required" },
        { status: 400 }
      );
    }

    await notifyUser(userId, message);

    return Response.json({ success: true });
  } catch (err) {
    console.error("NOTIFICATION ERROR:", err);
    return Response.json(
      { error: "Failed to send notification" },
      { status: 500 }
    );
  }
}
