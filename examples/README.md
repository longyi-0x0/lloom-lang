# 示例

这些文件展示 lloom 语言的语法、布局模型、状态、插槽、事件和跨文件导入。它们只包含语言源文件，不依赖编辑器、浏览器或具体绘制后端。

| 文件 | 内容 |
| --- | --- |
| [01-landscape](01-landscape.lloom) | 基础图层与文本 |
| [02-buttons](02-buttons.lloom) | 状态切换与实例 |
| [03-reading-card](03-reading-card.lloom) | 编组、内嵌 SVG 与文本框 |
| [04-imports](04-imports/actions.lloom) | 跨文件具名导入 |
| [05-selector](05-selector.lloom) | 浮层与多个状态 |
| [06-trip](06-trip.lloom) | 导入的组件组合 |
| [07-responsive](07-responsive.lloom) | 百分比、锚点和栅格布局 |
| [08-schedule](08-schedule.lloom) | 行列栅格 |
| [09-events](09-events.lloom) | 事件、别名和状态条件 |
| [10-constraints](10-constraints.lloom) | 注解和交互约束 |
| [11-slots](11-slots.lloom) | 插槽填充与默认内容 |
| [canvas-variants](canvas-variants.lloom) | 条件注解与 Token 选项 |

## 读取示例

```js
import { readDocument } from "@lonyi/lloom-core";
import { readFile } from "node:fs/promises";

const source = await readFile("examples/07-responsive.lloom", "utf8");
const document = readDocument(source);
console.log(document.id, document.width, document.height);
```

需要解析跨文件导入时，通过 `DocumentOptions.resolveImport` 从宿主自己的文件系统或资源加载器返回源码。需要生成场景时，将读取结果传给 `compileScene`。
