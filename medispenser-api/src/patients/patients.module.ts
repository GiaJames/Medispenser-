import { Module } from "@nestjs/common";

import { PatientsController } from "./patients.controller";
import { PatientsService } from "./patients.service";
import { DeviceModule } from "../device/device.module";
import { DosesModule } from "../doses/doses.module";

@Module({
  imports: [
    DeviceModule,
    DosesModule,
  ],

  controllers: [
    PatientsController,
  ],

  providers: [
    PatientsService,
  ],

  exports: [
    PatientsService,
  ],
})
export class PatientsModule {}