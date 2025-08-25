import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';
import { NotFoundException } from '@nestjs/common';
import {
  LabelEnum,
  PriorityEnum,
  StatusEnum,
} from '@/database/database.schema';

describe('TasksController', () => {
  let controller: TasksController;
  let service: TasksService;

  const mockTask: Task = {
    id: crypto.randomUUID(),
    title: 'Test Task',
    label: LabelEnum.TEST, // replace with actual LabelEnum if needed
    status: StatusEnum.ACTIVE,
    priority: PriorityEnum.HIGH,
    dueDate: new Date('2025-08-01T12:00:00Z'),
    createdAt: new Date('2025-07-23T05:30:00Z'),
    updatedAt: new Date('2025-07-24T09:45:00Z'),
  };

  const mockTasksService = {
    create: jest.fn().mockResolvedValue(mockTask),
    findAll: jest.fn().mockResolvedValue([mockTask]),
    findOne: jest
      .fn()
      .mockImplementation((id: string) =>
        id === mockTask.id
          ? Promise.resolve(mockTask)
          : Promise.reject(new NotFoundException()),
      ),
    update: jest
      .fn()
      .mockImplementation((id: string, dto: UpdateTaskDto) =>
        id === mockTask.id
          ? Promise.resolve({ ...mockTask, ...dto })
          : Promise.reject(new NotFoundException()),
      ),
    remove: jest
      .fn()
      .mockImplementation((id: string) =>
        id === mockTask.id
          ? Promise.resolve(mockTask)
          : Promise.reject(new NotFoundException()),
      ),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: mockTasksService }],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const dto: CreateTaskDto = {
        title: 'Test Task',
        label: mockTask.label,
        status: mockTask.status,
        priority: mockTask.priority,
        dueDate: mockTask.dueDate,
      };
      expect(await controller.create(dto)).toEqual(mockTask);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should return an array of tasks', async () => {
      expect(await controller.findAll()).toEqual([mockTask]);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single task', async () => {
      expect(await controller.findOne(mockTask.id)).toEqual(mockTask);
      expect(service.findOne).toHaveBeenCalledWith(mockTask.id);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      await expect(controller.findOne('non-existing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update and return a task', async () => {
      const dto: UpdateTaskDto = { title: 'Updated Task' };
      const updatedTask = { ...mockTask, ...dto };
      expect(await controller.update(mockTask.id, dto)).toEqual(updatedTask);
      expect(service.update).toHaveBeenCalledWith(mockTask.id, dto);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      await expect(
        controller.update('non-existing-id', { title: 'X' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete and return a task', async () => {
      expect(await controller.remove(mockTask.id)).toEqual(mockTask);
      expect(service.remove).toHaveBeenCalledWith(mockTask.id);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      await expect(controller.remove('non-existing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
