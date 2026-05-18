import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DirectoriesService, DirectoryListItem } from './directories.service';
import { Directory } from '../../shared/entities/directory.entity';
import { CreateDirectoryDto } from './dto/create-directory.dto';
import { UpdateDirectoryDto } from './dto/update-directory.dto';

@ApiTags('directories')
@Controller('directories')
export class DirectoriesController {
  constructor(private readonly directoriesService: DirectoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar directorios con conteo de targets por status' })
  findAll(): Promise<DirectoryListItem[]> {
    return this.directoriesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un directorio con sus targets' })
  findOne(@Param('id') id: string): Promise<Directory> {
    return this.directoriesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear directorio' })
  create(@Body() dto: CreateDirectoryDto): Promise<Directory> {
    return this.directoriesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar nombre o descripción' })
  update(@Param('id') id: string, @Body() dto: UpdateDirectoryDto): Promise<Directory> {
    return this.directoriesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar directorio (cascade elimina sus targets)' })
  remove(@Param('id') id: string): Promise<void> {
    return this.directoriesService.remove(id);
  }
}
