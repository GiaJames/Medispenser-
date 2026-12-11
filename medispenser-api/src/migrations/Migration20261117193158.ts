import { Migration } from '@mikro-orm/migrations';

export class Migration20261117193158 extends Migration {

  override name = 'Migration20261117193158';

  override up(): void | Promise<void> {
    this.addSql(`create table "medication" ("id" serial primary key, "patient_id" int not null, "name" varchar(255) not null, "dosage_amount" int not null, "dosage_unit" varchar(255) not null, "scheduled_time" varchar(255) not null, "count_remaining" int not null, "created_at" timestamptz not null);`);

    this.addSql(`create table "patient_profile" ("id" serial primary key, "user_id" int not null, "has_caregiver" boolean not null default false, "caregiver_name" varchar(255) null, "caregiver_phone" varchar(255) null, "caregiver_relationship" varchar(255) null, "emergency_name" varchar(255) null, "emergency_phone" varchar(255) null, "alert_sound" varchar(255) not null default 'Chime', "volume" varchar(255) not null default 'Medium', "voice_reminders" boolean not null default true, "created_at" timestamptz not null);`);
    this.addSql(`alter table "patient_profile" add constraint "patient_profile_user_id_unique" unique ("user_id");`);

    this.addSql(`alter table "user" add "setup_complete" boolean not null default false;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "medication" cascade;`);
    this.addSql(`drop table if exists "patient_profile" cascade;`);

    this.addSql(`alter table "user" drop column "setup_complete";`);
  }

}
