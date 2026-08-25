import prisma from "@/app/lib/prisma";
import { getAdminFromRequest } from "@/app/lib/auth";

export async function GET(req) {
  try {
    if (!getAdminFromRequest(req)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const drivers = await prisma.driver.findMany({
      include: { user: true },
      orderBy: { id: "asc" }
    });

    return Response.json(drivers);
  } catch (err) {
    console.error("DRIVER LIST ERROR:", err);
    return Response.json({ error: "Failed to load drivers" }, { status: 500 });
  }
}
