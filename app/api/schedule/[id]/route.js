import { NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getUserFromRequest } from "@/app/lib/auth";

async function getOwnedRide(req, params) {
  const decoded = getUserFromRequest(req);
  if (!decoded) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };

  const { id } = await params;
  const rideId = Number(id);

  const ride = await prisma.scheduledRide.findUnique({ where: { id: rideId } });
  if (!ride) return { error: NextResponse.json({ error: "Trip not found" }, { status: 404 }) };
  if (ride.userId !== decoded.id) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { rideId };
}

export async function PUT(req, { params }) {
  try {
    const { rideId, error } = await getOwnedRide(req, params);
    if (error) return error;

    const { pickupLocation, dropoffLocation } = await req.json();
    if (!pickupLocation || !dropoffLocation) {
      return NextResponse.json(
        { error: "Pickup and dropoff are required" },
        { status: 400 }
      );
    }

    const updated = await prisma.scheduledRide.update({
      where: { id: rideId },
      data: { pickupLocation, dropoffLocation },
    });

    return NextResponse.json({ success: true, trip: updated });
  } catch (err) {
    console.error("UPDATE SCHEDULED RIDE ERROR:", err);
    return NextResponse.json({ error: "Failed to update trip" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { rideId, error } = await getOwnedRide(req, params);
    if (error) return error;

    await prisma.scheduledRide.delete({ where: { id: rideId } });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE SCHEDULED RIDE ERROR:", err);
    return NextResponse.json({ error: "Failed to delete trip" }, { status: 500 });
  }
}
