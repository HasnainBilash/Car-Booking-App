// This file exists ONLY to activate the dynamic [id] segment.
// Without it, Next.js does NOT register nested routes like /approve, /block, etc.
import { getAdminFromRequest } from "@/app/lib/auth";

export async function GET(req, { params }) {
  if (!getAdminFromRequest(req)) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  return Response.json({
    message: "Driver ID route active",
    id: params.id
  });
}
