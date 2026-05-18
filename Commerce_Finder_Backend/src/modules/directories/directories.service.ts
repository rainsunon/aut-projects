import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DIRECTORY_REPOSITORY } from '../../shared/repositories/tokens';
import type { IDirectoryRepository } from '../../shared/repositories/interfaces/directory.repository.interface';
import { Directory } from '../../shared/entities/directory.entity';
import { Target } from '../../shared/entities/target.entity';
import { CreateDirectoryDto } from './dto/create-directory.dto';
import { UpdateDirectoryDto } from './dto/update-directory.dto';

export interface DirectoryListItem {
  id: string;
  name: string;
  description: string | null;
  created_at: Date;
  target_count: number;
  targets_by_status: Record<string, number>;
}

@Injectable()
export class DirectoriesService {
  constructor(
    @Inject(DIRECTORY_REPOSITORY)
    private readonly directoryRepo: IDirectoryRepository,
  ) {}

  async findAll(): Promise<DirectoryListItem[]> {
    const directories = await this.directoryRepo.findAll();
    return directories.map(dir => ({
      id: dir.id,
      name: dir.name,
      description: dir.description,
      created_at: dir.created_at,
      ...this.aggregateTargetStats(dir.targets ?? []),
    }));
  }

  async findOne(id: string): Promise<Directory> {
    const directory = await this.directoryRepo.findById(id);
    if (!directory) throw new NotFoundException(`Directorio ${id} no encontrado`);
    return directory;
  }

  async create(dto: CreateDirectoryDto): Promise<Directory> {
    return this.directoryRepo.create(dto);
  }

  async update(id: string, dto: UpdateDirectoryDto): Promise<Directory> {
    await this.findOne(id);
    return this.directoryRepo.update(id, dto);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    return this.directoryRepo.delete(id);
  }

  private aggregateTargetStats(targets: Target[]): {
    target_count: number;
    targets_by_status: Record<string, number>;
  } {
    const target_count = targets.length;
    const targets_by_status = targets.reduce<Record<string, number>>((acc, t) => {
      acc[t.status] = (acc[t.status] ?? 0) + 1;
      return acc;
    }, {});
    return { target_count, targets_by_status };
  }
}
