/** 说明书 / 实验室侧栏中的一章 */
export type Chapter = {
  /** 路由路径，如 /guide/mysql */
  path: string
  /** 完整标题（页面 h1 / 列表用） */
  title: string
  /** 侧栏短名 */
  short: string
  /** guide=说明书章节；lab=动手实验室 */
  group: 'guide' | 'lab'
  /** 说明书序号；实验室可不填。0 表示开场 */
  step?: number
}

/** 左侧目录 = 完整学习路线（按顺序读） */
export const chapters: Chapter[] = [
  {
    path: '/',
    title: '开场：这项目教你什么',
    short: '开场',
    group: 'guide',
    step: 0,
  },
  {
    path: '/guide/big-picture',
    title: '第 1 章：一张图看懂全链路',
    short: '全链路地图',
    group: 'guide',
    step: 1,
  },
  {
    path: '/guide/frontend',
    title: '第 2 章：前端怎么发出请求',
    short: '前端发请求',
    group: 'guide',
    step: 2,
  },
  {
    path: '/guide/backend-gate',
    title: '第 3 章：请求怎么进 Nest',
    short: '后端接客',
    group: 'guide',
    step: 3,
  },
  {
    path: '/guide/write-api',
    title: '第 4 章：后端怎么写接口',
    short: '写接口',
    group: 'guide',
    step: 4,
  },
  {
    path: '/guide/mysql',
    title: '第 5 章：后端怎么跟 MySQL 说话',
    short: '连 MySQL',
    group: 'guide',
    step: 5,
  },
  {
    path: '/guide/end-to-end',
    title: '第 6 章：从头跟到尾（含实操）',
    short: '完整跟一遍',
    group: 'guide',
    step: 6,
  },
  {
    path: '/guide/senior-scenarios',
    title: '第 7 章：后端资深场景与方案',
    short: '后端资深场景',
    group: 'guide',
    step: 7,
  },
  {
    path: '/lab/auth',
    title: '实验室：注册登录 JWT',
    short: '鉴权',
    group: 'lab',
  },
  {
    path: '/lab/articles',
    title: '实验室：CRUD / 关联 / 软删',
    short: '文章 CRUD',
    group: 'lab',
  },
  {
    path: '/lab/transaction',
    title: '实验室：事务批量',
    short: '事务',
    group: 'lab',
  },
  {
    path: '/lab/upload',
    title: '实验室：文件上传',
    short: '上传',
    group: 'lab',
  },
]

export function chapterByPath(path: string) {
  return chapters.find((c) => c.path === path)
}

export function neighbors(path: string) {
  const i = chapters.findIndex((c) => c.path === path)
  return {
    prev: i > 0 ? chapters[i - 1] : null,
    next: i >= 0 && i < chapters.length - 1 ? chapters[i + 1] : null,
  }
}
