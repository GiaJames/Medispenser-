import { Migration } from '@mikro-orm/migrations';

export class Migration20261006183822 extends Migration {

  override name = 'Migration20261006183822';

  override up(): void | Promise<void> {
    this.addSql(`create table "user" ("id" serial primary key, "name" varchar(255) not null, "email" varchar(255) not null, "phone" varchar(255) null, "password_hash" varchar(255) not null, "role" text not null, "created_at" timestamptz not null);`);
    this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);

    this.addSql(`alter table "user" add constraint "user_role_check" check ("role" in ('PATIENT', 'CAREGIVER'));`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "user" cascade;`);
  }

}
