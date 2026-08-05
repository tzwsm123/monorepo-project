import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/** 列表分页 / 筛选 / 排序的查询参数 */
export class PageQueryDto {
  /** 页码，从 1 开始 */
  @ApiPropertyOptional({ default: 1, description: '页码，从 1 开始' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  /** 每页条数，最大 50 */
  @ApiPropertyOptional({
    default: 10,
    description: '每页条数，最大 50',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize = 10;

  /** 关键词：匹配标题或正文（模糊） */
  @ApiPropertyOptional({ description: '关键词：匹配标题或正文（模糊）' })
  @IsOptional()
  @IsString()
  keyword?: string;

  /** 排序字段，如 createdAt / title / id */
  @ApiPropertyOptional({
    description: '排序字段，如 createdAt / title / id',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  /** 排序方向：ASC 升序 / DESC 降序 */
  @ApiPropertyOptional({
    enum: ['ASC', 'DESC'],
    default: 'DESC',
    description: '排序方向：ASC 升序 / DESC 降序',
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
