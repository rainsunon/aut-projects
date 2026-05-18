import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Place } from '../../entities/place.entity';
import { IPlaceRepository } from '../interfaces/place.repository.interface';

@Injectable()
export class PlaceRepository implements IPlaceRepository {
  constructor(
    @InjectRepository(Place)
    private readonly repo: Repository<Place>,
  ) {}

  async upsertMany(places: Partial<Place>[]): Promise<Place[]> {
    if (places.length === 0) return [];
    await this.repo
      .createQueryBuilder()
      .insert()
      .into(Place)
      .values(places)
      .orUpdate(
        [
          'name', 'address', 'phone', 'website', 'rating', 'review_count',
          'lat', 'lng', 'google_maps_url', 'photos_count', 'score', 'zone', 'category',
        ],
        ['google_place_id'],
      )
      .execute();
    const ids = places.map(p => p.google_place_id!);
    return this.repo.findBy({ google_place_id: In(ids) });
  }

  async findById(id: string): Promise<Place | null> {
    return this.repo.findOneBy({ id });
  }
}
