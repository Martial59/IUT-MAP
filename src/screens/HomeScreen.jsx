import React, { useState, useCallback } from 'react';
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
} from 'react-native';

const { width, height } = Dimensions.get('window');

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
              {/* Colonne gauche - Image */}
              <View style={styles.imageColumn}>
                <Image 
                  source={{uri: selectedCard.image}} 
                  style={styles.modalImage}
                />
              </View>
              
              {/* Colonne droite - Informations */}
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
                </View>

                <View style={styles.formContainer}>
                  <Text style={styles.formTitle}>Plan Your Route</Text>
                
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Departure Point</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Enter your current location"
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

export default function HomeScreen({ userEmail, goToLogin }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchQuery1, setSearchQuery1] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [departure, setDeparture] = useState('');
  
  const featuredCards = [
    {
      id: 1,
      title: "AMPHI A",
      detail: "N° of Places: 350",
      image: './assets/images/AmphiA.png',
      type: "Amphitheater"
    },
    {
      id: 2,
      title: "GI Departement",
      detail: "Head of departement office",
      image: './assets/images/chefD_office.png',
      type: "Department"
    },
    {
      id: 3,
      title: "AMPHI B",
      detail: "N° of Places: 350",
      image: './assets/images/AmphiA.png',
      type: "Amphitheater"
    },
    {
      id: 4,
      title: "Football Stadium",
      detail: "Football grass field",
      image: './assets/images/football_stadium.jpg',
      type: "Stadium"
    },
    {
      id: 5,
      title: "Basketball Stadium",
      detail: "IUT BasketBall Field",
      image: './assets/images/Basket_stadium.png',
      type: "Stadium"
    },
    {
      id: 6,
      title: "Academic Service",
      detail: "Administrative office",
      image: './assets/images/chefD_office2.webp',
      type: "Administration"
    },
    {
      id: 7,
      title: "GTR Departement",
      detail: "Head of departement office",
      image: './assets/images/scolarite.jpg',
      type: "Department"
    }
  ];

  const handleSearch = () => {
    setIsLoading(true);
    setTimeout(() => {
       setIsLoading(false);
    }, 1000);
  }

  const handleCardPress = useCallback((card) => {
    setSelectedCard(card);
    setDeparture('');
    setIsModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalVisible(false);
    setSelectedCard(null);
    setDeparture('');
  }, []);

  const handleNavigate = useCallback(() => {
    // Ici, vous pouvez ajouter la logique de navigation/routage
    console.log(`Navigation de: ${departure} vers: ${selectedCard?.title}`);
    // Fermer la modal après action
    handleCloseModal();
  }, [departure, selectedCard, handleCloseModal]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Image source={{uri: './assets/images/user.png'}} style={styles.logoImage} />
          <View style={styles.userInfo}>
            <Text style={styles.greeting}>Yo Martial</Text>
            <Text style={styles.welcome}>Welcome Back</Text>
          </View>
          <TouchableOpacity onPress={goToLogin} style={styles.profileContainer}>
            <Image source={{uri: './assets/images/notif.png'}} style={styles.logoImage} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Image source={{uri: './assets/images/search.png'}} style={styles.logoImage} />
            <TextInput
              style={styles.searchInput}
              placeholder="Departure..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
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
              placeholder="Destination..."
              placeholderTextColor="#999"
              value={searchQuery1}
              onChangeText={setSearchQuery1}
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
              style={styles.Btn} 
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFA500" />
              ) : (
                <Text style={styles.submitText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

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
              <Text style={styles.cardTitle}>Staduim</Text>
              <Text style={styles.cardSubtitle}>Sport & Distraction </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickCard}>
              <View style={styles.cardIcon}>
                <Text style={styles.iconText}>🅿️</Text>
              </View>
              <Text style={styles.cardTitle}>Parking</Text>
              <Text style={styles.cardSubtitle}>Vehicle safetly & temporarily</Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}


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
    flexDirection:'row',
    justifyContent:'center',
    gap:30
  },
  searchBar: {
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
  },
  clearButton: {
    fontSize: 20,
    color: '#7f8c8d',
    paddingHorizontal: 5,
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
    gap:10,
    alignItems:'center',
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
  featuredCard:{
    paddingTop:20,
    flexDirection:'row',
    gap:20,
  },
  cardImg: {
    width: '100%',
    height: 200,
    borderRadius: 15,
  },
  globalCard:{
    backgroundColor: 'white',
    width:300,
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor:'#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardContent:{
    paddingTop:20,
  },
  cardMainTitle:{
    fontWeight:'bold',
    fontSize:20,
    fontFamily:'sans-serif'
  },
  cardActions:{
    flexDirection:'row',
    gap : 50,
  },
  cardDetail:{
    paddingTop:10,
    fontWeight:50,
    color:'grey',
    fontFamily:'sans-serif'
  },
  visitButton:{
    backgroundColor:'orange',
    width:90,
    height:40,
    borderRadius:20,
  },
  visitButtonText:{
    color:'white',
    textAlign:'center',
    fontWeight:'bold',
    fontSize:'200',
    paddingTop:10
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
  Btn:{
    height:50,
    width:80,
    justifyContent:'center'
  },
  submitText:{
    fontFamily:'sans-serif',
    fontWeight:'bold',
    fontSize:'300',
    color:'#FFFFFF',
    backgroundColor:'orange',
    textAlign:'center',
    borderRadius:20,
    height:40,
    paddingTop:12,
    paddingLeft:12,
    paddingRight:12
  },
  
  // Modal Styles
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
    width: width * 0.95, // Un peu plus large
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
  
  // Styles pour la disposition en ligne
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
});