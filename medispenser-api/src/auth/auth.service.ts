import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";

import { UsersService } from "../users/users.service";
import { UserRole } from "../users/user.entity";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(data: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: UserRole;
  }) {
    const existingUser = await this.usersService.findByEmail(data.email);

    if (existingUser) {
      throw new BadRequestException(
        "An account with this email already exists.",
      );
    }

    const passwordHash = await argon2.hash(data.password);

    const user = await this.usersService.createUser({
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash,
      role: data.role,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };
  }
  async getCurrentUser(userId: number) {
  const user = await this.usersService.findById(userId);

  if (!user) {
    throw new UnauthorizedException("User not found.");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    setupComplete: user.setupComplete,
  };
}

  async login(data: {
    email: string;
    password: string;
  }) {
    const user = await this.usersService.findByEmail(data.email);

    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const passwordMatches = await argon2.verify(
      user.passwordHash,
      data.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        setupComplete: user.setupComplete,
      },
    };
  }
}