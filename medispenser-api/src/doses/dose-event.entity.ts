import {
  Entity,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";

@Entity()
export class DoseEvent {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "number" })
  patientId!: number;

  @Property({ type: "number" })
  medicationId!: number;

  @Property({ type: "Date" })
  scheduledAt!: Date;

  @Property({ type: "boolean" })
  taken = false;

  @Property({ type: "Date", nullable: true })
  takenAt?: Date | null;

  @Property({ type: "Date", nullable: true })
  dispensedAt?: Date | null;

  @Property({ type: "boolean" })
  successNotificationSent = false;

  @Property({ type: "boolean" })
  missedNotificationSent = false;

  @Property({ type: "Date" })
  createdAt = new Date();
}
