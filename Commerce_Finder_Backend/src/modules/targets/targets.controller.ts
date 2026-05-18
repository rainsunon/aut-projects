import { Body, Controller, Delete, Get, HttpCode, Param, ParseEnumPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { TargetsService } from './targets.service';
import { CreateTargetDto } from './dto/create-target.dto';
import { UpdateTargetDto } from './dto/update-target.dto';
import { Target, TargetStatus } from '../../shared/entities/target.entity';

@ApiTags('targets')
@Controller('targets')
export class TargetsController {
  constructor(private readonly targetsService: TargetsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar targets con filtros opcionales' })
  @ApiQuery({ name: 'directory_id', required: false })
  @ApiQuery({ name: 'status', required: false, enum: TargetStatus })
  @ApiQuery({ name: 'zone', required: false })
  findAll(
    @Query('directory_id') directory_id?: string,
    @Query('status', new ParseEnumPipe(TargetStatus, { optional: true })) status?: TargetStatus,
    @Query('zone') zone?: string,
  ): Promise<Target[]> {
    return this.targetsService.findAll({ directory_id, status, zone });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un target' })
  findOne(@Param('id') id: string): Promise<Target> {
    return this.targetsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear target desde un place o manualmente', description: 'Si se provee place_id, los datos se copian del place. Si no, name es requerido.' })
  create(@Body() dto: CreateTargetDto): Promise<Target> {
    return this.targetsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar status, notas, monto acordado u otros campos operativos' })
  update(@Param('id') id: string, @Body() dto: UpdateTargetDto): Promise<Target> {
    return this.targetsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Eliminar target' })
  remove(@Param('id') id: string): Promise<void> {
    return this.targetsService.remove(id);
  }
}
