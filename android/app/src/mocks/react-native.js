// src/mocks/react-native.js - VERSION COMPLÈTE
// Exporte TOUT de react-native-web
export * from 'react-native-web';

// Export nommé pour les imports spécifiques
export { default } from 'react-native-web';

// Exporte aussi les composants les plus utilisés (sécurité)
export const View = require('react-native-web').View;
export const Text = require('react-native-web').Text;
export const TextInput = require('react-native-web').TextInput;
export const TouchableOpacity = require('react-native-web').TouchableOpacity;
export const ScrollView = require('react-native-web').ScrollView;
export const StyleSheet = require('react-native-web').StyleSheet;
export const Alert = require('react-native-web').Alert;
export const SafeAreaView = require('react-native-web').SafeAreaView;
export const Platform = require('react-native-web').Platform;
export const Dimensions = require('react-native-web').Dimensions;
export const useWindowDimensions = require('react-native-web').useWindowDimensions;