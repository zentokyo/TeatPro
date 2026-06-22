import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { login: username },
      include: {
        employee: true,
        roles: {
          include: {
            role: {
              include: {
                rights: {
                  include: {
                    right: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Неверное имя пользователя или пароль');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверное имя пользователя или пароль');
    }

    // Flatten roles and rights
    const roles = user.roles.map((ur) => ur.role.name);
    const rights = Array.from(
      new Set(
        user.roles.flatMap((ur) => ur.role.rights.map((rr) => rr.right.code)),
      ),
    );

    const payload = {
      username: user.login,
      sub: user.employeeId,
      roles,
      rights,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.employeeId,
        username: user.login,
        email: user.email,
        fullName: `${user.employee.lastName} ${user.employee.firstName} ${user.employee.middleName || ''}`.trim(),
        roles,
        rights,
      },
    };
  }

  async getProfile(employeeId: number) {
    const user = await this.prisma.user.findUnique({
      where: { employeeId },
      include: {
        employee: true,
        roles: {
          include: {
            role: {
              include: {
                rights: {
                  include: {
                    right: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Пользователь не найден');
    }

    const roles = user.roles.map((ur) => ur.role.name);
    const rights = Array.from(
      new Set(
        user.roles.flatMap((ur) => ur.role.rights.map((rr) => rr.right.code)),
      ),
    );

    return {
      id: user.employeeId,
      username: user.login,
      email: user.email,
      fullName: `${user.employee.lastName} ${user.employee.firstName} ${user.employee.middleName || ''}`.trim(),
      roles,
      rights,
    };
  }
}
