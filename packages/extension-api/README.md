# @lonyi/lloom-extension-api

平台无关的 lloom 宿主回调类型契约。独立适配器或应用宿主可通过这些接口将文档导入解析与内嵌资源验证接入 `@lonyi/lloom-core`。

## 导出类型

```ts
export interface ImportedDocument {
  id: string;
  source: string;
}

export type ImportResolver = (specifier: string, importer: string) => ImportedDocument | undefined;

export type SvgValidator = (source: string) => boolean;
```

## 接入方式

- **具名导入解析（`ImportResolver`）**：
  `readDocument(source, regionId, { id, resolveImport })` 通过注入的同步 `ImportResolver` 解析跨文件具名导入。返回对象的 `id` 应在宿主内保持稳定且唯一，Core 用它识别引用关系和检测循环导入；未解析时返回 `undefined`。浏览器宿主可预先加载文档后从内存返回。
- **内嵌资源验证（`SvgValidator`）**：
  `proposePatch(input, validateSvg, documentOptions)` 接受注入的同步 `SvgValidator`，用于在生成补丁提案前校验内嵌资源的合法性。验证器由宿主提供，语言实现不绑定具体解析器。
