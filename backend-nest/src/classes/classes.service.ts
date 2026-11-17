import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { buildPagination, resolvePagination, type Paginated } from '../common/utils/pagination';
import { withoutUndefined } from '../common/utils/without-undefined';
import { Student } from '../students/schemas/student.schema';
import { TeachersService } from '../teachers/teachers.service';
import { CreateClassDto } from './dto/create-class.dto';
import { ListClassesQueryDto } from './dto/list-classes-query.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { Class, ClassDocument } from './schemas/class.schema';

const TEACHER_FIELDS = 'name email subject';

@Injectable()
export class ClassesService {
  constructor(
    @InjectModel(Class.name) private readonly classModel: Model<Class>,
    // Registered in ClassesModule only to count students before a delete. No module cycle
    @InjectModel(Student.name) private readonly studentModel: Model<Student>,
    // From another module: possible because TeachersModule exports it
    private readonly teachersService: TeachersService,
  ) {}

  // Used by StudentsService, which lives in another module
  async assertExists(id: string): Promise<void> {
    const exists = await this.classModel.exists({ _id: id });
    if (!exists) throw new NotFoundException('Class not found');
  }

  async create(dto: CreateClassDto): Promise<ClassDocument> {
    const { classTeacher, ...rest } = dto;

    if (classTeacher) await this.teachersService.assertExists(classTeacher);

    const created = await this.classModel.create({
      ...rest,
      ...(classTeacher ? { classTeacher } : {}),
    });

    return created.populate('classTeacher', TEACHER_FIELDS);
  }

  async findAll(query: ListClassesQueryDto): Promise<Paginated<ClassDocument>> {
    const { page, limit, skip } = resolvePagination(query);

    const filter = {
      ...(query.name ? { name: query.name } : {}),
      ...(query.academicYear ? { academicYear: query.academicYear } : {}),
    };

    const [items, total] = await Promise.all([
      this.classModel
        .find(filter)
        .populate('classTeacher', TEACHER_FIELDS)
        .sort({ academicYear: -1, name: 1, section: 1, _id: 1 })
        // "10" must sort after "9", so compare class names as numbers
        .collation({ locale: 'en', numericOrdering: true })
        .skip(skip)
        .limit(limit),
      this.classModel.countDocuments(filter),
    ]);

    return { items, pagination: buildPagination(page, limit, total) };
  }

  async findOne(id: string): Promise<ClassDocument> {
    const found = await this.classModel.findById(id).populate('classTeacher', TEACHER_FIELDS);
    if (!found) throw new NotFoundException('Class not found');

    return found;
  }

  async update(id: string, dto: UpdateClassDto): Promise<ClassDocument> {
    const updates = withoutUndefined(dto);

    if (Object.keys(updates).length === 0) {
      throw new BadRequestException('No valid fields to update');
    }

    // null is allowed here: it removes the class teacher
    if (typeof updates.classTeacher === 'string') {
      await this.teachersService.assertExists(updates.classTeacher);
    }

    const updated = await this.classModel
      .findByIdAndUpdate(id, updates, { new: true, runValidators: true })
      .populate('classTeacher', TEACHER_FIELDS);
    if (!updated) throw new NotFoundException('Class not found');

    return updated;
  }

  async remove(id: string): Promise<ClassDocument> {
    const enrolled = await this.studentModel.countDocuments({ class: id });

    if (enrolled > 0) {
      throw new ConflictException(`Cannot delete class: ${enrolled} student(s) are still enrolled`);
    }

    const deleted = await this.classModel.findByIdAndDelete(id);
    if (!deleted) throw new NotFoundException('Class not found');

    return deleted;
  }
}