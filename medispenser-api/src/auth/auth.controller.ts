import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { UserRole } from "../users/user.entity";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) { }
  @Post("register")
  register(
    @Body()
    body: {
      name: string;
      email: string;
      phone?: string;
      password: string;
      role: UserRole;
    },
  ) {
    return this.authService.register(body);
  }

  @Post("login")
  @HttpCode(200)
  login(
    @Body()
    body: {
      email: string;
      password: string;
    },
  ) {
    return this.authService.login(body);
  }

  @Get("me")
  @UseGuards(AuthGuard("jwt"))
  getMe(@Req() req: any) {
    return this.authService.getCurrentUser(req.user.userId);
  }
}