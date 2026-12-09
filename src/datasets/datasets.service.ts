import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDatasetDto } from './dto/create-dataset.dto.js';
import type { AuthUser } from '../auth/decorators/current-user.decorator.js';
import { Role } from '../generated/prisma/enums.js';

@Injectable()
export class DatasetsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateDatasetDto, ownerId: string) {
    return this.prisma.dataset.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        ownerId,
      },
    });
  }

  findAll() {
    return this.prisma.dataset.findMany({ orderBy: { createdAt: 'desc' } });
  }

  findAllByOwner(ownerId: string) {
    return this.prisma.dataset.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, user: AuthUser) {
    const dataset = await this.prisma.dataset.findUnique({ where: { id } });

    if (!dataset) {
      throw new NotFoundException(`enggak ada owner bang di id : ${id} :(`);
    }

    if (dataset.ownerId !== user.id && user.role !== Role.admin) {
      throw new ForbiddenException('Enggak ada akses bang :(');
    }

    return dataset;
  }
}
