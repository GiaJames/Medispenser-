import { Module } from "@nestjs/common";

import { DosesService } from "./doses.service";
import {
  CaregiverDosesController,
  PatientDosesController,
} from "./doses.controller";

@Module({
  controllers: [
    PatientDosesController,
    CaregiverDosesController,
  ],
  providers: [DosesService],
  exports: [DosesService],
})
export class DosesModule {}
