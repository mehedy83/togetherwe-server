import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { createAuthMiddleware, APIError } from "better-auth/api";

import { db, client } from "./db.js";

// Social login (assignment: Google OR GitHub). A provider is only
// registered when both of its env vars are set, so the server still
// boots before the OAuth app is created. See .env.example.
const socialProviders = {};

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  socialProviders.github = {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  secret: process.env.BETTER_AUTH_SECRET,

  baseURL: process.env.BETTER_AUTH_URL,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  socialProviders,

  account: {
    // Client (Vercel) and server (Render) are different sites, and
    // browsers increasingly block the cross-site state cookie, which
    // surfaced as ?error=state_mismatch after Google/GitHub login.
    // State is still stored in the database and matched against the
    // OAuth callback parameter; only the cookie re-check is skipped.
    storeStateStrategy: "database",
    skipStateCookieCheck: true,
  },

  // FRONTEND_URL may hold several comma-separated origins (deployed
  // client + localhost). BetterAuth needs each origin separately.
  trustedOrigins: (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  advanced: {
    // Client (Vercel) and server (Render) are different sites, so the
    // session cookie must be SameSite=None + Secure or the browser
    // will not send it back after social login.
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },

  hooks: {
    // Assignment password rule, enforced server-side on registration:
    // at least 6 characters, one uppercase and one lowercase letter.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const password = ctx.body?.password;

      if (
        typeof password !== "string" ||
        password.length < 6 ||
        !/[A-Z]/.test(password) ||
        !/[a-z]/.test(password)
      ) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Password must be at least 6 characters and include an uppercase and a lowercase letter",
        });
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        // Keep the token small, but include the email: the private
        // event APIs identify the user (and event owner) by email.
        definePayload: ({ user }) => ({
          email: user.email,
          name: user.name,
          image: user.image,
        }),
      },
    }),
  ],
});
