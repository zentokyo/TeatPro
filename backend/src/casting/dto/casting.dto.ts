import { IsNotEmpty, IsInt, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ example: 1, description: 'ID спектакля' })
  @IsNotEmpty()
  @IsInt()
  performanceId: number;

  @ApiProperty({ example: 'Гамлет', description: 'Название роли' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  roleName: string;

  @ApiProperty({ example: 'Главный герой', description: 'Тип персонажа' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  characterType: string;
}

export class AssignActorDto {
  @ApiProperty({ example: 4, description: 'ID сотрудника (актера)' })
  @IsNotEmpty()
  @IsInt()
  employeeId: number;

  @ApiProperty({ example: 1, description: 'ID роли' })
  @IsNotEmpty()
  @IsInt()
  roleId: number;
}

export class AssignProductionGroupDto {
  @ApiProperty({ example: 6, description: 'ID сотрудника' })
  @IsNotEmpty()
  @IsInt()
  employeeId: number;

  @ApiProperty({ example: 2, description: 'ID специальности' })
  @IsNotEmpty()
  @IsInt()
  specialtyId: number;

  @ApiProperty({ example: 1, description: 'ID спектакля' })
  @IsNotEmpty()
  @IsInt()
  performanceId: number;
}
