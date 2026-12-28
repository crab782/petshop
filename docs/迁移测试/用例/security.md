# security（安全认证）模块详细测试用例

- 模块：`security`（登录、注册、登出、用户信息、验证码、密码重置、移动端认证）
- 接口契约：`tests-api/contracts/modules/security.yaml`（28 个端点）
- 控制器：`AuthApiController`、`AuthController`、`MerchantAuthController`、`MobileAuthController`
- 前端路由：无独立 E2E 页面（登录页通用）
- 测试账号：管理员 `admin / 123456`；商家 `13912340001 / 123456`
- 说明：
  - p0p1（86 tests，26 skipped）覆盖契约端点；本轮新增 functional 6 条、单元 3 条；E2E N/A。
  - 管理员登录成功；错误密码返回 401 `Bad credentials`；`/api/auth/userinfo` 对管理员 JWT 返回 401 `User not found`；登出成功；验证码缺失邮箱返回 400 `Email is required`。

## 用例表

| ID | 类型 | 接口 / 页面 | 前置条件 | 步骤 | 预期结果 | 对应测试文件 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SEC-API-001 | 接口 | 全部 28 个契约端点 | 未登录 / 无效 token / 缺参 | 逐一请求各端点 | 未登录/无效 token 返回 401/403/404；缺参返回 HTTP >= 400（86 tests，26 skipped） | `tests-api/tests/security/test_security_p0p1.py` | 已通过 |
| SEC-FUNC-001 | 功能 | 管理员登录成功 | 无 | POST /api/auth/admin/login | 200 success，返回 token | `tests-api/tests/security/test_security_functional.py` | 已通过 |
| SEC-FUNC-002 | 功能 | 管理员登录失败 | 无 | POST 错误密码 | 401 `Bad credentials` | 同上 | 已通过 |
| SEC-FUNC-003 | 功能 | 用户信息 | 管理员已登录 | GET /api/auth/userinfo | 401 `User not found` | 同上 | 已通过 |
| SEC-FUNC-004 | 功能 | 登出 | 管理员已登录 | POST /api/auth/logout | 200 `Logout successful` | 同上 | 已通过 |
| SEC-FUNC-005 | 功能 | 商家登录成功 | 无 | POST /api/auth/merchant/login | 200 success，返回 token | 同上 | 已通过 |
| SEC-FUNC-006 | 功能 | 验证码缺邮箱 | 无 | POST /api/auth/sendVerifyCode {} | 400 `Email is required` | 同上 | 已通过 |
| SEC-UNIT-001 | 单元 | AuthApiController | Mock AuthService | login 缺手机号 | 返回 400 `Phone number is required` | `src/test/java/com/petshop/security/SecurityControllersTest.java` | 已通过 |
| SEC-UNIT-002 | 单元 | AuthApiController | Mock AuthService | logout | 返回 success=true | 同上 | 已通过 |
| SEC-UNIT-003 | 单元 | AuthApiController | Mock AuthService 抛异常 | getUserInfo | 返回 401 | 同上 | 已通过 |
| SEC-AUTO-001 | 自动化 | 全部 security 测试 | 后端 8080 运行 | `python3 scripts/run_module.py security` | `tests=92, failures=0, errors=0, skipped=26` | `tests-api/scripts/run_module.py` | 已通过 |

## 已知缺陷与观察（未修复，测试按真实行为断言）

1. **管理员 JWT 无法获取 `/api/auth/userinfo`**：返回 401 `User not found`，说明 admin principal 未映射到用户表。
2. **移动端认证端点未覆盖真实流程**：`/api/mobile/auth/*` 仅 p0p1 冒烟，无登录 E2E。
3. **注册/密码重置未在功能测试中验证**：仅缺参/未登录检查。

已知限制：security 无独立前端页面，E2E N/A；单元测试仅覆盖 `AuthApiController` 3 个方法。
PY