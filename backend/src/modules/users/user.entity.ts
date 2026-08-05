import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Article } from '../articles/article.entity';

/** 用户表：登录账号与文章作者 */
@Entity('users')
export class User {
  /** 主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 登录名，全局唯一 */
  @Column({ unique: true, length: 50 })
  username: string;

  /** 邮箱，全局唯一，用于注册校验 */
  @Column({ unique: true, length: 120 })
  email: string;

  /** 密码哈希（bcrypt）；查询默认不选出，序列化时排除 */
  @Exclude()
  @Column({ length: 100, select: false })
  password: string;

  /** 该用户创作的文章列表（一对多） */
  @OneToMany(() => Article, (article) => article.author)
  articles: Article[];

  /** 账号创建时间 */
  @CreateDateColumn()
  createdAt: Date;

  /** 账号最近更新时间 */
  @UpdateDateColumn()
  updatedAt: Date;
}
