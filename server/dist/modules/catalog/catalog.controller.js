import { getValidated } from "../../middleware/validate.js";
import { getProductBySlug, listCategories, listProducts, } from "./catalog.service.js";
export const getCategories = async (_req, res) => {
    const categories = await listCategories();
    res.status(200).json({ success: true, data: categories });
};
export const getProducts = async (_req, res) => {
    const query = getValidated(res, "query");
    const { items, pagination } = await listProducts(query);
    res.status(200).json({ success: true, data: items, pagination });
};
export const getProduct = async (_req, res) => {
    const { slug } = getValidated(res, "params");
    const product = await getProductBySlug(slug);
    res.status(200).json({ success: true, data: product });
};
