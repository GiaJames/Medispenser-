import { Injectable, } from "@nestjs/common";
import { EntityManager } from "@mikro-orm/postgresql";
import { User, UserRole } from "./user.entity";

@Injectable()
export class UsersService {
  constructor(private readonly em: EntityManager) {}
  async findById(id: number) {
  return this.em.findOne(User, { id });
}
  async findByEmail(email: string) {
    return this.em.findOne(User, { email });
  }
  async findAll() {
  return this.em.find(User, {});
}
async deleteUser(id: number) {
  const user = await this.em.findOne(User, { id });

  if (!user) {
    return {
      message: "User not found.",
    };
  }

  await this.em.remove(user).flush();

  return {
    message: `User ${id} deleted successfully.`,
  };
}

  async createUser(data: {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
}) {
  const user = this.em.create(User, {
  ...data,
  setupComplete: false,
  createdAt: new Date(),
});

  await this.em.persist(user).flush();

  return user;
  }
}