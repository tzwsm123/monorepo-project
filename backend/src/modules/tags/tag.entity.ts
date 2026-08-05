import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Article } from '../articles/article.entity';

/** 标签表：与文章多对多 */
@Entity('tags')
export class Tag {
  /** 主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 标签名，全局唯一（如 nestjs） */
  @Column({ unique: true, length: 50 })
  name: string;

  /** 打了该标签的文章集合 */
  @ManyToMany(() => Article, (article) => article.tags)
  articles: Article[];

  /** 标签创建时间 */
  @CreateDateColumn()
  createdAt: Date;
}
