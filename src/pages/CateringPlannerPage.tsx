import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UtensilsCrossed,
  Sparkles,
  Printer,
  Save,
  AlertCircle,
  CheckCircle2,
  Scale,
  IndianRupee,
  Salad,
  Coffee,
  Flame,
  FileSpreadsheet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { generateCateringMenuPlan } from '../services/geminiService';
import { getCateringPlanByEvent, saveCateringPlan, getEventsByUser } from '../services/dataService';
import { CateringMenuPlan, PlanovaEvent } from '../types';
import { DEMO_CATERING_PLAN, DEMO_EVENT_ID } from '../data/demoData';

export const CateringPlannerPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [guestCount, setGuestCount] = useState<number>(450);
  const [mealType, setMealType] = useState('Full Dinner Buffet & Live Counters');
  const [cuisine, setCuisine] = useState('Rajasthani Royal');
  const [dietaryType, setDietaryType] = useState('Multi-Cuisine with Dedicated Jain Counter');
  const [budgetPerPlate, setBudgetPerPlate] = useState<number>(980);

  const [menuPlan, setMenuPlan] = useState<CateringMenuPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      getEventsByUser(user.uid).then((events) => {
        setUserEvents(events);
        const activeId = events[0]?.id || DEMO_EVENT_ID;
        setSelectedEventId(activeId);

        getCateringPlanByEvent(activeId).then((existing) => {
          if (existing) {
            setMenuPlan(existing);
          } else if (isDemoMode || activeId === DEMO_EVENT_ID) {
            setMenuPlan(DEMO_CATERING_PLAN);
          }
        });
      });
    }
  }, [user, isDemoMode]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setSaveSuccess(false);
    try {
      const res = await generateCateringMenuPlan(
        {
          guestCount: Number(guestCount) || 200,
          mealType,
          cuisine,
          dietaryType,
          budgetPerPlate: Number(budgetPerPlate) || 850,
        },
        isHi ? 'hi' : 'en'
      );
      setMenuPlan(res.plan);
      setIsFallback(res.isFallback);
    } catch (err) {
      console.error(err);
      setMenuPlan(DEMO_CATERING_PLAN);
      setIsFallback(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!menuPlan) return;
    await saveCateringPlan({ ...menuPlan, eventId: selectedEventId });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-planova-cream-200 via-planova-pink/30 to-planova-cream-100 border border-planova-rose/30 shadow-warm-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-planova-rose/15 text-planova-rose text-xs font-bold uppercase tracking-wider">
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>{isHi ? 'एआई केटरिंग व मेन्यू प्लानर' : 'AI Catering & Menu Planner'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
            {isHi ? 'भारतीय क्षेत्रीय व्यंजन व सामग्री गणक' : 'Indian Regional Cuisine & Portion Calculator'}
          </h1>
          <p className="text-xs sm:text-sm text-planova-brown/80 dark:text-planova-dark-muted max-w-2xl leading-relaxed">
            {isHi
              ? 'अतिथि संख्या के अनुसार शुद्ध देसी घी में शाही व्यंजन, लाइव चाट स्टॉल और सटीक सामग्री की मात्रा (किलो/लीटर) की गणना।'
              : 'Calculate exact commercial ingredient portions (kg/liters) for your guest count to eliminate banquet food wastage while crafting authentic regional feasts.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="md"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4" />}
            className="border-planova-brown/30 text-planova-brown hover:bg-planova-cream-100"
          >
            {isHi ? 'प्रिंट मेन्यू' : 'Print Menu'}
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleSave}
            leftIcon={<Save className="w-4 h-4" />}
            className="shadow-rose-glow"
          >
            {saveSuccess ? (isHi ? 'सहेजा गया!' : 'Saved!') : isHi ? 'मेन्यू सहेजें' : 'Save Menu'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Column */}
        <div className="lg:col-span-4 space-y-6">
          <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100 flex items-center gap-2">
              <Scale className="w-4 h-4 text-planova-rose" />
              <span>{isHi ? 'केटरिंग आवश्यकताएं' : 'Banquet Specifications'}</span>
            </h2>

            {/* Guest Count */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'मेहमानों की संख्या (Pax)' : 'Guest Headcount (Pax)'}
              </label>
              <input
                type="number"
                min={20}
                step={10}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown font-mono font-bold focus:ring-2 focus:ring-planova-rose"
              />
            </div>

            {/* Regional Cuisine */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'क्षेत्रीय व्यंजन शैली' : 'Regional Indian Cuisine'}
              </label>
              <select
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose font-bold"
              >
                <option value="Rajasthani Royal">Rajasthani Royal (Dal Baati, Ker Sangri & Ghevar)</option>
                <option value="Punjabi Dhaba & Tandoor">Punjabi Dhaba & Tandoor (Paneer Tikka & Dal Makhani)</option>
                <option value="Mughlai & Awadhi">Mughlai & Awadhi Dum Biryani Feast</option>
                <option value="South Indian Festive Feast">South Indian Festive Feast (Banana Leaf Sadya)</option>
                <option value="Gujarati Traditional">Gujarati Traditional Shaadi Thali</option>
                <option value="Pan-Asian & Continental Fusion">Pan-Asian, Italian & Continental Fusion</option>
              </select>
            </div>

            {/* Meal Type */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'भोजन का प्रकार' : 'Service & Meal Format'}
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Full Dinner Buffet & Live Counters">Full Dinner Buffet + Live Chaat Stalls</option>
                <option value="Hi-Tea & Evening Snacks">Royal High Tea & Sweet Stalls</option>
                <option value="Festive Traditional Lunch">Festive Sit-Down Lunch</option>
                <option value="Cocktail & Starters Reception">Cocktail & Gourmet Finger Foods</option>
              </select>
            </div>

            {/* Dietary Preference */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'आहार वरीयता' : 'Dietary Requirements'}
              </label>
              <select
                value={dietaryType}
                onChange={(e) => setDietaryType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose"
              >
                <option value="Pure Vegetarian with Jain Counter">100% Pure Vegetarian with Jain Counter</option>
                <option value="Multi-Cuisine with Non-Veg Options">Multi-Cuisine with Non-Vegetarian Options</option>
                <option value="Strict Jain Satvik Kitchen">Strict Jain Satvik Kitchen (No Root Veggies)</option>
                <option value="Vegan & Health Conscious">Vegan & Organic Health Focused</option>
              </select>
            </div>

            {/* Budget Per Plate */}
            <div>
              <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
                {isHi ? 'बजट प्रति प्लेट (₹)' : 'Target Rate Per Plate (₹)'}
              </label>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-planova-brown/50 absolute left-3 top-2.5" />
                <input
                  type="number"
                  min={350}
                  step={50}
                  value={budgetPerPlate}
                  onChange={(e) => setBudgetPerPlate(Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown font-mono font-bold focus:ring-2 focus:ring-planova-rose"
                />
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={handleGenerate}
              isLoading={isGenerating}
              className="w-full justify-center shadow-rose-glow text-xs font-bold"
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              {isHi ? 'मेन्यू व सामग्री जनरेट करें' : 'Generate Menu & Portion Plan'}
            </Button>
          </Card>
        </div>

        {/* Right Output Column */}
        <div className="lg:col-span-8 space-y-6">
          {menuPlan ? (
            <div className="space-y-6 animate-fade-in">
              {/* Financial & Dietary Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <Card variant="cream" className="p-4 border border-planova-cream-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 block">
                    Per Plate Rate
                  </span>
                  <span className="text-lg font-bold font-mono text-planova-rose block mt-1">
                    ₹{menuPlan.perPlateCost}
                  </span>
                  <span className="text-[10px] text-planova-brown/60">Negotiated Rate</span>
                </Card>

                <Card variant="cream" className="p-4 border border-planova-cream-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 block">
                    Total Food Cost
                  </span>
                  <span className="text-lg font-bold font-mono text-planova-brown block mt-1">
                    ₹{menuPlan.totalFoodCost.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-planova-brown/60">For {menuPlan.guestCount} guests</span>
                </Card>

                <Card variant="cream" className="p-4 border border-planova-cream-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 block">
                    Vegetarian Pax
                  </span>
                  <span className="text-lg font-bold font-mono text-emerald-700 block mt-1">
                    {menuPlan.dietaryBreakdown.vegetarianCount}
                  </span>
                  <span className="text-[10px] text-emerald-700/70">Main Buffet</span>
                </Card>

                <Card variant="cream" className="p-4 border border-planova-cream-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-planova-brown/70 block">
                    Jain Satvik Pax
                  </span>
                  <span className="text-lg font-bold font-mono text-amber-700 block mt-1">
                    {menuPlan.dietaryBreakdown.jainCount}
                  </span>
                  <span className="text-[10px] text-amber-700/70">Dedicated Cookery</span>
                </Card>
              </div>

              {isFallback && (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE</span>
                </div>
              )}

              {/* Course Menu Items Breakdown */}
              <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 space-y-4">
                <div className="flex items-center justify-between border-b border-planova-cream-200 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-planova-brown dark:text-planova-cream-100">
                      {menuPlan.cuisineTitle}
                    </h3>
                    <span className="text-xs text-planova-rose font-medium">
                      {menuPlan.regionalType} • {menuPlan.mealType}
                    </span>
                  </div>
                  <Badge variant="olive" size="sm">
                    {menuPlan.items.length} Course Items
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {menuPlan.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-planova-cream-50/70 dark:bg-planova-dark-surface border border-planova-cream-200 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <strong className="text-xs font-bold text-planova-brown dark:text-planova-dark-text block">
                            {item.name}
                          </strong>
                          {item.hindiName && (
                            <span className="text-[11px] text-planova-rose font-medium block">
                              {item.hindiName}
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                          {item.dietary}
                        </span>
                      </div>

                      <p className="text-[11px] text-planova-brown/70 dark:text-planova-dark-muted leading-tight">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between pt-1 border-t border-planova-cream-200/60 text-[10px] font-mono text-planova-brown/80">
                        <span>Per Guest: {item.portionPerGuest}</span>
                        <strong className="text-planova-rose">Total Batch: {item.totalQuantity}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Commercial Ingredient Calculator */}
              <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <Scale className="w-4 h-4 text-planova-rose" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
                    Commercial Raw Ingredient Requirements (Zero Food Waste)
                  </h3>
                </div>
                <p className="text-xs text-planova-brown/70">
                  Exact raw ingredient purchase guidelines calculated for {menuPlan.guestCount} guests.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-planova-cream-100 dark:bg-planova-dark-surface text-[10px] uppercase text-planova-brown/70">
                      <tr>
                        <th className="py-2 px-3 rounded-l-lg">Raw Ingredient</th>
                        <th className="py-2 px-3">Hindi / Mandi Name</th>
                        <th className="py-2 px-3">Batch Quantity</th>
                        <th className="py-2 px-3">Market Rate</th>
                        <th className="py-2 px-3 rounded-r-lg text-right">Est. Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-planova-cream-200">
                      {menuPlan.rawIngredients.map((raw, idx) => (
                        <tr key={idx} className="hover:bg-planova-cream-50/50">
                          <td className="py-2.5 px-3 font-semibold text-planova-brown">{raw.ingredient}</td>
                          <td className="py-2.5 px-3 text-planova-rose font-medium">{raw.hindiName || '—'}</td>
                          <td className="py-2.5 px-3 font-mono font-bold">{raw.quantity}</td>
                          <td className="py-2.5 px-3 font-mono text-planova-brown/70">{raw.approxRatePerUnit}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-planova-brown">
                            ₹{raw.approxTotalCost.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Food Waste Mitigation Advice */}
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                  <strong className="block font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Kitchen Waste Mitigation Directives:
                  </strong>
                  <ul className="list-disc pl-5 space-y-1 text-emerald-800 text-[11px]">
                    {menuPlan.wastageMitigationTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-planova-dark-card border border-planova-cream-300 space-y-3">
              <UtensilsCrossed className="w-10 h-10 text-planova-rose/40 mx-auto" />
              <h3 className="text-base font-bold text-planova-brown">No Menu Generated Yet</h3>
              <p className="text-xs text-planova-brown/70 max-w-sm mx-auto">
                Configure your banquet details on the left to receive a custom course menu and bulk ingredient calculator.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
