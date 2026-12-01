export function validate(schema, source = "body") {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: result.error.issues.map((issue) => ({
                    field: issue.path.join(".") || source,
                    message: issue.message,
                })),
            });
            return;
        }
        res.locals.validated = {
            ...res.locals.validated,
            [source]: result.data,
        };
        next();
    };
}
export function getValidated(res, source = "body") {
    return res.locals.validated?.[source];
}
