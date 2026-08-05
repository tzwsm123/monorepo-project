# 全栈线路图 — Vue3 × NestJS × MySQL

把「前端点按钮 → 后端接口 → MySQL 落库」整条线讲明白的**文档型学习项目**。面向只会前端的同学，按章节顺序读，每步都有示例代码，读完可进实验室实操。

## 怎么学

1. 启动前后端（见下方）
2. 打开 http://localhost:5173
3. **左侧按说明书顺序读第 0～7 章**（别跳）
4. 再进「动手实验室」点鉴权 / CRUD / 事务 / 上传

| 章 | 你搞懂什么 |
|----|------------|
| 开场 | 项目目标与总路线 |
| 1 全链路地图 | 六站路径、目录对照、请求/响应长什么样 |
| 2 前端发请求 | `http.ts`、拦截器、Vite `/api` 代理 |
| 3 后端接客 | `main.ts`、Guard、Pipe、统一响应 |
| 4 写接口 | Controller / DTO / Service 怎么拆 |
| 5 连 MySQL | Entity、Repository、SQL 示意、事务、软删 |
| 6 跟一遍 | 创建文章全链路 + 页面内实操 |
| 7 后端资深场景 | 幂等、并发、越权、超卖、缓存、限流等服务端坑与方案 |

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Vue 3、Vue Router、Pinia、Axios、Element Plus、Vite |
| 后端 | NestJS、TypeORM、JWT、Swagger、Multer |
| 数据库 | MySQL 8 |

## 启动

### 1. MySQL

本机 MySQL：在 `backend/.env` 填账号密码，并确保库存在：

```sql
CREATE DATABASE IF NOT EXISTS nest_learning DEFAULT CHARACTER SET utf8mb4;
```

有 Docker 也可用：`docker compose up -d`（账号见 `docker-compose.yml`）。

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

## 目录

```
├── frontend/src/views/guide/   # 说明书章节（带示例代码）
├── frontend/src/views/         # 实验室页面
├── frontend/src/api/http.ts    # 前端请求统一入口
└── backend/src/modules/        # Nest 业务模块（对照说明书）
```

## 说明

- `synchronize: true` 仅适合学习。上线请改 migration。  
- 密钥与数据库密码见 `backend/.env`，勿提交真实生产配置。  
