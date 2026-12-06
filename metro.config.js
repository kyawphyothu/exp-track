const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);
// Drizzle migrations are imported as raw SQL strings.
config.resolver.sourceExts.push("sql");

module.exports = withNativewind(config, { inlineRem: 16 });
