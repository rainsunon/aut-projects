import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { TargetStatus } from '../../../shared/entities/target.entity';

export class UpdateTargetDto {
  @ApiProperty({ required: false, enum: TargetStatus })
  @IsOptional()
  @IsEnum(TargetStatus)
  status?: TargetStatus;

  @ApiProperty({ required: false, example: 'Hablé con el dueño, pide demo para el viernes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ required: false, example: 250 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  agreed_amount?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false, example: '2025-04-01T10:00:00Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  contacted_at?: Date;

  @ApiProperty({ required: false, example: '2025-04-05T10:00:00Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  closed_at?: Date;
}
