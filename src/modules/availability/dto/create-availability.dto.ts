import { IsEnum, IsString, Matches } from 'class-validator';
import { DayOfWeek } from '@prisma/client';

export class CreateAvailabilityDto {
  @IsEnum(DayOfWeek)
  day!: DayOfWeek;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
  startTime!: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
  endTime!: string;
}
