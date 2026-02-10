import React, { useState } from "react";
import LoginScreen from "./src/screens/LoginScreen.jsx";
import SignupScreen from "./src/screens/SignupScreen.jsx";
import HomeScreen from "./src/screens/HomeScreen.jsx";

function App() {
  const [currentScreen, setCurrentScreen] = useState("Login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const goToLogin = () => {
    setCurrentScreen("Login");
    isLoggedIn(false);
  };

  const goToSignup = () => {
    setCurrentScreen("signup");
  };

  const goToHome = (email) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    setCurrentScreen("home");
  };

  if (isLoggedIn) {
    return <HomeScreen />;
  }

  switch (currentScreen) {
    case "login":
      return <LoginScreen goToSignup={goToSignup} goToHome={goToHome} />;
    case "signup":
      return <SignupScreen goToLogin={goToLogin} />;
    case "home":
      return <HomeScreen userEmail={userEmail} goToLogin={goToLogin} />  
    default:
      return <LoginScreen goToSignup={goToSignup} goToHome={goToHome} />;
  }
}

export default App;