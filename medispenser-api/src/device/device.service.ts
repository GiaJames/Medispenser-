
import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { Medication } from '../medications/medication.entity';
import { DosesService } from '../doses/doses.service';

@Injectable()
export class DeviceService {
  private commands = new Map<string, any[]>();
  private statuses = new Map<string, any>();

  constructor(
    private readonly em: EntityManager,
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

    if (event.state === 'dispensed' && typeof event.medicationId === 'number') {
      const medication = await this.em.findOne(Medication, {
        id: event.medicationId,
      });

      if (medication) {
        const amount = Number(medication.dosageAmount) || 1;
        medication.countRemaining = Math.max(0, medication.countRemaining - amount);

        // Empty rule: free the slot when the medication runs out
        if (medication.countRemaining <= 0) {
          medication.cartridgeSlot = null;
        }

        await this.em.flush();
        await this.dosesService.recordDispense(
          medication.id,
          new Date(),
        );
        console.log(
          `Medication ${medication.id} decremented by ${amount}; remaining=${medication.countRemaining}`,
        );
      }
    }

    return { success: true };
  }

  getStatus(serial: string) {
    return this.statuses.get(serial) || {
      state: 'unknown',
    };
  }
}