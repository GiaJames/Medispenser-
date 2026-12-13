import { Migration } from '@mikro-orm/migrations';

export class Migration20261213194615 extends Migration {

  override name = 'Migration20261213194615';

  override up(): void | Promise<void> {
    this.addSql(`alter table "medication" add "cartridge_slot" int null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "medication" drop column "cartridge_slot";`);
  }

}
