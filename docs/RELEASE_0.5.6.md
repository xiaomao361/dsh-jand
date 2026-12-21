# dsh-jand 0.5.6

适配 DeepSeek Harness 0.3.0-rc.4，固定使用 jand 0.5.0。已有会话、配置和内核缓存继续使用。

- 市场用户更新原插件，npm 用户可运行 `npm pack @xiaomao361/dsh-jand@0.5.6 --registry=https://registry.npmjs.org`。
- [备用下载索引](https://jand.zhou-wei.com/downloads/index.json) 中，`plugin-npm` 对应 npm 正式包，`plugin-candidate` 对应本地开发包。请沿用原包名，每个 profile 只启用一份。

## 修复设置页读取失败

DSH 0.3.0-rc.4 加载带有旧开发依赖的链接目录时，0.2.1-rc.5 的 Typert
访问了新版 Cordis 已改变的上下文属性。注册 `jandPanel` 时出现
`cannot get property "root" without inject`，页面首次读取本地记录就会失败。
此时尚未检查中继连接。

插件将直接使用的五个宿主包声明为 peer，让 DSH 按当前安装解析它们。
`peerDependenciesMeta` 中的 optional 用于防止包管理器自动安装另一份依赖。
运行插件仍需宿主提供这些包。设置页优先使用宿主安装表中的 DSH 版本，
无法读取时保留兼容性基线。

## 子任务兼容性

根据本地 spawn 提供方声明的能力选择启动参数。新版使用顶层参数，保留旧版的
嵌套参数路径。启动结果不明时不会换一种参数重试。新版取消使用对应任务的
启动回执释放该次执行。未取得回执、释放失败或进程退出未确认时保留未知状态。
任务结果仍需要复核，收件确认仍由会话显式执行。

## 验证与使用

macOS arm64，DSH 0.3.0-rc.4 运行库，固定内核 jand 0.5.0。开发测试使用
经过清单 SHA-256 核对的内核作为 `JAND_TASK_TEST_BINARY`。

- `npm run check` 通过，`npm test` 90 项通过，零跳过。链接安装用例在隔离
  profile 中放入冲突依赖，通过 DSH 解析器加载插件并调用 `jandPanel/read`。
- `npm run test:native` 6 项通过，使用本地中继和确定性模型。
- `node --test test/delegation.integration.js test/tasks.integration.js` 6 项通过，
  覆盖委派、取消、独立统筹、停止、改派和命令失败。

已链接源码目录的开发环境可在任务结束后重启 DSH。使用打包版的环境请通过
DSH 安装干净的 0.5.6 bundle。打开「设置 → jand 协作」，检查列表、刷新、
记录详情和管理页。无需重新填写令牌或清空历史。

以上自动化验证没有操作实际桌面窗口、生产模型账号或真实跨设备会话。
