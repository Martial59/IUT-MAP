// vite.final.config.js - CONFIG DÉFINITIVE
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react({
      include: ['**/*.jsx', '**/*.js', '**/*.tsx', '**/*.ts'],
      babel: {
        plugins: [
          ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]
        ]
      }
    })
  ],
  resolve: {
    alias: {
      // Alias PRINCIPAL - redirige TOUT react-native
      'react-native': path.resolve(__dirname, 'src/mocks/react-native.js'),

      // Alias spécifiques pour éviter les erreurs
      'react-native/Libraries/Components/DrawerAndroid/DrawerLayoutAndroid': 'react-native-web/dist/exports/DrawerLayoutAndroid',
      'react-native/Libraries/Components/AccessibilityInfo/AccessibilityInfo': 'react-native-web/dist/exports/AccessibilityInfo',
      'react-native/Libraries/Components/View/ViewStylePropTypes': 'react-native-web/dist/exports/View/ViewStylePropTypes',
      'react-native/Libraries/Image/AssetRegistry': 'react-native-web/dist/exports/AssetRegistry',

      // Mocks pour packages natifs
      'react-native-safe-area-context': path.resolve(__dirname, 'src/mocks/safe-area.js'),
      'react-native-gesture-handler': path.resolve(__dirname, 'src/mocks/gesture-handler.js'),
      'react-native-screens': path.resolve(__dirname, 'src/mocks/screens.js'),
      'react-native-reanimated': path.resolve(__dirname, 'src/mocks/reanimated.js'),
    },
    extensions: ['.web.js', '.web.jsx', '.js', '.jsx', '.ts', '.tsx', '.json'],
  },
  define: {
    __DEV__: true,
    global: 'window',
  },
  optimizeDeps: {
    exclude: ['react-native', 'react-native-web'],
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
      // Force l'utilisation des alias
      mainFields: ['module', 'main'],
      resolveExtensions: ['.web.js', '.web.jsx', '.js', '.jsx'],
    },
  },
  server: {
    port: 3000,
    hmr: {
      overlay: false,
    },
  },
  // Empêche Vite de servir les fichiers node_modules/react-native
  ssr: {
    noExternal: ['react-native-web'],
    external: ['react-native'],
  },
});