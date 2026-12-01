import { getValidated } from "../../middleware/validate.js";
import { createDiscount, getDiscount, listDiscounts, updateDiscount, } from "./admin-discount.service.js";
export const listDiscountsHandler = async (_req, res) => {
    const query = getValidated(res, "query");
    const { items, pagination } = await listDiscounts(query);
    res.status(200).json({ success: true, data: items, pagination });
};
export const getDiscountHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const discount = await getDiscount(id);
    res.status(200).json({ success: true, data: discount });
};
export const createDiscountHandler = async (_req, res) => {
    const input = getValidated(res);
    const discount = await createDiscount(input);
    res.status(201).json({ success: true, data: discount });
};
export const updateDiscountHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const input = getValidated(res);
    const discount = await updateDiscount(id, input);
    res.status(200).json({ success: true, data: discount });
};
