const jwt = require("jsonwebtoken");

function createAuthMiddleware({ jwtSecret = process.env.JWT_SECRET } = {}) {
    return function authMiddleware(req, res, next) {
        const authorization = req.get("authorization") || "";
        const [scheme, token] = authorization.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({
                error: "Authentication token is required"
            });
        }

        if (!jwtSecret || jwtSecret === "replace_this_with_a_long_random_secret") {
            return res.status(500).json({
                error: "Authentication is not configured"
            });
        }

        try {
            const decoded = jwt.verify(token, jwtSecret);

            req.user = {
                userId: decoded.userId,
                role: decoded.role
            };

            return next();
        } catch (error) {
            return res.status(401).json({
                error: "Invalid or expired authentication token"
            });
        }
    };
}

module.exports = { createAuthMiddleware };
