import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Place } from '../shared/entities/place.entity';
import { Directory } from '../shared/entities/directory.entity';
import { Target } from '../shared/entities/target.entity';

export const getDatabaseConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  url: config.get<string>('DATABASE_URL'),
  entities: [Place, Directory, Target],
  synchronize: config.get<string>('NODE_ENV') !== 'production',
});
