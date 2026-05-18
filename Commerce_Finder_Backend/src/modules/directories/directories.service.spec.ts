import { Test } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DirectoriesService } from './directories.service';
import { DIRECTORY_REPOSITORY } from '../../shared/repositories/tokens';
import { TargetStatus } from '../../shared/entities/target.entity';

describe('DirectoriesService', () => {
  let service: DirectoriesService;
  let directoryRepo: {
    findAll: jest.Mock;
    findById: jest.Mock;
    create: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };

  beforeEach(async () => {
    directoryRepo = {
      findAll: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [
        DirectoriesService,
        { provide: DIRECTORY_REPOSITORY, useValue: directoryRepo },
      ],
    }).compile();

    service = module.get<DirectoriesService>(DirectoriesService);
  });

  describe('aggregateTargetStats', () => {
    it('should count targets by status and total', () => {
      const targets = [
        { status: TargetStatus.IDENTIFIED },
        { status: TargetStatus.IDENTIFIED },
        { status: TargetStatus.CONTACTED },
      ] as any[];
      const stats = (service as any).aggregateTargetStats(targets);
      expect(stats.target_count).toBe(3);
      expect(stats.targets_by_status).toEqual({ identificado: 2, contactado: 1 });
    });

    it('should return empty breakdown when no targets', () => {
      const stats = (service as any).aggregateTargetStats([]);
      expect(stats.target_count).toBe(0);
      expect(stats.targets_by_status).toEqual({});
    });

    it('should only include statuses with at least one target', () => {
      const targets = [{ status: TargetStatus.WON }] as any[];
      const stats = (service as any).aggregateTargetStats(targets);
      expect(Object.keys(stats.targets_by_status)).toHaveLength(1);
      expect(stats.targets_by_status['cerrado_ganado']).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException when directory does not exist', async () => {
      directoryRepo.findById.mockResolvedValue(null);
      await expect(service.findOne('non-existent-id')).rejects.toThrow(NotFoundException);
    });

    it('should return directory when found', async () => {
      const mockDir = { id: 'dir-1', name: 'Zona Norte', targets: [] };
      directoryRepo.findById.mockResolvedValue(mockDir);
      const result = await service.findOne('dir-1');
      expect(result).toEqual(mockDir);
    });
  });

  describe('remove', () => {
    it('should throw NotFoundException when directory does not exist', async () => {
      directoryRepo.findById.mockResolvedValue(null);
      await expect(service.remove('non-existent-id')).rejects.toThrow(NotFoundException);
    });
  });
});
