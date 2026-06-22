import { IsNotEmpty, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'admin', description: 'Логин пользователя' })
  @IsNotEmpty({ message: 'Логин не может быть пустым' })
  @IsString({ message: 'Логин должен быть строкой' })
  username: string;

  @ApiProperty({ example: 'Password123', description: 'Пароль пользователя' })
  @IsNotEmpty({ message: 'Пароль не может быть пустым' })
  @IsString({ message: 'Пароль должен быть строкой' })
  @Length(6, 50, { message: 'Пароль должен быть от 6 до 50 символов' })
  password: string;
}
