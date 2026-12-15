import { Module } from "@nestjs/common";

import {
  CaregiverNotificationsController,
  PatientNotificationsController,
} from "./notifications.controller";
import { NotificationsService } from "./notifications.service";

@Module({
  controllers: [
    PatientNotificationsController,
    CaregiverNotificationsController,
  ],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
