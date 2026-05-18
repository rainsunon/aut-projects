import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DirectoriesController } from './directories.controller';
import { DirectoriesService } from './directories.service';
import { Directory } from '../../shared/entities/directory.entity';
import { DIRECTORY_REPOSITORY } from '../../shared/repositories/tokens';
import { DirectoryRepository } from '../../shared/repositories/implementations/directory.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Directory])],
  controllers: [DirectoriesController],
  providers: [
    DirectoriesService,
    { provide: DIRECTORY_REPOSITORY, useClass: DirectoryRepository },
  ],
})
export class DirectoriesModule {}
