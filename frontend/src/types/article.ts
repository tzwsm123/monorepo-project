/** 列表查询参数（与后端 PageQueryDto 对齐） */
export type ArticleListQuery = {
  /** 页码，从 1 开始 */
  page: number
  /** 每页条数 */
  pageSize: number
  /** 关键词（标题/正文） */
  keyword: string
  /** 排序字段 */
  sortBy: string
  /** 排序方向 */
  sortOrder: 'ASC' | 'DESC'
}

/** 新建文章表单 */
export type ArticleForm = {
  /** 标题 */
  title: string
  /** 正文 */
  content: string
}

/** 列表接口返回的分页壳 */
export type ArticlePageResult = {
  /** 当前页文章（字段随后端 Entity 序列化） */
  items: Array<Record<string, unknown>>
  /** 符合条件的总条数 */
  total: number
}
