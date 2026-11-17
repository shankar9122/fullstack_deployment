import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CreateStudentDto } from './dto/create-student.dto';
import { ListStudentsQueryDto } from './dto/list-students-query.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentsService } from './students.service';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  async findAll(@Query() query: ListStudentsQueryDto) {
    const { items, pagination } = await this.studentsService.findAll(query);
    return { students: items, pagination };
  }

  @Post()
  async create(@Body() dto: CreateStudentDto) {
    return { student: await this.studentsService.create(dto) };
  }

  @Get(':id')
  async findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return { student: await this.studentsService.findOne(id) };
  }

  @Patch(':id')
  async update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateStudentDto) {
    return { student: await this.studentsService.update(id, dto) };
  }

  @Delete(':id')
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    const student = await this.studentsService.remove(id);
    return { message: 'Student deleted successfully', student };
  }
}