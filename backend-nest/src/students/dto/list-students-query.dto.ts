import { Transform } from 'class-transformer';
import { IsIn, IsMongoId, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { trim } from '../../common/transforms/string.transforms';
import { GENDERS, SORT_FIELDS, SORT_ORDERS } from '../student.constants';

export class ListStudentsQueryDto extends PaginationQueryDto {
  @Transform(trim)
  @IsOptional()
  @IsString({ message: 'Invalid search parameter' })
  search?: string;

  @IsOptional()
  @IsMongoId({ message: 'Invalid class id' })
  class?: string;

  @IsOptional()
  @IsIn(GENDERS, { message: 'Invalid gender' })
  gender?: string;

  @IsOptional()
  @IsIn(SORT_FIELDS, { message: `sortBy must be one of: ${SORT_FIELDS.join(', ')}` })
  sortBy?: (typeof SORT_FIELDS)[number];

  @IsOptional()
  @IsIn(SORT_ORDERS, { message: 'order must be asc or desc' })
  order?: (typeof SORT_ORDERS)[number];
}