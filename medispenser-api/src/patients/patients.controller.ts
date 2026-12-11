import {
  Body,
  Controller,
  Get,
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
}