import prisma from "@/app/lib/prisma";
import { getAdminFromRequest } from "@/app/lib/auth";

export async function PATCH(req, context) {
  try {
    if (!getAdminFromRequest(req)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { params } = context;
    const { id } = await params;

    const driverId = parseInt(id, 10);

    await prisma.driver.delete({
      where: { id: driverId },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("REJECT DRIVER ERROR:", err);
    return Response.json(
      { error: "Failed to reject driver" },
      { status: 500 }
    );
  }
}
