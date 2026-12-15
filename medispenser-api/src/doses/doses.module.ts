import { Module } from "@nestjs/common";

import { DosesService } from "./doses.service";
import {
  CaregiverDosesController,
  DispenserDosesController,
  PatientDosesController,
} from "./doses.controller";

@Module({
  controllers: [
    PatientDosesController,
    CaregiverDosesController,
    DispenserDosesController,
  ],
  providers: [DosesService],
  exports: [DosesService],
})
export class DosesModule {}
