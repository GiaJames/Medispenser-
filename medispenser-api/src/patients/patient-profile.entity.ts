import {
  Entity,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";

@Entity()
export class PatientProfile {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "number", unique: true })
  userId!: number;

  @Property({ type: "boolean" })
  hasCaregiver = false;

  @Property({ type: "string", nullable: true })
  caregiverName?: string;

  @Property({ type: "string", nullable: true })
  caregiverPhone?: string;

  @Property({ type: "string", nullable: true })
  caregiverRelationship?: string;

  @Property({ type: "string", nullable: true })
  emergencyName?: string;

  @Property({ type: "string", nullable: true })
  emergencyPhone?: string;

  @Property({ type: "string" })
  alertSound = "Chime";

  @Property({ type: "string" })
  volume = "Medium";

  @Property({ type: "boolean" })
  voiceReminders = true;

  @Property({ type: "Date" })
  createdAt = new Date();
}