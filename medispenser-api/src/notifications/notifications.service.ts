import {
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EntityManager } from "@mikro-orm/postgresql";

import { Notification } from "./notification.entity";

@Injectable()
export class NotificationsService {
  constructor(private readonly em: EntityManager) {}

  async getForUser(userId: number) {
    return this.em.find(
      Notification,
      { userId },
      { orderBy: { createdAt: "DESC" } },
    );
  }

  async markRead(userId: number, notificationId: number) {
    const notification = await this.em.findOne(
      Notification,
      { id: notificationId, userId },
    );

    if (!notification) {
      throw new NotFoundException("Notification not found.");
    }

    notification.read = true;
    await this.em.flush();
    return notification;
  }
}
