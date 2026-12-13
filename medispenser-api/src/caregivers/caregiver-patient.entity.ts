import {
  Entity,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";

@Entity()
export class CaregiverPatient {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "number" })
  caregiverId!: number;

  @Property({ type: "number" })
  patientId!: number;

  @Property({ type: "string", nullable: true })
  relationship?: string;

  @Property({ type: "boolean" })
  missedDoseAlerts = true;

  @Property({ type: "boolean" })
  dispenseAlerts = true;

  @Property({ type: "boolean" })
  refillAlerts = true;

  @Property({ type: "Date" })
  createdAt = new Date();
}