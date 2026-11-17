import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Student, StudentSchema } from '../students/schemas/student.schema';
import { TeachersModule } from '../teachers/teachers.module';
import { ClassesController } from './classes.controller';
import { ClassesService } from './classes.service';
import { Class, ClassSchema } from './schemas/class.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Class.name, schema: ClassSchema },
      { name: Student.name, schema: StudentSchema },
    ]),
    TeachersModule, // gives us TeachersService
  ],
  controllers: [ClassesController],
  providers: [ClassesService],
  exports: [ClassesService], // so StudentsModule can use it
})
export class ClassesModule {}