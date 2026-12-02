import { IsArray, IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  PaginationInput,
  SortDirection,
} from '../../../core/dto/pagination.request.dto';
import { Type } from 'class-transformer';
import { ParseSortParams } from '../../../core/decorators/transform/parse-sort-params';

export class TopUsersPaginationInput extends PaginationInput {
  @IsOptional()
  @IsArray()
  @ParseSortParams()
  sort: { field: string; direction: SortDirection }[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageNumber: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 10;
}
