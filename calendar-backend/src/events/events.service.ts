import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  async create(createEventDto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: {
        title: createEventDto.title,
        description: createEventDto.description,
        startDate: new Date(createEventDto.startDate),
        endDate: new Date(createEventDto.endDate),
        userId: createEventDto.userId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            color: true,
          },
        },
      },
    });

    return event;
  }

  async findAll(from?: string, to?: string) {
    const where: any = {};

    if (from || to) {
      where.OR = [];

      if (from && to) {
        // Events that overlap with the date range
        where.OR = [
          {
            startDate: {
              gte: new Date(from),
              lte: new Date(to),
            },
          },
          {
            endDate: {
              gte: new Date(from),
              lte: new Date(to),
            },
          },
          {
            AND: [
              { startDate: { lte: new Date(from) } },
              { endDate: { gte: new Date(to) } },
            ],
          },
        ];
      } else if (from) {
        where.OR.push({
          endDate: { gte: new Date(from) },
        });
      } else if (to) {
        where.OR.push({
          startDate: { lte: new Date(to) },
        });
      }
    }

    return this.prisma.event.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            color: true,
          },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            color: true,
          },
        },
      },
    });

    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    return event;
  }

  async update(id: number, updateEventDto: UpdateEventDto) {
    const existingEvent = await this.prisma.event.findUnique({
      where: { id },
    });

    if (!existingEvent) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    const updateData: any = {};
    if (updateEventDto.title !== undefined) updateData.title = updateEventDto.title;
    if (updateEventDto.description !== undefined) updateData.description = updateEventDto.description;
    if (updateEventDto.startDate !== undefined) updateData.startDate = new Date(updateEventDto.startDate);
    if (updateEventDto.endDate !== undefined) updateData.endDate = new Date(updateEventDto.endDate);

    const event = await this.prisma.event.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            color: true,
          },
        },
      },
    });

    return event;
  }

  async remove(id: number) {
    const existingEvent = await this.prisma.event.findUnique({
      where: { id },
    });

    if (!existingEvent) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }

    await this.prisma.event.delete({
      where: { id },
    });

    return { message: `Event with ID ${id} has been deleted` };
  }
}