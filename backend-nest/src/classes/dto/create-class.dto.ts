import { Transform } from 'class-transformer';
import { IsIn, IsMongoId, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { trim, trimAndUppercase } from '../../common/transforms/string.transforms';
import { ACADEMIC_YEAR_PATTERN, CLASS_NAMES, SECTION_PATTERN } from '../class.constants';

export class CreateClassDto {
  @Transform(trim)
  @IsIn(CLASS_NAMES, { message: 'Class name must be between 1 and 12' })
  @IsNotEmpty({ message: 'Class name is required' })
  name!: string;

  @Transform(trimAndUppercase)
  @Matches(SECTION_PATTERN, { message: 'Section must be a single letter from A to F' })
  @IsNotEmpty({ message: 'Section is required' })
  @IsString({ message: 'Section must be text' })
  section!: string;

  @Transform(trim)
  @Matches(ACADEMIC_YEAR_PATTERN, { message: 'Academic year must look like 2025-26' })
  @IsNotEmpty({ message: 'Academic year is required' })
  @IsString({ message: 'Academic year must be text' })
  academicYear!: string;

  // Optional. null means "no class teacher", and it is how a teacher is removed on update
  @IsOptional()
  @IsMongoId({ message: 'Invalid classTeacher id' })
  classTeacher?: string | null;
}