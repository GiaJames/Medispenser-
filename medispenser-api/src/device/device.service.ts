
import { Injectable } from '@nestjs/common';

@Injectable()
export class DeviceService {
  private commands = new Map<string, any[]>();
  private statuses = new Map<string, any>();

  // Queue a command for a particular dispenser.
  queueCommand(serial: string, command: any) {
    const queue = this.commands.get(serial) || [];

    queue.push({
      ...command,
      command_id: Date.now().toString(),
    });

    this.commands.set(serial, queue);

    return { success: true };
  }

  // ESP32 retrieves its next command.
  getNextCommand(serial: string) {
    const queue = this.commands.get(serial) || [];
    const command = queue.shift() || null;

    this.commands.set(serial, queue);

    return { command };
  }

  // ESP32 reports an event.
  receiveEvent(serial: string, event: any) {
    console.log('Device:', serial);
    console.log('Event:', event);

    this.statuses.set(serial, {
      ...event,
      last_seen: new Date(),
    });

    return { success: true };
  }

  getStatus(serial: string) {
    return this.statuses.get(serial) || {
      state: 'unknown',
    };
  }
}