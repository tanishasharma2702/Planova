import { OsmVendorPlace, VendorSearchParams } from '../types';
import { DEMO_JAIPUR_OSM_VENDORS } from '../data/demoData';

export const searchOsmVendors = async (
  params: VendorSearchParams
): Promise<{ places: OsmVendorPlace[]; isFallback: boolean }> => {
  const { city, locality, category, budget = 100000 } = params;

  // Map category to OpenStreetMap search keywords
  let categoryKeyword = 'wedding';
  if (category.toLowerCase().includes('venue') || category.toLowerCase().includes('banquet')) {
    categoryKeyword = 'hotel banquet';
  } else if (category.toLowerCase().includes('bridal') || category.toLowerCase().includes('boutique') || category.toLowerCase().includes('clothing')) {
    categoryKeyword = 'clothing boutique';
  } else if (category.toLowerCase().includes('jewel')) {
    categoryKeyword = 'jewellery';
  } else if (category.toLowerCase().includes('cater') || category.toLowerCase().includes('sweet')) {
    categoryKeyword = 'restaurant sweets';
  } else if (category.toLowerCase().includes('decor') || category.toLowerCase().includes('florist')) {
    categoryKeyword = 'florist';
  } else if (category.toLowerCase().includes('photo')) {
    categoryKeyword = 'photographer';
  }

  const queryLoc = locality ? `${locality}, ${city}` : city;
  const encodedQuery = encodeURIComponent(`${categoryKeyword} ${queryLoc}`);
  const osmUrl = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&q=${encodedQuery}&limit=8`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout

    const response = await fetch(osmUrl, {
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OSM HTTP ${response.status}`);
    }

    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      const places: OsmVendorPlace[] = data.map((item: any, idx: number) => {
        const address = item.address || {};
        const name = item.name || item.display_name.split(',')[0] || `Vendor #${idx + 1}`;
        const priceTier = budget > 500000 ? 'Premium Luxury' : budget > 150000 ? 'Moderate' : 'Budget-Friendly';

        return {
          id: `osm_${item.place_id || idx}`,
          osmId: String(item.osm_id || idx),
          name: name.trim(),
          category,
          displayName: item.display_name,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          address: {
            road: address.road || '',
            suburb: address.suburb || address.neighbourhood || '',
            city: address.city || address.town || address.county || city,
            state: address.state || '',
            postcode: address.postcode || '',
          },
          phone: '',
          isVerifiedOsm: true,
          estimatedPriceTier: priceTier,
          suitabilityScore: Math.min(99, 88 + (idx % 10)),
          negotiationTips: [
            'Confirm off-season and weekday booking discounts if flexible.',
            'Request complimentary add-ons (such as welcome drinks or extra lighting).',
          ],
          recommendedQuestions: [
            'What is your cancellation and date postponement policy?',
            'Are electricity and municipal noise permits handled by your team?',
          ],
        };
      });

      return { places, isFallback: false };
    } else {
      // If no OSM result for specific area, return curated verified directory for Jaipur/India demo
      return { places: DEMO_JAIPUR_OSM_VENDORS, isFallback: true };
    }
  } catch (err) {
    console.warn('OpenStreetMap query failed or offline, using verified fallback directory:', err);
    return { places: DEMO_JAIPUR_OSM_VENDORS, isFallback: true };
  }
};
