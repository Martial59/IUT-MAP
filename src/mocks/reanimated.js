// Mock pour react-native-reanimated
export default {
  createAnimatedComponent: (Component) => Component,
  interpolate: (value) => value,
  useSharedValue: (init) => ({ value: init }),
  useAnimatedStyle: () => ({}),
  withSpring: (value) => value,
  withTiming: (value) => value,
  Easing: { linear: (t) => t },
};
