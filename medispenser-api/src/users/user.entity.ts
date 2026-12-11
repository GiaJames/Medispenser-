import {
  Entity,
  Enum,
  PrimaryKey,
  Property,
} from "@mikro-orm/decorators/legacy";

export enum UserRole {
  PATIENT = "PATIENT",
  CAREGIVER = "CAREGIVER",
}

@Entity()
export class User {
  @PrimaryKey({ type: "number" })
  id!: number;

  @Property({ type: "string" })
  name!: string;

  @Property({ type: "string", unique: true })
  email!: string;

  @Property({ type: "string", nullable: true })
  phone?: string;

  @Property({ type: "string" })
  passwordHash!: string;

  @Enum({ items: () => UserRole })
  role!: UserRole;

  @Property({ type: "boolean" })
  setupComplete = false;

  @Property({ type: "Date" })
  createdAt = new Date();
}