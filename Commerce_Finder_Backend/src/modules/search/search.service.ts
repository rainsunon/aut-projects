import { Inject, Injectable } from '@nestjs/common';
import { PLACE_REPOSITORY } from '../../shared/repositories/tokens';
import type { IPlaceRepository } from '../../shared/repositories/interfaces/place.repository.interface';
import { GoogleMapsService } from '../../shared/google-maps/google-maps.service';
import { GooglePlaceResult } from '../../shared/google-maps/types/google-maps.types';
import { Place } from '../../shared/entities/place.entity';
import { SearchDto } from './dto/search.dto';

export interface SearchResultItem {
  id: string;
  google_place_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  rating: number | null;
  review_count: number | null;
  score: number | null;
  zone: string | null;
  category: string | null;
  google_maps_url: string | null;
  has_website: false;
}

export interface SearchResponse {
  total: number;
  results: SearchResultItem[];
}

type ScoredPlace = GooglePlaceResult & { score: number };

@Injectable()
export class SearchService {
  constructor(
    @Inject(PLACE_REPOSITORY) private readonly placeRepo: IPlaceRepository,
    private readonly googleMapsService: GoogleMapsService,
  ) {}

  async search(dto: SearchDto): Promise<SearchResponse> {
    const rawPlaces = await this.fetchPlacesFromGoogle(dto);
    const withoutWebsite = this.filterWithoutWebsite(rawPlaces);
    const qualityFiltered = this.filterByReviewsAndRating(withoutWebsite, dto.min_reviews, dto.min_rating);
    const scoredPlaces = this.calculateScores(qualityFiltered);
    const savedPlaces = await this.upsertPlaces(scoredPlaces, dto.zone, dto.query);
    return this.buildResponse(savedPlaces);
  }

  private async fetchPlacesFromGoogle(dto: SearchDto): Promise<GooglePlaceResult[]> {
    return this.googleMapsService.searchPlaces(dto.query, dto.zone, dto.radius_km);
  }

  private filterWithoutWebsite(places: GooglePlaceResult[]): GooglePlaceResult[] {
    return places.filter(p => !p.website);
  }

  private filterByReviewsAndRating(
    places: GooglePlaceResult[],
    minReviews: number,
    minRating: number,
  ): GooglePlaceResult[] {
    return places.filter(
      p => (p.review_count ?? 0) >= minReviews && (p.rating ?? 0) >= minRating,
    );
  }

  private calculateScores(places: GooglePlaceResult[]): ScoredPlace[] {
    return places.map(p => ({ ...p, score: this.calculateScore(p) }));
  }

  private calculateScore(place: GooglePlaceResult): number {
    const reviewScore = Math.min(((place.review_count ?? 0) / 300) * 100, 100);
    const ratingScore = Math.max((((place.rating ?? 0) - 3.0) / 2.0) * 100, 0);
    const phoneScore = place.phone ? 100 : 0;
    const photoScore = (place.photos_count ?? 0) > 0 ? 100 : 0;
    return Math.round(
      reviewScore * 0.35 + ratingScore * 0.30 + phoneScore * 0.20 + photoScore * 0.15,
    );
  }

  private async upsertPlaces(places: ScoredPlace[], zone: string, category: string): Promise<Place[]> {
    const data = places.map(p => ({
      google_place_id: p.google_place_id,
      name: p.name,
      address: p.address,
      phone: p.phone,
      website: p.website,
      rating: p.rating,
      review_count: p.review_count,
      lat: p.lat,
      lng: p.lng,
      google_maps_url: p.google_maps_url,
      photos_count: p.photos_count,
      score: p.score,
      zone,
      category,
    }));
    return this.placeRepo.upsertMany(data);
  }

  private buildResponse(places: Place[]): SearchResponse {
    const sorted = [...places].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    return {
      total: sorted.length,
      results: sorted.map(p => ({
        id: p.id,
        google_place_id: p.google_place_id,
        name: p.name,
        address: p.address,
        phone: p.phone,
        rating: p.rating,
        review_count: p.review_count,
        score: p.score,
        zone: p.zone,
        category: p.category,
        google_maps_url: p.google_maps_url,
        has_website: false as const,
      })),
    };
  }
}
