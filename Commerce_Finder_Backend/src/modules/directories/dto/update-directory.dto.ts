import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateDirectoryDto {
  @ApiProperty({ required: false, example: 'José C. Paz' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @ApiProperty({ required: false, example: 'Comercios zona norte' })
  @IsOptional()
  @IsString()
  description?: string;
}
