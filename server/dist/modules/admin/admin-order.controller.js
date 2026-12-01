import { getValidated } from "../../middleware/validate.js";
import { getAdminOrder, listAdminOrders, updateOrderStatus, } from "./admin-order.service.js";
export const listAdminOrdersHandler = async (_req, res) => {
    const query = getValidated(res, "query");
    const { items, pagination } = await listAdminOrders(query);
    res.status(200).json({ success: true, data: items, pagination });
};
export const getAdminOrderHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const order = await getAdminOrder(id);
    res.status(200).json({ success: true, data: order });
};
export const updateOrderStatusHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const { status } = getValidated(res);
    const order = await updateOrderStatus(id, status);
    res.status(200).json({ success: true, data: order });
};
