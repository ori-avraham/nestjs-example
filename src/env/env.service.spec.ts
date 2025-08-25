import { Test, TestingModule } from '@nestjs/testing';
import { EnvService } from './env.service';
import { ConfigService } from '@nestjs/config';
import { Env } from './entities/env';

describe('EnvService', () => {
  let service: EnvService;

  const mockConfig = {
    get: jest.fn((key: keyof Env) => {
      const values: Env = {
        PORT: 4000,
        DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
        NODE_ENV: 'development',
      };
      return values[key];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnvService,
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<EnvService>(EnvService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return PORT as a number', () => {
    const port = service.get('PORT');
    expect(port).toBe(4000);
  });

  it('should return DATABASE_URL', () => {
    const url = service.get('DATABASE_URL');
    expect(url).toBe('postgres://user:pass@localhost:5432/db');
  });

  it('should return NODE_ENV', () => {
    const env = service.get('NODE_ENV');
    expect(env).toBe('development');
  });
});
