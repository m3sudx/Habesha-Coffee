import { getValidated } from "../../middleware/validate.js";
import { getSalesOverview } from "./admin-stats.service.js";
export const salesOverviewHandler = async (_req, res) => {
    const query = getValidated(res, "query");
    const data = await getSalesOverview(query);
    res.status(200).json({ success: true, data });
};
