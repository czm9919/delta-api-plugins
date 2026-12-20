# delta-api-plugins

delta-api-hc78 的附加功能插件仓库。主站只保留基本功能；本仓库承载全部附加功能域，
以 npm 包形式按域拆分，主站通过「插件未安装」占位路由条件接入。

## 结构

- `packages/core` — 共享基础设施（UI 原语、api 客户端、布局外壳），镜像自主仓 `web/src`
  的对应目录。插件包一律 `import ... from '@hc63/core/...'`，禁止反向依赖主仓源码。
- `plugins/<domain>/` — 每个附加功能域一个包。

## 已规划插件

accel · ai-risk · buy · chat · channel-health · consumption-rank · cost-insight ·
enhanced-settings · key-pool · lab · performance-metrics · playground · rankings ·
request-processing · security-overview · subscriptions · system-info · system-update ·
task-plugins · token-risk · model-deployments

## 与主站的契约

插件包导出统一的域入口：

```ts
export { DomainPage } from './src/page'   // React 组件
```

主站路由通过别名 `@hc63-plugin/<domain>` 解析；依赖不存在时显示占位组件。
