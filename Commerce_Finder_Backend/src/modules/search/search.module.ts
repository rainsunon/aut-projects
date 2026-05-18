import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { Place } from '../../shared/entities/place.entity';
import { PLACE_REPOSITORY } from '../../shared/repositories/tokens';
import { PlaceRepository } from '../../shared/repositories/implementations/place.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Place])],
  controllers: [SearchController],
  providers: [
    SearchService,
    { provide: PLACE_REPOSITORY, useClass: PlaceRepository },
  ],
})
export class SearchModule {}
