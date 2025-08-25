import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from '@/tasks/dto/create-task.dto';
import { UpdateTaskDto } from '@/tasks/dto/update-task.dto';
import { DatabaseService } from '@/database/database.service';
import { TasksTable } from '@/database/database.schema';
import { eq } from 'drizzle-orm';
import { Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  constructor(private readonly db: DatabaseService) {}

  async create(createDto: CreateTaskDto): Promise<Task> {
    const [newTask] = await this.db.client
      .insert(TasksTable)
      .values({ ...createDto })
      .returning();
    return newTask;
  }

  async findAll(): Promise<Task[]> {
    return this.db.client.select().from(TasksTable);
  }

  async findOne(id: string): Promise<Task> {
    const [task] = await this.db.client
      .select()
      .from(TasksTable)
      .where(eq(TasksTable.id, id));
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return task;
  }

  async update(id: string, updateDto: UpdateTaskDto): Promise<Task> {
    const [updatedTask] = await this.db.client
      .update(TasksTable)
      .set(updateDto)
      .where(eq(TasksTable.id, id))
      .returning();
    if (!updatedTask) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return updatedTask;
  }

  async remove(id: string): Promise<Task> {
    const [deletedTask] = await this.db.client
      .delete(TasksTable)
      .where(eq(TasksTable.id, id))
      .returning();

    if (!deletedTask) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return deletedTask;
  }
}
