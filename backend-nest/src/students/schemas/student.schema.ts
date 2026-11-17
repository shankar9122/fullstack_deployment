import { Prop, raw, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { EMAIL_PATTERN, PHONE_PATTERN } from '../../common/constants/patterns';
import { GENDERS } from '../student.constants';

@Schema({
  timestamps: true,
  toJSON: {
    // Photo storage details stay on the server (the photo itself comes in step 6.6)
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      delete ret.photo;
      return ret;
    },
  },
})
export class Student {
  @Prop({
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters'],
  })
  name!: string;

  @Prop({
    type: Number,
    required: [true, 'Roll number is required'],
    min: [1, 'Roll number must be at least 1'],
    validate: { validator: Number.isInteger, message: 'Roll number must be a whole number' },
  })
  rollNumber!: number;

  // "sparse" skips students that have no email, so they do not collide with each other.
  // Must match the index the Express API already created
  @Prop({
    type: String,
    trim: true,
    lowercase: true,
    unique: true,
    sparse: true,
    match: [EMAIL_PATTERN, 'Invalid email address'],
  })
  email?: string;

  @Prop({
    type: Date,
    required: [true, 'Date of birth is required'],
    validate: {
      validator: (value: Date) => value <= new Date(),
      message: 'Date of birth cannot be in the future',
    },
  })
  dob!: Date;

  @Prop({
    type: String,
    enum: { values: GENDERS, message: 'Gender must be male, female or other' },
  })
  gender?: string;

  @Prop({ type: String, required: [true, 'Guardian name is required'], trim: true })
  guardianName!: string;

  @Prop({
    type: String,
    required: [true, 'Guardian phone is required'],
    trim: true,
    match: [PHONE_PATTERN, 'Guardian phone must be a valid 10-digit Indian number'],
  })
  guardianPhone!: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Class', required: [true, 'Class is required'] })
  class!: Types.ObjectId;

  // Written by the Express API today and by this one from step 6.6. Declared so it is not lost
  @Prop(raw({ publicId: { type: String }, version: { type: Number } }))
  photo?: { publicId?: string; version?: number };

  createdAt?: Date;
  updatedAt?: Date;
}

export type StudentDocument = HydratedDocument<Student>;
export const StudentSchema = SchemaFactory.createForClass(Student);

// A roll number is unique within a class. It also speeds up filtering by class
StudentSchema.index({ class: 1, rollNumber: 1 }, { unique: true });