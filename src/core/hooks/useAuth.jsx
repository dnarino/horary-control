import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabaseMock } from '../../infrastructure/supabaseMock';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function checkSession() {
      setLoading(true);
      try {
        const activeSession = await supabaseMock.getSession();
        setSession(activeSession);
      } catch (err) {
        console.error("Error fetching session:", err);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await supabaseMock.signIn(email, password);
      // Wait to set session if group selection is required
      if (!response.requiresGroupSelection) {
        setSession(response);
      }
      return response;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const finalizeLogin = async (user, groupId) => {
    setLoading(true);
    setError(null);
    try {
      const activeSession = await supabaseMock.finalizeLogin(user, groupId);
      setSession(activeSession);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email, password, metadata) => {
    setLoading(true);
    setError(null);
    try {
      await supabaseMock.signUp(email, password, metadata);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await supabaseMock.signOut();
      setSession(null);
    } catch (err) {
      console.error("Error signing out:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ session, loading, error, signIn, finalizeLogin, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
