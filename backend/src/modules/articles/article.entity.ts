import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Tag } from '../tags/tag.entity';

/** 文章表：学习项目的核心业务实体 */
@Entity('articles')
export class Article {
  /** 主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 文章标题 */
  @Column({ length: 200 })
  title: string;

  /** 文章正文 */
  @Column({ type: 'text' })
  content: string;

  /** 作者（多对一用户）；eager 表示查文章时自动带上作者 */
  @ManyToOne(() => User, (user) => user.articles, { eager: true })
  author: User;

  /** 标签列表（多对多）；中间表 article_tags */
  @ManyToMany(() => Tag, (tag) => tag.articles, { eager: true, cascade: true })
  @JoinTable({ name: 'article_tags' })
  tags: Tag[];

  /** 创建时间 */
  @CreateDateColumn()
  createdAt: Date;

  /** 最近更新时间 */
  @UpdateDateColumn()
  updatedAt: Date;

  /** 软删除时间：有值表示已删，默认查询会自动排除 */
  @DeleteDateColumn()
  deletedAt?: Date | null;
}
