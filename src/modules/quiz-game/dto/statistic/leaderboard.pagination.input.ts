import { IsArray, IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  PaginationInput,
  SortDirection,
} from '../../../../core/dto/pagination.request.dto';
import { Type } from 'class-transformer';
import {
  ParseSortParams,
  SortParam,
} from '../../../../core/decorators/transform/parse-sort-params';

export class QuizLeaderboardPaginationInput extends PaginationInput {
  @IsOptional()
  @IsArray()
  @ParseSortParams()
  sort: SortParam[] = [{ field: 'avgScores', direction: SortDirection.Desc }];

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
