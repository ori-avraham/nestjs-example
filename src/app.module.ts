import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { EnvModule } from './env/env.module';
import { DatabaseService } from './database/database.service';
import { TasksModule } from './tasks/tasks.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  controllers: [AppController],
  providers: [AppService, DatabaseService],
  imports: [EnvModule, TasksModule, UsersModule, AuthModule],
})
export class AppModule {}
