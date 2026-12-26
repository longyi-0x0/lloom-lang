# lloom-lang

`lloom-lang` 是 lloom 语言的独立实现仓库。它解析 `.lloom` 源码，构建文档模型和场景快照，并提供宿主接入所需的扩展契约。

```text
lloom-lang/
├── packages/
│   ├── core/                解析器、语义分析、文档模型
│   ├── scene/               场景编译、布局计算
│   └── extension-api/       语言扩展契约
├── docs/
│   ├── syntax/              语法手册
│   ├── language-design.md
│   ├── annotations.md
│   └── responsive-coordinates.md
├── examples/
└── test/
```

仓库中的包可以分别发布和安装。`core` 只依赖 `extension-api`，`scene` 只依赖 `core`。包之间固定经过验证的精确版本。在本仓库运行 `pnpm install` 时，同版本的本地包会链接到一起。

## 开发

```bash
pnpm install
pnpm test
pnpm run typecheck
```

`pnpm test` 会先构建三个包，再运行语言和场景测试。构建脚本、TypeScript 配置和许可证都位于本仓库内，独立克隆后仍可执行相同命令。

## 包

- [`@lonyi/lloom-extension-api`](packages/extension-api/README.md) 定义导入解析和宿主验证回调。
- [`@lonyi/lloom-core`](packages/core/README.md) 解析、检查、查询并写回 lloom 文档。
- [`@lonyi/lloom-scene`](packages/scene/README.md) 将 Core 文档编译为平台无关的场景快照。

`extension-api` 保持独立，宿主和扩展可以共享同一份导入解析与验证类型契约。

渲染器、编辑器和应用层属于其他 lloom 仓库。它们通过这些包的公开 API 接入语言实现。
