import { IsString, IsNotEmpty, IsDateString } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  serviceId!: string;

  @IsDateString()
  bookingDate!: string; // YYYY-MM-DD or ISO date

  @IsString()
  @IsNotEmpty()
  startTime!: string; // HH:MM
}
