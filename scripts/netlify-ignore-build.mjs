// Netlify ignore-build hook: skip only production deployments.
const isProduction = process.env.CONTEXT === "production";

// Netlify convention: exit 0 skips the build; exit 1 continues it.
process.exit(isProduction ? 0 : 1);
