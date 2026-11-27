import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      title="Back to Top"
      className="fixed bottom-24 right-7 z-40 p-2.5 rounded-full bg-white dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-md hover:bg-planova-cream-200 hover:text-planova-rose hover:scale-110 active:scale-95 transition-all duration-200"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};
