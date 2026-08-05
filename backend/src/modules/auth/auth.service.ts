import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists =
      (await this.usersService.findByUsername(dto.username)) ||
      (await this.usersService.findByEmail(dto.email));
    if (exists) throw new ConflictException('用户名或邮箱已存在');

    const password = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      username: dto.username,
      email: dto.email,
      password,
    });

    return this.buildToken(user.id, user.username);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsername(dto.username);
    if (!user) throw new UnauthorizedException('用户名或密码错误');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('用户名或密码错误');

    return this.buildToken(user.id, user.username);
  }

  private buildToken(userId: number, username: string) {
    const accessToken = this.jwtService.sign({ sub: userId, username });
    return { accessToken, user: { id: userId, username } };
  }
}
