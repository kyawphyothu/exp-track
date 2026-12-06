const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);
// Drizzle migrations are imported as raw SQL strings.
config.resolver.sourceExts.push("sql");

// The Anthropic SDK's ESM build has import cycles Metro evaluates too early; its CommonJS build resolves them lazily.
const defaultResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = defaultResolve ?? context.resolveRequest;
  if (moduleName.startsWith("@anthropic-ai/sdk")) {
    return resolve({ ...context, unstable_conditionNames: ["require", "default"] }, moduleName, platform);
  }
  return resolve(context, moduleName, platform);
};

module.exports = withNativewind(config, { inlineRem: 16 });
