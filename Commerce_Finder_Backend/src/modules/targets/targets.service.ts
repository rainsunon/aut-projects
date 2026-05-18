import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PLACE_REPOSITORY, TARGET_REPOSITORY } from '../../shared/repositories/tokens';
import type { ITargetRepository } from '../../shared/repositories/interfaces/target.repository.interface';
import type { IPlaceRepository } from '../../shared/repositories/interfaces/place.repository.interface';
import { Target, TargetStatus } from '../../shared/entities/target.entity';
import { Place } from '../../shared/entities/place.entity';
import { CreateTargetDto } from './dto/create-target.dto';
import { UpdateTargetDto } from './dto/update-target.dto';

@Injectable()
export class TargetsService {
  constructor(
    @Inject(TARGET_REPOSITORY) private readonly targetRepo: ITargetRepository,
    @Inject(PLACE_REPOSITORY) private readonly placeRepo: IPlaceRepository,
  ) {}

  async findAll(filters: {
    directory_id?: string;
    status?: TargetStatus;
    zone?: string;
  }): Promise<Target[]> {
    return this.targetRepo.findAll(filters);
  }

  async findOne(id: string): Promise<Target> {
    const target = await this.targetRepo.findById(id);
    if (!target) throw new NotFoundException(`Target ${id} no encontrado`);
    return target;
  }

  async create(dto: CreateTargetDto): Promise<Target> {
    if (dto.place_id) {
      return this.createFromPlace(dto);
    }
    return this.createManual(dto);
  }

  async update(id: string, dto: UpdateTargetDto): Promise<Target> {
    await this.findOne(id);
    return this.targetRepo.update(id, dto);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    return this.targetRepo.delete(id);
  }

  private async createFromPlace(dto: CreateTargetDto): Promise<Target> {
    const place = await this.placeRepo.findById(dto.place_id!);
    if (!place) throw new NotFoundException(`Place ${dto.place_id} no encontrado`);
    const targetData = this.copyPlaceDataToTarget(place, dto);
    return this.targetRepo.create(targetData);
  }

  private async createManual(dto: CreateTargetDto): Promise<Target> {
    return this.targetRepo.create({
      directory_id: dto.directory_id,
      name: dto.name!,
      address: dto.address,
      phone: dto.phone,
      zone: dto.zone,
      category: dto.category,
    });
  }

  private copyPlaceDataToTarget(place: Place, dto: CreateTargetDto): Partial<Target> {
    return {
      directory_id: dto.directory_id,
      place_id: place.id,
      name: place.name,
      address: place.address,
      phone: place.phone,
      zone: place.zone,
      category: place.category,
      rating: place.rating,
      review_count: place.review_count,
      google_maps_url: place.google_maps_url,
      score: place.score,
    };
  }
}
