import { AccountsTable } from '@/database/database.schema';
import { DatabaseService } from '@/database/database.service';
import { CreateUserDto } from '@/users/dto/create-user.dto';
import { UsersService } from '@/users/users.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly db: DatabaseService,
  ) {}

  async emailSignUp(createDto: CreateUserDto): Promise<any> {
    const createdUser = await this.usersService.create(createDto);
    const createdAccount = await this.db.client.insert(AccountsTable).values({
      userId: createdUser.id,
      accountId: crypto.randomUUID(),
      providerId: 'email',
    });

    
    
  }
}
