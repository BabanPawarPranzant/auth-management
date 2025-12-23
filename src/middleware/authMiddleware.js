//NEW FINAL CODE 


import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
  try {
    // ================================
    // DEV TEST MODE (NO TOKEN)
    // ================================
    const headerUserId = req.headers["x-user-id"];

    if (headerUserId) {
      const id = Number(headerUserId);

      req.user = {
        sub: id,          // <-- IMPORTANT
        user_id: id       // <-- IMPORTANT
      };

      return next();
    }

    // ================================
    // NORMAL JWT AUTH
    // ================================
    let token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authorization token required",
      });
    }

    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "super_secret_key"
    );

    req.user = {
      sub: decoded.sub,
      user_id: decoded.sub,
      email: decoded.email,
      username: decoded.username,
    };

    next();

  } catch (err) {
    console.error("Auth Middleware Error:", err);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
