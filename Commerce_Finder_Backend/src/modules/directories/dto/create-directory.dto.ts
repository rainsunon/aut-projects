import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateDirectoryDto {
  @ApiProperty({ example: 'José C. Paz' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({ required: false, example: 'Comercios zona norte' })
  @IsOptional()
  @IsString()
  description?: string;
}
