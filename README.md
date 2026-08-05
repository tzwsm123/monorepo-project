# Learning Project — React + Spring Boot

前后端分离的基础脚手架，用一套 Todo CRUD 演示完整联调流程。

## 技术栈

### 前端 `frontend/`
| 技术 | 用途 |
|------|------|
| React 19 | UI 框架 |
| TypeScript | 类型安全 |
| Vite 8 | 构建与开发服务器 |
| React Router | 路由 |
| Axios | HTTP 请求 |

### 后端 `backend/`
| 技术 | 用途 |
|------|------|
| Java 17 | 运行时 |
| Spring Boot 3.3 | 应用框架 |
| Spring Web | REST API |
| Spring Data JPA | 数据访问 |
| H2 | 内存数据库（开箱即用） |
| Validation | 请求参数校验 |
| Lombok | 减少样板代码 |
| SpringDoc OpenAPI | Swagger 接口文档 |

## 项目结构

```
learning project/
├── frontend/                 # React 前端
│   └── src/
│       ├── api/              # Axios 封装
│       ├── components/       # UI 组件
│       ├── hooks/            # 业务 Hook
│       ├── pages/            # 页面
│       └── types/            # TS 类型
└── backend/                  # Spring Boot 后端
    └── src/main/java/com/learning/backend/
        ├── controller/       # REST 控制器
        ├── service/          # 业务逻辑
        ├── repository/       # JPA Repository
        ├── entity/           # 实体
        ├── dto/              # 请求/响应对象
        ├── config/           # CORS、初始化数据
        └── exception/        # 全局异常处理
```

## 环境要求

- Node.js 18+
- JDK 17+
- Maven 3.9+（或 IDE 内置 Maven）

> 当前环境若未安装 JDK / Maven，请先安装后再启动后端。

## 启动方式

### 1. 启动后端（端口 8080）

```bash
cd backend
mvn spring-boot:run
```

启动后可访问：

- API 健康检查：http://localhost:8080/api/health
- Swagger UI：http://localhost:8080/swagger-ui.html
- H2 Console：http://localhost:8080/h2-console  
  （JDBC URL: `jdbc:h2:mem:learningdb`，用户名 `sa`，密码为空）

### 2. 启动前端（端口 5173）

```bash
cd frontend
npm install
npm run dev
```

浏览器打开：http://localhost:5173

前端通过 Vite 代理把 `/api/*` 转发到 `http://localhost:8080`，同时后端已配置 CORS，允许 `localhost:5173` 跨域访问。

## API 一览

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| GET | `/api/todos` | 待办列表 |
| GET | `/api/todos/{id}` | 待办详情 |
| POST | `/api/todos` | 新建待办 |
| PUT | `/api/todos/{id}` | 更新待办 |
| DELETE | `/api/todos/{id}` | 删除待办 |

统一响应格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": "2026-08-05T13:00:00"
}
```

## 后续可扩展方向

- 接入 MySQL / PostgreSQL，替换 H2
- Spring Security + JWT 鉴权
- 前端状态管理（Zustand / Redux）
- Docker Compose 一键启动
- 单元测试 / 集成测试
