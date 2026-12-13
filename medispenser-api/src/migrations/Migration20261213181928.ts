import { Migration } from '@mikro-orm/migrations';

export class Migration20261213181928 extends Migration {

  override name = 'Migration20261213181928';

  override up(): void | Promise<void> {
    this.addSql(`create table "caregiver_patient" ("id" serial primary key, "caregiver_id" int not null, "patient_id" int not null, "relationship" varchar(255) null, "missed_dose_alerts" boolean not null default true, "dispense_alerts" boolean not null default true, "refill_alerts" boolean not null default true, "created_at" timestamptz not null);`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "caregiver_patient" cascade;`);
  }

}
