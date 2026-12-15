import { Injectable } from '@nestjs/common';
import { DosesService } from '../doses/doses.service';

@Injectable()
export class DeviceService {
  private commands = new Map<string, any[]>();
  private statuses = new Map<string, any>();

  constructor(
    private readonly dosesService: DosesService,
  ) {}

  queueCommand(serial: string, command: any) {
    const queue = this.commands.get(serial) || [];

    queue.push({
      ...command,
      command_id: Date.now().toString(),
    });

    this.commands.set(serial, queue);

    return { success: true };
  }

  getNextCommand(serial: string) {
    const queue = this.commands.get(serial) || [];
    const command = queue.shift() || null;

    this.commands.set(serial, queue);

    return { command };
  }

  async receiveEvent(serial: string, event: any) {
    console.log('Device:', serial);
    console.log('Event:', event);

    this.statuses.set(serial, {
      ...event,
      last_seen: new Date(),
    });

    if (event.state === 'dispensed' && typeof event.medicationId === 'number') {
      await this.dosesService.recordDispenseResult(
        event.medicationId,
        true,
      );
    }

    return { success: true };
  }

  getStatus(serial: string) {
    return this.statuses.get(serial) || {
      state: 'unknown',
    };
  }
}