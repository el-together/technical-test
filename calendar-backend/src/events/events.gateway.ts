import {
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    // Auto-join clients to calendar room
    client.join('calendar-room');
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  broadcastEventCreated(event: any) {
    this.server.to('calendar-room').emit('event-created', event);
  }

  broadcastEventUpdated(event: any) {
    this.server.to('calendar-room').emit('event-updated', event);
  }

  broadcastEventDeleted(eventId: number) {
    this.server.to('calendar-room').emit('event-deleted', { id: eventId });
  }
}