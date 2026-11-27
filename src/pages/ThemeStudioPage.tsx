import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { READY_MADE_THEMES } from '../data/themesData';
import { Theme3DConfig, ReadyMadeTheme, PlanovaEvent } from '../types';
import { Studio3DCanvas } from '../features/studio3d/Studio3DCanvas';
import { generateAiThemeSuggestions } from '../services/geminiService';
import { getEventsByUser, saveThemeConfig, updateEvent } from '../services/dataService';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  Sparkles,
  Palette,
  Sliders,
  Save,
  Wand2,
  Check,
  Search,
  Box,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const ThemeStudioPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isHi = i18n.language.startsWith('hi');

  const [activeTab, setActiveTab] = useState<'browse' | 'customize' | 'ai'>('customize');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [targetEventId, setTargetEventId] = useState<string>('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  // Active 3D Configuration state
  const [config, setConfig] = useState<Theme3DConfig>(
    READY_MADE_THEMES[0].default3DConfig
  );
  const [currentThemeName, setCurrentThemeName] = useState(READY_MADE_THEMES[0].name);

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        setUserEvents(events);
        if (events.length > 0) {
          setTargetEventId(events[0].id);
        }
      });
    }
  }, [user]);

  const updateConfig = (partial: Partial<Theme3DConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  const handleSelectReadyMade = (theme: ReadyMadeTheme) => {
    setConfig(theme.default3DConfig);
    setCurrentThemeName(theme.name);
    setActiveTab('customize');
  };

  const handleSaveToEvent = async () => {
    if (!targetEventId) return;
    await saveThemeConfig(targetEventId, config);
    await updateEvent(targetEventId, {
      selectedThemeId: currentThemeName,
      hasCustomTheme: true,
    });
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 4000);
  };

  const handleAiThemeGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setIsAiGenerating(true);
    try {
      const suggestions = await generateAiThemeSuggestions(
        aiPrompt,
        'Celebration',
        i18n.language
      );
      if (suggestions.palette && suggestions.palette.length >= 2) {
        updateConfig({
          primaryColor: suggestions.palette[0],
          secondaryColor: suggestions.palette[1],
          notes: `${suggestions.lightingAdvice} • ${suggestions.furnitureAdvice}`,
        });
        setCurrentThemeName(suggestions.name);
      }
      setActiveTab('customize');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to generate AI theme. Check API key.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const filteredThemes = READY_MADE_THEMES.filter((theme) => {
    const matchesCat = selectedCategory === 'All' || theme.category === selectedCategory;
    const matchesQuery =
      theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      theme.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-[#FFFDF9] dark:bg-planova-dark-bg text-planova-brown dark:text-planova-dark-text py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-planova-cream-300 dark:border-planova-dark-border pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-planova-rose/15 text-planova-rose">
                <Box className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                {isHi ? '3D थीम एवं डेकोरेशन स्टूडियो' : '3D Theme & Decoration Studio'}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-planova-brown/70 dark:text-planova-dark-muted">
              {isHi
                ? 'वास्तविक समय में 3D सजावट बनाएं, मंच, रोशनी और फूलों को कस्टमाइज़ करें।'
                : 'Walk through spatial 3D environments, customize mandaps, lighting, and stage arrangements in real-time.'}
            </p>
          </div>

          {/* Target Event Selector & Save Button */}
          <div className="flex flex-wrap items-center gap-3">
            {userEvents.length > 0 ? (
              <select
                value={targetEventId}
                onChange={(e) => setTargetEventId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs font-semibold text-planova-brown dark:text-planova-dark-text focus:ring-2 focus:ring-planova-rose outline-none"
              >
                {userEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    Event: {ev.name} ({ev.date})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-planova-brown/60 dark:text-planova-dark-muted">
                (Create an event in Dashboard to attach 3D decor)
              </span>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={handleSaveToEvent}
              disabled={!targetEventId}
              leftIcon={<Save className="w-4 h-4" />}
            >
              {isHi ? 'इवेंट में सहेजें' : 'Save 3D Setup'}
            </Button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>
              {isHi
                ? 'सजावट कॉन्फ़िगरेशन आपके इवेंट में सफलतापूर्वक सहेज लिया गया!'
                : '3D Theme configuration successfully attached and saved to your event!'}
            </span>
          </div>
        )}

        {/* Studio Mode Tabs */}
        <div className="flex items-center gap-2 border-b border-planova-cream-300 dark:border-planova-dark-border pb-3">
          <button
            onClick={() => setActiveTab('customize')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'customize'
                ? 'bg-planova-brown text-white shadow-warm-sm'
                : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{isHi ? 'लाइव 3D एडिटर' : 'Live 3D Studio'}</span>
          </button>

          <button
            onClick={() => setActiveTab('browse')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'browse'
                ? 'bg-planova-brown text-white shadow-warm-sm'
                : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>{isHi ? 'तैयार थीम्स ब्राउज़ करें' : 'Ready-made Themes'}</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'ai'
                ? 'bg-planova-rose text-white shadow-rose-glow'
                : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span>{isHi ? 'एआई थीम जनरेटर' : 'AI Theme Architect'}</span>
          </button>
        </div>

        {/* TAB 1: CUSTOMIZE & 3D CANVAS */}
        {activeTab === 'customize' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 3D Canvas Viewport */}
            <div className="lg:col-span-8 space-y-4">
              <Studio3DCanvas config={config} onUpdateConfig={updateConfig} />
              <div className="p-4 rounded-2xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 dark:border-planova-dark-border flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                    Active Design: {currentThemeName}
                  </span>
                  <p className="text-[11px] text-planova-brown/70 dark:text-planova-dark-muted">
                    {config.notes || 'Full spatial customization enabled'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded-full border border-black/20"
                    style={{ backgroundColor: config.primaryColor }}
                    title="Primary Color"
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-black/20"
                    style={{ backgroundColor: config.secondaryColor }}
                    title="Secondary Color"
                  />
                  <span
                    className="w-5 h-5 rounded-full border border-black/20"
                    style={{ backgroundColor: config.carpetColor }}
                    title="Carpet Color"
                  />
                </div>
              </div>
            </div>

            {/* Customization Controls Sidebar */}
            <div className="lg:col-span-4 space-y-5">
              <Card variant="default" className="p-5 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-planova-rose" />
                  <span>Color & Palette</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1">
                      Primary Drapery
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.primaryColor}
                        onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs font-mono">{config.primaryColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1">
                      Secondary Accent
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.secondaryColor}
                        onChange={(e) => updateConfig({ secondaryColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs font-mono">{config.secondaryColor}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1">
                      Stage Floor
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.floorColor}
                        onChange={(e) => updateConfig({ floorColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs font-mono">{config.floorColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1">
                      Carpet Runner
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.carpetColor}
                        onChange={(e) => updateConfig({ carpetColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs font-mono">{config.carpetColor}</span>
                    </div>
                  </div>
                </div>

                {/* Lighting Setup */}
                <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border">
                  <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1.5">
                    Lighting Atmosphere
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['warm', 'cool', 'golden', 'dramatic', 'festive'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateConfig({ lightingType: mode })}
                        className={`text-xs py-1.5 rounded-lg font-semibold capitalize border ${
                          config.lightingType === mode
                            ? 'bg-planova-brown text-white border-planova-brown'
                            : 'bg-planova-cream-100 dark:bg-planova-dark-surface border-planova-cream-300 dark:border-planova-dark-border text-planova-brown dark:text-planova-dark-text'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Backdrop Style */}
                <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border">
                  <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1.5">
                    Backdrop Structure
                  </label>
                  <select
                    value={config.backdropStyle}
                    onChange={(e) =>
                      updateConfig({
                        backdropStyle: e.target.value as Theme3DConfig['backdropStyle'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs font-medium text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  >
                    <option value="curtains">Royal Fabric Curtains</option>
                    <option value="flower-wall">Dense Floral Wall</option>
                    <option value="wooden-arch">Boho Wooden Arch</option>
                    <option value="led-screen">Concert Digital LED Wall</option>
                    <option value="fairy-lights">Cascading Fairy Lights</option>
                  </select>
                </div>

                {/* Furniture Style */}
                <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border">
                  <label className="block text-[10px] font-bold text-planova-brown/80 dark:text-planova-dark-muted uppercase mb-1.5">
                    Seating & Furniture
                  </label>
                  <select
                    value={config.furnitureStyle}
                    onChange={(e) =>
                      updateConfig({
                        furnitureStyle: e.target.value as Theme3DConfig['furnitureStyle'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-surface text-xs font-medium text-planova-brown dark:text-planova-dark-text outline-none focus:ring-2 focus:ring-planova-rose"
                  >
                    <option value="royal-throne">Carved Royal Thrones</option>
                    <option value="traditional-baithak">Traditional Baithak Floor Gaddi</option>
                    <option value="lounge">Modern Velvet Lounge Sofa</option>
                    <option value="banquet">Round Banquet Tables</option>
                  </select>
                </div>

                {/* Toggles */}
                <div className="pt-3 border-t border-planova-cream-200 dark:border-planova-dark-border space-y-2">
                  <label className="flex items-center justify-between text-xs font-semibold text-planova-brown dark:text-planova-dark-text cursor-pointer">
                    <span>Grand Crystal Chandeliers</span>
                    <input
                      type="checkbox"
                      checked={config.hasChandeliers}
                      onChange={(e) => updateConfig({ hasChandeliers: e.target.checked })}
                      className="w-4 h-4 rounded text-planova-rose focus:ring-planova-rose"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs font-semibold text-planova-brown dark:text-planova-dark-text cursor-pointer">
                    <span>Celebration Balloon Arch</span>
                    <input
                      type="checkbox"
                      checked={config.hasBalloons}
                      onChange={(e) => updateConfig({ hasBalloons: e.target.checked })}
                      className="w-4 h-4 rounded text-planova-rose focus:ring-planova-rose"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs font-semibold text-planova-brown dark:text-planova-dark-text cursor-pointer">
                    <span>Carpet Runner</span>
                    <input
                      type="checkbox"
                      checked={config.hasCarpet}
                      onChange={(e) => updateConfig({ hasCarpet: e.target.checked })}
                      className="w-4 h-4 rounded text-planova-rose focus:ring-planova-rose"
                    />
                  </label>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: BROWSE READY-MADE THEMES */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-planova-brown/40 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search themes by name or style..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-planova-cream-300 dark:border-planova-dark-border bg-white dark:bg-planova-dark-card text-xs text-planova-brown dark:text-planova-dark-text focus:ring-2 focus:ring-planova-rose outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
                {['All', 'Wedding', 'Personal', 'Religious', 'Professional'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
                      selectedCategory === cat
                        ? 'bg-planova-brown text-white'
                        : 'bg-planova-cream-100 dark:bg-planova-dark-card text-planova-brown dark:text-planova-dark-text hover:bg-planova-cream-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Themes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredThemes.map((theme) => (
                <Card
                  key={theme.id}
                  variant="default"
                  className="flex flex-col justify-between h-full dark:bg-planova-dark-card dark:border-planova-dark-border"
                >
                  <div>
                    {/* Palette Swatch Preview Header */}
                    <div className="flex items-center gap-1.5 h-10 rounded-xl overflow-hidden mb-4 p-1 bg-planova-cream-100 dark:bg-planova-dark-surface">
                      {theme.palette.map((hex, i) => (
                        <div
                          key={i}
                          className="flex-1 h-full rounded-md"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-planova-rose/15 text-planova-rose">
                        {theme.category}
                      </span>
                      <span className="text-xs font-mono text-planova-brown/60 dark:text-planova-dark-muted">
                        3D Ready
                      </span>
                    </div>

                    <h3 className="text-lg font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-2">
                      {isHi ? theme.nameHi : theme.name}
                    </h3>

                    <p className="text-xs text-planova-brown/75 dark:text-planova-dark-muted leading-relaxed mb-4">
                      {isHi ? theme.descriptionHi : theme.description}
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleSelectReadyMade(theme)}
                    className="w-full justify-center text-xs"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Load into 3D Studio
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: GEMINI AI THEME ARCHITECT */}
        {activeTab === 'ai' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <Card variant="default" className="p-8 border border-planova-pink/40 dark:border-planova-dark-border dark:bg-planova-dark-card space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-planova-rose text-white mx-auto flex items-center justify-center shadow-rose-glow">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
                  {isHi ? 'एआई से अपनी मनपसंद थीम बनाएं' : 'Describe Your Dream Aesthetic to NOVA'}
                </h3>
                <p className="text-xs text-planova-brown/70 dark:text-planova-dark-muted max-w-md mx-auto">
                  {isHi
                    ? 'अपने सपनों की सजावट, रंगों और बजट का विवरण दें। नोवा तुरंत 3D पैलेट और स्टेज आर्किटेक्चर तैयार करेगा।'
                    : 'Describe your vision, preferred colors, floral elements, or cultural mood. NOVA will translate it into real 3D spatial parameters.'}
                </p>
              </div>

              <form onSubmit={handleAiThemeGeneration} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-planova-brown dark:text-planova-dark-text uppercase tracking-wider mb-2">
                    {isHi ? 'सजावट का विवरण / विचार:' : 'Your Vision / Prompt:'}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={
                      isHi
                        ? 'उदा. मुझे जयपुर की एक पुरानी हवेली में हल्दी और संगीत के लिए पीला, गेंदा और सफेद रंग की राजस्थानी थीम चाहिए...'
                        : 'e.g. A romantic lakefront Mehendi ceremony with bohemian terracotta tones, pampas grass, warm amber lighting, and low baithak cushions...'
                    }
                    className="w-full px-4 py-3 rounded-2xl border border-planova-cream-300 dark:border-planova-dark-border bg-planova-cream-50/50 dark:bg-planova-dark-surface text-xs sm:text-sm text-planova-brown dark:text-planova-dark-text placeholder:text-planova-brown/40 outline-none focus:ring-2 focus:ring-planova-rose"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isAiGenerating}
                  className="w-full justify-center shadow-rose-glow"
                  rightIcon={<Sparkles className="w-4 h-4" />}
                >
                  {isAiGenerating ? 'Synthesizing 3D Theme with Gemini...' : 'Generate & Load into 3D Studio'}
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
