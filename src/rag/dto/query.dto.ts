import { IsString, IsOptional, IsInt, Min } from 'class-validator';

export class QueryDto {
  @IsString()
  query: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number = 5;
}
