import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import {
  BatchCreateArticlesDto,
  CreateArticleDto,
  UpdateArticleDto,
} from './dto/article.dto';
import { PageQueryDto } from '../../common/dto/page-query.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import type { AuthRequestUser } from '../auth/jwt.strategy';

@ApiTags('articles')
@ApiBearerAuth()
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post()
  create(
    @Body() dto: CreateArticleDto,
    @CurrentUser() user: AuthRequestUser,
  ) {
    return this.articlesService.create(dto, user.userId);
  }

  /** 事务批量创建：要么全成功，要么全失败回滚 */
  @Post('batch')
  batchCreate(
    @Body() dto: BatchCreateArticlesDto,
    @CurrentUser() user: AuthRequestUser,
  ) {
    return this.articlesService.createManyInTransaction(
      dto.items,
      user.userId,
    );
  }

  @Public()
  @Get()
  list(@Query() query: PageQueryDto) {
    return this.articlesService.findPage(query);
  }

  @Public()
  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateArticleDto,
  ) {
    return this.articlesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.articlesService.softRemove(id);
  }
}
