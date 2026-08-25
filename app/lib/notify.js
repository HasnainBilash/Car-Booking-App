import prisma from "@/app/lib/prisma";

/**
 * Central notification helper — saves a notification to the database.
 * The client picks it up by polling GET /api/notifications/[userId].
 */
export async function notifyUser(userId, message) {
  if (!userId || !message) return;

  await prisma.notification.create({
    data: {
      userId: Number(userId),
      message,
    },
  });
}
