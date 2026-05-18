import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TargetsController } from './targets.controller';
import { TargetsService } from './targets.service';
import { Target } from '../../shared/entities/target.entity';
import { Place } from '../../shared/entities/place.entity';
import { TARGET_REPOSITORY, PLACE_REPOSITORY } from '../../shared/repositories/tokens';
import { TargetRepository } from '../../shared/repositories/implementations/target.repository';
import { PlaceRepository } from '../../shared/repositories/implementations/place.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Target, Place])],
  controllers: [TargetsController],
  providers: [
    TargetsService,
    { provide: TARGET_REPOSITORY, useClass: TargetRepository },
    { provide: PLACE_REPOSITORY, useClass: PlaceRepository },
  ],
})
export class TargetsModule {}
