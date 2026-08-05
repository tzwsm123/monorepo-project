import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Article } from './article.entity';
import { CreateArticleDto, UpdateArticleDto } from './dto/article.dto';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { TagsService } from '../tags/tags.service';
import { User } from '../users/user.entity';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private readonly articlesRepo: Repository<Article>,
    private readonly tagsService: TagsService,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateArticleDto, authorId: number) {
    const tags = await this.tagsService.findOrCreateMany(dto.tagNames ?? []);
    const article = this.articlesRepo.create({
      title: dto.title,
      content: dto.content,
      author: { id: authorId } as User,
      tags,
    });
    return this.articlesRepo.save(article);
  }

  async findPage(query: PageQueryDto) {
    const qb = this.articlesRepo
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.tags', 'tags');

    if (query.keyword) {
      qb.andWhere(
        '(article.title LIKE :kw OR article.content LIKE :kw)',
        { kw: `%${query.keyword}%` },
      );
    }

    const sortBy = ['createdAt', 'updatedAt', 'title', 'id'].includes(
      query.sortBy ?? '',
    )
      ? query.sortBy!
      : 'createdAt';
    const sortOrder = query.sortOrder === 'ASC' ? 'ASC' : 'DESC';
    qb.orderBy(`article.${sortBy}`, sortOrder);

    qb.skip((query.page - 1) * query.pageSize).take(query.pageSize);

    const [items, total] = await qb.getManyAndCount();
    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: Math.ceil(total / query.pageSize) || 1,
    };
  }

  async findOne(id: number) {
    const article = await this.articlesRepo.findOne({ where: { id } });
    if (!article) throw new NotFoundException('文章不存在');
    return article;
  }

  async update(id: number, dto: UpdateArticleDto) {
    const article = await this.findOne(id);
    if (dto.title !== undefined) article.title = dto.title;
    if (dto.content !== undefined) article.content = dto.content;
    if (dto.tagNames) {
      article.tags = await this.tagsService.findOrCreateMany(dto.tagNames);
    }
    return this.articlesRepo.save(article);
  }

  async softRemove(id: number) {
    const article = await this.findOne(id);
    await this.articlesRepo.softRemove(article);
    return { id, softDeleted: true };
  }

  /** 演示事务：批量创建多篇文章，中途失败则全部回滚 */
  async createManyInTransaction(
    items: CreateArticleDto[],
    authorId: number,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const created: Article[] = [];
      for (const item of items) {
        const tags = await this.tagsService.findOrCreateMany(item.tagNames ?? []);
        const article = manager.create(Article, {
          title: item.title,
          content: item.content,
          author: { id: authorId } as User,
          tags,
        });
        created.push(await manager.save(article));
      }
      return created;
    });
  }
}
