import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { TargetsService } from './targets.service';
import { TARGET_REPOSITORY, PLACE_REPOSITORY } from '../../shared/repositories/tokens';

describe('TargetsService', () => {
  let service: TargetsService;
  let targetRepo: { findAll: jest.Mock; findById: jest.Mock; create: jest.Mock; update: jest.Mock; delete: jest.Mock };
  let placeRepo: { findById: jest.Mock; upsertMany: jest.Mock };

  beforeEach(async () => {
    targetRepo = { findAll: jest.fn(), findById: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() };
    placeRepo = { findById: jest.fn(), upsertMany: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        TargetsService,
        { provide: TARGET_REPOSITORY, useValue: targetRepo },
        { provide: PLACE_REPOSITORY, useValue: placeRepo },
      ],
    }).compile();

    service = module.get<TargetsService>(TargetsService);
  });

  describe('create', () => {
    it('should route to createFromPlace when place_id is provided', async () => {
      const mockPlace = {
        id: 'place-1', name: 'Ferretería', address: 'Av. X 123',
        phone: '+54 11', zone: 'Zona Norte', category: 'ferretería',
        rating: 4.2, review_count: 120, google_maps_url: null, score: 72,
      };
      placeRepo.findById.mockResolvedValue(mockPlace);
      targetRepo.create.mockResolvedValue({ id: 'target-1', ...mockPlace, directory_id: 'dir-1' });

      await service.create({ directory_id: 'dir-1', place_id: 'place-1' } as any);

      expect(placeRepo.findById).toHaveBeenCalledWith('place-1');
      expect(targetRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Ferretería', place_id: 'place-1' }),
      );
    });

    it('should route to createManual when no place_id', async () => {
      targetRepo.create.mockResolvedValue({ id: 'target-2', name: 'Manual Biz' });

      await service.create({ directory_id: 'dir-1', name: 'Manual Biz', phone: '123' } as any);

      expect(placeRepo.findById).not.toHaveBeenCalled();
      expect(targetRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Manual Biz', directory_id: 'dir-1' }),
      );
    });

    it('should throw NotFoundException when place_id does not exist', async () => {
      placeRepo.findById.mockResolvedValue(null);

      await expect(
        service.create({ directory_id: 'dir-1', place_id: 'non-existent' } as any),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException when target does not exist', async () => {
      targetRepo.findById.mockResolvedValue(null);
      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
    });

    it('should return target when found', async () => {
      const mockTarget = { id: 'target-1', name: 'Test' };
      targetRepo.findById.mockResolvedValue(mockTarget);
      const result = await service.findOne('target-1');
      expect(result).toEqual(mockTarget);
    });
  });
});
