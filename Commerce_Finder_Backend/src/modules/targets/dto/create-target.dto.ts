import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class CreateTargetDto {
  @ApiProperty({ example: 'uuid-del-directorio' })
  @IsUUID()
  directory_id!: string;

  @ApiProperty({ required: false, example: 'uuid-del-place', description: 'Si se provee, los datos se copian del place automáticamente' })
  @IsOptional()
  @IsUUID()
  place_id?: string;

  @ApiProperty({ required: false, example: 'Ferretería López', description: 'Requerido si no se provee place_id' })
  @ValidateIf(o => !o.place_id)
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({ required: false, example: 'Av. Ejemplo 123, San Miguel' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false, example: '011-4444-5555' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, example: 'San Miguel' })
  @IsOptional()
  @IsString()
  zone?: string;

  @ApiProperty({ required: false, example: 'ferretería' })
  @IsOptional()
  @IsString()
  category?: string;
}
