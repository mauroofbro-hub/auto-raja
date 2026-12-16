import type { PricingMethod, RoundingRule } from "@/lib/fare-engine";

export type DriverAvailability = "available" | "on_ride" | "offline";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "declined";
export type PaymentMethod = "cash" | "upi";
export type BookingSource = "roadside" | "phone" | "whatsapp" | "website" | "regular";
export type ExpenseCategory = "fuel" | "maintenance" | "parking" | "other";

export interface BusinessSettings {
  id: string;
  brand_name: string;
  brand_name_kn: string;
  logo_url: string | null;
  primary_phone: string;
  whatsapp_number: string;
  default_pickup_name: string;
  default_pickup_name_kn: string;
  business_hours: string | null;
  business_hours_kn: string | null;
  seo_title: string;
  seo_description: string;
  fare_disclaimer: string;
  fare_disclaimer_kn: string;
  privacy_policy: string | null;
  auto_stand_maps_url?: string | null;
  public_website_url?: string | null;
  updated_at: string;
}

export interface DriverProfile {
  id: string;
  name: string;
  name_kn: string | null;
  bio: string | null;
  bio_kn: string | null;
  photo_url: string | null;
  vehicle_model: string | null;
  vehicle_number: string | null;
  vehicle_photo_url: string | null;
  languages: string[];
  experience_text?: string | null;
  experience_text_kn?: string | null;
  show_experience?: boolean;
  show_languages?: boolean;
  show_working_hours?: boolean;
  updated_at: string;
}

export interface VehiclePhoto {
  id: string;
  image_url: string;
  photo_type: "front_exterior" | "side_exterior" | "passenger_seating" | "interior" | "other";
  caption: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  title_kn?: string;
  description: string;
  description_kn?: string;
  icon_name: string;
  is_visible?: boolean;
}

export interface VehicleSpecs {
  vehicle_type?: string;
  passenger_capacity?: string;
  fuel_type?: string;
  facilities?: string;
}

export interface ServiceArea {
  id: string;
  name: string;
  name_kn: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface DestinationCategory {
  id: string;
  slug: string;
  name: string;
  name_kn: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  name_kn: string | null;
  alternate_names: string[];
  starting_location: string;
  starting_location_kn: string;
  category_id: string | null;
  road_distance_km: number;
  pricing_method: PricingMethod;
  fixed_fare: number | null;
  is_featured: boolean;
  is_active: boolean;
  is_archived: boolean;
  description: string | null;
  description_kn: string | null;
  landmark?: string | null;
  landmark_kn?: string | null;
  image_url: string | null;
  google_maps_url: string | null;
  category?: DestinationCategory | null;
}

export interface FareSettings {
  id: string;
  minimum_fare: number;
  minimum_fare_distance_km: number;
  per_km_rate: number;
  waiting_free_minutes?: number | null;
  waiting_charge_per_min: number | null;
  night_charge_multiplier: number | null;
  night_start_hour: number | null;
  night_end_hour: number | null;
  additional_stop_charge?: number | null;
  rounding_rule: RoundingRule;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  title_kn: string;
  description: string;
  description_kn: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
}

export interface AvailabilityStatusRecord {
  id: string;
  status: DriverAvailability;
  note: string | null;
  updated_at: string;
}

export interface WebsiteContent {
  id: string;
  hero_eyebrow: string;
  hero_eyebrow_kn: string;
  hero_heading: string;
  hero_heading_kn: string;
  hero_subheading: string;
  hero_subheading_kn: string;
  about_heading: string;
  about_heading_kn: string;
  about_body: string | null;
  about_body_kn: string | null;
  about_hero_image_url?: string | null;
  about_story_image_url?: string | null;
  about_why_choose?: WhyChooseItem[] | null;
  about_vehicle_specs?: VehicleSpecs | null;
  footer_note: string | null;
  footer_note_kn: string | null;
}

export interface CustomerReview {
  id: string;
  customer_name: string;
  area: string | null;
  rating: number;
  comment: string;
  comment_kn: string | null;
  is_approved: boolean;
  is_visible: boolean;
  created_at: string;
}
