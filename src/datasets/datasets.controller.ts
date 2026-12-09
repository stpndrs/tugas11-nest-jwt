import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { DatasetsService } from './datasets.service.js';
import { CreateDatasetDto } from './dto/create-dataset.dto.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guard/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';
import { Role } from '../generated/prisma/enums.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('datasets')
export class DatasetsController {
  constructor(private readonly datasetsService: DatasetsService) {}

  @Post()
  create(@Body() dto: CreateDatasetDto, @CurrentUser() user: AuthUser) {
    return this.datasetsService.create(dto, user.id);
  }

  @Get()
  findMine(@CurrentUser() user: AuthUser) {
    return this.datasetsService.findAllByOwner(user.id);
  }

  @Roles(Role.admin)
  @Get('admin/all')
  findAllAdmin() {
    return this.datasetsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.datasetsService.findOne(id, user);
  }
}
