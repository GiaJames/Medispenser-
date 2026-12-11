import {
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
} from "@nestjs/common";

import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Get()
  getAllUsers() {
    return this.usersService.findAll();
  }

  @Delete(":id")
  deleteUser(
    @Param("id", ParseIntPipe) id: number,
  ) {
    return this.usersService.deleteUser(id);
  }
}