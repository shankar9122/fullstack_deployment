import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { ListClassesQueryDto } from './dto/list-classes-query.dto';
import { UpdateClassDto } from './dto/update-class.dto';

@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Get()
  async findAll(@Query() query: ListClassesQueryDto) {
    const { items, pagination } = await this.classesService.findAll(query);
    return { classes: items, pagination };
  }

  @Post()
  async create(@Body() dto: CreateClassDto) {
    // "class" is the JSON key the frontend expects. It is a reserved word, but fine as a property name
    return { class: await this.classesService.create(dto) };
  }

  @Get(':id')
  async findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return { class: await this.classesService.findOne(id) };
  }

  @Patch(':id')
  async update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateClassDto) {
    return { class: await this.classesService.update(id, dto) };
  }

  @Delete(':id')
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    const deleted = await this.classesService.remove(id);
    return { message: 'Class deleted successfully', class: deleted };
  }
}