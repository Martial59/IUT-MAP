// Mock pour react-native-safe-area-context
export const useSafeAreaInsets = () => ({ top: 0, right: 0, bottom: 0, left: 0 });
export const useSafeAreaFrame = () => ({ x: 0, y: 0, width: 1000, height: 800 });
export const SafeAreaInsetsContext = {
  Consumer: ({ children }) => children({ top: 0, right: 0, bottom: 0, left: 0 }),
  Provider: ({ children, value }) => children,
};
export const SafeAreaFrameContext = {
  Consumer: ({ children }) => children({ x: 0, y: 0, width: 1000, height: 800 }),
  Provider: ({ children, value }) => children,
};
export const SafeAreaProvider = ({ children }) => children;
export const initialWindowMetrics = null;
export default {
  useSafeAreaInsets,
  useSafeAreaFrame,
  SafeAreaInsetsContext,
  SafeAreaFrameContext,
  SafeAreaProvider,
  initialWindowMetrics,
};
