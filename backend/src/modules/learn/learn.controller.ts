import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';

/**
 * 给前端说明书 / 能力地图消费的元数据。
 */
@ApiTags('learn')
@Controller('learn')
export class LearnController {
  @Public()
  @Get('capabilities')
  capabilities() {
    return {
      stack: {
        frontend: 'Vue 3 + Vue Router + Pinia + Axios + Element Plus',
        backend: 'NestJS + TypeORM + MySQL',
        docs: 'Swagger UI → /docs',
      },
      curriculum: [
        {
          step: 1,
          path: '/guide/big-picture',
          title: '一张图看懂全链路',
          focus: '前端从不直连数据库；中间永远是 HTTP API',
        },
        {
          step: 2,
          path: '/guide/frontend',
          title: '前端怎么发出请求',
          focus: 'http.ts 拦截器 + Vite /api 代理',
        },
        {
          step: 3,
          path: '/guide/backend-gate',
          title: '请求怎么进 Nest',
          focus: 'prefix / ValidationPipe / JwtAuthGuard / Interceptor',
        },
        {
          step: 4,
          path: '/guide/write-api',
          title: '后端怎么写接口',
          focus: 'Controller → DTO → Service',
        },
        {
          step: 5,
          path: '/guide/mysql',
          title: '后端怎么跟 MySQL 说话',
          focus: 'Entity / Repository / QueryBuilder / 事务 / 软删',
        },
        {
          step: 6,
          path: '/guide/end-to-end',
          title: '从头跟到尾',
          focus: '用创建文章把六站串起来并可实操',
        },
        {
          step: 7,
          path: '/guide/senior-scenarios',
          title: '后端资深场景与方案',
          focus:
            '幂等、并发、越权、N+1、深分页、软删唯一键、批量语义、上传安全、鉴权续期、超卖、缓存、副作用、限流（偏服务端）',
        },
      ],
      concepts: [
        {
          id: 'architecture',
          title: '分层架构',
          summary:
            'Module 组织功能 → Controller 收请求 → Service 写业务 → Entity 映射表',
          vueAnalogy: '有点像「页面调 API，composables 管逻辑」的后端版',
          endpoints: ['GET /api/learn/capabilities'],
        },
        {
          id: 'auth',
          title: '注册登录 + JWT',
          summary:
            '密码 bcrypt 哈希入库；登录签发 JWT；后续请求 Authorization: Bearer …',
          vueAnalogy: '类似前端把 token 存 localStorage，axios 拦截器自动带上',
          endpoints: [
            'POST /api/auth/register',
            'POST /api/auth/login',
            'GET /api/users/me',
          ],
        },
        {
          id: 'validation',
          title: 'DTO 校验',
          summary:
            'class-validator + ValidationPipe：白名单、类型转换、非法字段拒绝',
          vueAnalogy: '像表单 rules，但是在服务端强制执行，前端绕不过',
          endpoints: ['任意 POST/PUT，故意传错字段看 400'],
        },
        {
          id: 'crud',
          title: 'CRUD + 分页筛选排序',
          summary: '文章增删改查；keyword / page / sortBy 查询参数',
          vueAnalogy: '后台列表页常见能力，后端用 QueryBuilder 拼 SQL',
          endpoints: [
            'GET /api/articles',
            'POST /api/articles',
            'PUT /api/articles/:id',
            'DELETE /api/articles/:id',
          ],
        },
        {
          id: 'relations',
          title: '表关系',
          summary: 'User 1-N Article；Article N-M Tag（中间表 article_tags）',
          vueAnalogy: '前端嵌套对象；后端靠外键/中间表维护一致性',
          endpoints: ['GET /api/articles', 'GET /api/tags'],
        },
        {
          id: 'soft-delete',
          title: '软删除',
          summary: 'DELETE 只写 deletedAt，默认查询自动排除',
          vueAnalogy: '回收站：数据还在，列表看不见',
          endpoints: ['DELETE /api/articles/:id'],
        },
        {
          id: 'transaction',
          title: '数据库事务',
          summary: 'batch 接口一次写入多篇；失败则全部回滚',
          vueAnalogy: '要么全成功要么全失败，避免半成品数据',
          endpoints: ['POST /api/articles/batch'],
        },
        {
          id: 'upload',
          title: '文件上传',
          summary: 'multipart/form-data；Multer 落盘；静态目录暴露 URL',
          vueAnalogy: 'FormData + el-upload，后端收 file 字段',
          endpoints: ['POST /api/upload'],
        },
        {
          id: 'cross-cutting',
          title: '拦截器 / 过滤器 / 守卫',
          summary: '统一响应包装、异常格式、全局 JWT Guard + @Public 放行',
          vueAnalogy: '像 axios 响应拦截 + 路由守卫，但是跑在服务端',
          endpoints: ['对比带/不带 token 的请求'],
        },
      ],
    };
  }
}
