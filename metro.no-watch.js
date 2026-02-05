const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration for Windows fix
 * Fixes "Failed to start watch mode" error
 */
const config = {
  resetCache: true,
  maxWorkers: 1,

  // Disable file watching to fix Windows issue
  watch: false,

  reporter: {
    update: () => {} // Disable update messages
  },

  // FIXED: Changed "sourceExits" to "sourceExts", "assetExits" to "assetExts"
  resolver: {
    sourceExts: ['js', 'jsx', 'ts', 'tsx', 'json', 'cjs'],  // FIXED
    assetExts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ttf', 'otf']  // FIXED
  },

  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  }
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);