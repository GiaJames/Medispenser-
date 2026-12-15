import { Migration } from "@mikro-orm/migrations";

export class Migration20261214194712 extends Migration {
  override name = "Migration20261214194712";

  override up(): void | Promise<void> {
    this.addSql(
      `create table "dose_event" ("id" serial primary key, "patient_id" int not null, "medication_id" int not null, "scheduled_at" timestamptz not null, "taken" boolean not null default false, "taken_at" timestamptz null, "dispensed_at" timestamptz null, "created_at" timestamptz not null);`,
    );
    this.addSql(
      `alter table "patient_profile" drop column "emergency_name", drop column "emergency_phone";`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "dose_event" cascade;`);
    this.addSql(
      `alter table "patient_profile" add "emergency_name" varchar(255) null, add "emergency_phone" varchar(255) null;`,
    );
  }
}
