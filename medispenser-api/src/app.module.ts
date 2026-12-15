import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import mikroOrmConfig from "./mikro-orm.config";
import { UsersModule } from "./users/users.module";
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from "./patients/patients.module";
import { CaregiversModule } from "./caregivers/caregivers.module";
import { DosesModule } from "./doses/doses.module";
import { NotificationsModule } from "./notifications/notifications.module";
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MikroOrmModule.forRoot(mikroOrmConfig),

    UsersModule,
    AuthModule,
    PatientsModule,
    CaregiversModule,
    DosesModule,
    NotificationsModule,
  ],
})
export class AppModule {}