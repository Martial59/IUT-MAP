import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { AuthService } from '../service/api';

export default function SignupScreen(props) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cPassword, setCPassword] = useState('');
  const [phNumber, setPhNumber] = useState('');
  const [checked, setChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showCPassword, setShowCPassword] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[0-9]{10,15}$/;

  const handleSignup = async () => {
    // Validation de tous les champs
    if (!firstName || !lastName || !email || !password || !cPassword || !phNumber) {
      window.alert('Error: Please fill in all fields');
      return;
    }

    if (password !== cPassword) {
      window.alert('Error: Passwords do not match');
      return;
    }

    if (password.length < 6) {
      window.alert('Error: Password must be at least 6 characters');
      return;
    }

    if (!emailRegex.test(email)) {
      window.alert('Error: Please enter a valid email address');
      return;
    }

    if (!phoneRegex.test(phNumber.replace(/\s/g, ''))) {
      window.alert('Error: Please enter a valid phone number');
      return;
    }

    if (!checked) {
      window.alert('Error: You must agree to the Terms and Privacy Policy');
      return;
    }

    setIsLoading(true);
    
    try {
      // Préparer les données pour l'API
      const userData = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        phoneNumber: phNumber.replace(/\s/g, ''),
        role: 'STUDENT', // Important: en majuscules
      };
      
      console.log('Sending registration data:', userData);
      
      // Appel à l'API d'inscription
      const response = await AuthService.register(userData);
      
      // Succès - afficher message et rediriger
      window.alert(
        `Account Created Successfully! 🎉\n\nWelcome ${firstName} ${lastName}! Your account has been created.\n\nYou can now log in with your credentials.`
      );
      
      // Rediriger vers la page de connexion
      if (props.goToLogin) {
        props.goToLogin();
      }
      
    } catch (error) {
      console.error('Signup error details:', error);
      console.error('Error response:', error.response?.data);
      
      // Messages d'erreur spécifiques
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.response) {
        switch (error.response.status) {
          case 409:
            errorMessage = 'Email already registered. Please use a different email or login.';
            break;
          case 400:
            errorMessage = error.response.data?.message || 'Invalid data. Please check your inputs.';
            break;
          case 422:
            errorMessage = 'Validation failed. Please check all fields.';
            break;
          case 500:
            errorMessage = 'Server error. Please try again later.';
            break;
        }
      } else if (error.request) {
        errorMessage = 'No response from server. Check your internet connection.';
      } else {
        errorMessage = error.message || 'Registration failed. Please try again.';
      }
      
      window.alert('Registration Failed\n' + errorMessage);
      
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeAreaView}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            <View style={styles.formCard}>
              <View style={styles.header}>
                <Text style={styles.tagline}>Create Account</Text>
              </View>
              
              {/* First Name Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>First Name</Text>
                <TextInput
                  style={styles.input}
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="Kouasseu"
                  placeholderTextColor="#999"
                  autoCapitalize="words"
                  editable={!isLoading}
                  returnKeyType="next"
                />
              </View>

              {/* Last Name Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Martial"
                  placeholderTextColor="#999"
                  autoCapitalize="words"
                  editable={!isLoading}
                  returnKeyType="next"
                />
              </View>

              {/* Email Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="martialngongang59@gmail.com"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                  returnKeyType="next"
                />
              </View>

              {/* Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#999"
                    secureTextEntry={!showPassword}
                    editable={!isLoading}
                    returnKeyType="next"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                    disabled={isLoading}
                  >
                    <Text style={styles.eyeIconText}>
                      {showPassword ? '🙈' : '👁️'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.input, styles.passwordInput]}
                    value={cPassword}
                    onChangeText={setCPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#999"
                    secureTextEntry={!showCPassword}
                    editable={!isLoading}
                    returnKeyType="next"
                  />
                  <TouchableOpacity
                    onPress={() => setShowCPassword(!showCPassword)}
                    style={styles.eyeIcon}
                    disabled={isLoading}
                  >
                    <Text style={styles.eyeIconText}>
                      {showCPassword ? '🙈' : '👁️'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Phone Number Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={phNumber}
                  onChangeText={setPhNumber}
                  placeholder="+237 656 462 875"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  editable={!isLoading}
                  returnKeyType="done"
                />
              </View>

              {/* Terms and Conditions */}
              <View style={styles.termsContainer}>
                <TouchableOpacity
                  onPress={() => setChecked(!checked)}
                  style={styles.checkboxContainer}
                  disabled={isLoading}
                >
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={styles.checkboxLabel}>
                    I agree to the{' '}
                    <Text style={styles.linkText}>Terms of Use</Text> and{' '}
                    <Text style={styles.linkText}>Privacy Policy</Text>
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Sign Up Button */}
              <TouchableOpacity
                onPress={handleSignup}
                style={[styles.signupButton, isLoading && styles.buttonDisabled]}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.signupButtonText}>Sign Up</Text>
                )}
              </TouchableOpacity>

              {/* Login Link */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity 
                  onPress={() => props.goToLogin && props.goToLogin()}
                  disabled={isLoading}
                >
                  <Text style={styles.loginLink}>Log In</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  container: {
    width: '92%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
    paddingBottom: 0,
  },
  header: {
    alignItems: 'center',
    marginBottom: 0,
    marginTop: 0,
    width: '100%',
  },
  tagline: {
    fontSize: 30,
    color: '#00000',
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 20
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 50,
    width: '100%',
    minHeight: '700',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 18,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '650',
    color: '#2c3e50',
    marginBottom: 8, // Réduit de 20 à 8 pour plus d'espace
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#2c3e50',
    width: '100%',
  },
  passwordContainer: {
    position: 'relative',
    width: '100%',
  },
  passwordInput: {
    paddingRight: 45,
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
    padding: 4,
  },
  eyeIconText: {
    fontSize: 18,
  },
  termsContainer: {
    marginTop: 25, // Réduit de 100 à 25 pour compenser les champs supplémentaires
    marginBottom: 20,
    width: '100%',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#FFA500',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  checkboxChecked: {
    backgroundColor: '#FFA500',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    flex: 1,
    lineHeight: 20,
    flexWrap: 'wrap',
  },
  linkText: {
    color: '#FFA500',
    fontWeight: 'bold',
  },
  signupButton: {
    backgroundColor: '#FFA500',
    borderRadius: 40,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: '#95a5a6',
  },
  signupButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 20,
    width: '100%',
  },
  footerText: {
    fontSize: 15,
    color: '#7f8c8d',
  },
  loginLink: {
    fontSize: 15,
    color: '#FFA500',
    fontWeight: 'bold',
    marginLeft: 5,
  },
});