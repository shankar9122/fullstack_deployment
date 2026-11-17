import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { ACADEMIC_YEAR_PATTERN, CLASS_NAMES, SECTION_PATTERN } from '../class.constants';

@Schema({ timestamps: true })
export class Class {
  @Prop({
    type: String,
    required: [true, 'Class name is required'],
    trim: true,
    enum: { values: CLASS_NAMES, message: 'Class name must be between 1 and 12' },
  })
  name!: string;

  @Prop({
    type: String,
    required: [true, 'Section is required'],
    trim: true,
    uppercase: true,
    match: [SECTION_PATTERN, 'Section must be a single letter from A to F'],
  })
  section!: string;

  @Prop({
    type: String,
    required: [true, 'Academic year is required'],
    trim: true,
    match: [ACADEMIC_YEAR_PATTERN, 'Academic year must look like 2025-26'],
  })
  academicYear!: string;

  // Stored as an ObjectId. "ref" lets populate() swap it for the teacher document.
  // The model is named with a string, so this file never imports the Teacher schema
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Teacher' })
  classTeacher?: Types.ObjectId | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export type ClassDocument = HydratedDocument<Class>;
export const ClassSchema = SchemaFactory.createForClass(Class);

// The same class, section and academic year cannot exist twice.
// This must match the index the Express API already created, or Mongo reports an index conflict
ClassSchema.index({ name: 1, section: 1, academicYear: 1 }, { unique: true });