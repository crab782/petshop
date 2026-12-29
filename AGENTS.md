## 提交与提交信息规范
- 提交信息不要包含 Codebuff、Codebuddy 等 AI 生成署名；除非用户明确要求，否则只做本地提交，不执行 `git push`。


## 后端方向

- 根目录的 Java（Spring Boot）后端是遗留实现，保留在仓库中。
- `petshop-go/` 的 Go 后端是当前迁移方向，目标是取代 Java 后端。新后端工作优先在 `petshop-go/` 中进行。

## 数据库与迁移

- Flyway 脚本位于 `src/main/resources/db/migration/`，按 `V<version>__<description>.sql` 命名；旧脚本归档在 `db/migration-legacy/`，不再执行。
