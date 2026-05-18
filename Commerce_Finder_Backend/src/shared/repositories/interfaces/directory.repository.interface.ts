import { Directory } from '../../entities/directory.entity';

export interface IDirectoryRepository {
  findAll(): Promise<Directory[]>;              // incluye targets via relation
  findById(id: string): Promise<Directory | null>; // incluye targets
  create(data: Partial<Directory>): Promise<Directory>;
  update(id: string, data: Partial<Directory>): Promise<Directory>;
  // TypeORM's update() retorna UpdateResult. Impl: update() + findById().
  delete(id: string): Promise<void>;
}
