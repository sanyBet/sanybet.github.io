---
name: deploy
description: "发布流程：改内容、本地校验、GitHub Pages 镜像、Pinata 单点 pin、所有者在 ENS App 手动更新 contenthash 并签名，以及各 pin 服务免费档的实测限制；改 CI、换 pin 服务、发布新版本时读取"
status: active
---

# 发布指南

## 目标
推送到 `main` 后 CI 自动完成：构建校验、更新 GitHub Pages 镜像、把新版本 pin 到 IPFS 并给出 CID。域名指向由持有者在 ENS App 手动更新，CI 不持有任何私钥。

## 约束
- 站点零运行时依赖、零第三方加载；唯一外连是 `src/assets/data.js` 里的公共 RPC，改它必须同步改 `src/index.html` 的 CSP `connect-src`。
- 页面不允许内联脚本、内联样式和 `style=` 属性（CSP 会拦截），`npm run check` 会检查。
- 私钥不进 CI、不落盘：更新 contenthash 只在浏览器钱包里签名（hyang 2026-12-01 的决定）。
- 论文处于匿名评审期间，`data.js` 只写研究方向，不写标题、工具名和结果数字。

## 方案

| 环节 | 位置 | 说明 |
|---|---|---|
| 内容 | `src/assets/data.js` | 改文字只动这一个文件 |
| 构建 | `scripts/build.mjs` | 复制 `src/` 到 `dist/`，把全部内容静态渲染进 `index.html`（无 JS 也可读） |
| 校验 | `scripts/check.mjs` | 静态内容完整、CSP 严格、无第三方加载、体积上限 500 KB |
| 镜像 | `.github/workflows/deploy.yml` 的 `pages` job | GitHub Pages，https://sanybet.github.io/ |
| pin | 同文件 `ipfs` job | 用 Pinata 的目录上传接口（`pinFileToIPFS`），CID 写在该次运行的 Summary 里 |
| 域名指向 | ENS App | 持有者把 `create2.eth` 的 content hash 设为 `ipfs://<CID>` 并签名 |

### 日常更新
1. 改 `data.js`，本地 `npm run check`，推送 `main`。
2. 打开该次 Deploy 运行的 Summary，复制 `ipfs://<CID>`。
3. 在 ENS App 打开 `create2.eth`，编辑 content hash，粘贴并签名（一笔主网交易）。

### 已验证的服务限制（2026-12-01）
| 服务 | 结论 |
|---|---|
| Pinata 免费版 | 目录上传可用；CAR 上传被拒，所以不用 `omnipin`；新 CID 约 25 分钟后才能在公共网络查到 |
| Lighthouse 免费版 | 能上传，但网关取回返回 402，不用 |
| Filebase | pin 接口需付费，不用 |

Secret 只需要 `OMNIPIN_PINATA_TOKEN`，值是 Pinata 的 JWT（`eyJ` 开头），不是 API Key。

## 验证
- 本地：`npm run check` 输出 `ok: ...`；`npm run preview` 后在 390px 宽度无横向滚动。
- pin 之后：`curl -H 'Accept: application/json' https://delegated-ipfs.dev/routing/v1/providers/<CID>` 返回非空的 Providers。
- 上链后：`https://create2.eth.limo/` 可打开。
- 单点风险：目前只有 Pinata 一家 pin，GitHub Pages 镜像是兜底。
