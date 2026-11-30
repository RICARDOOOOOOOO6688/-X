# 智护童心 Vue 模块化网站 V0.3

## 怎么打开（最简单）

**双击项目根目录里的 `启动网站.bat`**。第一次会自动安装依赖（1–3 分钟），完成后浏览器自动打开 http://localhost:5180 。关闭那个黑色窗口即停止服务。

> 注意：**不要双击 `index.html`**，那样浏览器会打开一个空白页。这是 Vite 项目，必须通过本地服务器访问。

## 技术栈
- Vue 3
- Vite
- Vue Router
- JavaScript
- 原生 CSS

当前没有后端、数据库、登录系统或真实筛查计分逻辑。

## Windows 启动步骤（手动）

1. 安装 Node.js 18 或更高版本：https://nodejs.org/
2. 解压本项目。
3. 在项目文件夹地址栏输入 `powershell` 并回车，打开终端。
4. 执行：
   ```powershell
   npm install
   npm start
   ```
   `npm start` 会固定使用 5180 端口并自动打开浏览器。
5. 手动访问地址：http://localhost:5180 。换端口可用 `npm run dev`（默认 5173）。

停止开发服务器：在终端按 `Ctrl + C`，或直接关闭窗口。

## 检查能否正常打包
```powershell
npm run build
```
成功后会生成 `dist` 文件夹。

## 插件如何工作
每个业务模块在 `src/modules/模块名/` 下独立维护，模块入口文件 `index.js` 导出插件描述：
- `id`：唯一标识
- `name`：导航栏名称
- `enabled`：是否启用
- `route`：模块主路径
- `routes`：该插件提供的路由

插件统一登记在 `src/core/plugin-registry.js`。

### 暂停一个模块
打开 `src/modules/education/index.js`，把 `enabled: true` 改为 `enabled: false`。保存后，导航和该模块路由都会被移除。

### 新增一个模块
1. 在 `src/modules/` 新建目录，例如 `faq/`。
2. 创建 `pages/FaqPage.vue`。
3. 创建 `index.js`，参考已有模块导出插件对象。
4. 在 `src/core/plugin-registry.js` 导入并加入 `pluginRegistry` 数组。
5. 保存，检查导航和页面是否出现。

## 重要开发约定
- 模块之间不要直接导入彼此的内部页面或业务逻辑。
- 多模块共用的组件放到 `src/shared/`。
- 后端请求统一放在 `src/services/api/`，不要在页面里直接写 API 地址。
- 量表题目、评分规则和结果解释要分离；量表版本、授权和评分依据核实前，不实现风险阈值。
- 原型阶段不要录入真实儿童身份信息。筛查不等于诊断。
