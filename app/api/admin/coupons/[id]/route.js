import prisma from "@/app/lib/prisma";
import { getAdminFromRequest } from "@/app/lib/auth";

export async function DELETE(req, context) {
  try {
    if (!getAdminFromRequest(req)) {
      return Response.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { params } = context;
    const { id } = await params; // ✅ Next.js 16 fix

    const couponId = parseInt(id, 10);

    // 1️⃣ delete all redemptions first (FK safe)
    await prisma.couponRedemption.deleteMany({
      where: { couponId },
    });

    // 2️⃣ delete coupon (same idea as driver reject)
    await prisma.coupon.delete({
      where: { id: couponId },
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error("DELETE COUPON ERROR:", err);
    return Response.json(
      { error: "Failed to delete coupon" },
      { status: 500 }
    );
  }
}
