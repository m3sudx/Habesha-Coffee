import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export function signToken(user) {
    const payload = { sub: user.id, role: user.role };
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN,
    });
}
export function verifyToken(token) {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
        throw new Error("Malformed token payload");
    }
    return decoded;
}
