import { IsUUID, IsString, IsEnum, IsDate, IsOptional } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Label,
  LabelEnum,
  PriorityEnum,
  Status,
  StatusEnum,
} from '@/database/database.schema';

export class Task {
  @ApiProperty({
    format: 'uuid',
    description: 'Unique identifier for the task',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Short title of the task',
    minLength: 3,
    maxLength: 100,
    example: 'Buy groceries',
  })
  @IsString()
  title: string;

  @ApiProperty({
    enum: LabelEnum,
    description: 'Label associated with the task',
    example: 'shopping',
    nullable: true,
  })
  @IsEnum(LabelEnum)
  label: LabelEnum;

  @ApiProperty({
    enum: StatusEnum,
    description: 'Current status of the task',
    example: 'todo',
  })
  @IsEnum(StatusEnum)
  status: StatusEnum;

  @ApiProperty({
    enum: PriorityEnum,
    description: 'Priority level of the task',
    example: 'medium',
  })
  @IsEnum(PriorityEnum)
  priority: PriorityEnum;

  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Due date (ISO 8601)',
    example: '2025-08-01T12:00:00Z',
  })
  @Transform(({ value }) => new Date(value))
  @IsDate()
  dueDate: Date;

  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'When the task was created',
    example: '2025-07-23T05:30:00Z',
  })
  @Type(() => Date)
  @IsDate()
  createdAt: Date;

  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'When the task was last updated',
    example: '2025-07-24T09:45:00Z',
  })
  @Type(() => Date)
  @IsDate()
  updatedAt: Date;
}
