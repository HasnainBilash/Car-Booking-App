import jwt from "jsonwebtoken";

// Verifies the Bearer token on a request and returns the decoded payload
// ({ id, role, ... }), or null if missing/invalid. Never throws.
export function getUserFromRequest(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7);
  if (!token) return null;

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// Same as getUserFromRequest, but also requires role === "ADMIN".
export function getAdminFromRequest(request) {
  const user = getUserFromRequest(request);
  if (!user || user.role !== "ADMIN") return null;
  return user;
}
