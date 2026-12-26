
const jwt = require("jsonwebtoken");

function interestAuthMiddleware(allowedRoles = []) {
    return (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required. Please log in."
                });
            }

            const token = authHeader.split(" ")[1];

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            if (!decoded.userId || !decoded.role) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid authentication token."
                });
            }

            if (!allowedRoles.includes(decoded.role)) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to access this feature."
                });
            }

            req.user = decoded;

            next();

        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token. Please log in again."
            });
        }
    };
}

module.exports = interestAuthMiddleware;
