import { AppError } from "../utils/error.js";
export const errorHandler = (err, _req, res, _next) => {
    let statusCode = 500;
    let message = "Internal server error";
    if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
    }
    console.error(err);
    const response = {
        success: false,
        message,
    };
    res.status(statusCode).json(response);
};
