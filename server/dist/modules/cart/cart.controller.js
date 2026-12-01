import { getValidated } from "../../middleware/validate.js";
import { AppError } from "../../utils/error.js";
import { getCartOwner, readSessionId } from "./cart.owner.js";
import { addItem, getCart, mergeGuestCart, removeItem, setItemQuantity, } from "./cart.service.js";
export const getCartHandler = async (req, res) => {
    const cart = await getCart(getCartOwner(req));
    res.status(200).json({ success: true, data: cart });
};
export const addItemHandler = async (req, res) => {
    const { variantId, quantity } = getValidated(res);
    const cart = await addItem(getCartOwner(req), variantId, quantity);
    res.status(200).json({ success: true, data: cart });
};
export const updateItemHandler = async (req, res) => {
    const { variantId } = getValidated(res, "params");
    const { quantity } = getValidated(res);
    const cart = await setItemQuantity(getCartOwner(req), variantId, quantity);
    res.status(200).json({ success: true, data: cart });
};
export const removeItemHandler = async (req, res) => {
    const { variantId } = getValidated(res, "params");
    const cart = await removeItem(getCartOwner(req), variantId);
    res.status(200).json({ success: true, data: cart });
};
// Runs after login (requireAuth). The guest cart id comes from the X-Cart-Session header.
export const mergeCartHandler = async (req, res) => {
    const sessionId = readSessionId(req);
    if (!sessionId) {
        throw new AppError("A valid X-Cart-Session header is required", 400);
    }
    const cart = await mergeGuestCart(req.user.id, sessionId);
    res.status(200).json({ success: true, data: cart });
};
