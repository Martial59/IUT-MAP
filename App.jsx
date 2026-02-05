import React, { useState } from "react";
import LoginScreen from "./src/screens/LoginScreen.jsx";
import SignupScreen from "./src/screens/SignupScreen.jsx";
import HomeScreen from "./src/screens/HomeScreen.jsx";

function App() {
  const [currentScreen, setCurrentScreen] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const goToLogin = () => {
    setCurrentScreen("login");
  };

  const goToSignup = () => {
    setCurrentScreen("signup");
  };

  const goToHome = () => {
    setIsLoggedIn(true);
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
    default:
      return <LoginScreen goToSignup={goToSignup} goToHome={goToHome} />;
  }
}

export default App;