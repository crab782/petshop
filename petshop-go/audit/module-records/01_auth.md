# 模块 01：认证与会话——逐方法源码对照审计

审计对象：Java 源码 `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go 重写 `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`。所有结论均以实际打开源码为准，不采信 README/既有审计报告。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外接口（HTTP 方法 + 完整路径 + 方法名 + 入参 + 返回）

#### `controller/AuthController.java`（视图层，4 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/register/user` | `registerUser` | `@RequestParam String username, email, password, confirmPassword, phone` | `String`（重定向） |
| POST | `/register/merchant` | `registerMerchant` | `@RequestParam String name, contactPerson, phone, email, password, confirmPassword, address` | `String`（重定向） |
| POST | `/login` | `login` | `@RequestParam String email, password, type; HttpSession session` | `String`（重定向） |
| GET | `/logout` | `logout` | `HttpSession session` | `String`（重定向） |

#### `controller/api/AuthApiController.java`（`@RequestMapping("/api/auth")`，12 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/auth/login` | `login` | `@RequestBody LoginRequest request` | `ResponseEntity<ApiResponse<LoginResponse>>` |
| POST | `/api/auth/register` | `register` | `@RequestBody RegisterRequest request` | `ResponseEntity<ApiResponse<LoginResponse>>` |
| POST | `/api/auth/logout` | `logout` | 无 | `ResponseEntity<ApiResponse<Map<String, Boolean>>>` |
| GET | `/api/auth/userinfo` | `getUserInfo` | 无 | `ResponseEntity<ApiResponse<UserDTO>>` |
| PUT | `/api/auth/userinfo` | `updateUserInfo` | `@RequestBody UserDTO userDTO` | `ResponseEntity<ApiResponse<UserDTO>>` |
| PUT | `/api/auth/password` | `changePassword` | `@RequestBody ChangePasswordRequest request` | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| POST | `/api/auth/sendVerifyCode` | `sendVerifyCode` | `@RequestBody SendVerifyCodeRequest request` | `ResponseEntity<ApiResponse<Map<String, Boolean>>>` |
| POST | `/api/auth/resetPassword` | `resetPassword` | `@RequestBody ResetPasswordRequest request` | `ResponseEntity<ApiResponse<Map<String, Boolean>>>` |
| POST | `/api/auth/merchant/login` | `merchantLogin` | `@RequestBody LoginRequest request` | `ResponseEntity<ApiResponse<LoginResponse>>` |
| POST | `/api/auth/admin/login` | `adminLogin` | `@RequestBody LoginRequest request` | `ResponseEntity<ApiResponse<LoginResponse>>` |
| POST | `/api/auth/merchant/register` | `merchantRegister` | `@RequestBody MerchantRegisterRequest request` | `ResponseEntity<ApiResponse<Map<String, String>>>` |
| POST | `/api/auth/admin/register` | `adminRegister` | `@RequestBody AdminRegisterRequest request` | `ResponseEntity<ApiResponse<Map<String, String>>>` |

#### `controller/api/MerchantAuthController.java`（`@RequestMapping("/api/auth/merchant")`，4 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/auth/merchant/staff/login` | `staffLogin` | `@RequestBody MerchantLoginRequest request` | `ResponseEntity<ApiResponse<MerchantLoginResponse>>` |
| POST | `/api/auth/merchant/staff/register` | `staffRegister` | `@RequestBody EmployeeRegisterRequest request` | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| GET | `/api/auth/merchant/userinfo` | `getMerchantUserInfo` | 无 | `ResponseEntity<ApiResponse<MerchantLoginResponse.MerchantUserDTO>>` |
| POST | `/api/auth/merchant/logout` | `logout` | 无 | `ResponseEntity<ApiResponse<Map<String, Boolean>>>` |

#### `controller/mobile/MobileAuthController.java`（`@RequestMapping("/api/mobile/auth")`，8 个端点）
| HTTP | 路径 | 方法名 | 入参 | 返回 |
|---|---|---|---|---|
| POST | `/api/mobile/auth/login` | `login` | `@RequestBody Map<String, String> request`（phone/code/username/password/loginType） | `ResponseEntity<ApiResponse<LoginResponse>>` |
| POST | `/api/mobile/auth/wechat` | `wechatLogin` | `@RequestBody Map<String, String> request`（code） | `ResponseEntity<ApiResponse<LoginResponse>>` |
| POST | `/api/mobile/auth/send-code` | `sendSmsCode` | `@RequestBody Map<String, String> request`（phone） | `ResponseEntity<ApiResponse<Void>>` |
| POST | `/api/mobile/auth/bind-phone` | `bindPhone` | `@RequestBody Map<String, String> request`（phone/code） | `ResponseEntity<ApiResponse<Void>>` |
| POST | `/api/mobile/auth/refresh` | `refreshToken` | `@RequestBody Map<String, String> request`（refreshToken） | `ResponseEntity<ApiResponse<Map<String, Object>>>` |
| POST | `/api/mobile/auth/logout` | `logout` | 无 | `ResponseEntity<ApiResponse<Void>>` |
| GET | `/api/mobile/auth/user-info` | `getUserInfo` | 无（内部调用 `UserService.getCurrentUser()`） | `ResponseEntity<ApiResponse<UserDTO>>` |
| PUT | `/api/mobile/auth/user-info` | `updateUserInfo` | `@RequestBody UserDTO userDTO`（内部调用 `UserService.updateCurrentUser()`） | `ResponseEntity<ApiResponse<UserDTO>>` |

小计：**28 个端点**。

### 1.2 内部业务与安全方法（类名.方法名(参数)->返回）

#### `service/AuthService.java`（21 个 public 方法）
`AuthService.login(LoginRequest)->LoginResponse`；`AuthService.register(RegisterRequest)->LoginResponse`；`AuthService.merchantRegister(MerchantRegisterRequest)->Map<String,String>`；`AuthService.merchantLogin(LoginRequest)->LoginResponse`；`AuthService.adminLogin(LoginRequest)->LoginResponse`；`AuthService.adminRegister(AdminRegisterRequest)->Map<String,String>`；`AuthService.logout()->void`；`AuthService.getCurrentUser()->UserDTO`；`AuthService.updateUserInfo(UserDTO)->UserDTO`；`AuthService.changePassword(ChangePasswordRequest)->Map<String,Object>`；`AuthService.sendVerifyCode(SendVerifyCodeRequest)->void`；`AuthService.resetPassword(ResetPasswordRequest)->void`；`AuthService.merchantLoginWithEmployee(MerchantLoginRequest)->MerchantLoginResponse`；`AuthService.merchantStaffLogin(MerchantLoginRequest)->MerchantLoginResponse`；`AuthService.registerEmployee(EmployeeRegisterRequest)->Map<String,Object>`；`AuthService.getCurrentMerchantUser()->MerchantLoginResponse.MerchantUserDTO`；`AuthService.loginByPhone(String,String)->LoginResponse`；`AuthService.loginByWechat(String)->LoginResponse`；`AuthService.sendSmsCode(String)->void`；`AuthService.bindPhone(String,String)->void`；`AuthService.refreshToken(String)->Map<String,Object>`。另有私有 `generateVerifyCode()`、`convertToDTO(User)`、`getPermissionsByRole(String)`。

#### `service/impl/AuthServiceImpl.java`
**空文件（0 字节，0 行）**，无方法。按 inventory 标记也不存在任何 public 方法。

#### `security/JwtUtils.java`（12 个 public 方法 + 私有 `getSigningKey()`）
`JwtUtils.generateJwtToken(Authentication)->String`；`JwtUtils.generateTokenFromUsername(String)->String`；`JwtUtils.generateTokenFromMerchantUser(String,Integer,String,List<String>)->String`；`JwtUtils.generateTokenFromUser(Integer,String,String)->String`；`JwtUtils.getMerchantIdFromJwtToken(String)->Integer`；`JwtUtils.getUserTypeFromJwtToken(String)->String`；`JwtUtils.getRoleFromJwtToken(String)->String`；`JwtUtils.getPermissionsFromJwtToken(String)->List<String>`；`JwtUtils.getUserNameFromJwtToken(String)->String`；`JwtUtils.validateJwtToken(String)->boolean`；`JwtUtils.generateJwtTokenFromUser(User)->String`；`JwtUtils.refreshJwtToken(String)->String`。

#### `security/JwtService.java`（17 个 public 方法）
`JwtService.generateJwtToken(Authentication)->String`；`JwtService.generateTokenFromUsername(String)->String`；`JwtService.generateTokenFromMerchantUser(String,Integer,String,List<String>)->String`；`JwtService.generateTokenFromUser(Integer,String,String)->String`；`JwtService.generateJwtTokenFromUser(User)->String`；`JwtService.refreshJwtToken(String)->String`；`JwtService.getUsernameFromToken(String)->String`；`JwtService.getMerchantIdFromToken(String)->Integer`；`JwtService.getUserTypeFromToken(String)->String`；`JwtService.getRoleFromToken(String)->String`；`JwtService.getUserIdFromToken(String)->Long`；`JwtService.getPermissionsFromToken(String)->List<String>`；`JwtService.validateToken(String)->boolean`；`JwtService.validateToken(String,String)->boolean`；`JwtService.isTokenExpired(String)->boolean`；`JwtService.getExpiration(String)->Date`；`JwtService.generateTokenWithClaims(String,Map<String,Object>)->String`。

#### `security/JwtTokenProvider.java`（12 个 public 方法）
`JwtTokenProvider.generateToken(String)->String`；`JwtTokenProvider.generateToken(String,Map<String,Object>)->String`；`JwtTokenProvider.extractUsername(String)->String`；`JwtTokenProvider.getUserRoleFromToken(String)->String`；`JwtTokenProvider.getUsernameFromToken(String)->String`；`JwtTokenProvider.extractExpiration(String)->Date`；`JwtTokenProvider.extractClaim(String,Function<Claims,T>)->T`；`JwtTokenProvider.isTokenExpired(String)->Boolean`；`JwtTokenProvider.validateToken(String,String)->Boolean`；`JwtTokenProvider.validateToken(String)->Boolean`；`JwtTokenProvider.getUserIdFromToken(String)->Long`；`JwtTokenProvider.resolveToken()->String`。

#### `security/JwtAuthenticationFilter.java`（4 个方法）
`JwtAuthenticationFilter.doFilterInternal(HttpServletRequest,HttpServletResponse,FilterChain)->void`；`JwtAuthenticationFilter.isWhitelisted(String)->boolean`；`JwtAuthenticationFilter.sendUnauthorizedResponse(HttpServletResponse,String)->void`；`JwtAuthenticationFilter.parseJwt(HttpServletRequest)->String`。

#### `security/UserDetailsServiceImpl.java`（1 个 public 方法）
`UserDetailsServiceImpl.loadUserByUsername(String)->UserDetails`。

#### `security/service/TokenService.java`（6 个 public 方法）
`TokenService.generateToken(Integer,Integer,String,String,List<String>)->String`；`TokenService.validateToken(String)->Map<String,Object>`；`TokenService.getUsernameFromToken(String)->String`；`TokenService.getUserIdFromToken(String)->Integer`；`TokenService.getMerchantIdFromToken(String)->Integer`；`TokenService.isTokenExpired(String)->boolean`。

#### `config/SecurityConfig.java`（6 个 `@Bean` 方法）
`SecurityConfig.authenticationJwtTokenFilter()->JwtAuthenticationFilter`；`SecurityConfig.passwordEncoder()->PasswordEncoder`（BCryptPasswordEncoder）；`SecurityConfig.authenticationProvider()->DaoAuthenticationProvider`；`SecurityConfig.authenticationManager(AuthenticationConfiguration)->AuthenticationManager`；`SecurityConfig.securityFilterChain(HttpSecurity)->SecurityFilterChain`；`SecurityConfig.corsConfigurationSource()->CorsConfigurationSource`。

#### 关联过滤器与入口点（安全链组成部分）
`CustomAuthenticationEntryPoint.commence(HttpServletRequest,HttpServletResponse,AuthenticationException)->void`（`security/CustomAuthenticationEntryPoint.java:21`）；`MerchantPermissionFilter.doFilterInternal(...)`、`shouldSkip(String)`、`extractJwtFromRequest(HttpServletRequest)`、`buildUserDetailsFromClaims(Map<String,Object>)`、`shouldNotFilter(HttpServletRequest)`（`security/MerchantPermissionFilter.java:48,100,108,126,146`）。

**Java 方法总数：28（端点）+ 21 + 0 + 12 + 17 + 12 + 4 + 1 + 6 + 6 + 1 + 5 = 113。**

---

## 2. 对应 Go 实现

Go 路由见 `internal/api/router.go:80-131`（28 条 authHandler 路由）。

| Java 方法 | Go handler / service / repository 函数 |
|---|---|
| `AuthController.registerUser` | `internal/api/handler/auth_handler.go:484 LegacyRegisterUser` → 硬编码 500 |
| `AuthController.registerMerchant` | `auth_handler.go:488 LegacyRegisterMerchant` → 硬编码 500（router.go:110-113） |
| `AuthController.login` | `auth_handler.go:492 LegacyLogin` → 硬编码 500 |
| `AuthController.logout` | `auth_handler.go:496 LegacyLogout` → 硬编码 500 |
| `AuthApiController.login` / `AuthService.login` | `auth_handler.go:41 Login` → `internal/service/auth_service.go:127 Login` → `internal/repository/auth_repository.go:57 FindUserByPhone` |
| `AuthApiController.register` / `AuthService.register` | `auth_handler.go:55 Register` → `auth_service.go:88 Register` → `auth_repository.go:73 UserPhoneExistsExcept`, `:85 CreateUser` |
| `AuthApiController.logout` / `AuthService.logout` | `auth_handler.go:77 Logout` → `auth_service.go:151 Logout`（仅 `{"success":true}`） |
| `AuthApiController.getUserInfo` / `AuthService.getCurrentUser` | `auth_handler.go:82 GetUserInfo` → `auth_service.go:155 GetCurrentUser` |
| `AuthApiController.updateUserInfo` / `AuthService.updateUserInfo` | `auth_handler.go:96 UpdateUserInfo` → `auth_service.go:166 UpdateUserInfo` → `auth_repository.go:89 UpdateUser` |
| `AuthApiController.changePassword` / `AuthService.changePassword` | `auth_handler.go:114 ChangePassword` → `auth_service.go:203 ChangePassword` |
| `AuthApiController.sendVerifyCode` / `AuthService.sendVerifyCode` | `auth_handler.go:145 SendVerifyCode` → `auth_service.go:230 SendVerifyCode`（内存 map `verifyCodes`） |
| `AuthApiController.resetPassword` / `AuthService.resetPassword` | `auth_handler.go:162 ResetPassword` → `auth_service.go:245 ResetPassword` → `auth_repository.go:61 FindUserByEmail`, `:89 UpdateUser` |
| `AuthApiController.merchantLogin` / `AuthService.merchantLogin` | `auth_handler.go:187 MerchantLogin` → `auth_service.go:313 MerchantLogin` → `auth_repository.go:93 FindMerchantByPhone`, `:97 FindMerchantByEmail` |
| `AuthApiController.adminLogin` / `AuthService.adminLogin` | `auth_handler.go:231 AdminLogin` → `auth_service.go:387 AdminLogin` → `auth_repository.go:109 FindAdminByUsername` |
| `AuthApiController.merchantRegister` / `AuthService.merchantRegister` | `auth_handler.go:209 MerchantRegister` → `auth_service.go:352 MerchantRegister` → `auth_repository.go:105 CreateMerchant` |
| `AuthApiController.adminRegister` / `AuthService.adminRegister` | `auth_handler.go:253 AdminRegister` → `auth_service.go:414 AdminRegister` → `auth_repository.go:117 CreateAdmin` |
| `MerchantAuthController.staffLogin` / `AuthService.merchantStaffLogin` | `auth_handler.go:271 StaffLogin` → `auth_service.go:445 StaffLogin` → `auth_repository.go:121 FindMerchantUserByPhone`, `:125 FindMerchantUserByEmail`, `:101 FindMerchantByID` |
| `MerchantAuthController.staffRegister` / `AuthService.registerEmployee` | `auth_handler.go:293 StaffRegister` → `auth_service.go:506 StaffRegister` → `auth_repository.go:133 CreateMerchantUser` |
| `MerchantAuthController.getMerchantUserInfo` / `AuthService.getCurrentMerchantUser` | `auth_handler.go:323 MerchantUserInfo` → `auth_service.go:582 GetMerchantUserInfo` |
| `MerchantAuthController.logout` | `auth_handler.go:337 MerchantLogout` → `auth_service.go:599 MerchantLogout` |
| `MobileAuthController.login` / `AuthService.loginByPhone` + `AuthService.login` | `auth_handler.go:343 MobileLogin` → `auth_service.go:605 MobileLogin`（phone/password 分支复用 `Login`） |
| `MobileAuthController.wechatLogin` / `AuthService.loginByWechat` | `auth_handler.go:364 MobileWechatLogin` → `auth_service.go:659 MobileWechatLogin` |
| `MobileAuthController.sendSmsCode` / `AuthService.sendSmsCode` | `auth_handler.go:381 MobileSendCode` → `auth_service.go:692 SendSMSCode` |
| `MobileAuthController.bindPhone` / `AuthService.bindPhone` | `auth_handler.go:401 MobileBindPhone` → `auth_service.go:707 BindPhone` |
| `MobileAuthController.refreshToken` / `AuthService.refreshToken` | `auth_handler.go:431 MobileRefresh` → `auth_service.go:753 RefreshTokenString` |
| `MobileAuthController.logout` | `auth_handler.go:448 MobileLogout` → `auth_service.go:772 MobileLogout` |
| `MobileAuthController.getUserInfo` / `UserService.getCurrentUser` | `auth_handler.go:452 MobileGetUserInfo` → `auth_service.go:155 GetCurrentUser` |
| `MobileAuthController.updateUserInfo` / `UserService.updateCurrentUser` | `auth_handler.go:465 MobileUpdateUserInfo` → `auth_service.go:166 UpdateUserInfo` |
| `AuthService.merchantLoginWithEmployee` | **无**（Java 侧也未被任何 Controller 调用，死代码，见 `AuthService.java:420`） |
| `JwtUtils.*` / `JwtService.*` / `JwtTokenProvider.*` / `TokenService.*` | `internal/security/jwt.go:16 NewManager`、`:21 Generate`、`:35 Parse`（单一 HS256 Manager，取代 Java 4 套 JWT 实现） |
| `JwtAuthenticationFilter` / `UserDetailsServiceImpl` / `SecurityConfig` / `MerchantPermissionFilter` / `CustomAuthenticationEntryPoint` | `internal/api/middleware/auth.go:41 isPublicPath`、`:59 JWTAuth`、`:161 RequireRoles`、`:187 RoleByPath`；`internal/api/router.go:58-64`；`internal/api/middleware/cors.go:12 CORS`；`internal/api/middleware/error.go` |
| （`dto.LoginRequest.Identifier` / `dto.MerchantLoginRequest.Identifier`） | `internal/dto/auth.go:48 Identifier`、`:112 Identifier` |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 用户 API 登录/注册/资料

1. **`POST /api/auth/login`**
   - Java：入参 `LoginRequest.getLoginIdentifier()`（phone 优先，否则 username，见 `AuthApiController.java:27`；`dto/LoginRequest.java`）；校验空 → 400 `"Phone number is required"` / `"Password is required"`（`AuthApiController.java:28-35`）；`AuthService.login()`（`AuthService.java:62-86`）调用 `authenticationManager.authenticate(...)` → `DaoAuthenticationProvider` + `UserDetailsServiceImpl.loadUserByUsername()`（`UserDetailsServiceImpl.java:35-42` 仅按 phone 查 `user`）→ BCrypt 校验（`SecurityConfig.java:53-63`）→ `JwtUtils.generateJwtToken(authentication)`（**仅 sub+iat，无 exp**，`JwtUtils.java:32-39`）→ 按 phone/email 回查 User → `LoginResponse{token,user}`；RuntimeException → 401（`AuthApiController.java:39-41`）；事务 `@Transactional`。
   - Go：`auth_handler.go:41` + `auth_service.go:127-149`；`dto/auth.go:48` `Identifier()` 取 phone > username > loginIdentifier；`auth_service.go:136` 直接 `FindUserByPhone(ctx, identifier)`，`:140` `bcrypt.CompareHashAndPassword`，失败 → `apperr.Unauthorized("Bad credentials")`；`:144` `jwt.Generate(user.Phone, nil)`（**HS256，含 iat+exp=now+86400s**，`jwt.go:21-33`）→ `LoginResponse{Token, User}`；`response.Success(c, "Login successful", resp)`；无 `@Transactional`（单条读+JWT 签发）。
   - 判定：**一致（主要路径）/ 偏差（JWT 有效期、错误传播）**。Go 无 Java `AuthenticationManager`/`SecurityContextHolder` 写入（无状态 JWT 架构等价），但 Java `JwtUtils.generateJwtToken` 不设 exp，Go 强制 24h exp；Go handler `bindJSON` 对非法 JSON 返回 400 `"Invalid request body"`（`auth_handler.go:23-28`），Java 无此显式分支（异常落到 500 `"Login failed: ..."`）。

2. **`POST /api/auth/register`**
   - Java：`AuthApiController.java:50-71` 校验 phone 非空、password 长度 ≥6；`AuthService.java:89-121` 检查 `userRepository.selectCount(phone)` → 400 `"Phone number already registered"`；`username` 为空回退 phone；`email` 为空置 `""`；`passwordEncoder.encode`（BCrypt，`SecurityConfig.java:54`）；`createdAt/updatedAt = LocalDateTime.now()`；`userRepository.insert`；再经 `authenticationManager.authenticate` 签发 JWT；返回 HTTP 201 `ApiResponse.success("Registration successful", LoginResponse)`；`@Transactional`。
   - Go：`auth_handler.go:55-74` 同样校验 phone 与 password≥6，`response.Created` 发 HTTP 201 + envelope code 200 `"Registration successful"`（`pkg/response/response.go:26-28`，与 Java 一致）；`auth_service.go:88-125` 用 `UserPhoneExistsExcept(ctx, phone, 0)` 查重 → 400 `"Phone number already registered"`；`bcrypt.GenerateFromPassword(..., bcrypt.DefaultCost)`（`:103`）；`username` 回退 phone（`:107-110`）；`Email: req.Email`（**未显式置 `""`，零值等价**）；`Status: "active"`（Java `User` 实体注册未设置 status，依赖数据库默认，属于新增行为）；`repo.CreateUser` GORM `Create` 落库（`:116`）；`:120` 直接 `jwt.Generate(user.Phone, nil)` 未再次走认证流程；返回 `LoginResponse{Token, User}`。
   - 判定：**一致**。副作用均为写 `user` 表 + 签发 token；Go `Status:"active"` 为额外默认值；两者均**未校验邮箱唯一性/邮箱格式/手机号格式**。

3. **`GET /api/auth/userinfo` / `PUT /api/auth/userinfo`**
   - Java：`AuthService.getCurrentUser()`（`AuthService.java:251-266`）从 `SecurityContextHolder` 取 `UserDetails.getUsername()`（即 phone），按 phone 查 user，找不到 → `ResourceNotFoundException("User not found")` → 401（`AuthApiController.java:93-95`）；`updateUserInfo()`（`:269-309`）按非空字段部分更新 username/email/phone/avatar，改 phone 时用 `.ne(User::getId, user.getId())` 排重 → 400 `"Phone number already in use"`，`updatedAt` 更新，**未校验 username/email 唯一性**，`updateById` 落库；HTTP 200 `"User info updated successfully"`。
   - Go：`GetUserInfo`（`auth_handler.go:82-93` + `auth_service.go:155-164`）从 JWT `sub` 取 subject → `FindUserByPhone`，找不到 → 401 `"User not found"`；`UpdateUserInfo`（`auth_handler.go:96-111` + `auth_service.go:166-199`）逻辑与 Java 逐字段一致，改 phone 用 `UserPhoneExistsExcept(ctx, req.Phone, user.ID)` → 400 `"Phone number already in use"`，`Save(user)` 落库；消息 `"User info updated successfully"` 一致。
   - 判定：**一致**。偏差：Go 全量 `Save` 会覆盖整行（Java `updateById` 亦更新非空字段，MyBatis-Plus 默认 NOT NULL 策略），且 Go 未做 `@CacheEvict`（Java `UserService.updateCurrentUser` 有 `CacheEvict`，但本端点走 `AuthService.updateUserInfo` 无缓存注解）。

4. **`PUT /api/auth/password`**
   - Java：`AuthApiController.java:119-151` 校验 oldPassword 非空、newPassword≥6（不合法直接 400 且不进入 service）；`AuthService.java:312-348` BCrypt `passwordEncoder.matches` 旧密码错误返回 `{success:false, message:"Old password is incorrect"}`（Controller → 400），新密码 `<6` 返回 `{success:false, message:"New password must be at least 6 characters"}`（400），成功 `encode` + `updateById` → `{success:true, message:"Password changed successfully"}`（200）。
   - Go：`auth_handler.go:114-142` + `auth_service.go:203-228`；`bcrypt.CompareHashAndPassword`（`:211`）失败返回 map `success:false, message:"Old password is incorrect"`，handler `:140-141` 发 400；长度校验在 handler（`:127-130`）与 service（`:214-216`）双重执行；成功 bcrypt + `UpdateUser` 落库 + 200 `"Password changed successfully"`。
   - 判定：**一致**。

5. **邮箱验证码与重置密码（`sendVerifyCode` / `resetPassword`）**
   - Java：`AuthService.java:350-360` 内存 `HashMap verifyCodeStore/verifyCodeExpiry`，TTL 5min（`VERIFY_CODE_EXPIRY_MS = 5*60*1000`，`:57-59`），`Random.nextInt(900000)+100000` 6 位码，`System.out.println` 打印明文验证码（`:359`）；`resetPassword`（`:363-400`）校验 email/code/password≥6 → 比对码（`"Invalid verification code"`）→ 过期（`"Verification code has expired"`，并移除）→ 按 email 查 user（无则 `ResourceNotFoundException("User not found")`）→ BCrypt 重置 + 清除验证码。
   - Go：`auth_service.go:230-243` 内存 `verifyCodes map[string]verifyCodeEntry` + `sync.Mutex`，TTL `verifyCodeTTL = 5*time.Minute`（`:23`），`crypto/rand` 6 位码（`:293-311`），`slogger.Info("verification code generated", "email", req.Email)`（`:241`，**未打印验证码明文**）；`ResetPassword`（`:245-289`）校验顺序与报错文案完全一致（`"Invalid verification code"` / `"Verification code has expired"` / `"User not found"`），按 email 查用户 + BCrypt + 删除验证码。
   - 判定：**一致（内存存储、TTL、文案）/ 偏差（不输出明文验证码，邮件/短信实际发送两侧均为空）**。

### 3.2 商家与管理员

6. **`POST /api/auth/merchant/login`**
   - Java：Controller `AuthApiController.java:209-230` 校验 identifier/password 非空；`AuthService.java:151-187` 经 authenticationManager（`UserDetailsServiceImpl.java:44-54` 先 phone 后 email 查 merchant）→ BCrypt → `merchantRepository.selectByPhone/selectByEmail` → `"approved".equals(status)` 否则 401 `"Merchant account is not approved. Current status: " + status` → `UserDTO{role:"merchant", avatar:logo}` + JWT。
   - Go：`auth_handler.go:187-206` + `auth_service.go:313-350`；`FindMerchantByPhone` 失败再 `FindMerchantByEmail`（`:322-331`）→ `bcrypt.CompareHashAndPassword`（`:332`），失败 401 `"Bad credentials"` → status `"approved"` 检查（`:335-337`）文案完全一致 → `jwt.Generate(merchant.Phone, nil)` → `UserDTO{role:"merchant", avatar:merchant.Logo}`。
   - 判定：**一致**。偏差：Go `jwt.Generate` 未附加 `merchantId/role/userType/permissions` claims（Java `merchantLogin` 也是通过 `JwtUtils.generateJwtToken` 只带 sub，故一致），因此商家主页 token 依赖 `JWTAuth` 查库解析身份（`middleware/auth.go:125-135`）。

7. **`POST /api/auth/merchant/register`**
   - Java：`AuthApiController.java:259-280` 校验 phone 非空、password≥6；`AuthService.java:124-148` 手机号查重（`"Phone number already registered"`）；name 为空默认 `"商家"+phone`；email/contact_person/logo/address 为空置 `""`；BCrypt；`status="pending"`；insert；返回 `{"message":"Merchant registration successful. Please wait for admin approval."}`，HTTP 201。
   - Go：`auth_handler.go:209-228` + `auth_service.go:352-385`；`FindMerchantByPhone` 查重（`:359-365`）；name 回退 `"商家"+req.Phone`（`:371-374`）；contactPerson 直接透传（DTO `json:"contact_person"`，`dto/auth.go:92`，零值为 `""`）；BCrypt；`Status:"pending"`；`CreateMerchant` 落库；返回同文案 map + HTTP 201 `"Merchant registration successful"`。
   - 判定：**一致**。

8. **`POST /api/auth/admin/login` / `/api/auth/admin/register`**
   - Java：`AuthApiController.java:234-255,284-301` + `AuthService.java:190-216,219-245`；管理员登录经 authenticationManager → `UserDetailsServiceImpl.java:56-63` 按 username 查 admin；注册 username 为空回退 phone，均空 → `"Username or phone is required"`，重复 → `"Username already exists"`；BCrypt；insert；返回 `{"message":"Admin registration successful"}`（201）。
   - Go：`auth_handler.go:231-268` + `auth_service.go:387-443`；`FindAdminByUsername` + bcrypt（`:396-402`）；注册回退 username=phone、查重、BCrypt、`CreateAdmin` 落库、同文案。
   - 判定：**一致**。

9. **`POST /api/auth/merchant/staff/login`**
   - Java：`MerchantAuthController.java:32-57` 校验 loginIdentifier/password 非空（400 `"手机号不能为空"`/`"密码不能为空"`）；`AuthService.merchantStaffLogin`（`:542-604`）`selectByPhoneWithMerchant(phone)`，无则 `ResourceNotFoundException("员工账号不存在")` → 401；`"active"` 检查 → 400 `"账号已被禁用"`（Controller 捕获 RuntimeException → 401）；BCrypt → `"密码错误"`；`merchantRepository.selectById` → `"商家不存在"`；`"approved"` → `"商家账号未审核通过"`；`getPermissionsByRole`；`jwtUtils.generateTokenFromMerchantUser(username?:phone, merchantId, role, permissions)`；返回 `MerchantLoginResponse{token,user,merchantId,merchantName,role,permissions}`。
   - Go：`auth_handler.go:271-290` + `auth_service.go:445-504`；**额外**支持 identifier 含 `@` 时按邮箱查员工（`:458-464`，对应 `AuthService.merchantLoginWithEmployee` 的行为而非 `merchantStaffLogin`，属于合并增强）；状态/密码/商家审核检查文案完全一致（`"员工账号不存在"`、`"账号已被禁用"`、`"密码错误"`、`"商家不存在"`、`"商家账号未审核通过"`）；`PermissionsByRole`（`auth_service.go:72-86`）与 Java `getPermissionsByRole`（`AuthService.java:698-717`）10/7/6 条权限逐项一致；JWT claims 含 `merchantId/role/userType:"merchant"/permissions`（`:490-495`），对应 Java `JwtUtils.generateTokenFromMerchantUser`（`JwtUtils.java:49-61`）。
   - 判定：**一致 / 偏差（Go 支持邮箱查员工，Java `merchantStaffLogin` 仅 phone；Go 对商家未审核文案少 `，当前状态：xxx`，此处与 Java `merchantStaffLogin` 一致）**。

10. **`POST /api/auth/merchant/staff/register`**
    - Java：`MerchantAuthController.java:62-95` 校验 merchantId 非空、phone 非空、password≥6（`"密码长度至少 6 位"`）、两次密码一致；`AuthService.registerEmployee`（`:607-669`）手机号正则 `^1[3-9]\d{9}$`（`"手机号格式不正确"`）、邮箱非空与正则 `^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$`（`"邮箱不能为空"`/`"邮箱格式不正确"`）、手机号/邮箱唯一性（`"手机号已被使用"`/`"邮箱已被使用"`）、商家存在与 approved（`"商家不存在"`/`"商家账号未审核通过"`）、BCrypt、role 默认 `"staff"`、status `"active"`、insert、返回 `{id,username,phone,email,role}`，HTTP 201 `"员工账号注册成功"`。
    - Go：`auth_handler.go:293-320` + `auth_service.go:506-580`；**逐条一致**：`phonePattern`（`:26`）、`emailPattern`（`:27`）、全部中文错误文案、查重、商家审核、role 默认 `"staff"`、BCrypt、`CreateMerchantUser` 落库，返回同 5 字段 map + 201。
    - 判定：**一致**。

11. **`/api/auth/merchant/userinfo` 与 `/api/auth/merchant/logout`**
    - Java：`AuthService.getCurrentMerchantUser()`（`AuthService.java:671-696`）按 `userDetails.getUsername()` → `selectByPhoneWithMerchant(phone)`，空 → `ResourceNotFoundException("用户不存在")`；Controller 401/200；`logout()`（`MerchantAuthController.java:116-127`）调 `AuthService.logout()` 清 `SecurityContextHolder` → `{"success":true}`（200 `"退出登录成功"`）。
    - Go：`auth_handler.go:323-339` + `auth_service.go:582-601`；`GetMerchantUserInfo` 先按 phone 后按 username 查（`:583-592`），空 → 401 `"用户不存在"`；返回 `merchantUserToDTO`（包含 `avatar/status/realName`）；`MerchantLogout` 仅返回 `{"success":true}`（**不做 token 黑名单**，与 Java `SecurityContextHolder.clearContext()` 等价：均无服务端吊销）。
    - 判定：**一致（含 logout 无服务端吊销的语义）**。

### 3.3 移动端认证

12. **`POST /api/mobile/auth/login`**
    - Java：`MobileAuthController.java:29-73` 解析 loginType：phone → 校验 phone/code 非空（400 `"手机号不能为空"`/`"验证码不能为空"`）→ `AuthService.loginByPhone`（`:720-754`：验证码比对 `"验证码错误"`、过期 `"验证码已过期"` 且删除、用户不存在则 insert 空密码用户 + username=phone、token=`generateJwtTokenFromUser`）；password → 校验 username/password 非空 → `AuthService.login`；其他 → 400 `"不支持的登录方式"`；RuntimeException 401，Exception 500 `"登录失败: ..."`。
    - Go：`auth_handler.go:343-362` 用 `map[string]string` 读 body → `auth_service.go:605-657 MobileLogin`；phone 分支校验与验证码错误统一返回 `"验证码错误"`（`:617-619`，**未区分 `"验证码已过期"` 文案，也未删除过期条目**），新用户 insert `Password:""`、`Status:"active"`；JWT `sub=user.Phone` + claims `userId/userType:"user"/role:"user"`（`:637`）；成功删除验证码（`:641-643`）；password 分支直接调 `Login`（`:652-653`）；default → `"不支持的登录方式"`；handler 将所有 service 错误统一 401（`:358`，Java 400→401 亦因 catch RuntimeException 返回 401，一致）。
    - 判定：**一致 / 偏差（过期验证码文案由 `"验证码已过期"` 变为 `"验证码错误"`；过期条目未清理；Go 不删除 password 分支相关状态，无状态）**。

13. **`POST /api/mobile/auth/wechat`**
    - Java：`MobileAuthController.java:77-93` 校验 code 非空（400 `"微信授权码不能为空"`）→ `AuthService.loginByWechat`（`:757-787`）：`openId = "wechat_openid_" + code`，按 `wechatOpenId` 查 user，无则 `username="wx_"+System.currentTimeMillis()`、`email=username+"@wechat.local"`、`phone="wx"+ts`、`password=""`，insert，签发 `generateJwtTokenFromUser`；异常 401/500。
    - Go：`auth_handler.go:364-379` + `auth_service.go:659-690`；`openID := "wechat_openid_" + code`、时间戳 `s.now().UnixNano()`（**纳秒而非毫秒**）、其余字段与文案完全一致；handler 错误统一 400（Java 401/500，偏差）。
    - 判定：**一致 / 偏差（时间戳量级、错误状态码）**。伪开放 ID 逻辑两侧均**未调用微信 API，属于模拟实现**。

14. **`POST /api/mobile/auth/send-code` / `bind-phone`**
    - Java：`MobileAuthController.java:97-132` + `AuthService.sendSmsCode`（`:789-797` 内存 Map + 5min + `System.out.println` 明文）；`bindPhone`（`:800-844`）校验验证码/过期、从 `SecurityContextHolder` 取当前用户名（按 phone 再 email 查用户）、检查目标手机号是否已被其他 username 绑定（`"手机号已被其他账号绑定"`）、更新 phone + updatedAt、删验证码。
    - Go：`auth_handler.go:381-429` + `auth_service.go:692-751`；`SendSMSCode` 内存 `verifyCodes` + `slog.Info` 不打印明文；`BindPhone` 校验 code/过期（统一 `"验证码错误"`，未清理过期项）、subject 按 phone/email 查用户、查目标手机号占用 `existing.ID != user.ID` → `"手机号已被其他账号绑定"`、更新落库、删验证码；handler 对 bind 失败统一 500 `"绑定手机号失败: "+err`（与 Java `MobileAuthController.java:129-130` 一致）。
    - 判定：**一致 / 偏差（过期文案与明文日志）**。

15. **`POST /api/mobile/auth/refresh` / `logout` / `GET|PUT /api/mobile/auth/user-info`**
    - Java：`MobileAuthController.refreshToken`（`:136-149`）空 → 400 `"刷新令牌不能为空"`，异常 → 401 `"刷新令牌失败: ..."`；`AuthService.refreshToken`（`:846-855`）调 `JwtUtils.refreshJwtToken`（`JwtUtils.java:150-173`）解析旧 token 取 subject 重签发（带 exp）→ `{token, refreshToken:原token}`；`logout` → `authService.logout()` → `"退出成功"`；`getUserInfo`/`updateUserInfo` 分别委托 `UserService.getCurrentUser()`（`UserService.java:190-225`，按 phone→email→username 三级回查）与 `UserService.updateCurrentUser()`（`:229-303`，**额外**校验 username/email 唯一性 `"用户名已被使用"`/`"邮箱已被使用"` + `@CacheEvict`）。
    - Go：`auth_handler.go:431-480` + `auth_service.go:753-774`；`RefreshTokenString`：`jwt.Parse` 失败/空 sub → 401 `"刷新令牌失败"`（空 token 400 `"刷新令牌不能为空"`），`jwt.Generate(sub, nil)` 重签发，返回 `{token,refreshToken}`；`MobileLogout` 复用 `Logout()`；`MobileGetUserInfo` 与 `MobileUpdateUserInfo` 复用 `AuthService.GetCurrentUser`/`UpdateUserInfo`（**仅按 phone 查，不按 email/username 回查；不校验 username/email 唯一性；无缓存淘汰**），错误统一 500 `"获取用户信息失败: ..."` / `"更新用户信息失败: ..."`（与 Java 一致）。
    - 判定：**部分一致（刷新/登出一致；user-info 回查与唯一性校验缺失）**。

### 3.4 JWT 与安全链

16. **`JwtUtils` / `JwtService` / `JwtTokenProvider` / `TokenService` → `internal/security/jwt.go`**
    - Java 4 套并存：`JwtUtils` 与 `JwtService` 默认密钥 `petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits`（`JwtUtils.java:21`、`JwtService.java:25`），HS256，`jwt.expiration` 默认 `86400000` ms；`JwtTokenProvider` 默认密钥 `defaultSecretKeyForDevelopmentOnlyPleaseReplaceInProduction`（`JwtTokenProvider.java:17`）；`TokenService` 默认密钥 `PetShopSecretKey2024VeryLongSecretKeyForHS512` 且用 **HS512**（`TokenService.java:26,52`）。`JwtUtils.generateJwtToken(Authentication)`（`JwtUtils.java:32-39`）**不设 exp**；`JwtUtils.generateTokenFromMerchantUser`/`generateTokenFromUser` 设 merchantId、role、userType、permissions、userId claims；`TokenService.generateToken`（`:35-54`）写 `username` claim 与 HS512，供 `MerchantPermissionFilter` 使用。
    - Go：`internal/security/jwt.go:11-53` 单一 `Manager`，HS256，`Generate(subject, claims)` 写 `sub/iat/exp`（`m.ttl`），`Parse` 拒绝非 HS256（`:40-42`）；`config.yaml:23` secret 为空，`config.go:102-104` 强制要求 `PETSHOP_JWT_SECRET` 否则启动失败；`config.yaml:24` expiration=86400 秒（=24h，与 Java 86400000 ms 等价）。
    - 判定：**部分一致 / P0 偏差（Java 多套密钥与 HS512 token 无法被 Go 解析；Java 部分 token 无 exp，Go 强制 exp；若 Java 部署仍用默认密钥而 Go 配其他密钥，跨系统 token 不互通）**。

17. **`JwtAuthenticationFilter` / `UserDetailsServiceImpl` / `SecurityConfig` / `MerchantPermissionFilter` → `middleware/auth.go` + `router.go`**
    - Java：`JwtAuthenticationFilter.java:30-39` 白名单 8 项（`/api/auth/login` 等）；无 token 时放行由 Security 规则判断（`:53-57`）；有 token 时 `jwtUtils.validateJwtToken` → `loadUserByUsername` → 写 `SecurityContextHolder`；`SecurityConfig.java:79-101` permitAll 含 `/`、`/login.html`、`/register/user`、`/register/merchant`、`/api/auth/login/register/logout/sendVerifyCode/resetPassword`、`/api/auth/merchant/login|register`、`/api/auth/admin/login|register`、`/api/public/**`、`/api/services/**`、`/api/products/**`、`/api/merchants/**`、`/api/search/**`、`/user/**`、`/merchant/**`、`/admin/**`、`/uploads/**`、`/actuator/health|info`；其余 authenticated；`MerchantPermissionFilter.java:37-45,108-121` 支持 `Authorization: Bearer` **或** `?token=` 参数，解析 HS512 claims 写 `MerchantUserDetails`；`CustomAuthenticationEntryPoint.java:21-28` 401 `"Unauthorized: "+message`；BCrypt 密码编码器（`SecurityConfig.java:53-55`）；CORS `allowedOriginPatterns` 默认 `*`、`allowCredentials=true`、`exposedHeaders=Authorization`、`maxAge=3600`（`:114-132`）。
    - Go：`router.go:58-64` 全局挂 Recovery/ErrorHandler/CORS/RequestLogger/RequestID/`JWTAuth`/`RoleByPath`；`middleware/auth.go:41-54 isPublicPath` 仅列 `/ping`、`/healthz`、`/readyz`、`/register/user`、`/register/merchant`、`/login`、`/logout`、`/api/auth/*`（10 条）、`/api/mobile/auth/refresh`、`/uploads`；`JWTAuth`（`:59-146`）严格以 `Bearer ` 开头（`:65-70`，无 `?token=`），解析后先判断 `userType=="merchant"` claims 并回查 DB 确认 merchant 存在且 `approved`（`:86-117`），再按 phone→merchant phone→merchant email→admin username 回查库（`:119-141`），均失败 401 `"Unauthorized"`；`RoleByPath`（`:187-227`）`/api/admin` 要 admin、`/api/merchant` 要 merchant/admin、`/api/user` 要 user/merchant/admin；`CORS`（`middleware/cors.go:12-46`）不要用 `CORS_ALLOWED_ORIGINS` 或 release 模式才限制 origin，debug 模式 `Access-Control-Allow-Origin: *` 且**不发送** `Access-Control-Allow-Credentials`，也不暴露 `Authorization` header、无 maxAge。
    - 判定：**偏差（公开路径白名单大幅收窄，见第 4/7 节；CORS 凭据/暴露头/白名单语义不同；无 `?token=` 兼容；错误文案 `"Unauthorized"` 无冒号明细）**。

---

## 4. Java 有、Go 无的功能清单

| Java 功能 | Java 文件路径:行号 | Go 现状 |
|---|---|---|
| 视图层表单注册/登录（密码确认、邮箱唯一、重定向带 URL 编码错误、HttpSession 写 `user/merchant/admin` + `role`） | `controller/AuthController.java:28-99` | 无：4 个 Legacy handler 直接返回 500 |
| `AuthService.merchantLoginWithEmployee`（店主+员工统一登录，403/404 细分错误文案，role=owner 权限 `["merchant.all"]`） | `service/AuthService.java:420-539` | 无独立函数；其邮箱查员工分支被部分合并进 `StaffLogin`（`auth_service.go:458-464`），店主 branch 无对应 |
| `UserService.getCurrentUser` / `updateCurrentUser` 的 email→username 三级回查与 username/email 唯一性校验 | `service/UserService.java:190-303` | 无：`MobileGetUserInfo`/`MobileUpdateUserInfo` 复用 `AuthService` 仅按 phone 查、仅 phone 排重 |
| Java 4 套 JWT 工具（`JwtService` 17 方法、`JwtTokenProvider` 12 方法、`TokenService` 6 方法、`JwtUtils` 12 方法）的细粒度 claim 解析/刷新/HS512 签发 | `security/JwtService.java`、`security/JwtTokenProvider.java`、`security/service/TokenService.java`、`security/JwtUtils.java` | 无：`security/jwt.go` 仅 `Generate`/`Parse` 2 个核心方法 + `NewManager` |
| `MerchantPermissionFilter` 的 query 参数 `token` 提取与 `MerchantUserDetails` 构造 | `security/MerchantPermissionFilter.java:108-143` | 无 |
| `CustomAuthenticationEntryPoint` 的带异常明细 401 响应 | `security/CustomAuthenticationEntryPoint.java:21-28` | 无：统一 `"Unauthorized"`（`middleware/auth.go:67,74,81,102,143`） |
| `JwtAuthenticationFilter.sendUnauthorizedResponse`（未调用但存在）及白名单 `/api/public/`、`/actuator/`、`/swagger-ui/`、`/v3/api-docs/` | `security/JwtAuthenticationFilter.java:30-39,87-94` | 无 |
| `SecurityConfig` permitAll 的公开浏览路径：`/api/services/**`, `/api/products/**`, `/api/merchants/**`, `/api/search/**`, `/user/**`, `/merchant/**`, `/admin/**`, 静态 html, `/actuator/health|info` | `config/SecurityConfig.java:80-99` | 无：`middleware/auth.go:41-54 isPublicPath` 未包含，均要求 Bearer token |
| `SecurityConfig` CORS 暴露 `Authorization` 响应头、`allowCredentials=true`、`maxAge=3600`、可配置 `cors.allowed-origin-patterns` | `config/SecurityConfig.java:44-45,114-132` | 无等价实现（`middleware/cors.go` 见 3.4） |
| 验证码过期区分文案 `"验证码已过期"` 与过期条目清理 | `service/AuthService.java:730-734,810-814,383-387` | 无（`auth_service.go:617,717` 统一 `"验证码错误"`，未清理过期条目） |
| `service/impl/AuthServiceImpl.java` | `service/impl/AuthServiceImpl.java`（空文件） | 无需迁移（Java 侧为空） |

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 文件:行号 | 路由 | 具体返回内容 |
|---|---|---|
| `internal/api/handler/auth_handler.go:484-486` | `POST /register/user`（`router.go:110`） | `response.Error(c, 500, 500, "Internal Server Error")` → HTTP 500 `{"code":500,"message":"Internal Server Error","data":null,"success":false}` |
| `auth_handler.go:488-490` | `POST /register/merchant`（`router.go:111`） | 同上 `"Internal Server Error"` |
| `auth_handler.go:492-494` | `POST /login`（`router.go:112`） | 同上 `"Internal Server Error"` |
| `auth_handler.go:496-498` | `GET /logout`（`router.go:113`） | 同上 `"Internal Server Error"` |
| `internal/service/auth_service.go:151-153` | `/api/auth/logout` | `return map[string]bool{"success": true}`：无 token 黑名单/会话失效（Java 亦仅清 SecurityContext，属于等价的无状态语义，但如要求主动吊销则为空实现） |
| `auth_service.go:599-601` | `/api/auth/merchant/logout` | 同上 `{"success": true}` |
| `auth_service.go:772-774` | `/api/mobile/auth/logout` | 调用 `s.Logout()`，同上 |
| `auth_service.go:230-243`、`:692-705` | 发送邮箱/短信验证码 | 仅写内存 map + `slog.Info`，**无真实邮件/短信发送**；Java 侧也仅 `System.out.println` 明文（`AuthService.java:359,796`） |
| `auth_service.go:659-690` | `/api/mobile/auth/wechat` | `openID := "wechat_openid_" + code`（`:663`），**未调用微信接口**，伪造 openID |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

- `service/impl/AuthServiceImpl.java`：**0 字节空文件**（Java 侧空壳实现，实际逻辑在 `service/AuthService.java`）。
- `internal/security/jwt.go:16-18`：默认空密钥来自 `config.yaml:23`；`config.go:102-104` 强制报错 `"jwt secret is required"`，生产未注入 `PETSHOP_JWT_SECRET` 无法启动。
- `internal/service/auth_service.go:23`：`verifyCodeTTL = 5 * time.Minute` 硬编码；内存 `verifyCodes`（`:41`）进程重启即丢失、多实例不共享（Java 内存 HashMap 有相同问题，`AuthService.java:57-59`）。
- `auth_service.go:663`：`openID := "wechat_openid_" + code` 硬编码伪 openID；`:670-674` `"wx_"+UnixNano()`、`"wx"+UnixNano()`、`"@wechat.local"` 模拟微信账号。
- `auth_service.go:769`：`RefreshTokenString` 返回 `"refreshToken": refreshToken`（原 token 原样回传，无刷新令牌轮换/撤销）；Java `AuthService.refreshToken` 同样行为（`AuthService.java:852`）。
- `auth_service.go:140,332,400,471`：`"Bad credentials"` 等英文硬编码文案与 Java 一致；`auth_handler.go:277,299,303,307,311,358,391,395,416,425,442,459,476` 硬编码中文/英文文案。
- `auth_handler.go:482-498`：注释 `// ---- Legacy view endpoints (security module) returning 500 ----`，4 个函数体只有一行 500 返回。
- `internal/dto/auth.go:38-56`：DTO 注释声明「mirrors Java dto.LoginRequest」，实际新增了 `loginIdentifier` 字段（Java `LoginRequest` 只有 `username/phone/password/role` + `getLoginIdentifier()` 计算 getter）；`dto.MerchantLoginRequest` 也新增 `loginIdentifier` 字段，而 Java `MerchantLoginRequest` 的 `getLoginIdentifier()` 对应 phone/username。
- `internal/api/middleware/auth.go:182-183`：`var _ = jwt.MapClaims{}` 仅用于消除未使用 import 的占位代码；`:200-205` 注释承认 "public auth endpoints are not protected by this middleware in practice, but keep them allowed just in case"。
- `internal/api/router.go:207-208`、`:413-414`：`RequireRoles("admin")` 连续重复注册两次；`router.go:63` 与 `:97,:120,:135,:153,:205,:335,...` 反复重复挂载 `JWTAuth`/`RoleByPath`。
- `cmd/server/main.go:123-125`：`bus := event.NewBus(); bus.Subscribe("order.completed", ...)`，但**没有任何 `bus.Publish` 调用**（`internal/event/bus.go:27` 定义了 Publish 但全项目未调用），支付成功/用户注册事件链断裂。

---

## 7. Java 特殊业务判断、默认值、边界条件迁移核对

| Java 条件/默认值 | Java 证据 | Go 现状 |
|---|---|---|
| 密码最小长度 6（register / changePassword / resetPassword / merchantRegister / adminRegister / staffRegister） | `AuthApiController.java:56,128,188,265,286`；`MerchantAuthController.java:74`；`AuthService.java:333,372` | 已迁移：`auth_handler.go:64,127,175,218,258,306`；`auth_service.go:92,214,252,356,415,513` |
| 两次密码一致（视图层 registerUser/registerMerchant、staffRegister） | `AuthController.java:30,48`；`MerchantAuthController.java:78` | staffRegister 已迁移（`auth_handler.go:310`、`auth_service.go:516`）；视图层无（Legacy 500） |
| 手机号格式 `^1[3-9]\d{9}$`、邮箱格式 `^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$` | `AuthService.java:614,622` | 已迁移：`auth_service.go:26-27,519-527`，文案逐字一致 |
| 手机号唯一性（注册/改资料/员工注册）、排重排除自身 ID | `AuthService.java:94-98,291-298,626-629,824-827` | 已迁移：`auth_service.go:95-101,182-188,529-535,735-741`；`auth_repository.go:73-83 UserPhoneExistsExcept` |
| 邮箱唯一性 | `AuthController.java:33,51`（视图层）；`UserService.java:59-65,266-274`（移动端 `updateCurrentUser`） | **未迁移**：`auth_service.go:88 Register`、`auth_service.go:166 UpdateUserInfo` 均不查邮箱唯一性；视图层 500 |
| 用户名唯一性 | `UserService.java:53-57,256-263` | **未迁移**：`auth_service.go:166 UpdateUserInfo` 不校验 username 唯一性 |
| 商家状态 `approved` 才允许登录/注册员工；员工状态 `active` | `AuthService.java:170,436,452,499,555,568,641` | 已迁移：`auth_service.go:335,468,481,551,568,481(StaffRegister)` |
| 商家不存在默认名 `"商家"+phone`、用户默认用户名=phone、员工默认角色 `"staff"`、商家注册默认状态 `"pending"` | `AuthService.java:101,132,139,651` | 已迁移：`auth_service.go:107-110,371-379,559-566`；且用户注册额外默认 `Status:"active"`（`:114`） |
| 验证码 TTL 5 分钟、6 位数字、一次性删除、过期区分文案 | `AuthService.java:57-59,379-387,402-406,723-734,803-814` | TTL/6 位/一次性已迁移（`auth_service.go:23,238-240,293-311,641-643,747-749`）；**过期文案未区分**，过期条目未清理（`:617-619,717-719`） |
| `LoginRequest.getLoginIdentifier()` = phone 优先否则 username | `AuthApiController.java:27`；`dto/LoginRequest.java` | 已迁移但扩宽：`dto/auth.go:48-56` 还接受 `loginIdentifier` 字段 |
| JWT 有效期与算法 | `JwtUtils.java:21-25`（默认 86400000 ms，部分 token 无 exp）；`TokenService.java:52`（HS512） | 统一 HS256 + 24h exp（`jwt.go:21-33`；`config.yaml:24`），**不兼容 Java HS512 token 与无 exp token** |
| 公开路径 permitAll | `SecurityConfig.java:80-99`；`JwtAuthenticationFilter.java:30-39` | **未迁移完整**：`middleware/auth.go:41-54` 缺失 `/api/public/**`、`/api/services/**`、`/api/products/**`、`/api/merchants/**`、`/api/search/**`、`/user/**`、`/merchant/**`、`/admin/**`、静态页、`/actuator/health\|info`、`/swagger-ui/**`、`/v3/api-docs/**` |
| BCrypt 密码哈希与校验 | `SecurityConfig.java:53-55`；`AuthService.java:103,326,340` | 已迁移：`golang.org/x/crypto/bcrypt` `DefaultCost` + `CompareHashAndPassword`，多处（`auth_service.go:103,140,211,218,276,332,367,400,433,471,555,471`） |
| `token` query 参数兼容 | `MerchantPermissionFilter.java:115-118` | **未迁移**：`middleware/auth.go:65-71` 仅 Bearer header |
| 事务边界 | `@Transactional`（`AuthService.java` 多个写方法） | **无显式事务**：`AuthService` 每个写操作为单条 GORM `Create`/`Save`；无多表事务需求（注册/改密只写单表），但 `ResetPassword` 更新用户 + 删验证码（内存）无事务一致性问题 |
| 错误码/文案 | `AuthApiController.java` / `MerchantAuthController.java` / `MobileAuthController.java` | 绝大多数逐字一致（`"Phone number is required"`、`"Password must be at least 6 characters"`、`"Phone number already registered"`、`"Merchant account is not approved. Current status: "`、中文文案等）；**不一致处**：`MobileWechatLogin` 异常 Java 401/500 → Go 400（`auth_handler.go:375`）；`MobileLogin` 验证码过期文案；`CustomAuthenticationEntryPoint` 401 明细 |
| 状态码 201 Created | `AuthApiController.java:62,271,292`；`MerchantAuthController.java:84` | 已迁移：`auth_handler.go:73,227,267,319` → `response.Created` 发 HTTP 201 + envelope code 200 |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **合并**：Java `MobileAuthController.getUserInfo`/`updateUserInfo` 原本委托 `UserService.getCurrentUser()`/`updateCurrentUser()`（三级查找 + 唯一性校验 + 缓存淘汰），Go 合并为复用 `AuthService.GetCurrentUser`/`UpdateUserInfo`（`auth_handler.go:457,474`），导致唯一性/回查能力收缩。
2. **合并/增强**：Java `AuthService.merchantLoginWithEmployee`（未接入 Controller）中的「identifier 含 `@` 按邮箱查员工」被合并进 Go `StaffLogin`（`auth_service.go:458-464`）；Java `merchantStaffLogin` 本身只按 phone 查（`AuthService.java:550`）。
3. **拆分与改名**：Java `AuthService.loginByPhone`/`loginByWechat`/`sendSmsCode`/`bindPhone` 在 Go 中拆为 `MobileLogin`(双分支)、`MobileWechatLogin`、`SendSMSCode`、`BindPhone`；Java `AuthService.refreshToken` 在 Go 改名 `RefreshTokenString`。
4. **响应结构变化**：Java `AuthController`（视图层）返回 `String` 重定向；Go `Legacy*` 返回 `ApiResponse` 500 JSON。Java `MerchantAuthController.staffLogin` 成功消息 `"登录成功"` 与 Go 一致；但 Go `MerchantRegister` 的 DTO 使用了 `ContactPerson string json:"contact_person"` 与 Java 字段同名。
5. **身份解析方式改变**：Java 安全链由 `JwtAuthenticationFilter`（查库写 `SecurityContextHolder`）+ `MerchantPermissionFilter`（claims 写 `MerchantUserDetails`）两个过滤器叠加，且后者优先运行（`SecurityConfig.java:103-104`）；Go 合并为单个 `JWTAuth`（`middleware/auth.go:59`），先判 claims `userType=="merchant"` 再查库，随后按 phone/email/username 回查。Java `AuthService` 从 `SecurityContextHolder` 取身份，Go 从 `middleware.GetIdentity(c).Subject` 取（`auth_handler.go:31-38`）。
6. **JWT 签发结构改变**：Java 4 套工具 → Go 1 套 `security.Manager`；Java 管理员/商家普通登录 token 无 `exp`（`JwtUtils.java:32-39`），Go 全部加 `exp`；Java `TokenService` HS512 token 与 Go HS256 不互通。
7. **请求体解析改变**：`auth_handler.go:23-29 bindJSON` 容忍 `io.EOF`（空 body 视为成功绑定零值）并对非空非法 JSON 返回 400 `"Invalid request body"`；Java `@RequestBody` 缺 body/非法 JSON 会触发 `HttpMessageNotReadableException` → 500 包装文案。
8. **公开端点安全语义改变**：Go 全局 `JWTAuth` 对 Java permitAll 的静态资源/商品/服务/搜索等路径全部要求 token（见第 7 节）。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **重复中间件**：`router.go:63` 全局 `JWTAuth` + `RoleByPath` 之后，`auth` protected 组（`:97-98`）、`protectedMobile`（`:120-121`）、以及几乎所有其他 group（`:135-136,153-154,205-206,335-336,350-351,373-374,411-412,451-452,504-505,542-543,630-631,658-659,716-717`）再次重复挂载；`auditg`（`:207-208`）与 `plat`（`:413-414`）还重复挂载 `RequireRoles("admin")` 两次。每次请求重复解析 JWT 与重复查库（claims merchant token 会重复执行 `FindMerchantByID`，`middleware/auth.go:100`）。
- **未接入的事件总线**：`cmd/server/main.go:123-124` 创建 `event.NewBus()` 并 `Subscribe("order.completed", ...)`，全项目 `bus.Publish` 零调用；Java 侧 `PaymentSuccessListener.handlePaymentSuccess`（`orderhub/listener/PaymentSuccessListener.java:33-69`）依赖 `PaymentSuccessEvent` 触发托管冻结，Go 完全断链。
- **同一校验多处实现**：注册/改密的长度校验同时存在于 handler（`auth_handler.go:64,127,175,218,258,306`）与 service（`auth_service.go:92,214,252,356,415,513`）；`StaffRegister` 参数校验在 `auth_handler.go:298-313` 与 `auth_service.go:507-527` 重复两遍。
- **调用链断裂**：`LegacyRegisterUser`/`LegacyRegisterMerchant`/`LegacyLogin`/`LegacyLogout` 已注册路由但没有调用 service/repository；`internal/dto/auth.go` 的 `RegisterRequest.Username`、`LoginRequest.Role`、`AdminRegisterRequest.Email/Phone`、`MerchantRegisterRequest.Username` 等字段虽被定义，但 `auth_service.go` 中**完全未使用**（如 `AdminRegister` 只用 `req.Username`/`req.Password`，忽略 `Email`/`Phone`；`Register` 忽略 `Role`）。
- **未使用的 repository 方法**：`FindUserByID`（`auth_repository.go:69`）、`FindAdminByID`（`:113`）在 `auth_service.go` / `middleware/auth.go` 中均无调用方。
- **重复 JSON 解析**：Handler 调用 `bindJSON` 后 service 又做一轮空值/格式校验，且 handler 已校验过的错误在 service 再次返回（例如 `ChangePassword` 新密码长度）。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| Java `dto/LoginRequest.java`、`dto/MerchantLoginRequest.java` 实际 getter `getLoginIdentifier()` 实现 | 待验证 | 本轮未直接打开这两个 DTO 文件；从 `AuthApiController.java:27`、`MerchantAuthController.java:36` 的调用与 `AuthService.java:63` 推断其语义为 phone/username 组合；Go `dto/auth.go:48,112` 在此基础上新增了 `loginIdentifier` JSON 字段，是否与前端契约一致需抓包/前端代码验证 |
| Java 生产环境 `jwt.secret` / `jwt.expiration` 实际配置值（`.env.production` 等） | 待验证 | 仅核对 `JwtUtils.java:21-25`、`TokenService.java:26-30` 默认值与 `petshop-go/config.yaml:22-24`；两边真实部署密钥是否一致、是否使用 HS512 需以部署配置为准 |
| `MerchantRegisterRequest` / `EmployeeRegisterRequest` / `UserDTO` 的 Jackson 字段命名策略（是否全局 snake_case） | 待验证 | 已确认 `MerchantRegisterRequest` Java 字段名为 `contact_person`（`dto/MerchantRegisterRequest.java:10`）与 Go `json:"contact_person"` 一致；其他 DTO 未逐一打开核对 |
| `AuthService.login` 中 `authenticationManager.authenticate` 对 `Disabled`/`Locked`/`AccountExpired` 账号的实际拒绝行为 | 待验证 | `UserDetailsServiceImpl.java:37-63` 构造 `org.springframework.security.core.userdetails.User(phone,password,authorities)` 使用三参构造（均默认启用/未过期/未锁定），故实际只做密码校验；Go 无账号禁用检查（`AuthService` 查 user 不查 status），是否需补 status 校验需业务确认 |
| Go `JWTAuth` 对 `userType=="merchant"` claims token 不查员工 `active` 状态 | 待验证 | `middleware/auth.go:86-117` 仅校验 merchant 存在且 `approved`，未回查 `merchant_user.status`；员工被禁用后旧 token 是否应即时失效需业务确认 |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：以对外端点 + 核心业务/安全方法计，Java 共 **113** 个方法/端点；Go 有 **24** 个真实业务 handler（28 条路由中 4 条为硬编码 500 Legacy）+ `auth_service.go` **21** 个业务/辅助函数 + `auth_repository.go` **18** 个 GORM 方法 + `security/jwt.go` **2** 个核心函数 + `middleware/auth.go` **4** 个核心函数 ≈ **69** 个有实际逻辑的对应实现；Java 4 套 JWT 工具共 47 个细粒度方法被 Go 2 个函数覆盖（功能集合约等价但接口形态大幅收敛）。
- **迁移状态**：**主体已迁移（API 契约与主要业务逻辑高度一致），但存在视图层 500、公开路径白名单收窄、JWT 体系不兼容、身份/唯一性回查缺失等偏差**。
- **P0 缺陷清单**：
  1. `middleware/auth.go:41-54` 公开路径白名单缺失 Java `SecurityConfig.java:80-99` 中 `/api/products/**`、`/api/services/**`、`/api/merchants/**`、`/api/search/**`、`/api/public/**`、`/user/**`、`/merchant/**`、`/admin/**`、静态页面与 `/actuator/health|info`，公开浏览接口全部 401。
  2. `security/jwt.go:39-44` 仅 HS256 单密钥，无法验证 Java `TokenService.java:52` 的 HS512 token 及 `JwtUtils.java:21`/`JwtTokenProvider.java:17` 不同默认密钥签发的 token，跨部署 token 互通失败。
  3. `auth_handler.go:484-498` 4 个视图层认证端点无条件返回 500，Java `AuthController.java:28-99` 的注册/登录/会话能力完全缺失。
- **P1 缺陷清单**：
  1. `auth_service.go:166-199`、`auth_service.go:155-164` 未迁移 `UserService.java:190-303` 的 email/username 回查与 username/email 唯一性校验。
  2. `auth_service.go:617-619,717-719` 验证码过期误报 `"验证码错误"` 且不清理过期条目；`auth_service.go:230-243,692-705` 无真实邮件/短信投递（Java 侧亦仅打印，属共同缺口）。
  3. `middleware/auth.go:65-71` 不支持 `?token=` 查询参数（`MerchantPermissionFilter.java:115-118`）；`middleware/auth.go:86-117` 不校验员工 `active` 状态。
  4. `middleware/cors.go:12-46` 不发送 `Access-Control-Allow-Credentials`（非 release/非显式白名单时）、不暴露 `Authorization`、无 maxAge，与 `SecurityConfig.java:114-132` 不一致。
  5. `router.go:63/97-98/120-121/207-208/413-414` 重复挂载 JWTAuth/RoleByPath/RequireRoles；`cmd/server/main.go:123-125` 事件总线无 Publish，支付成功→托管冻结链路断裂。
  6. `auth_service.go:659-690` 微信登录使用伪 openID，无真实微信授权码交换。
