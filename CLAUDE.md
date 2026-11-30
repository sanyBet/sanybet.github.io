## 项目概述
create2.eth 个人名片站：零依赖静态站点（HTML + CSS + 原生 JS），经 IPFS + ENS contenthash 发布，GitHub Pages 作镜像。

## 关键目录
- `src/`: 站点源码；内容集中在 `src/assets/data.js`
- `scripts/`: 构建与校验脚本
- `docs/`: 项目文档

## 开发命令
- `npm run check`: 构建到 `dist/` 并校验（静态内容完整、CSP、无第三方加载、体积）
- `npm run preview`: 构建并在 http://localhost:4173 预览

## 业务上下文
文档索引见 [docs/project_rules.md](docs/project_rules.md)
