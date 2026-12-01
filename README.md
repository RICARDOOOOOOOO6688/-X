# 智护童心 V0.5

儿童 ADHD 健康科普与初筛辅助网站。前台为沉浸式科普站，另带一个独立的文章控制端。

## 技术栈

- 前端：Vue 3 + Vite + Vue Router + 原生 CSS
- 后端：Express 5 + SQLite（Node 内置 `node:sqlite`）
- 编辑器：wangEditor（富文本）
- 文档导入：Mammoth.js（docx → HTML）
- 内容渲染：DOMPurify（前台净化富文本）
- 登录：多管理员 + Session（httpOnly Cookie）

> 需要 **Node.js ≥ 22.5**（使用内置 SQLite），推荐 Node 24。

## 快速开始（本地开发）

```powershell
npm install
npm start
```

`npm start` 会同时启动：

- 后端 `http://localhost:3001`
- 前端 `http://localhost:5180`（自动打开浏览器）

> 这两者现在是**同一个进程**：Vite 启动时会在进程内拉起 Express。若 3001 已被占用会复用已有后端；5180 被占用时 Vite 自动换端口，以终端输出的地址为准。

也可以开两个终端分别运行：

```powershell
npm run server   # 后端，端口 3001
npm run dev      # 前端，端口 5173
```

- 前台：`http://localhost:5180/`
- 科普：`http://localhost:5180/education`
- 控制端：`http://localhost:5180/admin`
  - 开发默认账号：`admin` / `admin12345`（生产必须改）

> 不要双击 `index.html`，Vite 项目必须走本地服务器。

## 生产部署

1. 服务器安装 Node ≥ 22.5（建议 24）。
2. 复制 `.env.example` 为 `.env`，至少设置强密码：

   ```ini
   NODE_ENV=production
   PORT=3001
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=足够长的强密码
   ```

3. 安装依赖并构建：

   ```bash
   npm ci
   npm run build
   ```

4. 启动（同时托管 `dist`、`/api`、`/uploads`）：

   ```bash
   npm run serve
   ```

5. 用 Caddy / Nginx 把 HTTPS 域名反代到 `127.0.0.1:3001`。
6. 确保 `data/` 与 `uploads/` 落在持久化磁盘，并定期备份。

### Render 部署

- Start Command：默认的 `npm start` 或 `npm run serve` 均可——检测到 Render/生产环境会自动运行 Express（监听 `0.0.0.0:$PORT`）；本地 `npm start` 仍是 Vite 开发服务器
- Build Command：`npm run build`
- 环境变量：`NODE_ENV=production`、`ADMIN_PASSWORD=强密码`、`ADMIN_USERNAME=admin`（可选）
- Node 版本需 ≥ 22.5（使用内置 `node:sqlite`），可在 Render 设 `NODE_VERSION`（如 `22.11.0` 或 `24.x`）
- ⚠️ Render 默认磁盘是**临时**的：`data/`（SQLite）与 `uploads/` 会在每次部署/重启后清空。要长期保存内容，需挂载 Render Disk 并设置 `DATA_DIR`、`UPLOAD_DIR` 指向该磁盘（或改用外部数据库/对象存储）

### 环境变量

| 变量 | 说明 | 默认 |
| --- | --- | --- |
| `NODE_ENV` | `production` 时启用 Secure Cookie / trust proxy | 空 |
| `PORT` | 服务端口 | `3001` |
| `ADMIN_USERNAME` | 首次启动创建的管理员名 | `admin` |
| `ADMIN_PASSWORD` | 首次启动创建的管理员密码；生产必填 | 开发为 `admin12345` |
| `DATA_DIR` | SQLite 数据目录 | `./data` |
| `UPLOAD_DIR` | 上传文件目录 | `./uploads` |

## 控制端功能

- 登录 / 退出（Session Cookie）
- 文章列表：搜索、状态筛选、分页
- 新建 / 编辑 / 删除文章
- 封面上传、docx 附件上传
- 富文本正文（wangEditor）
- docx 导入为正文（Mammoth，复杂排版会降级）
- 保存草稿 / 发布
- 管理员管理（仅超级管理员）：新增、改角色、启用/停用、重置密码、删除
- 上传图片在浏览器端自动压缩为 webp（大于 300KB 的位图，最长边 1600px）

### 多管理员

```bash
npm run add-admin -- <用户名> <密码> [super|admin]
```

已存在同名用户时会更新其密码与角色。首次启动会自动创建一个初始管理员。

## 数据与备份

- `data/app.db`：SQLite 数据库（含 WAL 文件）
- `uploads/`：封面图、正文图片、docx 附件

备份时同时复制这两个目录即可；`data/`、`uploads/` 已加入 `.gitignore`。

## 目录结构

```text
网站/
├─ server/            # Express 后端
│  ├─ app.js          # 中间件、静态托管、SPA 回退
│  ├─ config.js       # 路径与环境变量
│  ├─ db/             # SQLite 连接 / schema / 种子
│  ├─ routes/         # auth / articles / adminArticles / upload / importDocx
│  ├─ services/       # 认证与文章业务
│  ├─ middleware/     # 登录校验
│  └─ scripts/        # addAdmin 命令行
├─ scripts/dev.mjs    # 同时启动前后端
├─ src/
│  ├─ modules/        # home / screening / education / referral / admin
│  ├─ services/api/   # apiGet / apiSend / apiUpload / apiImportDocx
│  ├─ core/           # 插件注册与路由
│  └─ ...
├─ data/              # SQLite（忽略）
├─ uploads/           # 上传文件（忽略）
└─ dist/              # 构建产物（忽略）
```

## 插件如何工作

每个业务模块在 `src/modules/模块名/` 下独立维护，入口 `index.js` 导出：

- `id`：唯一标识
- `name`：导航名称
- `enabled`：是否启用
- `nav`：设为 `false` 时不进入公共导航/首页（如控制端）
- `route`：模块主路径
- `routes`：该模块路由

统一登记在 `src/core/plugin-registry.js`。停用某模块：把其 `enabled` 改为 `false`。

## 安全提示

- 本平台只做科普与初筛辅助，**筛查不等于诊断**。
- 原型阶段不要录入真实儿童身份信息。
- 控制端不要公开分享账号；公网部署必须使用 HTTPS。
- `npm audit` 目前有 10 个 moderate 项，均来自 wangEditor 依赖链（i18next DoS），仅管理端懒加载使用，暂未升级。
- 未实现 CSRF Token，依赖 `SameSite=Lax` + JSON 请求；后续可加。
