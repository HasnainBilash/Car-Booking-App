import prisma from "@/app/lib/prisma";
import { getUserFromRequest } from "@/app/lib/auth";

export async function PATCH(req) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.notification.updateMany({
      where: {
        userId: decoded.id,
        seen: false,
      },
      data: {
        seen: true,
      },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("MARK SEEN ERROR:", err);
    return Response.json(
      { error: "Failed to mark seen" },
      { status: 500 }
    );
  }
}
