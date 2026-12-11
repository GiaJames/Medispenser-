import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MikroOrmModule } from "@mikro-orm/nestjs";

import mikroOrmConfig from "./mikro-orm.config";
import { UsersModule } from "./users/users.module";
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from "./patients/patients.module";
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MikroOrmModule.forRoot(mikroOrmConfig),

    UsersModule,

    AuthModule,

    PatientsModule,
  ],
})
export class AppModule {}