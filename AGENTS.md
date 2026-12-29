## 提交与提交信息规范
- 提交信息不要包含 Codebuff、Codebuddy 等 AI 生成署名；除非用户明确要求，否则只做本地提交，不执行 `git push`。


## 数据库与迁移

- Flyway 脚本位于 `src/main/resources/db/migration/`，按 `V<version>__<description>.sql` 命名；旧脚本归档在 `db/migration-legacy/`，不再执行。
