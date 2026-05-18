import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpException } from '@nestjs/common';
import axios from 'axios';
import { GoogleMapsService } from './google-maps.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('GoogleMapsService', () => {
  let service: GoogleMapsService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        GoogleMapsService,
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('test-api-key') },
        },
      ],
    }).compile();

    service = module.get<GoogleMapsService>(GoogleMapsService);
  });

  afterEach(() => jest.clearAllMocks());

  describe('geocodeZone', () => {
    it('should throw 502 when geocoding returns status != OK', async () => {
      mockedAxios.get = jest.fn().mockResolvedValueOnce({
        data: { status: 'ZERO_RESULTS', results: [] },
      });

      await expect(service.geocodeZone('Zona Inexistente'))
        .rejects.toMatchObject({ status: 502 });
    });

    it('should return lat/lng when geocoding succeeds', async () => {
      mockedAxios.get = jest.fn().mockResolvedValueOnce({
        data: {
          status: 'OK',
          results: [{ geometry: { location: { lat: -34.5, lng: -58.7 } } }],
        },
      });

      const result = await service.geocodeZone('José C. Paz');
      expect(result).toEqual({ lat: -34.5, lng: -58.7 });
    });
  });

  describe('searchPlaces', () => {
    it('should map google place fields correctly and return results', async () => {
      mockedAxios.get = jest.fn().mockResolvedValueOnce({
        data: {
          status: 'OK',
          results: [{ geometry: { location: { lat: -34.5, lng: -58.7 } } }],
        },
      });
      mockedAxios.post = jest.fn().mockResolvedValueOnce({
        data: {
          places: [
            {
              id: 'ChIJabc123',
              displayName: { text: 'Ferretería El Martillo' },
              formattedAddress: 'Av. Perón 123',
              nationalPhoneNumber: '+54 11 1234-5678',
              rating: 4.6,
              userRatingCount: 187,
              googleMapsUri: 'https://maps.google.com/?cid=123',
              photos: [{}, {}],
              location: { latitude: -34.5, longitude: -58.7 },
              // sin websiteUri → lead potencial
            },
          ],
        },
      });

      const results = await service.searchPlaces('ferretería', 'José C. Paz', 5);

      expect(results).toHaveLength(1);
      expect(results[0]).toMatchObject({
        google_place_id: 'ChIJabc123',
        name: 'Ferretería El Martillo',
        phone: '+54 11 1234-5678',
        photos_count: 2,
        website: null,
      });
    });

    it('should return empty array when google returns no places', async () => {
      mockedAxios.get = jest.fn().mockResolvedValueOnce({
        data: { status: 'OK', results: [{ geometry: { location: { lat: -34.5, lng: -58.7 } } }] },
      });
      mockedAxios.post = jest.fn().mockResolvedValueOnce({ data: {} });

      const results = await service.searchPlaces('query', 'zona', 5);
      expect(results).toHaveLength(0);
    });

    it('should throw 502 when places API call fails', async () => {
      mockedAxios.get = jest.fn().mockResolvedValueOnce({
        data: { status: 'OK', results: [{ geometry: { location: { lat: -34.5, lng: -58.7 } } }] },
      });
      mockedAxios.post = jest.fn().mockRejectedValueOnce(new Error('network error'));

      await expect(service.searchPlaces('query', 'zona', 5))
        .rejects.toMatchObject({ status: 502 });
    });
  });
});
