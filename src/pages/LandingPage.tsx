import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../features/landing/HeroSection';
import { HowItWorksSection } from '../features/landing/HowItWorksSection';
import { AboutSection } from '../features/landing/AboutSection';
import { FeaturesSection } from '../features/landing/FeaturesSection';
import { CategoriesSection } from '../features/landing/CategoriesSection';
import { NovaAiIntroSection } from '../features/landing/NovaAiIntroSection';
import { WhyChooseSection } from '../features/landing/WhyChooseSection';
import { FaqSection } from '../features/landing/FaqSection';
import { ContactSection } from '../features/landing/ContactSection';
import { AuthModal } from '../features/auth/AuthModal';
import { EventCategoryModal } from '../features/landing/EventCategoryModal';
import { EventCategoryInfo } from '../types';

export const LandingPage: React.FC = () => {
  const { user, enterDemoMode } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleExploreDemo = async () => {
    await enterDemoMode();
    navigate('/dashboard');
  };

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedCategory, setSelectedCategory] = useState<EventCategoryInfo | null>(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  useEffect(() => {
    if (location.state && (location.state as { openAuth?: boolean }).openAuth) {
      setAuthMode('login');
      setAuthModalOpen(true);
    }
  }, [location]);

  const handleOpenLogin = () => {
    setAuthMode('login');
    setAuthModalOpen(true);
  };

  const handleOpenRegister = () => {
    if (user) {
      navigate('/planner');
      return;
    }
    setAuthMode('register');
    setAuthModalOpen(true);
  };

  const handleCategorySelect = (category: EventCategoryInfo) => {
    setSelectedCategory(category);
    setCategoryModalOpen(true);
  };

  const handlePlanCategory = (category: EventCategoryInfo) => {
    setSelectedCategory(category);
    setCategoryModalOpen(false);
    if (user) {
      navigate('/planner');
      return;
    }
    setAuthMode('register');
    setAuthModalOpen(true);
  };

  const handleSelectFeature = (featureName: string) => {
    if (user) {
      navigate('/dashboard');
      return;
    }
    setAuthMode('register');
    setAuthModalOpen(true);
  };

  const handleExploreThemes = () => {
    const el = document.getElementById('features');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-planova-brown overflow-x-hidden selection:bg-planova-rose/20 selection:text-planova-brown">
      {/* Top Navbar */}
      <Navbar
        onOpenLogin={handleOpenLogin}
        onOpenRegister={handleOpenRegister}
      />

      {/* Main Landing Page Content */}
      <main className="flex-grow">
        {/* 1. Hero Section with dynamic blueprint */}
        <HeroSection
          onStartPlanning={handleOpenRegister}
          onExploreThemes={handleExploreThemes}
          onExploreDemo={handleExploreDemo}
        />

        {/* 2. How PLANOVA Works (4-Step Workflow) */}
        <HowItWorksSection />

        {/* 3. Features & Services */}
        <FeaturesSection onSelectFeature={handleSelectFeature} />

        {/* 4. Event Categories with Deep Culturally Nuanced Options */}
        <CategoriesSection
          onSelectCategory={handleCategorySelect}
          onPlanCategory={handlePlanCategory}
        />

        {/* 5. NOVA AI Assistant Spotlight */}
        <NovaAiIntroSection />

        {/* 6. Why Choose PLANOVA (Comparison Matrix) */}
        <WhyChooseSection />

        {/* 7. About PLANOVA (Mission & Cultural Story) */}
        <AboutSection />

        {/* 8. Frequently Asked Questions */}
        <FaqSection />

        {/* 9. Contact Section & Experience Centre */}
        <ContactSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Auth Modal (Login / Register) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />

      {/* Event Category Exploration Modal */}
      <EventCategoryModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        category={selectedCategory}
        onPlanEvent={handlePlanCategory}
      />
    </div>
  );
};
