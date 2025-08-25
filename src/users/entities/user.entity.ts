import {
  IsUUID,
  IsString,
  IsEmail,
  IsBoolean,
  IsOptional,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class User {
  @ApiProperty({
    format: 'uuid',
    description: 'Unique identifier for the user',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  id: string;

  @ApiProperty({
    description: 'Full name of the user',
    minLength: 1,
    maxLength: 255,
    example: 'John Doe',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Indicates if the email is verified',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  emailVerified: boolean = false;

  @ApiPropertyOptional({
    description: 'URL of the user profile image',
    example: 'https://example.com/avatar.png',
  })
  @IsOptional()
  @IsString()
  image: string | null;

  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'When the user was created',
    example: '2025-08-23T12:00:00Z',
  })
  @Type(() => Date)
  @IsDate()
  createdAt: Date;

  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'When the user was last updated',
    example: '2025-08-25T08:30:00Z',
  })
  @Type(() => Date)
  @IsDate()
  updatedAt: Date;
}
