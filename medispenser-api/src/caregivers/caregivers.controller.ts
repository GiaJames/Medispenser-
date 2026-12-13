import {
  Body,
  Controller,
  Get,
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
}