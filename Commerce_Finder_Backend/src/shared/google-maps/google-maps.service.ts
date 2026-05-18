import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import {
  GeocodingApiResponse,
  GooglePlaceResult,
  LatLng,
  PlacesRequestBody,
  RawGooglePlace,
} from './types/google-maps.types';

const PLACES_API_URL = 'https://places.googleapis.com/v1/places:searchText';
const PLACES_FIELD_MASK = [
  'places.id', 'places.displayName', 'places.formattedAddress',
  'places.nationalPhoneNumber', 'places.rating', 'places.userRatingCount',
  'places.websiteUri', 'places.location', 'places.googleMapsUri', 'places.photos',
].join(',');

@Injectable()
export class GoogleMapsService {
  private readonly logger = new Logger(GoogleMapsService.name);
  private readonly apiKey: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>('GOOGLE_PLACES_API_KEY')!;
  }

  async geocodeZone(zone: string): Promise<LatLng> {
    const url = this.buildGeocodingUrl(zone);
    try {
      const { data } = await axios.get<GeocodingApiResponse>(url);
      return this.extractCoordinates(data);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error(`Geocoding failed for zone "${zone}": ${error}`);
      throw new HttpException('Error al geocodificar la zona', HttpStatus.BAD_GATEWAY);
    }
  }

  async searchPlaces(query: string, zone: string, radiusKm: number): Promise<GooglePlaceResult[]> {
    const coords = await this.geocodeZone(zone);
    const body = this.buildPlacesRequest(query, zone, coords, radiusKm);
    try {
      const { data } = await axios.post<{ places?: RawGooglePlace[] }>(
        PLACES_API_URL,
        body,
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': this.apiKey,
            'X-Goog-FieldMask': PLACES_FIELD_MASK,
          },
        },
      );
      return (data.places ?? []).map(p => this.mapPlaceResponse(p));
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.logger.error(`Places search failed: ${error}`);
      throw new HttpException('Error al consultar Google Places API', HttpStatus.BAD_GATEWAY);
    }
  }

  private buildGeocodingUrl(zone: string): string {
    const encoded = encodeURIComponent(zone);
    return `https://maps.googleapis.com/maps/api/geocode/json?address=${encoded}&key=${this.apiKey}`;
  }

  private extractCoordinates(response: GeocodingApiResponse): LatLng {
    if (response.status !== 'OK' || response.results.length === 0) {
      throw new HttpException(
        'No se encontraron coordenadas para la zona indicada',
        HttpStatus.BAD_GATEWAY,
      );
    }
    const { lat, lng } = response.results[0].geometry.location;
    return { lat, lng };
  }

  private buildPlacesRequest(
    query: string,
    zone: string,
    coords: LatLng,
    radiusKm: number,
  ): PlacesRequestBody {
    return {
      textQuery: `${query} ${zone}`,
      languageCode: 'es',
      regionCode: 'AR',
      maxResultCount: 20, // Límite del plan básico de Google Places API
      locationBias: {
        circle: {
          center: { latitude: coords.lat, longitude: coords.lng },
          radius: radiusKm * 1000, // Máximo 50.000 m según Google Places API
        },
      },
    };
  }

  private mapPlaceResponse(place: RawGooglePlace): GooglePlaceResult {
    return {
      google_place_id: place.id,
      name: place.displayName.text,
      address: place.formattedAddress ?? null,
      phone: place.nationalPhoneNumber ?? null,
      website: place.websiteUri ?? null,
      rating: place.rating ?? null,
      review_count: place.userRatingCount ?? null,
      lat: place.location?.latitude ?? null,
      lng: place.location?.longitude ?? null,
      google_maps_url: place.googleMapsUri ?? null,
      photos_count: place.photos?.length ?? 0,
    };
  }
}
