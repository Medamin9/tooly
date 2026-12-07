import {
  IsArray,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderItemDto {
  @ApiProperty({ description: 'Plan variant ID to purchase' })
  @IsString()
  @IsNotEmpty()
  planVariantId!: string;

  @ApiProperty({ default: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  quantity: number = 1;

  @ApiPropertyOptional({
    example: '1984726510',
    description: 'Player ID / Riot ID / Zone ID when ordering a GAME_TOPUP item',
  })
  @IsString()
  @MaxLength(120)
  @IsOptional()
  playerAccount?: string;
}

export class CreateOrderDto {
  @ApiProperty({ example: 'customer@example.com', required: false })
  @IsOptional()
  @ValidateIf((o) => typeof o.email === 'string' && o.email.trim().length > 0)
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'Ahmed Ben Ali', required: true })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: '+21698123456', required: true })
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({ example: 'Please send activation to my work email', required: false })
  @IsString()
  @IsOptional()
  customerNotes?: string;

  @ApiProperty({ type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}
