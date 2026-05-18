import { Test } from '@nestjs/testing';
import { SearchService } from './search.service';
import { PLACE_REPOSITORY } from '../../shared/repositories/tokens';
import { GoogleMapsService } from '../../shared/google-maps/google-maps.service';

describe('SearchService', () => {
  let service: SearchService;
  let placeRepo: { upsertMany: jest.Mock; findById: jest.Mock };
  let googleMapsService: { searchPlaces: jest.Mock };

  beforeEach(async () => {
    placeRepo = { upsertMany: jest.fn(), findById: jest.fn() };
    googleMapsService = { searchPlaces: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        SearchService,
        { provide: PLACE_REPOSITORY, useValue: placeRepo },
        { provide: GoogleMapsService, useValue: googleMapsService },
      ],
    }).compile();

    service = module.get<SearchService>(SearchService);
  });

  describe('filterWithoutWebsite', () => {
    it('should keep only places without a website', () => {
      const places = [
        { google_place_id: '1', website: null },
        { google_place_id: '2', website: 'http://example.com' },
        { google_place_id: '3', website: null },
      ] as any[];
      const result = (service as any).filterWithoutWebsite(places);
      expect(result).toHaveLength(2);
      expect(result.map((p: any) => p.google_place_id)).toEqual(['1', '3']);
    });
  });

  describe('filterByReviewsAndRating', () => {
    it('should filter places below min_reviews threshold', () => {
      const places = [
        { review_count: 50, rating: 4.5 },
        { review_count: 150, rating: 4.5 },
      ] as any[];
      const result = (service as any).filterByReviewsAndRating(places, 100, 0);
      expect(result).toHaveLength(1);
      expect(result[0].review_count).toBe(150);
    });

    it('should filter places below min_rating threshold', () => {
      const places = [
        { review_count: 100, rating: 3.5 },
        { review_count: 100, rating: 4.5 },
      ] as any[];
      const result = (service as any).filterByReviewsAndRating(places, 0, 4.0);
      expect(result).toHaveLength(1);
      expect(result[0].rating).toBe(4.5);
    });
  });

  describe('calculateScore', () => {
    it('should calculate score correctly for a typical lead', () => {
      const place = { review_count: 150, rating: 4.0, phone: '+54 11 1234', photos_count: 2 };
      expect((service as any).calculateScore(place)).toBe(68);
    });

    it('should cap review score at 100 for 300+ reviews', () => {
      const place = { review_count: 500, rating: 5.0, phone: '+54 11', photos_count: 1 };
      expect((service as any).calculateScore(place)).toBe(100);
    });

    it('should return 0 ratingScore for rating below 3.0', () => {
      const place = { review_count: 0, rating: 2.5, phone: null, photos_count: 0 };
      expect((service as any).calculateScore(place)).toBe(0);
    });
  });

  describe('buildResponse', () => {
    it('should sort results descending by score', () => {
      const places = [
        { id: '1', score: 50, name: 'A', google_place_id: 'g1' },
        { id: '2', score: 80, name: 'B', google_place_id: 'g2' },
        { id: '3', score: 65, name: 'C', google_place_id: 'g3' },
      ] as any[];
      const response = (service as any).buildResponse(places);
      expect(response.total).toBe(3);
      expect(response.results.map((r: any) => r.score)).toEqual([80, 65, 50]);
    });

    it('should set has_website to false for all results', () => {
      const places = [{ id: '1', score: 50, name: 'A', google_place_id: 'g1' }] as any[];
      const response = (service as any).buildResponse(places);
      expect(response.results[0].has_website).toBe(false);
    });
  });
});
