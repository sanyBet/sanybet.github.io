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
- 持有域名的钱包私钥不进 CI；CI 只用一个仅有 `ROLE_SET_CONTENTHASH` 权限的部署密钥。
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
5. 运行 `scripts/setup_deploy_key.sh` 生成部署账户：私钥写入 `~/.secrets/create2-eth-profile/deploy.env`（0600）并存为 Secret `OMNIPIN_PK`，只打印地址。向该地址转入少量 ETH 付 gas。
6. 用持有域名的钱包对域名当前的 resolver 调用 `grantRootRoles(256, <部署账户地址>)`（256 即 `ROLE_SET_CONTENTHASH`）。`create2.eth` 注册时已自带 ENSv2 permissioned resolver，持有者拥有全部角色，所以只需这一笔交易，不换 resolver、不丢记录。撤销用 `revokeRootRoles(256, <地址>)`。
7. 设置仓库变量 `OMNIPIN_ENS=create2.eth`，手动触发一次 Deploy。

Secret 建议放在名为 `ens` 的 Environment 下，并限制只允许 `main` 分支使用。

### 日常更新
改 `data.js` → `npm run check` → 推送 `main`。每次更新 contenthash 消耗一笔主网 gas。

## 验证
- 本地：`npm run check` 输出 `ok: ...`；`npm run preview` 后在 390px 宽度无横向滚动。
- 上线后：`https://create2.eth.limo/` 可打开；`cast resolver create2.eth` 与 `cast call <resolver> "contenthash(bytes32)" $(cast namehash create2.eth)` 返回新 CID。
- 未验证项：`--providers=Pinata,Lighthouse` 的写法取自 omnipin 文档与 `--help`，尚未实跑；首次部署先加 `--dry-run` 确认。
