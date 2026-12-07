// lib/auth.js
import jwt from "jsonwebtoken";

// One signing secret for every admin route. Uses JWT_SECRET, or AUTH_SECRET
// (already set in .env). Never falls back to a guessable string in production:
// a known secret would let anyone forge an admin token.
export const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.AUTH_SECRET ||
  (process.env.NODE_ENV === "production" ? undefined : "dev-only-insecure-secret");

export const ADMIN_COOKIE_NAME = "admin_token";
 
export function verifyToken(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  try {
    return jwt.verify(authHeader.split(" ")[1], JWT_SECRET);
  } catch {
    return null;
  }
}
export function verifyAdminToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export function verifyAdminRequest(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  
  const token = authHeader.split(" ")[1];
  return verifyAdminToken(token);
}