---
name: deploy
description: "发布流程：改内容、本地校验、GitHub Pages 镜像、IPFS 双 pin 与 ENS contenthash 更新，以及首次上线需要的账号、密钥和一次性授权；改 CI、换 pin 服务、轮换部署密钥时读取"
status: active
---

# 发布指南

## 目标
推送到 `main` 后自动完成三件事：构建校验、更新 GitHub Pages 镜像、把新版本 pin 到 IPFS 并更新 `create2.eth` 的 contenthash。

## 约束
- 站点零运行时依赖、零第三方加载；唯一外连是 `src/assets/data.js` 里的公共 RPC，改它必须同步改 `src/index.html` 的 CSP `connect-src`。
- 页面不允许内联脚本、内联样式和 `style=` 属性（CSP 会拦截），`npm run check` 会检查。
- CI 的 `OMNIPIN_PK` 即域名持有钱包的私钥（hyang 的决定）；该钱包不宜存放大额资产，`omnipin` 版本在工作流里固定，升级前先看变更。
- 论文处于匿名评审期间，`data.js` 只写研究方向，不写标题、工具名和结果数字。

## 方案

| 环节 | 位置 | 说明 |
|---|---|---|
| 内容 | `src/assets/data.js` | 改文字只动这一个文件 |
| 构建 | `scripts/build.mjs` | 复制 `src/` 到 `dist/`，把全部内容静态渲染进 `index.html`（无 JS 也可读） |
| 校验 | `scripts/check.mjs` | 静态内容完整、CSP 严格、无第三方加载、体积上限 500 KB |
| 镜像 | `.github/workflows/deploy.yml` 的 `pages` job | GitHub Pages |
| 上链 | 同文件 `ens` job | `omnipin@4.0.1`：Pinata 上传，Lighthouse 复 pin，更新 contenthash；仓库变量 `OMNIPIN_ENS` 为空时跳过 |

### 首次上线（一次性）
1. 在 ENS App 注册 `create2.eth`。
2. 仓库 Settings → Pages → Source 改为 "GitHub Actions"。
3. 注册 Pinata，创建只含 pinning 权限的 API key，JWT 存为 Secret `OMNIPIN_PINATA_TOKEN`。
4. 注册 Lighthouse，在 "API Key" 页生成 key，存为 Secret `OMNIPIN_LIGHTHOUSE_TOKEN`（Filebase 的 pin 接口需付费，不用）。
5. 把持有域名的钱包私钥存为 Secret `OMNIPIN_PK`（在 GitHub 网页的 Secrets 页面粘贴）。2026-12-01 由 hyang 决定：部署账户与域名持有账户统一，不单独管理部署密钥。
6. 无需授权交易：域名持有者在 resolver 上已有全部角色。代价是该私钥泄露时域名和钱包资产一并受影响；如需降低风险，改用 `scripts/setup_deploy_key.sh` 生成独立账户，并由持有者对 resolver 调用 `grantRootRoles(256, <地址>)`。
7. 设置仓库变量 `OMNIPIN_ENS=create2.eth`，先手动触发一次勾选 `dry_run` 的 Deploy，通过后再正式触发。

Secret 建议放在名为 `ens` 的 Environment 下，并限制只允许 `main` 分支使用。

### 日常更新
改 `data.js` → `npm run check` → 推送 `main`。每次更新 contenthash 消耗一笔主网 gas。

## 验证
- 本地：`npm run check` 输出 `ok: ...`；`npm run preview` 后在 390px 宽度无横向滚动。
- 上线后：`https://create2.eth.limo/` 可打开；`cast resolver create2.eth` 与 `cast call <resolver> "contenthash(bytes32)" $(cast namehash create2.eth)` 返回新 CID。
- 未验证项：`--providers=Pinata,Lighthouse` 的写法取自 omnipin 文档与 `--help`，尚未实跑；首次部署先加 `--dry-run` 确认。
