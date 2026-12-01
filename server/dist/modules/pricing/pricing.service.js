import { pool } from "../../config/db.js";
import { AppError } from "../../utils/error.js";
export function calculateDiscountCents(discount, subtotalCents) {
    const raw = discount.type === "percent"
        ? Math.floor((subtotalCents * discount.value) / 100)
        : discount.value;
    return Math.min(raw, subtotalCents);
}
export function calculateTotals(subtotalCents, discount) {
    const discountCents = discount ? calculateDiscountCents(discount, subtotalCents) : 0;
    return {
        subtotalCents,
        discountCents,
        totalCents: subtotalCents - discountCents,
    };
}
export async function findValidDiscount(code) {
    const { rows } = await pool.query(`SELECT id, code, type, value
     FROM discount_codes
     WHERE code = $1
       AND is_active = true
       AND (expires_at IS NULL OR expires_at > now())
       AND (usage_limit IS NULL OR times_used < usage_limit)`, [code]);
    const discount = rows[0];
    if (!discount) {
        throw new AppError("Invalid or expired discount code", 400);
    }
    return discount;
}
