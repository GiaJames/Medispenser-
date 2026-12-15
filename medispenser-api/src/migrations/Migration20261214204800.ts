import { Migration } from "@mikro-orm/migrations";

export class Migration20261214204800 extends Migration {
  override name = "Migration20261214204800";

  override up(): void | Promise<void> {
    this.addSql(
      `alter table "dose_event" add "success_notification_sent" boolean not null default false, add "missed_notification_sent" boolean not null default false;`,
    );
    this.addSql(
      `create table "notification" ("id" serial primary key, "user_id" int not null, "patient_id" int not null, "dose_event_id" int null, "type" text not null, "title" varchar(255) not null, "message" varchar(255) not null, "read" boolean not null default false, "created_at" timestamptz not null);`,
    );
    this.addSql(
      `alter table "notification" add constraint "notification_type_check" check ("type" in ('DOSE_TAKEN', 'DOSE_MISSED', 'REFILL'));`,
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "notification" cascade;`);
    this.addSql(
      `alter table "dose_event" drop column "success_notification_sent", drop column "missed_notification_sent";`,
    );
  }
}
