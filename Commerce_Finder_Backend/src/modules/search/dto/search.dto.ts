import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class SearchDto {
  @ApiProperty({ example: 'ferretería', minLength: 2 })
  @IsString()
  @MinLength(2)
  query!: string;

  @ApiProperty({ example: 'José C. Paz' })
  @IsString()
  zone!: string;

  @ApiProperty({ required: false, default: 0, description: 'Mínimo de reseñas' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  min_reviews: number = 0;

  @ApiProperty({ required: false, default: 0, minimum: 0, maximum: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  @Type(() => Number)
  min_rating: number = 0;

  @ApiProperty({ required: false, default: 5, minimum: 1, maximum: 50, description: 'Radio de búsqueda en km' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  radius_km: number = 5;
}
