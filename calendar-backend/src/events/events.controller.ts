import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsGateway } from './events.gateway';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  @Post()
  async create(@Body() createEventDto: CreateEventDto) {
    const event = await this.eventsService.create(createEventDto);
    
    // Emit socket event for real-time updates
    this.eventsGateway.broadcastEventCreated(event);
    
    return event;
  }

  @Get()
  findAll(@Query('from') from?: string, @Query('to') to?: string) {
    return this.eventsService.findAll(from, to);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.eventsService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    const event = await this.eventsService.update(id, updateEventDto);
    
    // Emit socket event for real-time updates
    this.eventsGateway.broadcastEventUpdated(event);
    
    return event;
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    // Get event before deletion to broadcast
    const eventToDelete = await this.eventsService.findOne(id);
    const result = await this.eventsService.remove(id);
    
    // Emit socket event for real-time updates
    this.eventsGateway.broadcastEventDeleted(eventToDelete.id);
    
    return result;
  }
}