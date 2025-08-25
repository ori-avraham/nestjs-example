import {
  IsEnum,
  IsNumber,
  IsUrl,
} from 'class-validator';
import { Type } from 'class-transformer';

export class Env {
  @Type(() => Number)
  @IsNumber()
  PORT: number = 3000;

  @IsUrl({
    protocols: ['http', 'https', 'postgres'], // allow postgres protocol
    require_tld: false,
    require_protocol: true,
    require_host: true,
  })
  DATABASE_URL!: string;

  @IsEnum(['development', 'production'])
  NODE_ENV: 'development' | 'production' = 'development';
}
