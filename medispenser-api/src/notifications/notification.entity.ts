import {
  Entity,
  Enum,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";

export enum NotificationType {
  DOSE_TAKEN = "DOSE_TAKEN",
  DOSE_MISSED = "DOSE_MISSED",
  REFILL = "REFILL",
}

@Entity()
export class Notification {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "number" })
  userId!: number;

  @Property({ type: "number" })
  patientId!: number;

  @Property({ type: "number", nullable: true })
  doseEventId?: number | null;

  @Enum({ items: () => NotificationType })
  type!: NotificationType;

  @Property({ type: "string" })
  title!: string;

  @Property({ type: "string" })
  message!: string;

  @Property({ type: "boolean" })
  read = false;

  @Property({ type: "Date" })
  createdAt = new Date();
}
