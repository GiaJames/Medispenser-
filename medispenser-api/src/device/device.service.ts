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
    // Fork a fresh EM so the entity is loaded and flushed in the same context
    const em = this.em.fork();

    const medication = await em.findOne(Medication, {
      id: event.medicationId,
    });

    if (medication) {
      const amount = Number(medication.dosageAmount) || 1;
      medication.countRemaining = Math.max(0, medication.countRemaining - amount);

      if (medication.countRemaining <= 0) {
        medication.cartridgeSlot = null;
      }

        await this.em.flush();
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