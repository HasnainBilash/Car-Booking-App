import { NextResponse } from "next/server";
import prisma from "@/app/lib/prisma";
import { getUserFromRequest } from "@/app/lib/auth";

export async function POST(req) {
  try {
    const decoded = getUserFromRequest(req);

    if (!decoded) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { licenseNo, vehicleModel, vehiclePlate } = await req.json();

    const existingDriver = await prisma.driver.findUnique({
      where: { userId: decoded.id },
    });

    if (existingDriver) {
      return NextResponse.json(
        { message: "Driver profile already exists" },
        { status: 400 }
      );
    }

    await prisma.driver.create({
      data: {
        userId: decoded.id,
        licenseNo,
        vehicleModel,
        vehiclePlate,
      },
    });

    return NextResponse.json({ message: "Onboarding complete!" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
