# ChatGPT 内容保存与 HTML 兼容

Notion 内容通过 `notion-client` 的页面/块读取与缓存进入 `react-notion-x`。文章路由使用 ISR，默认 `NEXT_REVALIDATE_SECOND=300`；请求到达过期页面后才触发重新生成。Notion 编辑本身不等于一次 Git 构建。实际环境变量、数据库 Config 和 CDN 状态可能改变刷新时间。

真实 API 创建的 HTML 上传块可能没有 `embed_variant` 字段。现在仅对 Notion 托管附件且文件名为 `.html` / `.htm` 的 embed 补充 `html_artifact` 标识。服务端取回 HTML 文本并放入 iframe `srcDoc`；已有签名 URL 不代表 HTML 内容已经下载。HTML 文件的签名 URL 过期时也需要续签。

HTML iframe 只授予 `allow-scripts`，不授予同源访问、表单提交、弹窗和顶层导航。普通外部 embed 不受此次变更影响。需要表单或弹窗的已有 HTML artifact 应改为明确的外部链接。iframe sandbox 本身不限制网络；自用保存扩展应将资源内联并在 HTML 开头附加 CSP，禁止 connect-src/frame-src/form-action，脚本只在沙盒中执行。

代码块使用稳定的 React 容器。Prism toolbar 会把 `<pre>` 移入自己的工具栏；若公式等异步组件随后挂载，React 直接以该 `<pre>` 为兄弟锚点会抛出 `insertBefore` 异常。稳定容器将插件修改限制在代码块内部，避免整篇文章崩溃。

静态图片优先使用实际上传的 PNG。SVG 原文件作为附件保留；SVG 内脚本、外部引用和动画不应直接注入博客 DOM。动态 DIL 不是独立 HTML，需有已验证的语义适配器或明确标注静态降级。

限制：服务端 HTML 文件读取仍设有 512KiB 上限（按 UTF-8 字节计算，流式读取时提前停止）。超限时不能使用 `srcDoc`，会尝试沙盒内直接加载签名文件 URL；这条降级路径仍受平台响应头影响，必须单独验收。导出端应控制组件粒度并保留原件；未验证的超限内容不能记为交互验收通过。实际生产验收需分别检查 Notion 和博客，不能由本地 fixture 测试推定。

回滚：撤销对应兼容提交并按现有 Vercel 发布流程部署。Notion 内容更新通过 ISR 刷新，无需通过删除原文章回滚代码。
