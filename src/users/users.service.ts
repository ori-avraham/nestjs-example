import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from '@/users/dto/create-user.dto';
import { UpdateUserDto } from '@/users/dto/update-user.dto';
import { DatabaseService } from '@/database/database.service';
import { UsersTable } from '@/database/database.schema';
import { eq } from 'drizzle-orm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async create(createDto: CreateUserDto): Promise<User> {
    const [newUser] = await this.db.client
      .insert(UsersTable)
      .values({ ...createDto })
      .returning();
    return newUser;
  }

  async findAll(): Promise<User[]> {
    return this.db.client.select().from(UsersTable);
  }

  async findOne(id: string): Promise<User> {
    const [user] = await this.db.client
      .select()
      .from(UsersTable)
      .where(eq(UsersTable.id, id));
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async update(id: string, updateDto: UpdateUserDto): Promise<User> {
    const [updatedUser] = await this.db.client
      .update(UsersTable)
      .set(updateDto)
      .where(eq(UsersTable.id, id))
      .returning();
    if (!updatedUser) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return updatedUser;
  }

  async remove(id: string): Promise<User> {
    const [deletedUser] = await this.db.client
      .delete(UsersTable)
      .where(eq(UsersTable.id, id))
      .returning();

    if (!deletedUser) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return deletedUser;
  }
}
