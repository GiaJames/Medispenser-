import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";

import { AuthGuard } from "@nestjs/passport";

import { PatientsService } from "./patients.service";

@Controller("patient")
@UseGuards(AuthGuard("jwt"))
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
  ) {}

  @Post("setup")
  completeSetup(
    @Req() req: any,
    @Body() body: any,
  ) {
    return this.patientsService.completeSetup(
      req.user.userId,
      body,
    );
  }

  @Get("dashboard")
  getDashboard(@Req() req: any) {
    return this.patientsService.getDashboard(
      req.user.userId,
    );
  }
  @Get("medications")
getMedications(
  @Req() req: any,
) {
  return this.patientsService.getMedications(
    req.user.userId,
  );
}

@Post("medications")
addMedication(
  @Req() req: any,
  @Body() body: any,
) {
  return this.patientsService.addMedication(
    req.user.userId,
    body,
  );
}

@Patch("medications/:id")
updateMedication(
  @Req() req: any,
  @Param("id", ParseIntPipe) id: number,
  @Body() body: any,
) {
  return this.patientsService.updateMedication(
    req.user.userId,
    id,
    body,
  );
}

@Delete("medications/:id")
deleteMedication(
  @Req() req: any,
  @Param("id", ParseIntPipe) id: number,
) {
  return this.patientsService.deleteMedication(
    req.user.userId,
    id,
  );
}
}