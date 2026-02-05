// index.web.js
import { AppRegistry } from 'react-native';
import App from './App';

AppRegistry.registerComponent('IUTMap', () => App);

// Lancer pour le web
if (typeof document !== 'undefined') {
  const rootTag = document.getElementById('root');
  AppRegistry.runApplication('IUTMap', { rootTag });
}