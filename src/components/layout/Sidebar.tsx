import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Wand2,
  Palette,
  Users,
  UtensilsCrossed,
  ShieldAlert,
  MapPin,
  IndianRupee,
  Mail,
  Box,
  CheckSquare,
  Briefcase,
  FileText,
  Bell,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LogOut,
  Globe,
  RefreshCw,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getEventsByUser } from '../../services/dataService';
import { DEMO_EVENT_ID } from '../../data/demoData';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onCloseMobile }) => {
  const { t, i18n } = useTranslation();
  const { user, logout, isDemoMode, enterDemoMode, resetDemoData } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isHi = i18n.language.startsWith('hi');

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('planova_sidebar_collapsed') === 'true';
  });

  const [activeEventId, setActiveEventId] = useState<string>(DEMO_EVENT_ID);

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        if (events && events.length > 0) {
          setActiveEventId(events[0].id);
        }
      });
    }
  }, [user]);

  const handleItemClick = async (to: string) => {
    onCloseMobile();
    if (!user) {
      await enterDemoMode();
    }
  };

  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem('planova_sidebar_collapsed', String(next));
  };

  const toggleLanguage = () => {
    const nextLang = isHi ? 'en' : 'hi';
    i18n.changeLanguage(nextLang);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // 17 Standard Sidebar Navigation Items grouped into logical sections
  const corePlanningLinks = [
    {
      to: '/dashboard',
      label: isHi ? 'डैशबोर्ड' : 'Dashboard',
      icon: LayoutDashboard,
      active: location.pathname === '/dashboard',
    },
    {
      to: '/planner',
      label: isHi ? 'एआई इवेंट प्लानर' : 'Event Planner',
      icon: Wand2,
      active: location.pathname === '/planner',
      badge: 'AI',
    },
  ];

  const aiIntelligenceLinks = [
    {
      to: '/decor-studio',
      label: isHi ? 'एआई डेकोरेशन स्टूडियो' : 'AI Decoration Studio',
      icon: Palette,
      active: location.pathname === '/decor-studio',
      badge: 'New',
    },
    {
      to: '/seating-planner',
      label: isHi ? 'सीटिंग अरेंजमेंट' : 'Seating Arrangement',
      icon: Users,
      active: location.pathname === '/seating-planner',
      badge: 'AI',
    },
    {
      to: '/catering-planner',
      label: isHi ? 'केटरिंग व मेन्यू' : 'Catering Planner',
      icon: UtensilsCrossed,
      active: location.pathname === '/catering-planner',
      badge: 'AI',
    },
    {
      to: '/risk-predictor',
      label: isHi ? 'इवेंट रिस्क प्रेडिक्टर' : 'Event Risk Predictor',
      icon: ShieldAlert,
      active: location.pathname === '/risk-predictor',
      badge: 'AI',
    },
    {
      to: '/vendor-finder',
      label: isHi ? 'लोकल वेंडर फाइंडर' : 'Local Vendor Finder',
      icon: MapPin,
      active: location.pathname === '/vendor-finder',
      badge: 'OSM',
    },
  ];

  const eventManagementLinks = [
    {
      to: `/events/${activeEventId}/guests`,
      label: isHi ? 'मेहमान व RSVP' : 'Guest Management',
      icon: Users,
      active: location.pathname.includes('/guests'),
    },
    {
      to: `/events/${activeEventId}/budget`,
      label: isHi ? 'स्मार्ट बजट' : 'Budget Manager',
      icon: IndianRupee,
      active: location.pathname.includes('/budget'),
    },
    {
      to: '/invitations',
      label: isHi ? 'डिजिटल निमंत्रण' : 'Invitation Maker',
      icon: Mail,
      active: location.pathname === '/invitations',
    },
    {
      to: '/studio',
      label: isHi ? '3D थीम स्टूडियो' : '3D Theme Studio',
      icon: Box,
      active: location.pathname === '/studio',
    },
    {
      to: `/events/${activeEventId}/tasks`,
      label: isHi ? 'टास्क व टाइमलाइन' : 'Tasks & Timeline',
      icon: CheckSquare,
      active: location.pathname.includes('/tasks'),
    },
    {
      to: `/events/${activeEventId}?tab=vendors`,
      label: isHi ? 'वेंडर्स' : 'Vendors',
      icon: Briefcase,
      active: location.pathname.includes('/vendors') || location.search.includes('tab=vendors'),
    },
    {
      to: `/events/${activeEventId}?tab=documents`,
      label: isHi ? 'दस्तावेज़ व रिपोर्ट्स' : 'Documents & Reports',
      icon: FileText,
      active: location.search.includes('tab=documents'),
    },
    {
      to: `/events/${activeEventId}?tab=overview`,
      label: isHi ? 'सूचनाएं' : 'Notifications',
      icon: Bell,
      active: location.search.includes('tab=overview'),
    },
  ];

  const bottomPinnedLinks = [
    {
      to: '/profile',
      label: isHi ? 'प्रोफ़ाइल' : 'Profile',
      icon: User,
      active: location.pathname === '/profile',
    },
    {
      to: '/settings',
      label: isHi ? 'सेटिंग्स' : 'Settings',
      icon: Settings,
      active: location.pathname === '/settings',
    },
  ];

  const renderLinkItem = (item: {
    to: string;
    label: string;
    icon: React.ElementType;
    active: boolean;
    badge?: string;
  }) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.to + item.label}
        to={item.to}
        onClick={() => handleItemClick(item.to)}
        title={isCollapsed ? item.label : undefined}
        className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150 ${
          item.active
            ? 'bg-planova-rose text-white shadow-warm-sm font-semibold'
            : 'text-planova-brown/80 dark:text-planova-dark-text hover:bg-planova-cream-200/70 dark:hover:bg-planova-dark-card hover:text-planova-brown'
        } ${isCollapsed ? 'justify-center px-2' : ''}`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
            item.active ? 'text-white' : 'text-planova-brown/70 dark:text-planova-cream-200'
          }`}
        />
        {!isCollapsed && (
          <span className="truncate flex-1 tracking-tight">{item.label}</span>
        )}
        {!isCollapsed && item.badge && (
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
              item.active
                ? 'bg-white/20 text-white'
                : 'bg-planova-olive/30 text-planova-brown dark:bg-planova-olive/20 dark:text-planova-cream-200'
            }`}
          >
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-planova-brown/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Main Sidebar Shell */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-[#FFFDF9] dark:bg-planova-dark-surface border-r border-planova-cream-300 dark:border-planova-dark-border transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-planova-cream-300 dark:border-planova-dark-border bg-white/50 dark:bg-planova-dark-surface/50">
          <Link
            to="/dashboard"
            onClick={onCloseMobile}
            className={`flex items-center gap-2.5 overflow-hidden ${isCollapsed ? 'justify-center w-full' : ''}`}
          >
            <div className="w-9 h-9 shrink-0 rounded-xl bg-planova-cream-200 dark:bg-planova-dark-card border border-planova-pink/50 flex items-center justify-center p-1 shadow-warm-sm">
              <Sparkles className="w-5 h-5 text-planova-rose" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col truncate">
                <span className="font-display text-lg font-bold tracking-wider text-planova-brown dark:text-planova-cream-100 leading-none">
                  PLANOVA
                </span>
                <span className="text-[9px] tracking-wider uppercase font-semibold text-planova-rose font-sans mt-0.5">
                  Plan Smart. Celebrate Big.
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={toggleCollapse}
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className="hidden lg:flex items-center justify-center w-6 h-6 rounded-lg border border-planova-cream-300 dark:border-planova-dark-border text-planova-brown/70 hover:bg-planova-cream-200 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={onCloseMobile}
            className="flex lg:hidden items-center justify-center w-8 h-8 rounded-lg text-planova-brown/70 hover:bg-planova-cream-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visitor 1-Click Demo CTA */}
        {!user && (
          <div className={`p-2.5 bg-gradient-to-r from-amber-100/90 via-rose-50 to-amber-50 border-b border-amber-200 dark:border-planova-dark-border ${isCollapsed ? 'text-center' : 'px-3 py-2.5'}`}>
            {!isCollapsed ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-planova-brown dark:text-planova-cream-100">
                  <Sparkles className="w-3.5 h-3.5 text-planova-rose shrink-0" />
                  <span>College Demo Mode</span>
                </div>
                <p className="text-[10px] text-planova-brown/70 leading-tight">
                  Instant 1-click access as Maya (Jaipur Royal Wedding, 450 Guests).
                </p>
                <button
                  onClick={async () => {
                    await enterDemoMode();
                    navigate('/dashboard');
                  }}
                  className="w-full mt-1 px-3 py-1.5 rounded-lg bg-planova-rose hover:bg-planova-rose/90 text-white font-bold text-xs shadow-warm-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Explore PLANOVA Demo</span>
                </button>
              </div>
            ) : (
              <button
                onClick={async () => {
                  await enterDemoMode();
                  navigate('/dashboard');
                }}
                title="Explore PLANOVA Demo as Maya"
                className="w-8 h-8 mx-auto rounded-lg bg-planova-rose text-white flex items-center justify-center shadow-warm-xs cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Active Demo Mode Ribbon */}
        {isDemoMode && (
          <div className={`p-2 bg-gradient-to-r from-amber-50 to-rose-50 border-b border-amber-200/70 text-planova-brown ${isCollapsed ? 'text-center' : 'px-3 py-2 flex items-center justify-between'}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              {!isCollapsed && (
                <div className="min-w-0">
                  <span className="font-bold text-[11px] block truncate">Maya (Demo Host)</span>
                  <span className="text-[9px] text-planova-brown/70 block truncate">Jaipur Royal Wedding • 450 Guests</span>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <button
                onClick={resetDemoData}
                title="Reset Demo Data"
                className="p-1 hover:bg-amber-100 rounded text-planova-brown/70 hover:text-planova-brown cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {/* Navigation Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4 scrollbar-thin scrollbar-thumb-planova-cream-300">
          {/* Section 1: Core */}
          <div>
            {!isCollapsed && (
              <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-wider text-planova-brown/50 dark:text-planova-cream-300/50">
                {isHi ? 'मुख्य नियंत्रण' : 'Planning Core'}
              </p>
            )}
            <div className="space-y-0.5">
              {corePlanningLinks.map(renderLinkItem)}
            </div>
          </div>

          {/* Section 2: AI Modules */}
          <div>
            {!isCollapsed && (
              <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-wider text-planova-brown/50 dark:text-planova-cream-300/50">
                {isHi ? 'उन्नत एआई मॉड्यूल' : 'AI Intelligence Suite'}
              </p>
            )}
            <div className="space-y-0.5">
              {aiIntelligenceLinks.map(renderLinkItem)}
            </div>
          </div>

          {/* Section 3: Event Operations */}
          <div>
            {!isCollapsed && (
              <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-wider text-planova-brown/50 dark:text-planova-cream-300/50">
                {isHi ? 'इवेंट ऑपरेशन्स' : 'Event Management'}
              </p>
            )}
            <div className="space-y-0.5">
              {eventManagementLinks.map(renderLinkItem)}
            </div>
          </div>
        </div>

        {/* Pinned Bottom Area: Language, Profile & Settings */}
        <div className="p-2.5 border-t border-planova-cream-300 dark:border-planova-dark-border bg-white/70 dark:bg-planova-dark-surface/70 space-y-1">
          {/* Language Switcher Button */}
          <button
            onClick={toggleLanguage}
            title={isHi ? 'Switch to English' : 'हिंदी में बदलें'}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-planova-brown/80 dark:text-planova-dark-text hover:bg-planova-cream-200 transition-colors ${
              isCollapsed ? 'justify-center px-2' : ''
            }`}
          >
            <Globe className="w-4 h-4 text-planova-rose shrink-0" />
            {!isCollapsed && (
              <span className="truncate">{isHi ? 'English' : 'हिंदी'}</span>
            )}
          </button>

          {/* Profile & Settings Links */}
          {bottomPinnedLinks.map(renderLinkItem)}

          {/* Sign Out */}
          <button
            onClick={handleLogout}
            title={isHi ? 'लॉगआउट' : 'Sign Out'}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors ${
              isCollapsed ? 'justify-center px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <span className="truncate">{isHi ? 'लॉगआउट' : 'Sign Out'}</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
