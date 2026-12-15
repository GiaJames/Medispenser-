import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { DosesService } from "./doses.service";

@UseGuards(AuthGuard("jwt"))
@Controller("patient/doses")
export class PatientDosesController {
  constructor(private readonly dosesService: DosesService) {}

  @Get()
  getDoses(@Req() req: any) {
    return this.dosesService.getPatientDoses(req.user.userId);
  }

  @Patch(":id/taken")
  markTaken(
    @Req() req: any,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.dosesService.markTaken(req.user.userId, id);
  }
}

@UseGuards(AuthGuard("jwt"))
@Controller("caregiver")
export class CaregiverDosesController {
  constructor(private readonly dosesService: DosesService) {}

  @Get("doses")
  getDoses(@Req() req: any) {
    return this.dosesService.getCaregiverDoses(req.user.userId);
  }

  @Get("adherence")
  getAdherence(@Req() req: any) {
    return this.dosesService.getCaregiverAdherence(req.user.userId);
  }

  @Get("alerts/missed")
  getMissedAlerts(@Req() req: any) {
    return this.dosesService.getMissedDoseAlerts(req.user.userId);
  }
}

@Controller("doses")
export class DispenserDosesController {
  constructor(private readonly dosesService: DosesService) {}

  @Post("dispense-result")
  recordDispenseResult(
    @Body() body: { medicationId: number; success: boolean },
  ) {
    return this.dosesService.recordDispenseResult(
      Number(body.medicationId),
      body.success === true,
    );
  }

  @Post("check-missed")
  checkMissedDoses() {
    return this.dosesService.checkForMissedDoses();
  }
}
