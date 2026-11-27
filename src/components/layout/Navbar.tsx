import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Sparkles,
  Globe,
  User,
  LogIn,
  LayoutDashboard,
  Wand2,
  Box,
  Mail,
  Settings,
  LogOut,
  Bell,
  ChevronDown,
  Palette,
  Users,
  UtensilsCrossed,
  ShieldAlert,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { NotificationCenter } from './NotificationCenter';

interface NavbarProps {
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin, onOpenRegister }) => {
  const { t, i18n } = useTranslation();
  const { user, logout, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [aiDropdownOpen, setAiDropdownOpen] = useState(false);
  const aiDropdownRef = useRef<HTMLDivElement>(null);
  const isHi = i18n.language.startsWith('hi');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (aiDropdownRef.current && !aiDropdownRef.current.contains(event.target as Node)) {
        setAiDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleLanguage = () => {
    const newLang = i18n.language.startsWith('hi') ? 'en' : 'hi';
    i18n.changeLanguage(newLang);
  };

  // Nav Links for Authenticated Users
  const authNavLinks = [
    { to: '/dashboard', label: t('nav.dashboard', 'Dashboard'), icon: LayoutDashboard },
    { to: '/planner', label: isHi ? 'एआई प्लानर' : 'AI Planner', icon: Wand2 },
    { to: '/studio', label: isHi ? '3D स्टूडियो' : '3D Studio', icon: Box },
    { to: '/invitations', label: isHi ? 'डिजिटल निमंत्रण' : 'Invitations', icon: Mail },
    { to: '/nova', label: 'NOVA AI', icon: Sparkles },
  ];

  // AI Suite Links for Dropdown & Mobile
  const aiSuiteLinks = [
    { to: '/decor-studio', label: isHi ? 'डेकोरेशन स्टूडियो' : 'Decoration Studio', icon: Palette, badge: 'New' },
    { to: '/seating-planner', label: isHi ? 'सीटिंग अरेंजमेंट' : 'Seating Planner', icon: Users, badge: 'AI' },
    { to: '/catering-planner', label: isHi ? 'केटरिंग व मेन्यू' : 'Catering Planner', icon: UtensilsCrossed, badge: 'AI' },
    { to: '/risk-predictor', label: isHi ? 'इवेंट रिस्क प्रेडिक्टर' : 'Risk Predictor', icon: ShieldAlert, badge: 'AI' },
    { to: '/vendor-finder', label: isHi ? 'लोकल वेंडर फाइंडर' : 'Local Vendor Finder', icon: MapPin, badge: 'OSM' },
  ];

  // Nav Links for Public Landing Page
  const publicNavLinks = [
    { href: '#how-it-works', label: t('nav.howItWorks') },
    { href: '#features', label: t('nav.features') },
    { href: '#categories', label: t('nav.categories') },
    { href: '#nova-ai', label: t('nav.aiNova') },
    { href: '#about', label: t('nav.about') },
    { href: '#faq', label: t('nav.faq') },
    { href: '#contact', label: t('nav.contact') },
  ];

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  const isPublicPage = location.pathname === '/';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled || !isPublicPage
          ? 'bg-[#FFFDF9]/95 dark:bg-planova-dark-bg/95 backdrop-blur-md shadow-warm-sm border-b border-planova-cream-300 dark:border-planova-dark-border py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-2xl bg-planova-cream-200 dark:bg-planova-dark-card border border-planova-pink/50 flex items-center justify-center p-1.5 shadow-warm-sm group-hover:scale-105 transition-transform duration-200">
              <div className="relative w-full h-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-planova-rose group-hover:text-planova-brown transition-colors" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-planova-olive border border-white" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-2xl font-bold tracking-wider text-planova-brown dark:text-planova-cream-100 leading-none">
                PLANOVA
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-planova-rose font-sans mt-0.5">
                {i18n.language.startsWith('hi') ? 'स्मार्ट प्लानिंग। भव्य उत्सव।' : 'Plan Smart. Celebrate Big.'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6">
            {user
              ? (
                <>
                  {authNavLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.to;
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        className={`flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors px-3 py-1.5 rounded-xl ${
                          isActive
                            ? 'bg-planova-rose/15 text-planova-rose'
                            : 'text-planova-brown/80 dark:text-planova-dark-text hover:text-planova-rose'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{link.label}</span>
                      </Link>
                    );
                  })}

                  {/* AI Tools Dropdown */}
                  <div className="relative" ref={aiDropdownRef}>
                    <button
                      onClick={() => setAiDropdownOpen(!aiDropdownOpen)}
                      className={`flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition-colors px-3 py-1.5 rounded-xl ${
                        aiSuiteLinks.some((l) => location.pathname === l.to)
                          ? 'bg-planova-rose/15 text-planova-rose'
                          : 'text-planova-brown/80 dark:text-planova-dark-text hover:text-planova-rose'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-planova-rose" />
                      <span>{isHi ? 'एआई टूल्स' : 'AI Tools'}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>

                    {aiDropdownOpen && (
                      <div className="absolute left-0 mt-2 w-56 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-lg p-2 space-y-1 animate-fade-in z-50">
                        {aiSuiteLinks.map((item) => {
                          const Icon = item.icon;
                          const active = location.pathname === item.to;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              onClick={() => setAiDropdownOpen(false)}
                              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                                active
                                  ? 'bg-planova-rose text-white font-bold'
                                  : 'text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-planova-rose'}`} />
                                <span>{item.label}</span>
                              </div>
                              {item.badge && (
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                  active ? 'bg-white/20 text-white' : 'bg-planova-olive/30 text-planova-brown'
                                }`}>
                                  {item.badge}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )
              : publicNavLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium text-planova-brown/80 dark:text-planova-dark-text hover:text-planova-rose transition-colors relative py-1 hover:after:w-full after:w-0 after:h-0.5 after:bg-planova-rose after:absolute after:bottom-0 after:left-0 after:transition-all after:duration-200"
                  >
                    {link.label}
                  </a>
                ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-planova-brown/20 dark:border-planova-dark-border bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text text-xs font-semibold hover:bg-planova-cream-200 transition-colors"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-planova-rose" />
              <span>{i18n.language.startsWith('hi') ? 'English' : 'हिंदी'}</span>
            </button>

            {user ? (
              /* Authenticated User Menu */
              <div className="flex items-center gap-2">
                <NotificationCenter />
                <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 p-1.5 pr-3 rounded-2xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card hover:border-planova-rose transition-all shadow-warm-sm"
                >
                  <div className="w-7 h-7 rounded-xl bg-planova-cream-200 overflow-hidden flex items-center justify-center text-sm font-bold text-planova-brown border border-planova-rose/40">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <span>👑</span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text truncate max-w-[110px]">
                    {user.fullName.split(' ')[0]}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-lg p-2 space-y-1 animate-fade-in z-50">
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface"
                    >
                      <User className="w-4 h-4 text-planova-rose" />
                      <span>{isHi ? 'मेरी प्रोफ़ाइल' : 'My Profile'}</span>
                    </Link>

                    <Link
                      to="/settings"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface"
                    >
                      <Settings className="w-4 h-4 text-planova-olive" />
                      <span>{isHi ? 'सेटिंग्स' : 'Settings'}</span>
                    </Link>

                    <div className="border-t border-planova-cream-200 dark:border-planova-dark-border my-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{isHi ? 'लॉगआउट' : 'Sign Out'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            ) : (
              /* Public Auth Buttons */
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    await enterDemoMode();
                    navigate('/dashboard');
                  }}
                  className="bg-planova-cream-200/60 border-planova-rose/40 text-planova-brown hover:bg-planova-cream-300 font-semibold text-xs"
                  leftIcon={<Sparkles className="w-3.5 h-3.5 text-planova-rose" />}
                >
                  {isHi ? 'एक्सप्लोर डेमो' : 'Explore Demo'}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onOpenLogin}
                  leftIcon={<LogIn className="w-4 h-4 text-planova-rose" />}
                >
                  {t('nav.login')}
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={onOpenRegister}
                  leftIcon={<User className="w-4 h-4" />}
                >
                  {t('nav.register')}
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            {user && <NotificationCenter />}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1 rounded-lg border border-planova-brown/20 dark:border-planova-dark-border bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text text-xs font-semibold"
            >
              {i18n.language.startsWith('hi') ? 'EN' : 'हिं'}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream/60 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-4 pt-4 pb-6 px-4 bg-white/95 dark:bg-planova-dark-card/95 backdrop-blur-md rounded-2xl border border-planova-cream-300 dark:border-planova-dark-border shadow-warm-lg animate-fade-in">
            <nav className="flex flex-col gap-2">
              {user
                ? (
                  <>
                    {authNavLinks.map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.to}
                          to={link.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2.5 text-xs font-semibold text-planova-brown dark:text-planova-dark-text py-2 px-3 rounded-xl hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface"
                        >
                          <Icon className="w-4 h-4 text-planova-rose" />
                          <span>{link.label}</span>
                        </Link>
                      );
                    })}

                    <div className="mt-2 pt-2 border-t border-planova-cream-200 dark:border-planova-dark-border">
                      <p className="px-3 text-[10px] uppercase font-bold text-planova-brown/50 tracking-wider mb-1">
                        {isHi ? 'उन्नत एआई टूल्स' : 'AI Intelligence Suite'}
                      </p>
                      {aiSuiteLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.to}
                            to={link.to}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between text-xs font-semibold text-planova-brown dark:text-planova-dark-text py-2 px-3 rounded-xl hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface"
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-planova-rose" />
                              <span>{link.label}</span>
                            </div>
                            {link.badge && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-planova-olive/30 text-planova-brown">
                                {link.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  </>
                )
                : publicNavLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs font-semibold text-planova-brown dark:text-planova-dark-text py-2 px-3 rounded-lg hover:bg-planova-cream-100 dark:hover:bg-planova-dark-surface transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
            </nav>

            <div className="mt-4 pt-4 border-t border-planova-cream-200 dark:border-planova-dark-border flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-xs font-bold text-planova-brown dark:text-planova-dark-text py-2 px-3 rounded-lg hover:bg-planova-cream-100"
                  >
                    <User className="w-4 h-4 text-planova-rose" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-xs font-bold text-planova-brown dark:text-planova-dark-text py-2 px-3 rounded-lg hover:bg-planova-cream-100"
                  >
                    <Settings className="w-4 h-4 text-planova-olive" />
                    <span>Settings</span>
                  </Link>
                  <Button
                    variant="outline"
                    className="w-full justify-center text-rose-600 border-rose-300 mt-1"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="primary"
                    className="w-full justify-center shadow-rose-glow"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await enterDemoMode();
                      navigate('/dashboard');
                    }}
                    leftIcon={<Sparkles className="w-4 h-4" />}
                  >
                    {isHi ? 'एक्सप्लोर प्लानोवा डेमो' : 'Explore PLANOVA Demo'}
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-center"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenLogin?.();
                    }}
                  >
                    {t('nav.login')}
                  </Button>
                  <Button
                    variant="primary"
                    className="w-full justify-center"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenRegister?.();
                    }}
                  >
                    {t('nav.register')}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
