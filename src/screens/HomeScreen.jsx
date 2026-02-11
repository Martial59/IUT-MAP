import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
  TextInput,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  FlatList,
} from 'react-native';

import { 
  NavigationService, 
  RoomService, 
  DepartmentService,
  ServiceService,
  BuildingService,
  testAPI 
} from '../service/api';

const { width, height } = Dimensions.get('window');

// ============ MODAL DE SUGGESTIONS ============
const SuggestionsModal = ({ visible, suggestions, onSelect, onClose, title }) => {
  if (!visible) return null;

  const getIcon = (type) => {
    if (!type) return '📍';
    switch(type.toLowerCase()) {
      case 'building': return '🏢';
      case 'amphitheater': return '🎭';
      case 'library': return '📚';
      case 'stadium': return '🏟️';
      case 'office': return '🏛️';
      case 'classroom': return '📝';
      case 'hospital': return '🏥';
      case 'exit': return '🚪';
      default: return '📍';
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.suggestionsOverlay} />
      </TouchableWithoutFeedback>
      
      <View style={styles.suggestionsContainer}>
        <View style={styles.suggestionsHeader}>
          <Text style={styles.suggestionsTitle}>{title || 'Select Location'}</Text>
          <TouchableOpacity onPress={onClose} style={styles.suggestionsCloseButton}>
            <Text style={styles.suggestionsCloseText}>✕</Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={suggestions}
          keyExtractor={(item, index) => `${item?.code || index}-${index}`}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.suggestionItem}
              onPress={() => {
                onSelect(item.code);
                onClose();
              }}
            >
              <View style={styles.suggestionIconContainer}>
                <Text style={styles.suggestionIcon}>{getIcon(item.type)}</Text>
              </View>
              <View style={styles.suggestionInfo}>
                <Text style={styles.suggestionName}>{item.name || item.code}</Text>
                <Text style={styles.suggestionCode}>{item.code}</Text>
              </View>
              <Text style={styles.suggestionType}>{item.type || 'location'}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.suggestionsEmpty}>
              <Text style={styles.suggestionsEmptyText}>Aucune structure trouvée</Text>
            </View>
          }
        />
      </View>
    </Modal>
  );
};

// ============ MODAL DES CARTES ============
const CardModal = ({ 
  selectedCard, 
  isModalVisible, 
  onClose, 
  departure, 
  setDeparture, 
  onNavigate 
}) => {
  if (!selectedCard) return null;

  return (  
    <Modal
      animationType="fade"
      transparent={true}
      visible={isModalVisible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedCard.title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalScrollContent}
          >
            <View style={styles.modalRowContainer}>
              <View style={styles.imageColumn}>
                <Image 
                  source={{uri: selectedCard.image}} 
                  style={styles.modalImage}
                />
              </View>
              
              <View style={styles.infoColumn}>
                <View style={styles.cardInfoContainer}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Type:</Text>
                    <Text style={styles.infoValue}>{selectedCard.type}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Details:</Text>
                    <Text style={styles.infoValue}>{selectedCard.detail}</Text>
                  </View>
                  {selectedCard.code && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Code:</Text>
                      <Text style={styles.infoValue}>{selectedCard.code}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.formContainer}>
                  <Text style={styles.formTitle}>Plan Your Route</Text>
                
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Departure Point</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter your current location (e.g., AM001)"
                      placeholderTextColor="#999"
                      value={departure}
                      onChangeText={setDeparture}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Destination</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Destination"
                      placeholderTextColor="#999"
                      value={selectedCard.title}
                      editable={false}
                    />
                  </View>

                  <TouchableOpacity 
                    style={[
                      styles.navigateButton,
                      !departure && styles.navigateButtonDisabled
                    ]}
                    onPress={onNavigate}
                    disabled={!departure}
                  >
                    <Text style={styles.navigateButtonText}>
                      Start Navigation
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ============ MODAL DES RÉSULTATS DE RECHERCHE - VOTRE MODAL ORIGINAL PRÉSERVÉ ============
const SearchResultModal = ({ 
  isVisible, 
  onClose, 
  result, 
  departure, 
  destination, 
  isLoading 
}) => {
  if (!isVisible) return null;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        
        <View style={styles.searchModalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Route Details</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.searchModalScrollContent}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FFA500" />
                <Text style={styles.loadingText}>Calculating route...</Text>
              </View>
            ) : result ? (
              <>
                {/* EN-TÊTE AVEC POINTS DE DÉPART ET ARRIVÉE */}
                <View style={styles.routeHeader}>
                  <View style={styles.routePoint}>
                    <View style={styles.routePointMarker}>
                      <Text style={styles.routePointIcon}>📍</Text>
                    </View>
                    <View style={styles.routePointInfo}>
                      <Text style={styles.routePointLabel}>FROM</Text>
                      <Text style={styles.routePointValue}>{result.from || departure}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.routeConnector}>
                    <View style={styles.routeLine} />
                    <Text style={styles.routeDirectionIcon}>↓</Text>
                    <View style={styles.routeLine} />
                  </View>
                  
                  <View style={styles.routePoint}>
                    <View style={styles.routePointMarker}>
                      <Text style={styles.routePointIcon}>🏁</Text>
                    </View>
                    <View style={styles.routePointInfo}>
                      <Text style={styles.routePointLabel}>TO</Text>
                      <Text style={styles.routePointValue}>{result.to || destination}</Text>
                    </View>
                  </View>
                </View>

                {/* INFORMATIONS DE DISTANCE ET TEMPS */}
                <View style={styles.routeInfoCard}>
                  <View style={styles.routeInfoRow}>
                    <View style={styles.routeInfoItem}>
                      <Text style={styles.routeInfoLabel}>Distance</Text>
                      <Text style={styles.routeInfoValue}>
                        {result.totalDistance || result.distance || 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.routeInfoDivider} />
                    <View style={styles.routeInfoItem}>
                      <Text style={styles.routeInfoLabel}>Estimated Time</Text>
                      <Text style={styles.routeInfoValue}>
                        {result.estimatedTime || result.duration || 'N/A'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* ÉTAPES DÉTAILLÉES */}
                {result.steps && result.steps.length > 0 && (
                  <View style={styles.stepsContainer}>
                    <Text style={styles.stepsTitle}>Navigation Steps</Text>
                    {result.steps.map((step, index) => (
                      <View key={index} style={styles.stepItem}>
                        <View style={[styles.stepNumber, { backgroundColor: step.color || '#FFA500' }]}>
                          <Text style={styles.stepNumberText}>{step.icon || index + 1}</Text>
                        </View>
                        <View style={styles.stepContent}>
                          <Text style={styles.stepInstruction}>{step.instruction}</Text>
                          <Text style={styles.stepDistance}>{step.distance}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* INFORMATIONS SUPPLÉMENTAIRES */}
                {result.details && (
                  <View style={styles.additionalInfoContainer}>
                    <Text style={styles.additionalInfoTitle}>Additional Information</Text>
                    <Text style={styles.additionalInfoText}>
                      From: Building {result.details.fromBuilding}, Floor {result.details.fromFloor}{'\n'}
                      To: Building {result.details.toBuilding}, Floor {result.details.toFloor}
                    </Text>
                  </View>
                )}

                {/* BOUTON START NAVIGATION */}
                <TouchableOpacity 
                  style={styles.startNavigationButton}
                  onPress={() => {
                    Alert.alert(
                      'Navigation Started',
                      `Navigating from ${result.from || departure} to ${result.to || destination}`,
                      [{ text: 'OK', onPress: onClose }]
                    );
                  }}
                >
                  <Text style={styles.startNavigationButtonText}>Start Navigation</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.noResultContainer}>
                <Text style={styles.noResultIcon}>🗺️</Text>
                <Text style={styles.noResultTitle}>No Route Found</Text>
                <Text style={styles.noResultText}>
                  Could not calculate a route between these locations. Please check your inputs and try again.
                </Text>
                <TouchableOpacity 
                  style={styles.tryAgainButton}
                  onPress={onClose}
                >
                  <Text style={styles.tryAgainButtonText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// ============ COMPOSANT PRINCIPAL ============
export default function HomeScreen({ userEmail, goToLogin }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchQuery1, setSearchQuery1] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [departure, setDeparture] = useState('');
  
  const [isSearchModalVisible, setIsSearchModalVisible] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [isSearchLoading, setIsSearchLoading] = useState(false);

  // États pour les suggestions
  const [allLocations, setAllLocations] = useState([]);
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(false);
  const [suggestionsFor, setSuggestionsFor] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  const [featuredCards, setFeaturedCards] = useState([
    {
      id: 1,
      title: "AMPHI A",
      detail: "N° of Places: 350",
      image: './assets/images/AmphiA.png',
      type: "Amphitheater",
      code: "C001"
    },
    {
      id: 2,
      title: "GI Departement",
      detail: "Head of departement office",
      image: './assets/images/chefD_office.png',
      type: "Department",
      code: "A104"
    },
    {
      id: 3,
      title: "AMPHI B",
      detail: "N° of Places: 350",
      image: './assets/images/AmphiA.png',
      type: "Amphitheater",
      code: "C002"
    },
    {
      id: 4,
      title: "Football Stadium",
      detail: "Football grass field",
      image: './assets/images/football_stadium.jpg',
      type: "Stadium",
      code: "S004"
    },
    {
      id: 5,
      title: "Basketball Stadium",
      detail: "IUT BasketBall Field",
      image: './assets/images/Basket_stadium.png',
      type: "Stadium",
      code: "S002"
    },
    {
      id: 6,
      title: "Academic Service",
      detail: "Administrative office",
      image: './assets/images/chefD_office2.webp',
      type: "Administration",
      code: "A002"
    },
    {
      id: 7,
      title: "GTR Departement",
      detail: "Head of departement office",
      image: './assets/images/scolarite.jpg',
      type: "Department",
      code: "A003"
    }
  ]);

  // Données de secours pour les suggestions
  const fallbackLocations = [
    { code: 'A', name: 'Bâtiment A', type: 'building', searchKey: 'a bâtiment a' },
    { code: 'B', name: 'Bâtiment B', type: 'building', searchKey: 'b bâtiment b' },
    { code: 'C', name: 'Bâtiment C', type: 'building', searchKey: 'c bâtiment c' },
    { code: 'S', name: 'Stades', type: 'building', searchKey: 's stades' },
    { code: 'H', name: 'Infirmerie', type: 'building', searchKey: 'h infirmerie' },
    { code: 'A002', name: 'Scolarité', type: 'office', searchKey: 'a002 scolarité' },
    { code: 'A104', name: 'Chef GI', type: 'office', searchKey: 'a104 chef gi' },
    { code: 'C001', name: 'Amphi A', type: 'amphitheater', searchKey: 'c001 amphi a' },
    { code: 'C002', name: 'Amphi B', type: 'amphitheater', searchKey: 'c002 amphi b' },
    { code: 'C021', name: 'Bibliothèque', type: 'library', searchKey: 'c021 bibliothèque' },
    { code: 'S004', name: 'Stade Football', type: 'stadium', searchKey: 's004 stade football' },
  ];

  useEffect(() => {
    loadDynamicData();
    loadAllLocations();
  }, []);

  const loadDynamicData = async () => {
    try {
      await testAPI();
      console.log('✅ API connection successful on port 3001');
    } catch (error) {
      console.log('⚠️ Using static data (API not available)');
    }
  };

  // Charger les locations pour les suggestions
  const loadAllLocations = async () => {
    try {
      const [buildings, rooms] = await Promise.all([
        BuildingService?.getAllBuildings?.().catch(() => []) || [],
        RoomService?.getAllRooms?.().catch(() => []) || []
      ]);

      const locationList = [];

      if (buildings && buildings.length > 0) {
        buildings.forEach(b => {
          if (b && b.code) {
            locationList.push({
              code: b.code,
              name: b.name || b.code,
              type: 'building',
              searchKey: `${b.code} ${b.name || ''}`.toLowerCase()
            });
          }
        });
      }

      if (rooms && rooms.length > 0) {
        rooms.forEach(r => {
          if (r && r.code) {
            locationList.push({
              code: r.code,
              name: r.name || r.code,
              type: r.type || 'room',
              searchKey: `${r.code} ${r.name || ''}`.toLowerCase()
            });
          }
        });
      }

      if (locationList.length > 0) {
        setAllLocations(locationList);
      } else {
        setAllLocations(fallbackLocations);
      }
    } catch (error) {
      console.error('Erreur chargement:', error);
      setAllLocations(fallbackLocations);
    }
  };

  // Gestion des suggestions
  const openSuggestions = (field) => {
    setSuggestionsFor(field);
    const locations = allLocations.length > 0 ? allLocations : fallbackLocations;
    setFilteredSuggestions(locations);
    setIsSuggestionsVisible(true);
  };

  const filterSuggestions = (text, field) => {
    if (field === 'departure') {
      setSearchQuery(text);
    } else {
      setSearchQuery1(text);
    }
    
    const locations = allLocations.length > 0 ? allLocations : fallbackLocations;
    
    if (text.length > 0) {
      const filtered = locations.filter(loc => 
        (loc.searchKey && loc.searchKey.includes(text.toLowerCase())) ||
        (loc.code && loc.code.toLowerCase().includes(text.toLowerCase()))
      );
      setFilteredSuggestions(filtered);
    } else {
      setFilteredSuggestions(locations);
    }
  };

  const selectSuggestion = (code, field) => {
    if (field === 'departure') {
      setSearchQuery(code);
    } else {
      setSearchQuery1(code);
    }
    setIsSuggestionsVisible(false);
  };

  // ============ FONCTION DE RECHERCHE - UTILISE LA RÉPONSE DU BACKEND ============
  const handleSearch = async () => {
    if (!searchQuery || !searchQuery1) {
      Alert.alert('Error', 'Please enter both departure and destination');
      return;
    }
    
    setIsSearchLoading(true);
    setIsSearchModalVisible(true);
    setSearchResult(null);
    
    try {
      console.log('🔍 Calling navigation API...');
      console.log(`📍 GET /navigation/directions/${searchQuery}/${searchQuery1}`);
      
      const directions = await NavigationService.getDirections(searchQuery, searchQuery1);
      
      console.log('✅ Route found:', directions);
      
      // UTILISER DIRECTEMENT LA RÉPONSE DU BACKEND
      setSearchResult(directions);
      
    } catch (error) {
      console.error('❌ Navigation API error:', error.message);
      
      let errorMessage = 'Unable to calculate route. ';
      
      if (error.message?.includes('404')) {
        errorMessage += 'The navigation service is not available.';
      } else if (error.message?.includes('Network')) {
        errorMessage += 'Cannot connect to server. Make sure backend is running on port 3001.';
      } else if (error.message?.includes('500')) {
        errorMessage += 'Server error. Please try again later.';
      } else {
        errorMessage += 'Please check the location codes and try again.';
      }
      
      Alert.alert('Search Failed', errorMessage);
      setSearchResult(null);
      
    } finally {
      setIsSearchLoading(false);
    }
  };

  const handleCloseSearchModal = useCallback(() => {
    setIsSearchModalVisible(false);
    setSearchResult(null);
  }, []);

  const handleCardPress = useCallback(async (card) => {
    setSelectedCard(card);
    setDeparture('');
    setIsModalVisible(true);
    
    if (card.code) {
      try {
        const roomDetails = await RoomService.getRoomByCode(card.code);
        setSelectedCard(prev => ({ 
          ...prev, 
          ...roomDetails,
          detail: roomDetails.capacity ? `Capacity: ${roomDetails.capacity}` : prev.detail
        }));
      } catch (error) {
        // Silencieux
      }
    }
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalVisible(false);
    setSelectedCard(null);
    setDeparture('');
  }, []);

  const handleNavigate = useCallback(async () => {
    if (!departure || !selectedCard) return;
    
    setIsLoading(true);
    
    try {
      const destination = selectedCard.code || selectedCard.title;
      const directions = await NavigationService.getDirections(departure, destination);
      
      Alert.alert(
        'Navigation Started',
        `From: ${departure}\nTo: ${selectedCard.title}\n\nDistance: ${directions.totalDistance || directions.distance || 'N/A'}\nEstimated Time: ${directions.estimatedTime || directions.duration || 'N/A'}`,
        [{ text: 'OK', onPress: handleCloseModal }]
      );
      
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert(
        'Navigation Error',
        'Could not calculate route. Please try again.',
        [{ text: 'OK', onPress: handleCloseModal }]
      );
    } finally {
      setIsLoading(false);
    }
  }, [departure, selectedCard, handleCloseModal]);

  // ============ RENDU ============
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Image source={{uri: './assets/images/user.png'}} style={styles.logoImage} />
          <View style={styles.userInfo}>
            <Text style={styles.greeting}>Yo {userEmail || 'Martial'}</Text>
            <Text style={styles.welcome}>Welcome Back</Text>
          </View>
          <TouchableOpacity onPress={goToLogin} style={styles.profileContainer}>
            <Image source={{uri: './assets/images/notif.png'}} style={styles.logoImage} />
          </TouchableOpacity>
        </View>

        {/* BARRES DE RECHERCHE AVEC SUGGESTIONS */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Image source={{uri: './assets/images/search.png'}} style={styles.logoImage} />
            <TextInput
              style={styles.searchInput}
              placeholder="Departure (e.g., AM001)..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={(text) => filterSuggestions(text, 'departure')}
              onFocus={() => {
                if (!searchQuery) {
                  openSuggestions('departure');
                }
              }}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearButton}>×</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.searchBar}>
            <Image source={{uri: './assets/images/search.png'}} style={styles.logoImage} />
            <TextInput
              style={styles.searchInput}
              placeholder="Destination (e.g., GI001)..."
              placeholderTextColor="#999"
              value={searchQuery1}
              onChangeText={(text) => filterSuggestions(text, 'destination')}
              onFocus={() => {
                if (!searchQuery1) {
                  openSuggestions('destination');
                }
              }}
            />
            {searchQuery1.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery1('')}>
                <Text style={styles.clearButton}>×</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.submit}>
            <TouchableOpacity 
              onPress={handleSearch}  
              style={[styles.Btn, isSearchLoading && styles.buttonDisabled]} 
              disabled={isSearchLoading}
            >
              {isSearchLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* CONTENU PRINCIPAL */}
        <View style={[
          styles.content,
          isModalVisible && styles.blurredContent
        ]}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          
          <View style={styles.quickAccessContainer}>
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🏫</Text>
              </View>
              <Text style={styles.cardTitle}>Classrooms</Text>
              <Text style={styles.cardSubtitle}>Find your classroom</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>📚</Text>
              </View>
              <Text style={styles.cardTitle}>Library</Text>
              <Text style={styles.cardSubtitle}>Study spaces</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🍽️</Text>
              </View>
              <Text style={styles.cardTitle}>Cafeteria</Text>
              <Text style={styles.cardSubtitle}>Food & drinks</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🏢</Text>
              </View>
              <Text style={styles.cardTitle}>Administration</Text>
              <Text style={styles.cardSubtitle}>Office hours</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🏟️</Text>
              </View>
              <Text style={styles.cardTitle}>Stadium</Text>
              <Text style={styles.cardSubtitle}>Sport & Distraction</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🅿️</Text>
              </View>
              <Text style={styles.cardTitle}>Parking</Text>
              <Text style={styles.cardSubtitle}>Vehicle safety & temporary</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🏫</Text>
              </View>
              <Text style={styles.cardTitle}>Conference Hall</Text>
              <Text style={styles.cardSubtitle}>Meetings & Conference</Text>
            </TouchableOpacity>
          </View>
        
          <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
            <View style={styles.featuredCard}>
              {featuredCards.map((card) => (
                <TouchableOpacity 
                  key={card.id}
                  style={styles.globalCard}
                  onPress={() => handleCardPress(card)}
                >
                  <View style={styles.cardImageContainer}>
                    <View style={styles.imagePlaceholder}>
                      <Image source={{uri: card.image}} style={styles.cardImg} />
                    </View>
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardMainTitle}>{card.title}</Text>
                    <View style={styles.cardActions}>
                      <Text style={styles.cardDetail}>{card.detail}</Text>
                      <TouchableOpacity 
                        style={styles.visitButton}
                        onPress={() => handleCardPress(card)}
                      >
                        <Text style={styles.visitButtonText}>Visit</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>  

          <Text style={styles.sectionTitle}>Campus Map</Text>
          <TouchableOpacity style={styles.mapCard}>
            <View style={styles.mapPlaceholder}>
              <Text style={styles.mapText}>📍</Text>
              <Text style={styles.mapTitle}>Interactive Map</Text>
              <Text style={styles.mapSubtitle}>Tap to explore campus</Text>
            </View>
          </TouchableOpacity>
        </View>

        <CardModal 
          selectedCard={selectedCard}
          isModalVisible={isModalVisible}
          onClose={handleCloseModal}
          departure={departure}
          setDeparture={setDeparture}
          onNavigate={handleNavigate}
        />

        <SearchResultModal 
          isVisible={isSearchModalVisible}
          onClose={handleCloseSearchModal}
          result={searchResult}
          departure={searchQuery}
          destination={searchQuery1}
          isLoading={isSearchLoading}
        />

        <SuggestionsModal 
          visible={isSuggestionsVisible}
          suggestions={filteredSuggestions.length > 0 ? filteredSuggestions : allLocations}
          onSelect={(code) => selectSuggestion(code, suggestionsFor)}
          onClose={() => setIsSuggestionsVisible(false)}
          title={suggestionsFor === 'departure' ? 'Select Departure Point' : 'Select Destination'}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// ============ STYLES COMPLETS ============
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  logoImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  userInfo: {
    flex: 1,
    marginLeft: 15,
  },
  greeting: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  welcome: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 2,
  },
  profileContainer: {
    padding: 5,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: 'white',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 30
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#2c3e50',
    padding: 0,
    marginLeft: 10,
  },
  clearButton: {
    fontSize: 20,
    color: '#7f8c8d',
    paddingHorizontal: 5,
  },
  submit: {
    justifyContent: 'center',
  },
  Btn: {
    height: 50,
    width: 80,
    justifyContent: 'center',
    backgroundColor: '#FFA500',
    borderRadius: 25,
  },
  submitText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  blurredContent: {
    opacity: 0.3,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 20,
    marginBottom: 15,
  },
  quickAccessContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickCard: {
    width: 200,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  cardIcon: {
    width: 50,
    height: 0,
    borderRadius: 25,
    backgroundColor: '#FFF8E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconText: {
    fontSize: 24,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  featuredCard: {
    paddingTop: 20,
    flexDirection: 'row',
    gap: 20,
  },
  cardImg: {
    width: '100%',
    height: 200,
    borderRadius: 15,
  },
  globalCard: {
    backgroundColor: 'white',
    width: 300,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardContent: {
    paddingTop: 20,
  },
  cardMainTitle: {
    fontWeight: 'bold',
    fontSize: 20,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 50,
  },
  cardDetail: {
    paddingTop: 10,
    fontWeight: '50',
    color: 'grey',
  },
  visitButton: {
    backgroundColor: 'orange',
    width: 90,
    height: 40,
    borderRadius: 20,
  },
  visitButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 16,
    paddingTop: 10,
  },
  mapCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapPlaceholder: {
    height: 150,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  mapText: {
    fontSize: 40,
    marginBottom: 10,
  },
  mapTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  mapSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: width * 0.95,
    maxHeight: height * 0.85,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  modalScrollContent: {
    paddingBottom: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#7f8c8d',
    lineHeight: 24,
  },
  modalRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 20,
  },
  imageColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  infoColumn: {
    flex: 1,
  },
  modalImage: {
    width: '100%',
    height: 350,
    borderRadius: 12,
    marginBottom: 15,
  },
  cardInfoContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2c3e50',
  },
  infoValue: {
    fontSize: 15,
    color: '#7f8c8d',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  formContainer: {
    marginTop: 5,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: '#2c3e50',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  navigateButton: {
    backgroundColor: '#FFA500',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#FFA500',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  navigateButtonDisabled: {
    backgroundColor: '#FFD699',
    opacity: 0.7,
  },
  navigateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  searchModalContent: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    width: width * 0.95,
    maxHeight: height * 0.85,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  searchModalScrollContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#7f8c8d',
  },
  routeHeader: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routePointMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  routePointIcon: {
    fontSize: 20,
  },
  routePointInfo: {
    flex: 1,
  },
  routePointLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 2,
  },
  routePointValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
  },
  routeConnector: {
    alignItems: 'center',
    marginVertical: 10,
    marginLeft: 20,
  },
  routeLine: {
    width: 2,
    height: 15,
    backgroundColor: '#FFA500',
  },
  routeDirectionIcon: {
    fontSize: 16,
    color: '#FFA500',
    marginVertical: 2,
  },
  routeInfoCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  routeInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  routeInfoItem: {
    alignItems: 'center',
    flex: 1,
  },
  routeInfoDivider: {
    width: 1,
    backgroundColor: '#FFE0B2',
    marginHorizontal: 15,
  },
  routeInfoLabel: {
    fontSize: 13,
    color: '#FFA500',
    marginBottom: 5,
  },
  routeInfoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  stepsContainer: {
    marginBottom: 20,
  },
  stepsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFA500',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 15,
  },
  stepInstruction: {
    fontSize: 15,
    color: '#2c3e50',
    lineHeight: 22,
  },
  stepDistance: {
    fontSize: 13,
    color: '#7f8c8d',
    marginTop: 4,
  },
  additionalInfoContainer: {
    backgroundColor: '#f0f7ff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  additionalInfoTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  additionalInfoText: {
    fontSize: 14,
    color: '#7f8c8d',
    lineHeight: 20,
  },
  noResultContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  noResultIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  noResultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  noResultText: {
    fontSize: 15,
    color: '#7f8c8d',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
    marginBottom: 20,
  },
  tryAgainButton: {
    backgroundColor: '#FFA500',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    width: 150,
  },
  tryAgainButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  startNavigationButton: {
    backgroundColor: '#FFA500',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  startNavigationButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Styles pour les suggestions
  suggestionsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  suggestionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.6,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 10,
  },
  suggestionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  suggestionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  suggestionsCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionsCloseText: {
    fontSize: 18,
    color: '#7f8c8d',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  suggestionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF8E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  suggestionIcon: {
    fontSize: 20,
  },
  suggestionInfo: {
    flex: 1,
  },
  suggestionName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
  },
  suggestionCode: {
    fontSize: 13,
    color: '#7f8c8d',
    marginTop: 2,
  },
  suggestionType: {
    fontSize: 12,
    color: '#FFA500',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginLeft: 10,
  },
  suggestionsEmpty: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  suggestionsEmptyText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
});