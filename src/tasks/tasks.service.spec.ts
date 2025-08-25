import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { DatabaseService } from '@/database/database.service';
import { NotFoundException } from '@nestjs/common';
import {
  LabelEnum,
  PriorityEnum,
  StatusEnum,
  TasksTable,
} from '@/database/database.schema';
import { eq } from 'drizzle-orm';
import { Task } from './entities/task.entity';

describe('TasksService', () => {
  let service: TasksService;
  let dbProvider: DatabaseService;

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

  const mockDbClient = {
    insert: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([mockTask]),
    select: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: DatabaseService,
          useValue: { client: mockDbClient },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    dbProvider = module.get<DatabaseService>(DatabaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const dto = {
        title: 'Test Task',
        label: mockTask.label,
        status: mockTask.status,
        priority: mockTask.priority,
        dueDate: mockTask.dueDate,
      };
      const result = await service.create(dto);
      expect(result).toEqual(mockTask);
      expect(mockDbClient.insert).toHaveBeenCalledWith(TasksTable);
      expect(mockDbClient.values).toHaveBeenCalledWith(dto);
      expect(mockDbClient.returning).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return an array of tasks', async () => {
      mockDbClient.select.mockReturnThis();
      mockDbClient.from.mockResolvedValue([mockTask] as any);
      const result = await service.findAll();
      expect(result).toEqual([mockTask]);
      expect(mockDbClient.select).toHaveBeenCalled();
      expect(mockDbClient.from).toHaveBeenCalledWith(TasksTable);
    });
  });

  describe('findOne', () => {
    it('should return a single task', async () => {
      mockDbClient.select.mockReturnThis();
      mockDbClient.from.mockReturnThis();
      mockDbClient.where.mockResolvedValue([mockTask] as any);
      const result = await service.findOne(mockTask.id);
      expect(result).toEqual(mockTask);
      expect(mockDbClient.where).toHaveBeenCalledWith(
        eq(TasksTable.id, mockTask.id),
      );
    });

    it('should throw NotFoundException if task does not exist', async () => {
      mockDbClient.where.mockResolvedValue([]);
      await expect(service.findOne('non-existing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update and return a task', async () => {
      const dto = { title: 'Updated Task' };
      mockDbClient.update.mockReturnThis();
      mockDbClient.set.mockReturnThis();
      mockDbClient.where.mockReturnThis();
      mockDbClient.returning.mockResolvedValue([{ ...mockTask, ...dto }]);
      const result = await service.update(mockTask.id, dto);
      expect(result.title).toBe('Updated Task');
    });

    it('should throw NotFoundException if task does not exist', async () => {
      mockDbClient.returning.mockResolvedValue([]);
      await expect(
        service.update('non-existing-id', { title: 'X' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete and return a task', async () => {
      mockDbClient.delete.mockReturnThis();
      mockDbClient.where.mockReturnThis();
      mockDbClient.returning.mockResolvedValue([mockTask]);
      const result = await service.remove(mockTask.id);
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      mockDbClient.returning.mockResolvedValue([]);
      await expect(service.remove('non-existing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
