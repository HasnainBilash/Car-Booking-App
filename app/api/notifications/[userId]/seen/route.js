import prisma from "@/app/lib/prisma";
import { getUserFromRequest } from "@/app/lib/auth";

// Note: the dynamic segment is named [userId] only because Next.js requires
// the same param name as the sibling route.js in the parent folder — here it
// actually holds a notification id (the frontend calls /notifications/{id}/seen).
export async function PATCH(req, context) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId: notificationId } = await context.params;

    const notification = await prisma.notification.findUnique({
      where: { id: Number(notificationId) },
    });

    if (!notification) {
      return Response.json({ error: "Notification not found" }, { status: 404 });
    }

    if (notification.userId !== decoded.id && decoded.role !== "ADMIN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.notification.update({
      where: { id: Number(notificationId) },
      data: { seen: true },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("MARK NOTIFICATION SEEN ERROR:", err);
    return Response.json({ error: "Failed to mark notification seen" }, { status: 500 });
  }
}
