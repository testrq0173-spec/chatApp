const { getDefaultConfig } = require('expo/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

// Add 'mjs' to resolver sourceExts for Supabase package compatibility
if (!defaultConfig.resolver.sourceExts.includes('mjs')) {
  defaultConfig.resolver.sourceExts.push('mjs');
}

module.exports = defaultConfig;
