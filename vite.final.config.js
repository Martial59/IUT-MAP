import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [
    react({
      include: ["**/*.jsx", "**/*.js", "**/*.tsx", "**/*.ts"],
    }),
  ],
  resolve: {
    alias: {
      // ALIAS PRINCIPAL - redirige TOUT react-native
      "react-native": path.resolve(__dirname, "src/mocks/react-native.js"),
      "react-native/index.js": path.resolve(__dirname, "src/mocks/react-native.js"),
      "react-native/index": path.resolve(__dirname, "src/mocks/react-native.js"),
      
      // Mocks pour packages natifs - CHEMINS CORRECTS
      "react-native-safe-area-context": path.resolve(__dirname, "src/mocks/safe-area.js"),
      "react-native-gesture-handler": path.resolve(__dirname, "src/mocks/gesture-handler.js"),
      "react-native-screens": path.resolve(__dirname, "src/mocks/screens.js"),
      "react-native-reanimated": path.resolve(__dirname, "src/mocks/reanimated.js"),
    },
    extensions: [".web.js", ".web.jsx", ".js", ".jsx", ".ts", ".tsx", ".json"],
  },
  define: {
    __DEV__: true,
    global: "window",
  },
  server: {
    port: 3000,
    hmr: {
      overlay: false,
    },
  },
});
