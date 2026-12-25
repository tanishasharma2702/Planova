import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sparkles } from 'lucide-react';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, enterDemoMode } = useAuth();

  useEffect(() => {
    // If not logged in and not loading, automatically activate Maya demo session
    // so college presentation judges / reviewers can access all features seamlessly without authentication hurdles
    if (!loading && !user) {
      enterDemoMode();
    }
  }, [loading, user, enterDemoMode]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 rounded-3xl bg-planova-cream-200 dark:bg-planova-dark-card border border-planova-pink/40 flex items-center justify-center text-planova-rose shadow-warm-md animate-pulse">
          <Sparkles className="w-7 h-7 text-planova-rose" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
          Entering PLANOVA as Maya (Demo Host)...
        </p>
      </div>
    );
  }

  return <>{children}</>;
};
