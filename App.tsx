
import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { ViewState } from './types';
import { auth } from './services/firebase';

function App() {
  const [viewState, setViewState] = useState<ViewState>(ViewState.LANDING);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setViewState(ViewState.DASHBOARD);
      } else {
        // Only reset to LANDING if we are currently in DASHBOARD
        // This allows users to stay on SIGN_IN / SIGN_UP screens without being kicked out
        if (viewState === ViewState.DASHBOARD) {
            setViewState(ViewState.LANDING);
        }
      }
    });
    return () => unsubscribe();
  }, [viewState]);

  // Simple routing simulation
  switch (viewState) {
    case ViewState.LANDING:
      return <LandingPage setViewState={setViewState} />;
    
    case ViewState.SIGN_IN:
    case ViewState.SIGN_UP:
      return (
        <Auth 
          viewState={viewState} 
          setViewState={setViewState} 
          onLogin={() => setViewState(ViewState.DASHBOARD)} 
        />
      );

    case ViewState.DASHBOARD:
      return <Dashboard setViewState={setViewState} />;

    default:
      return <LandingPage setViewState={setViewState} />;
  }
}

export default App;
