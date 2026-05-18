import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { envValidationSchema } from './config/env.validation';
import { getDatabaseConfig } from './config/database.config';
import { GoogleMapsModule } from './shared/google-maps/google-maps.module';
import { SearchModule } from './modules/search/search.module';
import { DirectoriesModule } from './modules/directories/directories.module';
import { TargetsModule } from './modules/targets/targets.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: getDatabaseConfig,
    }),
    GoogleMapsModule,
    SearchModule,
    DirectoriesModule,
    TargetsModule,
  ],
})
export class AppModule {}
