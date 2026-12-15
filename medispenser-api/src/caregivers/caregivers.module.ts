import { Module } from "@nestjs/common";

import { CaregiversController } from "./caregivers.controller";
import { CaregiversService } from "./caregivers.service";
import { DosesModule } from "../doses/doses.module";

@Module({
  imports: [DosesModule],
  controllers: [
    CaregiversController,
  ],

  providers: [
    CaregiversService,
  ],

  exports: [
    CaregiversService,
  ],
})
export class CaregiversModule {}