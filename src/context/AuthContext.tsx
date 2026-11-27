import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, isFirebaseConfigured } from '../services/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  deleteUser as firebaseDeleteUser,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { UserProfile, Language, ThemeMode } from '../types';
import { getUserProfile, saveUserProfile, updateUserProfile, deleteEvent, getEventsByUser, seedDemoData } from '../services/dataService';
import { DEMO_USER_ID, DEMO_USER_PROFILE } from '../data/demoData';
import i18n from '../services/i18n';

interface RegisterData {
  fullName: string;
  age: number;
  email: string;
  address: string;
  state: string;
  city: string;
  password: string;
  photoURL?: string;
  avatarId?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  isDemoMode: boolean;
  enterDemoMode: () => Promise<void>;
  resetDemoData: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileDetails: (updates: Partial<UserProfile>) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  setLanguage: (lang: Language) => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Apply theme to document
  const applyTheme = (theme: ThemeMode) => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  // Sync theme and language upon user change
  useEffect(() => {
    if (user) {
      if (user.language && i18n.language !== user.language) {
        i18n.changeLanguage(user.language);
      }
      if (user.theme) {
        applyTheme(user.theme);
      }
    } else {
      // Check saved local theme or system
      const savedTheme = (localStorage.getItem('planova_theme') as ThemeMode) || 'light';
      applyTheme(savedTheme);
    }
  }, [user]);

  // Listen to system theme changes when in system mode
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (user?.theme === 'system' || (!user && localStorage.getItem('planova_theme') === 'system')) {
        applyTheme('system');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [user]);

  // Initial auth sync
  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        setFirebaseUser(fbUser);
        if (fbUser) {
          const profile = await getUserProfile(fbUser.uid);
          setUser(profile);
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Check local active session
      try {
        const storedActiveId = localStorage.getItem('planova_active_uid');
        if (storedActiveId) {
          getUserProfile(storedActiveId).then((profile) => {
            setUser(profile);
            setLoading(false);
          });
        } else {
          setLoading(false);
        }
      } catch {
        setLoading(false);
      }
    }
  }, []);

  const register = async (data: RegisterData) => {
    setLoading(true);
    try {
      let uid = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

      if (isFirebaseConfigured && auth) {
        const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);
        uid = cred.user.uid;
      }

      const initialProfile: UserProfile = {
        uid,
        email: data.email,
        fullName: data.fullName,
        age: Number(data.age),
        address: data.address,
        state: data.state,
        city: data.city,
        photoURL: data.photoURL || '',
        avatarId: data.avatarId || 'av1',
        createdAt: new Date().toISOString(),
        language: (i18n.language.startsWith('hi') ? 'hi' : 'en') as Language,
        theme: 'light',
        notifications: {
          email: true,
          eventReminders: true,
          budgetAlerts: true,
          aiSuggestions: true,
        },
        privacy: {
          shareAnalytics: false,
          showProfileToGuests: true,
        },
      };

      await saveUserProfile(initialProfile);
      localStorage.setItem('planova_active_uid', uid);
      setUser(initialProfile);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const profile = await getUserProfile(cred.user.uid);
        setUser(profile);
      } else {
        // Authenticate against stored users
        const raw = localStorage.getItem('planova_store_users');
        const users: UserProfile[] = raw ? JSON.parse(raw) : [];
        const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!found) {
          throw new Error('No account found with this email address. Please register.');
        }
        localStorage.setItem('planova_active_uid', found.uid);
        setUser(found);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await firebaseSignOut(auth);
      }
      localStorage.removeItem('planova_active_uid');
      setUser(null);
      setFirebaseUser(null);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, email);
    }
  };

  const updateProfileDetails = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    await updateUserProfile(user.uid, updates);
    setUser(updated);
  };

  const changePassword = async (newPassword: string) => {
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await firebaseUpdatePassword(auth.currentUser, newPassword);
    }
  };

  const deleteAccount = async () => {
    if (!user) return;
    const uid = user.uid;

    // Delete all events created by user
    const userEvents = await getEventsByUser(uid);
    for (const evt of userEvents) {
      await deleteEvent(evt.id);
    }

    if (isFirebaseConfigured && auth && auth.currentUser) {
      await firebaseDeleteUser(auth.currentUser);
    }

    // Remove from local persistent storage
    try {
      const raw = localStorage.getItem('planova_store_users');
      if (raw) {
        const users: UserProfile[] = JSON.parse(raw);
        localStorage.setItem(
          'planova_store_users',
          JSON.stringify(users.filter((u) => u.uid !== uid))
        );
      }
    } catch {}

    localStorage.removeItem('planova_active_uid');
    setUser(null);
    setFirebaseUser(null);
  };

  const setLanguage = async (lang: Language) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('planova_lng', lang);
    if (user) {
      await updateProfileDetails({ language: lang });
    }
  };

  const setTheme = async (theme: ThemeMode) => {
    applyTheme(theme);
    localStorage.setItem('planova_theme', theme);
    if (user) {
      await updateProfileDetails({ theme });
    }
  };

  const isDemoMode = user?.uid === DEMO_USER_ID;

  const enterDemoMode = async () => {
    setLoading(true);
    try {
      await seedDemoData();
      localStorage.setItem('planova_active_uid', DEMO_USER_ID);
      setUser(DEMO_USER_PROFILE);
    } finally {
      setLoading(false);
    }
  };

  const resetDemoData = async () => {
    setLoading(true);
    try {
      await seedDemoData();
      setUser(DEMO_USER_PROFILE);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        isDemoMode,
        enterDemoMode,
        resetDemoData,
        register,
        login,
        logout,
        resetPassword,
        updateProfileDetails,
        changePassword,
        deleteAccount,
        setLanguage,
        setTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
