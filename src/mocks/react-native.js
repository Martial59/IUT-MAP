// Mock principal pour react-native
import * as RNWeb from "react-native-web";

// Exporte tout de react-native-web
export * from "react-native-web";

// Export par défaut
export default RNWeb;

// Export nommé pour compatibilité
export const View = RNWeb.View;
export const Image = RNWeb.Image;
export const Text = RNWeb.Text;
export const TextInput = RNWeb.TextInput;
export const TouchableOpacity = RNWeb.TouchableOpacity;
export const ScrollView = RNWeb.ScrollView;
export const StyleSheet = RNWeb.StyleSheet;
export const Alert = RNWeb.Alert;
export const SafeAreaView = RNWeb.SafeAreaView;
export const Platform = RNWeb.Platform;
export const Dimensions = RNWeb.Dimensions;
export const useWindowDimensions = RNWeb.useWindowDimensions;
export const KeyboardAvoidingView = RNWeb.KeyboardAvoidingView;
export const StatusBar = RNWeb.StatusBar;
export const ActivityIndicator = RNWeb.ActivityIndicator;
export const FlatList = RNWeb.FlatList;