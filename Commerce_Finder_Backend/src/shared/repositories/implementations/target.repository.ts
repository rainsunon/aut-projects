import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Target, TargetStatus } from '../../entities/target.entity';
import { ITargetRepository } from '../interfaces/target.repository.interface';

@Injectable()
export class TargetRepository implements ITargetRepository {
  constructor(
    @InjectRepository(Target)
    private readonly repo: Repository<Target>,
  ) {}

  async findAll(filters: {
    directory_id?: string;
    status?: TargetStatus;
    zone?: string;
  }): Promise<Target[]> {
    const qb = this.repo.createQueryBuilder('target');
    if (filters.directory_id) {
      qb.andWhere('target.directory_id = :directory_id', { directory_id: filters.directory_id });
    }
    if (filters.status) {
      qb.andWhere('target.status = :status', { status: filters.status });
    }
    if (filters.zone) {
      qb.andWhere('target.zone = :zone', { zone: filters.zone });
    }
    return qb.getMany();
  }

  async findById(id: string): Promise<Target | null> {
    return this.repo.findOneBy({ id });
  }

  async create(data: Partial<Target>): Promise<Target> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<Target>): Promise<Target> {
    await this.repo.update(id, data);
    const updated = await this.findById(id);
    if (!updated) throw new Error(`Target ${id} not found after update`);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
