export interface LatLng {
  lat: number;
  lng: number;
}

export interface GooglePlaceResult {
  google_place_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  rating: number | null;
  review_count: number | null;
  lat: number | null;
  lng: number | null;
  google_maps_url: string | null;
  photos_count: number;
}

export interface RawGooglePlace {
  id: string;
  displayName: { text: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  location?: { latitude: number; longitude: number };
  googleMapsUri?: string;
  photos?: unknown[];
}

export interface GeocodingApiResponse {
  results: Array<{
    geometry: {
      location: { lat: number; lng: number };
    };
  }>;
  status: string;
}

export interface PlacesRequestBody {
  textQuery: string;
  languageCode: string;
  regionCode: string;
  maxResultCount: number;
  locationBias: {
    circle: {
      center: { latitude: number; longitude: number };
      radius: number;
    };
  };
}
