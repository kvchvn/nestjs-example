import { IsArray, IsNumber, IsString } from 'class-validator';

export class CreateCatDto {
  @IsString()
  readonly name: string;

  @IsNumber()
  readonly age: number;

  @IsArray()
  @IsString({ each: true })
  readonly schedule: string[];
}
