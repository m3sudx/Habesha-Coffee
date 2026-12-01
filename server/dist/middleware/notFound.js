import { AppError } from "../utils/error.js";
const notFound = (req, _res, next) => {
    next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
};
export default notFound;
