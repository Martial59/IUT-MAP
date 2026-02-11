import React, { useState } from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  TextInput,
  Alert,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image
} from 'react-native';

// Ajouter l'import
import { AuthService } from '../service/api';

export default function LoginScreen(props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
  if (!email || !password) {
    window.alert('Error\nPlease fill in all fields');
    return;
  }
  
  if (!emailRegex.test(email)) {
    window.alert('Error\nPlease enter a valid email address');
    return;
  }
  
  setIsLoading(true);
  
  try {
    const response = await AuthService.login(email, password);
    
    // Récupérer les infos utilisateur
    const userEmail = response.user?.email || email;
    const userName = response.user?.name || response.user?.firstName || 'User';
    
    // Utiliser window.confirm au lieu de window.alert
    const shouldContinue = window.confirm(
      `Login Successful! ✅\n\nWelcome back ${userName}!\n\nClick OK to continue to Home.`
    );
    
    if (shouldContinue && props.goToHome) {
      // Passer l'email ou l'utilisateur à la page d'accueil
      props.goToHome(userEmail);
    }
    
  } catch (error) {
    console.error('Login error:', error);
    
    let errorMessage = 'Login failed. Please try again.';
    
    if (error.response) {
      switch (error.response.status) {
        case 401:
          errorMessage = 'Invalid email or password';
          break;
        case 404:
          errorMessage = 'User not found';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later';
          break;
      }
    } else if (error.request) {
      errorMessage = 'No response from server. Check your connection';
    }
    
    window.alert('Login Failed\n' + errorMessage);
    
  } finally {
    setIsLoading(false);
  }
};

  // Rendu - RESTE EXACTEMENT LE MÊME
  return (
    <SafeAreaView style={styles.safeAreaView}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.mainContainer}>
          <View style={styles.formContainer}>
            <View style={styles.logoContainer}>
              <Image source={{uri: './assets/images/pencil1.png'}} style={styles.logoImage} />
            </View>
            <View style={styles.header}>
              <Text style={styles.title}>Stay Connected With Us</Text>
              <Text style={styles.welcomeMsg}>Connect with us an navigate freely in our campus</Text>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="martialngongang59@gmail.com"
                editable={!isLoading}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry={true}
                editable={!isLoading}
              />
            </View>

            <View style={styles.options}>
              <TouchableOpacity
                onPress={() => setKeepLoggedIn(!keepLoggedIn)}
                style={styles.checkboxContainer}
              >
                <View style={[styles.checkbox, keepLoggedIn && styles.checkboxChecked]} />
                <Text style={styles.checkboxLabel}>Keep me logged in</Text>
              </TouchableOpacity>

              <TouchableOpacity>
                <Text style={styles.forgotPassword}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              style={[styles.loginButton, isLoading && styles.buttonDisabled]}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Or log in with</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={styles.socialButton}>
                <Image source={{uri: './assets/images/google.png'}} style={styles.logoImage1} />
                <Text style={styles.socialButtonText}>Google</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialButton}>
                <Image source={{uri: './assets/images/apple.png'}} style={styles.logoImage1} />
                <Text style={styles.socialButtonText}>Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account?</Text>
              <TouchableOpacity onPress={() => props.goToSignup && props.goToSignup()}>
                <Text style={styles.footerLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logoImage1:{
    width:20,
    height:20,
  },
  logoImage: {
    width: 150,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  safeAreaView: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  mainContainer: {
    width: '90%',
    maxWidth: 400,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: -30,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  tagline: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 5,
  },
  welcomeMsg: {
    fontSize: 12,
    color: 'grey',
    textAlign: 'center'
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  header: {
    marginBottom: 25,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
    textAlign: 'center'
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#2c3e50',
  },
  options: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: '#FFA500',
    borderRadius: 4,
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: '#FFA500',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  forgotPassword: {
    fontSize: 14,
    fontWeight: '500',
    color: '#7f8c8d'
  },
  loginButton: {
    backgroundColor: '#FFA500',
    borderRadius: 40,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#95a5a6',
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    fontSize: 12,
    color: '#7f8c8d',
    marginHorizontal: 15,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
    marginBottom: 25,
  },
  socialButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 10,
    minWidth: 100,
    alignItems: 'center',
    flexDirection:'row',
    gap:10,
  },
  socialButtonText: {
    color: '#2c3e50',
    fontSize: 14,
    fontWeight: '650',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  footerLink: {
    fontSize: 14,
    color: '#FFA500',
    fontWeight: 'bold',
    marginLeft: 5,
  },
});