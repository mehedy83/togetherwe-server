import { jwtVerify, createRemoteJWKSet } from "jose";

// Verifies the BetterAuth JWT (client gets it via authClient.token()
// or GET /api/auth/token) and sends it as: Authorization: Bearer <token>
let jwks = null;

const getJWKS = () => {
  if (!process.env.BETTER_AUTH_URL) {
    return null;
  }

  if (!jwks) {
    jwks = createRemoteJWKSet(
      new URL(`${process.env.BETTER_AUTH_URL}/api/auth/jwks`)
    );
  }

  return jwks;
};

const jwtMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    const JWKS = getJWKS();

    if (!JWKS) {
      return res.status(500).json({
        success: false,
        message: "Server auth is not configured",
      });
    }

    const token = authHeader.split(" ")[1];

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: process.env.BETTER_AUTH_URL,
      audience: process.env.BETTER_AUTH_URL,
    });

    if (!payload.email) {
      return res.status(401).json({
        success: false,
        message: "Invalid token: email claim is missing",
      });
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      image: payload.image,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default jwtMiddleware;
