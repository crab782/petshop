## 提交与提交信息规范

- 每次修改代码后，都执行git add .和git commit -m "详细的提交消息"，并执行git fetch origin和git merge origin拉取远程仓库的更新

## 后端方向

- 根目录的 Java（Spring Boot）后端是当前主要后端，新后端工作优先在根目录 Java 中进行。
- `petshop-go/` 的 Go 后端是迁移中的工程，目标逐步推进，不作为当前主线；大量模块仍为路由骨架或占位实现，验收状态见 `petshop-go/audit/`。
- `petshop-react/` 是当前主前端；`petshop-vue/` 为迁移期间保留的旧前端基线。

## 数据库与迁移

- Flyway 脚本位于 `src/main/resources/db/migration/`，按 `V<version>__<description>.sql` 命名；旧脚本归档在 `src/main/resources/db/migration-legacy/`，不再执行。

## 文档维护

- 全仓库项目地图和模块位置以 `docs/PROJECT_MAP.md` 为唯一入口。
- 文档状态与完整文档清单维护在根目录 `DOCUMENTATION_INDEX.md`。
- 新增长期文档统一放在 `docs/` 或对应子项目的 `docs/` 目录；一次性报告在标题中注明报告日期和有效范围。
- 改动项目结构、构建入口、主要后端或前端归属时，同步更新 `docs/PROJECT_MAP.md`。
