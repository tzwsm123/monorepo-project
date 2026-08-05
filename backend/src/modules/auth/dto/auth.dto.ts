import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/** 注册接口入参 */
export class RegisterDto {
  /** 用户名，至少 3 个字符 */
  @ApiProperty({ example: 'alice', description: '用户名，至少 3 个字符' })
  @IsString()
  @MinLength(3)
  username: string;

  /** 邮箱，需符合邮箱格式 */
  @ApiProperty({
    example: 'alice@example.com',
    description: '邮箱，需符合邮箱格式',
  })
  @IsEmail()
  email: string;

  /** 明文密码（服务端会 bcrypt 后入库），至少 6 位 */
  @ApiProperty({
    example: '123456',
    description: '明文密码（服务端会 bcrypt 后入库），至少 6 位',
  })
  @IsString()
  @MinLength(6)
  password: string;
}

/** 登录接口入参 */
export class LoginDto {
  /** 用户名 */
  @ApiProperty({ example: 'alice', description: '用户名' })
  @IsString()
  username: string;

  /** 明文密码，与库中哈希比对 */
  @ApiProperty({
    example: '123456',
    description: '明文密码，与库中哈希比对',
  })
  @IsString()
  password: string;
}
