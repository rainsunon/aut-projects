import { Target, TargetStatus } from '../../entities/target.entity';

export interface ITargetRepository {
  findAll(filters: {
    directory_id?: string;
    status?: TargetStatus;
    zone?: string;
  }): Promise<Target[]>;
  findById(id: string): Promise<Target | null>;
  create(data: Partial<Target>): Promise<Target>;
  update(id: string, data: Partial<Target>): Promise<Target>;
  // TypeORM's update() retorna UpdateResult. Impl: update() + findById().
  delete(id: string): Promise<void>;
}
