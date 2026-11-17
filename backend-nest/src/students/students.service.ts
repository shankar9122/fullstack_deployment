import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassesService } from '../classes/classes.service';
import { escapeRegex } from '../common/utils/escape-regex';
import { buildPagination, resolvePagination, type Paginated } from '../common/utils/pagination';
import { withoutUndefined } from '../common/utils/without-undefined';
import { CreateStudentDto } from './dto/create-student.dto';
import { ListStudentsQueryDto } from './dto/list-students-query.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { Student, StudentDocument } from './schemas/student.schema';
import { CLEARABLE_FIELDS } from './student.constants';

const CLASS_FIELDS = 'name section academicYear';

@Injectable()
export class StudentsService {
  constructor(
    @InjectModel(Student.name) private readonly studentModel: Model<Student>,
    // From another module: possible because ClassesModule exports it
    private readonly classesService: ClassesService,
  ) {}

  async create(dto: CreateStudentDto): Promise<StudentDocument> {
    await this.classesService.assertExists(dto.class);

    // A null email or gender is simply left out. Storing null would clash with the sparse unique index
    const { email, gender, ...rest } = dto;
    const created = await this.studentModel.create({
      ...rest,
      ...(email ? { email } : {}),
      ...(gender ? { gender } : {}),
    });

    return created.populate('class', CLASS_FIELDS);
  }

  async findAll(query: ListStudentsQueryDto): Promise<Paginated<StudentDocument>> {
    const { page, limit, skip } = resolvePagination(query);
    // "class" is a reserved word, so it is renamed while destructuring
    const { search, class: classId, gender, sortBy = 'name', order = 'asc' } = query;

    const pattern = search ? { $regex: escapeRegex(search), $options: 'i' } : null;

    const filter = {
      ...(pattern ? { $or: [{ name: pattern }, { email: pattern }] } : {}),
      ...(classId ? { class: classId } : {}),
      ...(gender ? { gender } : {}),
    };

    // sortBy and order were checked against whitelists by the DTO. _id breaks ties between
    // equal values, so pages never repeat or skip rows
    const sort: Record<string, 1 | -1> = { [sortBy]: order === 'desc' ? -1 : 1, _id: 1 };

    const [items, total] = await Promise.all([
      this.studentModel.find(filter).populate('class', CLASS_FIELDS).sort(sort).skip(skip).limit(limit),
      this.studentModel.countDocuments(filter),
    ]);

    return { items, pagination: buildPagination(page, limit, total) };
  }

  async findOne(id: string): Promise<StudentDocument> {
    const student = await this.studentModel.findById(id).populate('class', CLASS_FIELDS);
    if (!student) throw new NotFoundException('Student not found');

    return student;
  }

  async update(id: string, dto: UpdateStudentDto): Promise<StudentDocument> {
    const updates = withoutUndefined(dto);

    if (Object.keys(updates).length === 0) {
      throw new BadRequestException('No valid fields to update');
    }

    if (typeof updates.class === 'string') {
      await this.classesService.assertExists(updates.class);
    }

    // For email and gender, null means "remove the value". The sparse unique index on email skips
    // missing fields but not null ones, so storing null would block the next student without an email
    const set: Record<string, unknown> = {};
    const unset: Record<string, 1> = {};

    for (const [key, value] of Object.entries(updates)) {
      if (value === null && CLEARABLE_FIELDS.includes(key)) unset[key] = 1;
      else set[key] = value;
    }

    const student = await this.studentModel
      .findByIdAndUpdate(
        id,
        {
          ...(Object.keys(set).length > 0 ? { $set: set } : {}),
          ...(Object.keys(unset).length > 0 ? { $unset: unset } : {}),
        },
        { new: true, runValidators: true },
      )
      .populate('class', CLASS_FIELDS);
    if (!student) throw new NotFoundException('Student not found');

    return student;
  }

  async remove(id: string): Promise<StudentDocument> {
    // TODO (6.6): also remove the student's photo from Cloudinary
    const student = await this.studentModel.findByIdAndDelete(id);
    if (!student) throw new NotFoundException('Student not found');

    return student;
  }
}