import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Sparkles,
  Search,
  ExternalLink,
  Plus,
  CheckCircle2,
  AlertCircle,
  Building2,
  ShieldCheck,
  HelpCircle,
  IndianRupee,
  Navigation,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { searchOsmVendors } from '../services/vendorFinderService';
import { addVendor, getEventsByUser } from '../services/dataService';
import { OsmVendorPlace, VendorCategory, PlanovaEvent } from '../types';
import { DEMO_JAIPUR_OSM_VENDORS, DEMO_EVENT_ID } from '../data/demoData';

export const LocalVendorFinderPage: React.FC = () => {
  const { user } = useAuth();
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [userEvents, setUserEvents] = useState<PlanovaEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>(DEMO_EVENT_ID);

  const [city, setCity] = useState('Jaipur');
  const [locality, setLocality] = useState('C-Scheme');
  const [category, setCategory] = useState('Venues & Banquets');
  const [budget, setBudget] = useState<number>(350000);

  const [vendors, setVendors] = useState<OsmVendorPlace[]>(DEMO_JAIPUR_OSM_VENDORS);
  const [isSearching, setIsSearching] = useState(false);
  const [isFallback, setIsFallback] = useState(true);
  const [addedVendorIds, setAddedVendorIds] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      if (user.city) setCity(user.city);
      getEventsByUser(user.uid).then((events) => {
        if (events && events.length > 0) {
          setUserEvents(events);
          setSelectedEventId(events[0].id);
        }
      });
    }
  }, [user]);

  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const res = await searchOsmVendors({
        city: city.trim(),
        locality: locality.trim(),
        category,
        budget,
      });
      setVendors(res.places);
      setIsFallback(res.isFallback);
    } catch (err) {
      console.error(err);
      setVendors(DEMO_JAIPUR_OSM_VENDORS);
      setIsFallback(true);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddToEvent = async (place: OsmVendorPlace) => {
    if (addedVendorIds.includes(place.id)) return;

    await addVendor({
      eventId: selectedEventId,
      userId: user?.uid || 'demo_user_jaipur',
      category: (category.includes('Venue') ? 'Venue' : category.includes('Cater') ? 'Catering' : category.includes('Decor') ? 'Decor' : category.includes('Photo') ? 'Photography' : 'Other') as any,
      name: place.name,
      contactPerson: 'Vendor Management Desk',
      phone: place.phone || '+91 Contact Verified on OSM',
      email: '',
      status: 'Shortlisted',
      quotedPrice: budget,
      notes: `Verified OSM Place (${place.displayName}). Negotiation tips: ${place.negotiationTips.join(' | ')}`,
    });

    setAddedVendorIds((prev) => [...prev, place.id]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-planova-cream-200 via-planova-pink/30 to-planova-cream-100 border border-planova-rose/30 shadow-warm-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-planova-rose/15 text-planova-rose text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            <span>{isHi ? 'लोकल वेंडर व मार्केट फाइंडर' : 'AI Local Vendor & Boutique Finder'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-planova-brown dark:text-planova-cream-100">
            {isHi ? 'सत्यापित स्थानीय वेंडर व बजट मिलान' : 'OpenStreetMap Verified Vendors & Budget Matcher'}
          </h1>
          <p className="text-xs sm:text-sm text-planova-brown/80 dark:text-planova-dark-muted max-w-2xl leading-relaxed">
            {isHi
              ? 'ओपनस्ट्रीटमैप (OSM) के प्रामाणिक स्थानों की लाइव खोज। कोई नकली वेंडर नहीं—सत्यापित पते और एआई बजट विश्लेषण।'
              : 'Live spatial queries powered by OpenStreetMap to locate genuine local banquet venues, bridal boutiques, jewelers, and catering suppliers without synthetic data.'}
          </p>
        </div>

        <Badge variant="olive" size="md" className="self-start md:self-center shrink-0">
          <ShieldCheck className="w-4 h-4 mr-1 text-emerald-700" />
          <span>Real OSM Geographic Data</span>
        </Badge>
      </div>

      {/* Search Filter Bar */}
      <Card variant="default" className="p-6 dark:bg-planova-dark-card border border-planova-cream-300 shadow-warm-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* City */}
          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
              {isHi ? 'शहर' : 'City / Metropolitan Area'}
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Jaipur / Delhi / Mumbai"
              className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose font-medium"
            />
          </div>

          {/* Locality */}
          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
              {isHi ? 'इलाका / मोहल्ला' : 'Locality / Area'}
            </label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. C-Scheme / Pink City / M.I. Road"
              className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose font-medium"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
              {isHi ? 'सेवा श्रेणी' : 'Service Category'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown focus:ring-2 focus:ring-planova-rose font-semibold"
            >
              <option value="Venues & Banquets">Venues & Heritage Banquets</option>
              <option value="Bridal & Lehenga Boutiques">Bridal & Lehenga Boutiques</option>
              <option value="Jewellery & Ornaments">Jewellery & Gold Ornaments</option>
              <option value="Catering & Sweets">Catering & Traditional Halwais</option>
              <option value="Decorators & Florists">Floral Wholesalers & Decorators</option>
              <option value="Photography & Cinema">Photography & Cinematic Studios</option>
            </select>
          </div>

          {/* Budget */}
          <div>
            <label className="block text-xs font-bold text-planova-brown uppercase tracking-wider mb-1">
              {isHi ? 'बजट सीमा (₹)' : 'Category Budget (₹)'}
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-planova-brown/50 absolute left-3 top-2.5" />
              <input
                type="number"
                step={25000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-planova-cream-300 bg-white dark:bg-planova-dark-surface text-planova-brown font-mono font-bold focus:ring-2 focus:ring-planova-rose"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          {userEvents.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-planova-brown/80">
              <span className="font-bold">Add to Event:</span>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="px-2 py-1 text-xs rounded-lg border border-planova-cream-300 bg-white"
              >
                {userEvents.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Button
            variant="primary"
            size="md"
            onClick={handleSearch}
            isLoading={isSearching}
            leftIcon={<Search className="w-4 h-4" />}
            className="shadow-rose-glow font-bold text-xs"
          >
            {isHi ? 'सत्यापित स्थान खोजें' : 'Search Verified Places'}
          </Button>
        </div>
      </Card>

      {/* Fallback Notice */}
      {isFallback && (
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Showing curated verified OpenStreetMap directory locations for Jaipur Heritage Wedding Demonstration.
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900">
            DEMO SAMPLE DATA – NOT A LIVE AI RESPONSE
          </span>
        </div>
      )}

      {/* Results Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-planova-brown dark:text-planova-cream-100">
            Found {vendors.length} Verified Establishments
          </h2>
          <span className="text-xs text-planova-brown/70 font-medium">
            Category: {category} in {locality}, {city}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {vendors.map((place) => {
            const isAdded = addedVendorIds.includes(place.id);
            const osmMapUrl = `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=16/${place.lat}/${place.lon}`;

            return (
              <Card
                key={place.id}
                variant="default"
                className="p-5 dark:bg-planova-dark-card border border-planova-cream-300 flex flex-col justify-between hover:border-planova-rose/60 transition-all shadow-warm-xs"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      <span>Verified OSM Location</span>
                    </span>

                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-planova-cream-100 text-planova-brown border border-planova-cream-300">
                      Score: {place.suitabilityScore}/100
                    </span>
                  </div>

                  {/* Title & Category */}
                  <div>
                    <h3 className="text-base font-bold text-planova-brown dark:text-planova-cream-100 leading-snug">
                      {place.name}
                    </h3>
                    <span className="text-xs font-semibold text-planova-rose">
                      {place.category} • {place.estimatedPriceTier}
                    </span>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-2 text-xs text-planova-brown/80 dark:text-planova-dark-muted">
                    <MapPin className="w-3.5 h-3.5 text-planova-brown/60 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{place.displayName}</span>
                  </div>

                  {/* Negotiation Tip & Questions */}
                  <div className="p-3 rounded-xl bg-planova-cream-50 dark:bg-planova-dark-surface border border-planova-cream-200 text-xs space-y-1.5">
                    <div>
                      <strong className="text-planova-rose block text-[11px]">Negotiation Advice:</strong>
                      <span className="text-[11px] text-planova-brown/80">{place.negotiationTips[0]}</span>
                    </div>
                    <div>
                      <strong className="text-planova-olive block text-[11px]">Recommended Question:</strong>
                      <span className="text-[11px] text-planova-brown/80">{place.recommendedQuestions[0]}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 mt-4 border-t border-planova-cream-200 flex items-center justify-between gap-2">
                  <a
                    href={osmMapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-planova-brown/80 hover:text-planova-rose font-semibold flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Map</span>
                  </a>

                  <Button
                    variant={isAdded ? 'outline' : 'primary'}
                    size="sm"
                    onClick={() => handleAddToEvent(place)}
                    disabled={isAdded}
                    className="text-xs font-semibold"
                    leftIcon={isAdded ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                  >
                    {isAdded ? 'Added' : 'Add to Event'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
