import { getValidated } from "../../middleware/validate.js";
import { createProduct, createVariant, getAdminProduct, listAdminProducts, updateProduct, updateVariant, } from "./admin-product.service.js";
export const listProductsHandler = async (_req, res) => {
    const query = getValidated(res, "query");
    const { items, pagination } = await listAdminProducts(query);
    res.status(200).json({ success: true, data: items, pagination });
};
export const getProductHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const product = await getAdminProduct(id);
    res.status(200).json({ success: true, data: product });
};
export const createProductHandler = async (_req, res) => {
    const input = getValidated(res);
    const product = await createProduct(input);
    res.status(201).json({ success: true, data: product });
};
export const updateProductHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const input = getValidated(res);
    const product = await updateProduct(id, input);
    res.status(200).json({ success: true, data: product });
};
// Variant writes return the whole product, so a UI can refresh in one step.
export const createVariantHandler = async (_req, res) => {
    const { id } = getValidated(res, "params");
    const input = getValidated(res);
    const product = await createVariant(id, input);
    res.status(201).json({ success: true, data: product });
};
export const updateVariantHandler = async (_req, res) => {
    const { id, variantId } = getValidated(res, "params");
    const input = getValidated(res);
    const product = await updateVariant(id, variantId, input);
    res.status(200).json({ success: true, data: product });
};
