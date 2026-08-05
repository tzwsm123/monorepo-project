# Nest 学习台 — Vue3 × NestJS × MySQL

面向**前端开发者**学习后端：用 Vue3 操控台演示 NestJS + MySQL 的常见能力。

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vue 3、Vue Router、Pinia、Axios、Element Plus、Vite |
| 后端 | NestJS、TypeORM、JWT、Swagger、Multer |
| 数据库 | MySQL 8（Docker Compose） |

## 你会摸到的后端能力

1. **分层架构**：Module / Controller / Service / Entity / DTO  
2. **鉴权**：注册登录、bcrypt、JWT Guard、`@Public`  
3. **校验**：ValidationPipe + class-validator  
4. **CRUD**：文章增删改查  
5. **分页 / 筛选 / 排序**：QueryBuilder  
6. **表关系**：用户 1-N 文章，文章 N-M 标签  
7. **软删除**：`DeleteDateColumn`  
8. **事务**：批量创建文章  
9. **文件上传**：multipart → 本地 `uploads`  
10. **横切**：统一响应包装、异常过滤器、Swagger 文档  

## 启动

### 1. 准备 MySQL

本机已检测到 MySQL 服务时，在 `backend/.env` 填入你的账号密码，例如：

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的密码
DB_NAME=nest_learning
```

然后手动建库（任一客户端执行）：

```sql
CREATE DATABASE IF NOT EXISTS nest_learning DEFAULT CHARACTER SET utf8mb4;
```

若已安装 Docker Desktop，也可用：

```bash
docker compose up -d
```

默认账号见 `docker-compose.yml`（`nest` / `nest123`）。

可用脚本探测并初始化（需密码匹配）：

```bash
npm run init:db
```

### 2. 后端

```bash
cd backend
npm install
npm run start:dev
```

- API：http://localhost:3000/api  
- Swagger：http://localhost:3000/docs  

### 3. 前端

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

打开：http://localhost:5173  

## 推荐学习路径

1. 首页「能做什么」看能力地图  
2. 「分层架构」理解请求怎么走到 MySQL  
3. 「鉴权 JWT」注册账号  
4. 「CRUD / 关联 / 软删」写文章、打标签、删除  
5. 「事务批量」「文件上传」补齐常见后端场景  
6. 打开 Swagger 对照接口定义  

## 目录

```
learning project/
├── docker-compose.yml
├── backend/          # NestJS API
└── frontend/         # Vue3 学习台
```

## 说明

- `synchronize: true` 仅适合学习（自动建表）。上线请改 migration。  
- JWT Secret、数据库密码见 `backend/.env`，勿提交真实生产密钥。  
