import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

import { NotificationsService } from "./notifications.service";

@UseGuards(AuthGuard("jwt"))
@Controller("patient")
export class PatientNotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get("notifications")
  getNotifications(@Req() req: any) {
    return this.notificationsService.getForUser(
      req.user.userId,
    );
  }

  @Patch("notifications/:id/read")
  markRead(
    @Req() req: any,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.notificationsService.markRead(
      req.user.userId,
      id,
    );
  }
}

@UseGuards(AuthGuard("jwt"))
@Controller("caregiver")
export class CaregiverNotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get("notifications")
  getNotifications(@Req() req: any) {
    return this.notificationsService.getForUser(
      req.user.userId,
    );
  }

  @Patch("notifications/:id/read")
  markRead(
    @Req() req: any,
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.notificationsService.markRead(
      req.user.userId,
      id,
    );
  }
}
