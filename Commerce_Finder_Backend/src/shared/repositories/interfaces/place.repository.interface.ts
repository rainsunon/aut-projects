import { Place } from '../../entities/place.entity';

export interface IPlaceRepository {
  upsertMany(places: Partial<Place>[]): Promise<Place[]>;
  // TypeORM's orUpdate() no retorna entidades.
  // La implementación hace INSERT ... ON CONFLICT ... RETURNING * vía findBy post-upsert.
  findById(id: string): Promise<Place | null>;
}
