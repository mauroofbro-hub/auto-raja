import { createServerSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  AvailabilityStatusRecord,
  BusinessSettings,
  CustomerReview,
  Destination,
  DestinationCategory,
  DriverProfile,
  FareSettings,
  ServiceArea,
  ServiceItem,
  VehiclePhoto,
  WebsiteContent,
} from "@/types/database";
import { calculateEstimatedFare, type FareSettingsConfig } from "@/lib/fare-engine";

export interface DestinationWithFare extends Destination {
  computed_fare: number | null;
}

export interface PublicSiteData {
  isConfigured: boolean;
  business: BusinessSettings;
  driver: DriverProfile;
  availability: AvailabilityStatusRecord;
  content: WebsiteContent;
  fareSettings: FareSettings;
  categories: DestinationCategory[];
  destinations: DestinationWithFare[];
  featuredDestinations: DestinationWithFare[];
  services: ServiceItem[];
  serviceAreas: ServiceArea[];
  reviews: CustomerReview[];
  vehiclePhotos: VehiclePhoto[];
}

const DEFAULT_BUSINESS: BusinessSettings = {
  id: "default-business",
  brand_name: "Namma Auto Mudipu",
  brand_name_kn: "ನಮ್ಮ ಆಟೋ ಮುಡಿಪು",
  logo_url: null,
  primary_phone: "+919888685848",
  whatsapp_number: "919888685848",
  default_pickup_name: "Mudipu",
  default_pickup_name_kn: "ಮುಡಿಪು",
  business_hours: "6:00 AM – 10:00 PM",
  business_hours_kn: "ಬೆಳಿಗ್ಗೆ 6:00 – ರಾತ್ರಿ 10:00",
  seo_title: "Namma Auto Mudipu | Local Autorickshaw Service in Mudipu",
  seo_description:
    "Check auto fares, explore nearby destinations and contact your local autorickshaw driver in Mudipu, Mangalore.",
  fare_disclaimer:
    "Estimated fares are for reference and may require confirmation with the driver. Applicable regulated or metered fares take precedence.",
  fare_disclaimer_kn:
    "ಅಂದಾಜು ದರಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ ಮತ್ತು ಚಾಲಕರೊಂದಿಗೆ ದೃಢೀಕರಣ ಅಗತ್ಯವಿರಬಹುದು. ನಿಯಂತ್ರಿತ ಅಥವಾ ಮೀಟರ್ ದರಗಳು ಅನ್ವಯವಾಗುತ್ತವೆ.",
  privacy_policy:
    "We collect only the name, phone number, and trip details you voluntarily submit for a ride enquiry.",
  updated_at: new Date().toISOString(),
};

const DEFAULT_DRIVER: DriverProfile = {
  id: "default-driver",
  name: "Local Auto Driver",
  name_kn: "ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರು",
  bio: "Providing reliable, punctual local autorickshaw rides across Mudipu, Konaje, Deralakatte, and nearby villages.",
  bio_kn: "ಮುಡಿಪು, ಕೊಣಾಜೆ, ದೇರಳಕಟ್ಟೆ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಗ್ರಾಮಗಳಿಗೆ ನಂಬಿಕಸ್ಥ ಮತ್ತು ಸಮಯಪಾಲನೆಯ ಆಟೋ ಸೇವೆ.",
  photo_url: null,
  vehicle_model: "Autorickshaw",
  vehicle_number: null,
  vehicle_photo_url: "/images/auto-hero.jpg",
  languages: ["Kannada", "English", "Tulu"],
  updated_at: new Date().toISOString(),
};

const DEFAULT_CONTENT: WebsiteContent = {
  id: "default-content",
  hero_eyebrow: "NAMMA AUTO MUDIPU",
  hero_eyebrow_kn: "ನಮ್ಮ ಆಟೋ ಮುಡಿಪು",
  hero_heading: "Your Local Ride, Made Simple.",
  hero_heading_kn: "ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಪ್ರಯಾಣ, ಈಗ ಇನ್ನಷ್ಟು ಸುಲಭ.",
  hero_subheading:
    "Check auto fares, explore nearby destinations and contact your local auto driver in Mudipu.",
  hero_subheading_kn:
    "ಮುಡಿಪುವಿನಲ್ಲಿ ಆಟೋ ದರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ನೋಡಿ ಮತ್ತು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
  about_heading: "Direct Local Auto Service in Mudipu",
  about_heading_kn: "ಮುಡಿಪುವಿನಲ್ಲಿ ನೇರ ಸ್ಥಳೀಯ ಆಟೋ ಸೇವೆ",
  about_body:
    "Namma Auto Mudipu connects passengers directly with a local autorickshaw driver without apps, commissions, or surge pricing.",
  about_body_kn:
    "ನಮ್ಮ ಆಟೋ ಮುಡಿಪು ಯಾವುದೇ ಆ್ಯಪ್, ಕಮಿಷನ್ ಅಥವಾ ಹೆಚ್ಚುವರಿ ಶುಲ್ಕವಿಲ್ಲದೆ ಪ್ರಯಾಣಿಕರನ್ನು ನೇರವಾಗಿ ಸ್ಥಳೀಯ ಆಟೋ ಚಾಲಕರೊಂದಿಗೆ ಸಂಪರ್ಕಿಸುತ್ತದೆ.",
  footer_note: null,
  footer_note_kn: null,
};

const DEFAULT_FARE_SETTINGS: FareSettings = {
  id: "default-fare-settings",
  minimum_fare: 40,
  minimum_fare_distance_km: 1.5,
  per_km_rate: 20,
  waiting_free_minutes: 15,
  waiting_charge_per_min: 2,
  night_charge_multiplier: 1,
  night_start_hour: 22,
  night_end_hour: 5,
  additional_stop_charge: 0,
  rounding_rule: "nearest_5",
  updated_at: new Date().toISOString(),
};

const DEFAULT_AVAILABILITY: AvailabilityStatusRecord = {
  id: "default-availability",
  status: "available",
  note: null,
  updated_at: new Date().toISOString(),
};

const FALLBACK_CATEGORIES: DestinationCategory[] = [
  { id: "cat-1", slug: "nearby-villages", name: "Nearby Villages", name_kn: "ಹತ್ತಿರದ ಗ್ರಾಮಗಳು", icon_name: "map-pin", sort_order: 1, is_active: true },
  { id: "cat-2", slug: "hospitals", name: "Hospitals", name_kn: "ಆಸ್ಪತ್ರೆಗಳು", icon_name: "heart-pulse", sort_order: 2, is_active: true },
  { id: "cat-3", slug: "colleges-universities", name: "Colleges & Universities", name_kn: "ಕಾಲೇಜು ಮತ್ತು ವಿಶ್ವವಿದ್ಯಾಲಯಗಳು", icon_name: "graduation-cap", sort_order: 3, is_active: true },
  { id: "cat-4", slug: "bus-stands", name: "Bus Stands", name_kn: "ಬಸ್ ನಿಲ್ದಾಣಗಳು", icon_name: "bus", sort_order: 4, is_active: true },
  { id: "cat-5", slug: "railway-stations", name: "Railway Stations", name_kn: "ರೈಲು ನಿಲ್ದಾಣಗಳು", icon_name: "train-front", sort_order: 5, is_active: true },
  { id: "cat-6", slug: "airport", name: "Airport", name_kn: "ವಿಮಾನ ನಿಲ್ದಾಣ", icon_name: "plane", sort_order: 6, is_active: true },
];

const FALLBACK_SERVICES: ServiceItem[] = [
  { id: "srv-1", slug: "local-rides", title: "Local Rides", title_kn: "ಸ್ಥಳೀಯ ಪ್ರಯಾಣ", description: "Quick rides within Mudipu and nearby villages.", description_kn: "ಮುಡಿಪು ಮತ್ತು ಹತ್ತಿರದ ಗ್ರಾಮಗಳೊಳಗೆ ತ್ವರಿತ ಪ್ರಯಾಣ.", icon_name: "car", sort_order: 1, is_active: true },
  { id: "srv-2", slug: "hospital-visits", title: "Hospital Visits", title_kn: "ಆಸ್ಪತ್ರೆ ಭೇಟಿಗಳು", description: "Yenepoya, K.S. Hegde, AJ & Mangalore hospitals.", description_kn: "ಯೆನೆಪೋಯ, ಕೆ.ಎಸ್. ಹೆಗ್ಡೆ ಮತ್ತು ಮಂಗಳೂರು ಆಸ್ಪತ್ರೆಗಳಿಗೆ ಪ್ರಯಾಣ.", icon_name: "heart-pulse", sort_order: 2, is_active: true },
  { id: "srv-3", slug: "college-trips", title: "College Trips", title_kn: "ಕಾಲೇಜು ಪ್ರಯಾಣ", description: "Mangalore University, Konaje & nearby campuses.", description_kn: "ಮಂಗಳೂರು ವಿಶ್ವವಿದ್ಯಾಲಯ, ಕೊಣಾಜೆ ಮತ್ತು ಹತ್ತಿರದ ಕಾಲೇಜುಗಳು.", icon_name: "graduation-cap", sort_order: 3, is_active: true },
  { id: "srv-4", slug: "advance-rides", title: "Advance Rides", title_kn: "ಮುಂಗಡ ಬುಕಿಂಗ್", description: "Plan early morning or scheduled rides ahead of time.", description_kn: "ಬೆಳಗಿನ ಅಥವಾ ನಿಗದಿತ ಪ್ರಯಾಣವನ್ನು ಮುಂಗಡವಾಗಿ ಕಾಯ್ದಿರಿಸಿ.", icon_name: "calendar-clock", sort_order: 4, is_active: true },
  { id: "srv-5", slug: "station-transfers", title: "Railway & Bus Transfers", title_kn: "ರೈಲು ಮತ್ತು ಬಸ್ ನಿಲ್ದಾಣ ಸೇವೆ", description: "Timely drops to Thokkottu & Mangalore stations.", description_kn: "ತೊಕ್ಕೊಟ್ಟು ಮತ್ತು ಮಂಗಳೂರು ನಿಲ್ದಾಣಗಳಿಗೆ ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಸೇವೆ.", icon_name: "train-front", sort_order: 5, is_active: true },
  { id: "srv-6", slug: "long-distance", title: "Long-Distance Rides", title_kn: "ದೂರದ ಪ್ರಯಾಣ", description: "Permitted outstation trips where applicable.", description_kn: "ಅನುಮತಿಸಲಾದ ದೂರದ ಆಟೋ ಪ್ರಯಾಣ ಸೇವೆ.", icon_name: "route", sort_order: 6, is_active: true },
];

const FALLBACK_AREAS: ServiceArea[] = [
  { id: "area-1", name: "Mudipu", name_kn: "ಮುಡಿಪು", is_active: true, sort_order: 1 },
  { id: "area-2", name: "Konaje", name_kn: "ಕೊಣಾಜೆ", is_active: true, sort_order: 2 },
  { id: "area-3", name: "Deralakatte", name_kn: "ದೇರಳಕಟ್ಟೆ", is_active: true, sort_order: 3 },
  { id: "area-4", name: "Natekal", name_kn: "ನಾಟೆಕಲ್", is_active: true, sort_order: 4 },
  { id: "area-5", name: "Thokkottu", name_kn: "ತೊಕ್ಕೊಟ್ಟು", is_active: true, sort_order: 5 },
];

const FALLBACK_DESTINATIONS: Destination[] = [
  {
    id: "dest-deralakatte",
    slug: "deralakatte",
    name: "Deralakatte",
    name_kn: "ದೇರಳಕಟ್ಟೆ",
    alternate_names: ["Yenepoya", "KS Hegde", "Deralakatte Junction"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-2",
    road_distance_km: 10,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: true,
    is_active: true,
    is_archived: false,
    description: "Medical hub including Yenepoya and K.S. Hegde hospitals.",
    description_kn: "ಯೆನೆಪೋಯ ಮತ್ತು ಕೆ.ಎಸ್. ಹೆಗ್ಡೆ ಆಸ್ಪತ್ರೆಗಳು.",
    image_url: null,
    google_maps_url: null,
  },
  {
    id: "dest-konaje",
    slug: "konaje",
    name: "Konaje",
    name_kn: "ಕೊಣಾಜೆ",
    alternate_names: ["Konaje Junction", "Asaigoli"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-1",
    road_distance_km: 6,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: true,
    is_active: true,
    is_archived: false,
    description: "Nearby town and university junction.",
    description_kn: "ಹತ್ತಿರದ ಪಟ್ಟಣ ಮತ್ತು ವಿಶ್ವವಿದ್ಯಾಲಯ ಜಂಕ್ಷನ್.",
    image_url: null,
    google_maps_url: null,
  },
  {
    id: "dest-mangalore-university",
    slug: "mangalore-university",
    name: "Mangalore University",
    name_kn: "ಮಂಗಳೂರು ವಿಶ್ವವಿದ್ಯಾಲಯ",
    alternate_names: ["Mangalagangothri", "University Campus"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-3",
    road_distance_km: 7,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: true,
    is_active: true,
    is_archived: false,
    description: "Mangalagangothri campus in Konaje.",
    description_kn: "ಕೊಣಾಜೆಯಲ್ಲಿರುವ ಮಂಗಳಗಂಗೋತ್ರಿ ಕ್ಯಾಂಪಸ್.",
    image_url: null,
    google_maps_url: null,
  },
  {
    id: "dest-natekal",
    slug: "natekal",
    name: "Natekal",
    name_kn: "ನಾಟೆಕಲ್",
    alternate_names: ["Natekal Junction"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-1",
    road_distance_km: 8,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: true,
    is_active: true,
    is_archived: false,
    description: "Local junction connecting Mudipu to Deralakatte.",
    description_kn: "ಮುಡಿಪು ಮತ್ತು ದೇರಳಕಟ್ಟೆಯನ್ನು ಸಂಪರ್ಕಿಸುವ ಜಂಕ್ಷನ್.",
    image_url: null,
    google_maps_url: null,
  },
  {
    id: "dest-thokkottu",
    slug: "thokkottu",
    name: "Thokkottu",
    name_kn: "ತೊಕ್ಕೊಟ್ಟು",
    alternate_names: ["Thokkottu Bus Stand", "Ullal Cross"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-4",
    road_distance_km: 14,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: false,
    is_active: true,
    is_archived: false,
    description: "Major bus junction on NH 66.",
    description_kn: "ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿ 66 ರ ಪ್ರಮುಖ ಬಸ್ ಜಂಕ್ಷನ್.",
    image_url: null,
    google_maps_url: null,
  },
  {
    id: "dest-railway-station",
    slug: "mangalore-railway-station",
    name: "Mangalore Railway Station",
    name_kn: "ಮಂಗಳೂರು ರೈಲು ನಿಲ್ದಾಣ",
    alternate_names: ["Mangalore Central", "Hampankatta Railway Station"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-5",
    road_distance_km: 18,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: true,
    is_active: true,
    is_archived: false,
    description: "Mangalore Central railway station.",
    description_kn: "ಮಂಗಳೂರು ಸೆಂಟ್ರಲ್ ರೈಲು ನಿಲ್ದಾಣ.",
    landmark: "Hampankatta",
    landmark_kn: "ಹಂಪನಕಟ್ಟೆ",
    image_url: null,
    google_maps_url: null,
  },
  {
    id: "dest-airport",
    slug: "mangalore-airport",
    name: "Mangalore Airport",
    name_kn: "ಮಂಗಳೂರು ವಿಮಾನ ನಿಲ್ದಾಣ",
    alternate_names: ["Bajpe Airport", "IXE"],
    starting_location: "Mudipu",
    starting_location_kn: "ಮುಡಿಪು",
    category_id: "cat-6",
    road_distance_km: 28,
    pricing_method: "distance",
    fixed_fare: null,
    is_featured: false,
    is_active: true,
    is_archived: false,
    description: "Mangaluru International Airport, Bajpe.",
    description_kn: "ಮಂಗಳೂರು ಅಂತಾರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣ, ಬಜಪೆ.",
    landmark: "Bajpe",
    landmark_kn: "ಬಜಪೆ",
    image_url: null,
    google_maps_url: null,
  },
];

function enrichDestinationFares(
  destinations: Destination[],
  fareSettings: FareSettings,
  categories?: DestinationCategory[]
): DestinationWithFare[] {
  const config: FareSettingsConfig = {
    minimumFare: Number(fareSettings.minimum_fare),
    minimumFareDistanceKm: Number(fareSettings.minimum_fare_distance_km),
    perKmRate: Number(fareSettings.per_km_rate),
    roundingRule: fareSettings.rounding_rule,
    waitingFreeMinutes: fareSettings.waiting_free_minutes ?? 15,
    waitingChargePerMin: fareSettings.waiting_charge_per_min ?? 0,
    nightChargeMultiplier: fareSettings.night_charge_multiplier ?? 1,
    additionalStopCharge: fareSettings.additional_stop_charge ?? 0,
  };

  return destinations.map((dest) => {
    const result = calculateEstimatedFare({
      distanceKm: Number(dest.road_distance_km),
      pricingMethod: dest.pricing_method,
      fixedFare: dest.fixed_fare !== null ? Number(dest.fixed_fare) : null,
      settings: config,
    });
    const matchedCategory =
      dest.category ??
      categories?.find((c) => c.id === dest.category_id) ??
      null;
    return {
      ...dest,
      category: matchedCategory,
      computed_fare: result.estimatedFare,
    };
  });
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const configured = isSupabaseConfigured();

  if (!configured) {
    const withFares = enrichDestinationFares(FALLBACK_DESTINATIONS, DEFAULT_FARE_SETTINGS, FALLBACK_CATEGORIES);
    return {
      isConfigured: false,
      business: DEFAULT_BUSINESS,
      driver: DEFAULT_DRIVER,
      availability: DEFAULT_AVAILABILITY,
      content: DEFAULT_CONTENT,
      fareSettings: DEFAULT_FARE_SETTINGS,
      categories: FALLBACK_CATEGORIES.filter((c) =>
        withFares.some((d) => d.category_id === c.id)
      ),
      destinations: withFares,
      featuredDestinations: withFares.filter((d) => d.is_featured),
      services: FALLBACK_SERVICES,
      serviceAreas: FALLBACK_AREAS,
      reviews: [], // Never show fake reviews
      vehiclePhotos: [],
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    const withFares = enrichDestinationFares(FALLBACK_DESTINATIONS, DEFAULT_FARE_SETTINGS, FALLBACK_CATEGORIES);
    return {
      isConfigured: false,
      business: DEFAULT_BUSINESS,
      driver: DEFAULT_DRIVER,
      availability: DEFAULT_AVAILABILITY,
      content: DEFAULT_CONTENT,
      fareSettings: DEFAULT_FARE_SETTINGS,
      categories: FALLBACK_CATEGORIES.filter((c) =>
        withFares.some((d) => d.category_id === c.id)
      ),
      destinations: withFares,
      featuredDestinations: withFares.filter((d) => d.is_featured),
      services: FALLBACK_SERVICES,
      serviceAreas: FALLBACK_AREAS,
      reviews: [],
      vehiclePhotos: [],
    };
  }

  const [
    businessRes,
    driverRes,
    availabilityRes,
    contentRes,
    fareRes,
    categoriesRes,
    destinationsRes,
    servicesRes,
    areasRes,
    reviewsRes,
    vehiclePhotosRes,
  ] = await Promise.all([
    supabase.from("business_settings").select("*").limit(1).maybeSingle(),
    supabase.from("driver_profiles").select("*").limit(1).maybeSingle(),
    supabase.from("availability_status").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("website_content").select("*").limit(1).maybeSingle(),
    supabase.from("fare_settings").select("*").order("updated_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("destination_categories").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("destinations").select("*, category:destination_categories(*)").eq("is_active", true).eq("is_archived", false).order("name", { ascending: true }),
    supabase.from("services").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("service_areas").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("customer_reviews").select("*").eq("is_approved", true).eq("is_visible", true).order("created_at", { ascending: false }),
    supabase.from("vehicle_photos").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
  ]);

  const fareSettings: FareSettings = fareRes.data ?? DEFAULT_FARE_SETTINGS;
  const rawDestinations: Destination[] = destinationsRes.data ?? [];
  const destinationsWithFares = enrichDestinationFares(rawDestinations, fareSettings);

  const activeCategoryIds = new Set(
    destinationsWithFares.map((d) => d.category_id).filter(Boolean)
  );
  const categories = (categoriesRes.data ?? []).filter((c) =>
    activeCategoryIds.has(c.id)
  );

  return {
    isConfigured: true,
    business: businessRes.data ?? DEFAULT_BUSINESS,
    driver: driverRes.data ?? DEFAULT_DRIVER,
    availability: availabilityRes.data ?? DEFAULT_AVAILABILITY,
    content: contentRes.data ?? DEFAULT_CONTENT,
    fareSettings,
    categories,
    destinations: destinationsWithFares,
    featuredDestinations: destinationsWithFares.filter((d) => d.is_featured),
    services: servicesRes.data ?? [],
    serviceAreas: areasRes.data ?? [],
    reviews: reviewsRes.data ?? [],
    vehiclePhotos: vehiclePhotosRes.data ?? [],
  };
}
