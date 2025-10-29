import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { RagService } from './rag.service';
import { QueryDto } from './dto/query.dto';

@Controller('rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('query')
  @HttpCode(200)
  query(@Body() queryDto: QueryDto) {
    return this.ragService.query(queryDto);
  }
}
