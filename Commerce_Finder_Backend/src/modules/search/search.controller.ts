import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SearchService, SearchResponse } from './search.service';
import { SearchDto } from './dto/search.dto';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Post()
  @ApiOperation({ summary: 'Buscar comercios sin web en Google Maps', description: 'Consulta Google Places API, filtra negocios sin sitio web y retorna resultados con score de potencial.' })
  search(@Body() dto: SearchDto): Promise<SearchResponse> {
    return this.searchService.search(dto);
  }
}
