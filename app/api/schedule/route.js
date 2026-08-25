import { NextResponse } from "next/server";
import prisma from "../../lib/prisma";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = decoded.id;

    const { pickupTime, customTime, pickupLocation, dropoffLocation } = await req.json();

    if (!pickupLocation || !dropoffLocation) {
      return NextResponse.json(
        { error: "Pickup and dropoff are required" },
        { status: 400 }
      );
    }

    // Save ride with userId
    const savedSchedule = await prisma.scheduledRide.create({
      data: {
        pickupTime,
        customTime: customTime || null,
        pickupLocation,
        dropoffLocation,
        userId,
      },
    });

    return NextResponse.json({ success: true, data: savedSchedule }, { status: 201 });
  } catch (err) {
    console.error("ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const decoded = getUserFromRequest(req);
    if (!decoded) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const userId = decoded.id;

    const rides = await prisma.scheduledRide.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ trips: rides });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
