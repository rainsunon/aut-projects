import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Directory } from '../../entities/directory.entity';
import { IDirectoryRepository } from '../interfaces/directory.repository.interface';

@Injectable()
export class DirectoryRepository implements IDirectoryRepository {
  constructor(
    @InjectRepository(Directory)
    private readonly repo: Repository<Directory>,
  ) {}

  async findAll(): Promise<Directory[]> {
    return this.repo.find({ relations: ['targets'] });
  }

  async findById(id: string): Promise<Directory | null> {
    return this.repo.findOne({ where: { id }, relations: ['targets'] });
  }

  async create(data: Partial<Directory>): Promise<Directory> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<Directory>): Promise<Directory> {
    await this.repo.update(id, data);
    const updated = await this.findById(id);
    if (!updated) throw new Error(`Directory ${id} not found after update`);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
