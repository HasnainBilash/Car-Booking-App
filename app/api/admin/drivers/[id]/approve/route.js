import prisma from "@/app/lib/prisma";
import { getAdminFromRequest } from "@/app/lib/auth";

export async function PATCH(req, context) {
  try {
    if (!getAdminFromRequest(req)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { params } = context;
    const { id } = await params; // ✅ REQUIRED IN NEXT 16

    const driverId = parseInt(id, 10);

    await prisma.driver.update({
      where: { id: driverId },
      data: { approved: true },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("APPROVE DRIVER ERROR:", err);
    return Response.json(
      { error: "Failed to approve driver" },
      { status: 500 }
    );
  }
}
