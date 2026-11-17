import { IsIn, IsOptional, Matches } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { ACADEMIC_YEAR_PATTERN, CLASS_NAMES } from '../class.constants';

export class ListClassesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(CLASS_NAMES, { message: 'name must be between 1 and 12' })
  name?: string;

  @IsOptional()
  @Matches(ACADEMIC_YEAR_PATTERN, { message: 'academicYear must look like 2025-26' })
  academicYear?: string;
}