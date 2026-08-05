import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** 创建单篇文章的入参 */
export class CreateArticleDto {
  /** 标题，至少 2 个字符 */
  @ApiProperty({
    example: 'NestJS 入门',
    description: '标题，至少 2 个字符',
  })
  @IsString()
  @MinLength(2)
  title: string;

  /** 正文，不能为空字符串 */
  @ApiProperty({
    example: '这是正文…',
    description: '正文，不能为空字符串',
  })
  @IsString()
  @MinLength(1)
  content: string;

  /** 标签名列表；不存在的标签会在 Service 里自动创建 */
  @ApiPropertyOptional({
    example: ['nestjs', 'mysql'],
    type: [String],
    description: '标签名列表；不存在的标签会自动创建',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagNames?: string[];
}

/** 更新文章的入参（字段均可选，传了才改） */
export class UpdateArticleDto {
  /** 新标题（可选） */
  @ApiPropertyOptional({ description: '新标题（可选）' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  /** 新正文（可选） */
  @ApiPropertyOptional({ description: '新正文（可选）' })
  @IsOptional()
  @IsString()
  content?: string;

  /** 新标签名列表（可选；传入则整体替换关联） */
  @ApiPropertyOptional({
    type: [String],
    description: '新标签名列表（可选；传入则整体替换关联）',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagNames?: string[];
}

/** 事务批量创建文章的入参 */
export class BatchCreateArticlesDto {
  /** 待创建的文章列表，至少 1 条；整批在同一事务中提交 */
  @ApiProperty({
    type: [CreateArticleDto],
    description: '待创建的文章列表，至少 1 条；整批在同一事务中提交',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateArticleDto)
  items: CreateArticleDto[];
}
