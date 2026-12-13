import {
  Entity,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";

@Entity()
export class Medication {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "number" })
  patientId!: number;

  @Property({ type: "string" })
  name!: string;

  @Property({ type: "number" })
  dosageAmount!: number;

  @Property({ type: "string" })
  dosageUnit!: string;

  @Property({ type: "string" })
  scheduledTime!: string;

  @Property({ type: "number" })
  countRemaining!: number;

  @Property({ type: "number", nullable: true })
cartridgeSlot?: number | null;

  @Property({ type: "Date" })
  createdAt = new Date();
}