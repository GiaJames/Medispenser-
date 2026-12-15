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

import { CaregiversService } from "./caregivers.service";

@Controller("caregiver")
@UseGuards(AuthGuard("jwt"))
export class CaregiversController {
  constructor(
    private readonly caregiversService: CaregiversService,
  ) {}

  @Post("setup")
  completeSetup(
    @Req() req: any,
    @Body() body: any,
  ) {
    return this.caregiversService.completeSetup(
      req.user.userId,
      body,
    );
  }

  @Get("dashboard")
  getDashboard(
    @Req() req: any,
  ) {
    return this.caregiversService.getDashboard(
      req.user.userId,
    );
  }

  @Post("patients/connect")
  connectPatient(
    @Req() req: any,
    @Body()
    body: {
      patientEmail: string;
      patientPassword: string;
      relationship?: string;
    },
  ) {
    return this.caregiversService.connectPatient(
      req.user.userId,
      body,
    );
  }

  @Get("medications")
  getMedications(
    @Req() req: any,
  ) {
    return this.caregiversService.getMedications(
      req.user.userId,
    );
  }

  @Post("medications")
  addMedication(
    @Req() req: any,
    @Body() body: any,
  ) {
    return this.caregiversService.addMedication(
      req.user.userId,
      body,
    );
  }

  @Patch("medications/:id")
  updateMedication(
    @Req() req: any,

    @Param(
      "id",
      ParseIntPipe,
    )
    id: number,

    @Body()
    body: any,
  ) {
    return this.caregiversService.updateMedication(
      req.user.userId,
      id,
      body,
    );
  }

  @Delete("medications/:id")
  deleteMedication(
    @Req() req: any,

    @Param(
      "id",
      ParseIntPipe,
    )
    id: number,
  ) {
    return this.caregiversService.deleteMedication(
      req.user.userId,
      id,
    );
  }
}