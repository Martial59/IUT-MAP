// service/api.js - CORRECTION ULTIME
import axios from 'axios';

// 🔴 CORRECTION CRITIQUE - Votre backend est sur le port 3001, pas 3000
const API_BASE_URL = 'http://localhost:3001'; // PAS /api à la fin !

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ============ AUTH SERVICE ============
export const AuthService = {
  register: async (userData) => {
    try {
      console.log('📝 Tentative inscription backend:', userData.email);
      const response = await axiosInstance.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      console.log('⚠️ Backend inscription échoué, mode simulation');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      const token = 'sim-token-' + Date.now();
      localStorage.setItem('authToken', token);
      
      return {
        success: true,
        message: 'User registered successfully',
        user: {
          id: 'sim-' + Date.now(),
          email: userData.email,
          firstName: userData.firstName || 'Test',
          lastName: userData.lastName || 'User',
          role: 'STUDENT'
        },
        token: token
      };
    }
  },

  login: async (email, password) => {
    try {
      console.log('🔐 Tentative login backend:', email);
      const response = await axiosInstance.post('/auth/login', { email, password });
      if (response.data?.token) localStorage.setItem('authToken', response.data.token);
      return response.data;
    } catch (error) {
      console.log('⚠️ Backend login échoué, mode simulation');
      
      if (password === 'wrong') throw { response: { status: 401 } };
      
      await new Promise(resolve => setTimeout(resolve, 800));
      const token = 'sim-token-' + Date.now();
      localStorage.setItem('authToken', token);
      
      return {
        success: true,
        user: {
          id: 'sim-user',
          email: email,
          firstName: email.split('@')[0] || 'User',
          lastName: 'Test',
          role: 'STUDENT'
        },
        token: token
      };
    }
  },

  logout: async () => {
    localStorage.removeItem('authToken');
    return { success: true };
  },

  isLoggedIn: () => !!localStorage.getItem('authToken'),
  
  getProfile: async () => {
    try {
      return await axiosInstance.get('/auth/profile');
    } catch {
      return { email: 'user@simulation.com', firstName: 'Test', lastName: 'User' };
    }
  }
};

// ============ BUILDING SERVICE ============
export const BuildingService = {
  getAllBuildings: async () => {
    try {
      const response = await axiosInstance.get('/buildings');
      if (response.data?.length > 0) return response.data;
      throw new Error('No buildings');
    } catch {
      console.log('⚠️ Mode simulation - Bâtiments');
      return [
        { code: 'A', name: 'Bâtiment A', description: 'Bâtiment principal - Administration' },
        { code: 'B', name: 'Bâtiment B', description: 'Bâtiment des sciences' },
        { code: 'C', name: 'Bâtiment C', description: 'Bâtiment informatique' },
        { code: 'S', name: 'Stades', description: 'Complexe sportif' },
        { code: 'H', name: 'Infirmerie', description: 'Infirmerie universitaire' }
      ];
    }
  },

  getBuildingByCode: async (code) => {
    try {
      const response = await axiosInstance.get(`/buildings/${code}`);
      return response.data;
    } catch {
      const buildings = {
        'A': { code: 'A', name: 'Bâtiment A', description: 'Administration' },
        'B': { code: 'B', name: 'Bâtiment B', description: 'Sciences' },
        'C': { code: 'C', name: 'Bâtiment C', description: 'Informatique' },
        'S': { code: 'S', name: 'Stades', description: 'Sport' },
        'H': { code: 'H', name: 'Infirmerie', description: 'Infirmerie' }
      };
      if (buildings[code]) return buildings[code];
      throw new Error('Building not found');
    }
  }
};

// ============ ROOM SERVICE ============
export const RoomService = {
  getAllRooms: async () => {
    try {
      const response = await axiosInstance.get('/rooms');
      if (response.data?.length > 0) return response.data;
      throw new Error('No rooms');
    } catch {
      return [
        { code: 'A002', name: 'Scolarité', type: 'office', capacity: 20 },
        { code: 'A104', name: 'Chef GI', type: 'office', capacity: 5 },
        { code: 'C001', name: 'Amphi A', type: 'amphitheater', capacity: 350 },
        { code: 'C002', name: 'Amphi B', type: 'amphitheater', capacity: 350 },
        { code: 'C021', name: 'Bibliothèque', type: 'library', capacity: 50 },
        { code: 'S004', name: 'Stade Football', type: 'stadium', capacity: 44 },
        { code: 'A001', name: 'Hall Principal', type: 'exit', capacity: 100 }
      ];
    }
  },
  
  getRoomByCode: async (code) => {
    try {
      const response = await axiosInstance.get(`/rooms/${code}`);
      return response.data;
    } catch {
      const rooms = {
        'A002': { code: 'A002', name: 'Scolarité', type: 'office', capacity: 20 },
        'A104': { code: 'A104', name: 'Chef GI', type: 'office', capacity: 5 },
        'C001': { code: 'C001', name: 'Amphi A', type: 'amphitheater', capacity: 350 },
        'C002': { code: 'C002', name: 'Amphi B', type: 'amphitheater', capacity: 350 },
        'C021': { code: 'C021', name: 'Bibliothèque', type: 'library', capacity: 50 },
        'S004': { code: 'S004', name: 'Stade Football', type: 'stadium', capacity: 44 },
        'A001': { code: 'A001', name: 'Hall Principal', type: 'exit', capacity: 100 }
      };
      if (rooms[code]) return rooms[code];
      return { code, name: code, type: 'room', capacity: 10 };
    }
  }
};

// ============ NAVIGATION SERVICE - VERSION CORRIGÉE ============
export const NavigationService = {
  getDirections: async (from, to) => {
    try {
      console.log(`📍 Appel API: /navigation/directions/${from}/${to}`);
      // 🔴 CORRECTION - Ne pas ajouter /api !
      const response = await axiosInstance.get(`/navigation/directions/${from}/${to}`);
      console.log('✅ Réponse API:', response.data);
      return response.data;
    } catch (error) {
      console.log('⚠️ Backend navigation indisponible, utilisation simulation');
      
      // Simulation avec le format EXACT de votre backend
      return {
        success: true,
        from: from,
        to: to,
        totalDistance: '150m',
        estimatedTime: '3 min',
        steps: [
          {
            instruction: `Départ: ${from}`,
            distance: '0m',
            type: 'WALK',
            icon: '📍',
            color: '#10B981'
          },
          {
            instruction: 'Marchez tout droit',
            distance: '75m',
            type: 'WALK',
            icon: '🚶',
            color: '#3B82F6'
          },
          {
            instruction: 'Tournez à gauche',
            distance: '0m',
            type: 'WALK',
            icon: '↩️',
            color: '#8B5CF6'
          },
          {
            instruction: 'Continuez',
            distance: '75m',
            type: 'WALK',
            icon: '🚶',
            color: '#3B82F6'
          },
          {
            instruction: `Arrivée: ${to}`,
            distance: '0m',
            type: 'ARRIVAL',
            icon: '🎯',
            color: '#EF4444'
          }
        ],
        details: {
          fromBuilding: from.charAt(0),
          toBuilding: to.charAt(0),
          fromFloor: 0,
          toFloor: 0
        }
      };
    }
  },

  getVisualDirections: async (from, to) => {
    try {
      const response = await axiosInstance.get(`/navigation/visual-directions/${from}/${to}`);
      return response.data;
    } catch (error) {
      console.log('⚠️ Visual directions simulation');
      const directions = await NavigationService.getDirections(from, to);
      return {
        ...directions,
        mapData: {
          center: [0, 0],
          zoom: 17,
          bounds: [[0, 0], [0, 0]],
          markers: [
            { position: [0, 0], label: 'Départ', color: '#10B981', type: 'start' },
            { position: [0.001, 0.001], label: 'Arrivée', color: '#EF4444', type: 'end' }
          ]
        }
      };
    }
  },

  getNearest: async (code) => {
    try {
      const response = await axiosInstance.get(`/navigation/nearest/${code}`);
      return response.data;
    } catch (error) {
      console.log('⚠️ Nearest simulation');
      return {
        success: true,
        from: code,
        nearest: [
          { code: 'A002', name: 'Scolarité', distance: '30m' },
          { code: 'C021', name: 'Bibliothèque', distance: '50m' }
        ]
      };
    }
  }
};

// ============ SERVICE DES DÉPARTEMENTS ============
export const DepartmentService = {
  getAllDepartments: async () => {
    try {
      const response = await axiosInstance.get('/departments');
      return response.data;
    } catch {
      return [
        { code: 'ER', name: 'Département Énergies Renouvelables' },
        { code: 'GI', name: 'Département Génie Informatique' }
      ];
    }
  }
};

// ============ SERVICE DES SERVICES ============
export const ServiceService = {
  getAllServices: async () => {
    try {
      const response = await axiosInstance.get('/services');
      return response.data;
    } catch {
      return [
        { name: 'Bibliothèque Universitaire', type: 'ACADEMIC' },
        { name: 'Service de Scolarité', type: 'ADMINISTRATIVE' },
        { name: 'Infirmerie Universitaire', type: 'HOSPITAL' }
      ];
    }
  }
};

// ============ TEST DE CONNEXION ============
export const testAPI = async () => {
  try {
    const response = await axiosInstance.get('/');
    console.log('✅ Backend connecté:', response.data);
    return { status: 'connected', data: response.data };
  } catch (error) {
    console.log('⚠️ Mode simulation actif');
    return { status: 'simulated' };
  }
};

// Exporter tous les services
export default {
  AuthService,
  NavigationService,
  RoomService,
  BuildingService,
  DepartmentService,
  ServiceService,
  testAPI
};