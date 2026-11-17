import { Transform, Type } from 'class-transformer';
import {
    IsDate,
    IsIn,
    IsInt,
    IsMongoId,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
    Min,
    MinLength,
} from 'class-validator';
import { EMAIL_PATTERN, PHONE_PATTERN } from '../../common/constants/patterns';
import { trim, trimAndLowercase } from '../../common/transforms/string.transforms';
import { GENDERS } from '../student.constants';

export class CreateStudentDto {
  @Transform(trim)
  @MaxLength(100, { message: 'Name cannot exceed 100 characters' })
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @IsNotEmpty({ message: 'Name is required' })
  @IsString({ message: 'Name must be text' })
  name!: string;

  @Min(1, { message: 'Roll number must be at least 1' })
  @IsInt({ message: 'Roll number must be a whole number' })
  rollNumber!: number;

  // Optional. null is accepted and means "no email"
  @Transform(trimAndLowercase)
  @IsOptional()
  @Matches(EMAIL_PATTERN, { message: 'Invalid email address' })
  @IsString({ message: 'Email must be text' })
  email?: string | null;

  // "2012-03-15" arrives as text and is converted to a Date before validation.
  // "Not in the future" is checked by the Mongoose schema, because a fixed date here would go stale
  @Type(() => Date)
  @IsDate({ message: 'Date of birth must be a valid date' })
  @IsNotEmpty({ message: 'Date of birth is required' })
  dob!: Date;

  @IsOptional()
  @IsIn(GENDERS, { message: 'Gender must be male, female or other' })
  gender?: string | null;

  @Transform(trim)
  @IsNotEmpty({ message: 'Guardian name is required' })
  @IsString({ message: 'Guardian name must be text' })
  guardianName!: string;

  @Transform(trim)
  @Matches(PHONE_PATTERN, { message: 'Guardian phone must be a valid 10-digit Indian number' })
  @IsNotEmpty({ message: 'Guardian phone is required' })
  @IsString({ message: 'Guardian phone must be text' })
  guardianPhone!: string;

  @IsMongoId({ message: 'Invalid class id' })
  @IsNotEmpty({ message: 'Class is required' })
  class!: string;
}