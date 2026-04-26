# Spring Boot 到 Gin 路由迁移指南

本文档提供从 Spring Boot 迁移到 Go Gin 框架时的路由配置和请求处理映射参考。

## 目录

1. [路由概述](#1-路由概述)
2. [路由映射表](#2-路由映射表)
3. [中间件映射](#3-中间件映射)
4. [控制器结构对比](#4-控制器结构对比)
5. [请求/响应处理](#5-请求响应处理)

---

## 1. 路由概述

### Spring MVC 路由模型

Spring MVC 使用注解驱动的方式定义路由：

- `@RestController` 定义 REST 控制器
- `@RequestMapping` 及其变体定义路由路径和 HTTP 方法
- 方法参数注解提取请求数据
- 返回值自动序列化为响应

### Gin 路由模型

Gin 使用显式路由注册：

- `gin.Engine` 或 `gin.RouterGroup` 定义路由组
- `GET`/`POST`/`PUT`/`DELETE` 等方法注册处理器
- `gin.Context` 提供请求和响应的完整访问
- 处理器函数直接操作上下文

### 关键差异

| 特性 | Spring MVC | Gin |
|------|------------|-----|
| 路由定义 | 注解驱动 | 显式注册 |
| 依赖注入 | 自动注入 | 手动传递或全局 |
| 请求上下文 | 方法参数 | `gin.Context` |
| 响应方式 | 返回值 | 直接写入上下文 |
| 中间件 | 拦截器链 | HandlerFunc 链 |

---

## 2. 路由映射表

### 2.1 基本路由注解映射

| Spring 注解 | Gin 方法 | 说明 |
|-------------|----------|------|
| `@RestController` | `gin.Engine` 或 `gin.RouterGroup` | 控制器/路由组 |
| `@RequestMapping("/api")` | `router.Group("/api")` | 路由前缀 |
| `@GetMapping("/users")` | `router.GET("/users", handler)` | GET 请求 |
| `@PostMapping("/users")` | `router.POST("/users", handler)` | POST 请求 |
| `@PutMapping("/users/{id}")` | `router.PUT("/users/:id", handler)` | PUT 请求 |
| `@DeleteMapping("/users/{id}")` | `router.DELETE("/users/:id", handler)` | DELETE 请求 |
| `@PatchMapping("/users/{id}")` | `router.PATCH("/users/:id", handler)` | PATCH 请求 |

### 2.2 参数注解映射

| Spring 注解 | Gin 方法 | 示例 |
|-------------|----------|------|
| `@PathVariable Long id` | `c.Param("id")` | URL 路径参数 |
| `@RequestParam String name` | `c.Query("name")` | 查询参数 |
| `@RequestParam(defaultValue="10") int size` | `c.DefaultQuery("size", "10")` | 带默认值的查询参数 |
| `@RequestBody User user` | `c.ShouldBindJSON(&user)` | JSON 请求体 |
| `@RequestHeader("Authorization") String token` | `c.GetHeader("Authorization")` | 请求头 |
| `@RequestHeader Map<String,String> headers` | `c.Request.Header` | 所有请求头 |
| `@CookieValue("session") String session` | `c.Cookie("session")` | Cookie 值 |

### 2.3 完整路由示例对比

**Spring Boot:**
```java
@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    // GET /api/users
    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<User> users = userService.findAll(page, size);
        return ResponseEntity.ok(ApiResponse.success(users));
    }
    
    // GET /api/users/{id}
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> getUserById(@PathVariable Long id) {
        User user = userService.findById(id);
        return ResponseEntity.ok(ApiResponse.success(user));
    }
    
    // POST /api/users
    @PostMapping
    public ResponseEntity<ApiResponse<User>> createUser(@RequestBody @Valid UserDTO userDTO) {
        User user = userService.create(userDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(user));
    }
    
    // PUT /api/users/{id}
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(
            @PathVariable Long id,
            @RequestBody @Valid UserDTO userDTO) {
        User user = userService.update(id, userDTO);
        return ResponseEntity.ok(ApiResponse.success(user));
    }
    
    // DELETE /api/users/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
```

**Gin:**
```go
package handler

import (
    "net/http"
    "strconv"
    
    "github.com/gin-gonic/gin"
    "petshop-go/dto"
    "petshop-go/service"
)

type UserHandler struct {
    userService service.UserService
}

func NewUserHandler(userService service.UserService) *UserHandler {
    return &UserHandler{userService: userService}
}

// RegisterRoutes 注册路由
func (h *UserHandler) RegisterRoutes(router *gin.RouterGroup) {
    users := router.Group("/users")
    {
        users.GET("", h.GetAllUsers)
        users.GET("/:id", h.GetUserById)
        users.POST("", h.CreateUser)
        users.PUT("/:id", h.UpdateUser)
        users.DELETE("/:id", h.DeleteUser)
    }
}

// GetAllUsers GET /api/users
func (h *UserHandler) GetAllUsers(c *gin.Context) {
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    size, _ := strconv.Atoi(c.DefaultQuery("size", "10"))
    
    users, err := h.userService.FindAll(page, size)
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessResponse(users))
}

// GetUserById GET /api/users/:id
func (h *UserHandler) GetUserById(c *gin.Context) {
    id, err := strconv.ParseInt(c.Param("id"), 10, 64)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, "Invalid ID"))
        return
    }
    
    user, err := h.userService.FindById(id)
    if err != nil {
        c.JSON(http.StatusNotFound, dto.ErrorResponse(404, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessResponse(user))
}

// CreateUser POST /api/users
func (h *UserHandler) CreateUser(c *gin.Context) {
    var userDTO dto.UserDTO
    if err := c.ShouldBindJSON(&userDTO); err != nil {
        c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, err.Error()))
        return
    }
    
    user, err := h.userService.Create(userDTO)
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusCreated, dto.SuccessResponse(user))
}

// UpdateUser PUT /api/users/:id
func (h *UserHandler) UpdateUser(c *gin.Context) {
    id, err := strconv.ParseInt(c.Param("id"), 10, 64)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, "Invalid ID"))
        return
    }
    
    var userDTO dto.UserDTO
    if err := c.ShouldBindJSON(&userDTO); err != nil {
        c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, err.Error()))
        return
    }
    
    user, err := h.userService.Update(id, userDTO)
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessResponse(user))
}

// DeleteUser DELETE /api/users/:id
func (h *UserHandler) DeleteUser(c *gin.Context) {
    id, err := strconv.ParseInt(c.Param("id"), 10, 64)
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, "Invalid ID"))
        return
    }
    
    if err := h.userService.Delete(id); err != nil {
        c.JSON(http.StatusInternalServerError, dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessResponse(nil))
}
```

### 2.4 路径参数对比

**Spring Boot:**
```java
@GetMapping("/users/{id}/orders/{orderId}")
public ResponseEntity<Order> getOrder(
        @PathVariable Long id,
        @PathVariable("orderId") Long orderId) {
    // 使用 id 和 orderId
}
```

**Gin:**
```go
func GetOrder(c *gin.Context) {
    id := c.Param("id")
    orderId := c.Param("orderId")
    // 使用 id 和 orderId
}

// 注册路由
router.GET("/users/:id/orders/:orderId", GetOrder)
```

### 2.5 查询参数对比

**Spring Boot:**
```java
@GetMapping("/users")
public ResponseEntity<List<User>> searchUsers(
        @RequestParam(required = false) String name,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam Map<String, String> allParams) {
    // 使用参数
}
```

**Gin:**
```go
func SearchUsers(c *gin.Context) {
    name := c.Query("name")  // 可选参数，不存在返回空字符串
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    size, _ := strconv.Atoi(c.DefaultQuery("size", "10"))
    allParams := c.Request.URL.Query()  // map[string][]string
    
    // 检查参数是否存在
    if name, exists := c.GetQuery("name"); exists {
        // 参数存在
    }
}
```

### 2.6 请求体绑定对比

**Spring Boot:**
```java
@PostMapping("/users")
public ResponseEntity<User> createUser(
        @RequestBody @Valid UserDTO userDTO,
        BindingResult bindingResult) {
    if (bindingResult.hasErrors()) {
        // 处理验证错误
    }
    // 处理请求
}
```

**Gin:**
```go
func CreateUser(c *gin.Context) {
    var userDTO dto.UserDTO
    
    // 绑定并验证
    if err := c.ShouldBindJSON(&userDTO); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // 处理请求
}

// 使用 validator 标签进行验证
type UserDTO struct {
    Name  string `json:"name" binding:"required,min=2,max=50"`
    Email string `json:"email" binding:"required,email"`
    Age   int    `json:"age" binding:"gte=0,lte=150"`
}
```

### 2.7 请求头处理对比

**Spring Boot:**
```java
@GetMapping("/profile")
public ResponseEntity<User> getProfile(
        @RequestHeader("Authorization") String token,
        @RequestHeader Map<String, String> headers) {
    // 使用请求头
}
```

**Gin:**
```go
func GetProfile(c *gin.Context) {
    token := c.GetHeader("Authorization")
    
    // 获取所有请求头
    headers := c.Request.Header
    
    // 获取特定请求头（返回切片）
    values := c.Request.Header["X-Custom-Header"]
}
```

---

## 3. 中间件映射

### 3.1 中间件概念对比

| Spring 概念 | Gin 概念 | 说明 |
|-------------|----------|------|
| `HandlerInterceptor` | `gin.HandlerFunc` | 中间件函数 |
| `preHandle()` | 中间件前半部分 | 请求处理前 |
| `postHandle()` | 中间件后半部分 | 请求处理后 |
| `afterCompletion()` | `defer` 或中间件尾部 | 请求完成后 |
| `addInterceptor()` | `router.Use()` | 注册中间件 |

### 3.2 Spring 拦截器 vs Gin 中间件

**Spring 拦截器:**
```java
@Component
public class AuthInterceptor implements HandlerInterceptor {
    
    @Autowired
    private JwtUtils jwtUtils;
    
    @Override
    public boolean preHandle(HttpServletRequest request, 
                            HttpServletResponse response, 
                            Object handler) throws Exception {
        String token = request.getHeader("Authorization");
        if (token == null || !jwtUtils.validateToken(token)) {
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            return false;
        }
        // 设置用户信息到请求属性
        request.setAttribute("userId", jwtUtils.getUserId(token));
        return true;
    }
    
    @Override
    public void postHandle(HttpServletRequest request,
                          HttpServletResponse response,
                          Object handler,
                          ModelAndView modelAndView) throws Exception {
        // 请求处理后
    }
    
    @Override
    public void afterCompletion(HttpServletRequest request,
                               HttpServletResponse response,
                               Object handler,
                               Exception ex) throws Exception {
        // 请求完成后
    }
}

// 注册拦截器
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Autowired
    private AuthInterceptor authInterceptor;
    
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/api/**")
                .excludePathPatterns("/api/auth/**");
    }
}
```

**Gin 中间件:**
```go
package middleware

import (
    "net/http"
    "strings"
    
    "github.com/gin-gonic/gin"
    "petshop-go/utils"
)

// AuthMiddleware JWT 认证中间件
func AuthMiddleware(jwtUtils *utils.JwtUtils) gin.HandlerFunc {
    return func(c *gin.Context) {
        // preHandle 等效部分
        authHeader := c.GetHeader("Authorization")
        if authHeader == "" {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code": 401,
                "message": "Authorization header required",
            })
            return
        }
        
        // 提取 token
        parts := strings.SplitN(authHeader, " ", 2)
        if len(parts) != 2 || parts[0] != "Bearer" {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code": 401,
                "message": "Invalid authorization format",
            })
            return
        }
        
        // 验证 token
        token := parts[1]
        claims, err := jwtUtils.ValidateToken(token)
        if err != nil {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code": 401,
                "message": "Invalid token",
            })
            return
        }
        
        // 设置用户信息到上下文（等效于 request.setAttribute）
        c.Set("userId", claims.UserId)
        c.Set("username", claims.Username)
        c.Set("role", claims.Role)
        
        // 继续处理请求
        c.Next()
        
        // postHandle 等效部分（在 c.Next() 之后）
        // 可以在这里修改响应
        
        // afterCompletion 等效部分
        // 可以使用 defer 确保执行
    }
}

// LoggerMiddleware 日志中间件
func LoggerMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        // 请求前
        startTime := time.Now()
        
        // 继续处理
        c.Next()
        
        // 请求后
        latency := time.Since(startTime)
        statusCode := c.Writer.Status()
        
        log.Printf("[%s] %s %s %d %v",
            c.Request.Method,
            c.Request.URL.Path,
            c.ClientIP(),
            statusCode,
            latency,
        )
    }
}

// CORS 中间件
func CORSMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
        c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        c.Writer.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
        
        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(204)
            return
        }
        
        c.Next()
    }
}
```

### 3.3 中间件注册

**Gin 中间件注册:**
```go
package main

import (
    "github.com/gin-gonic/gin"
    "petshop-go/middleware"
    "petshop-go/handler"
    "petshop-go/utils"
)

func main() {
    r := gin.New()
    
    // 全局中间件
    r.Use(middleware.LoggerMiddleware())
    r.Use(middleware.CORSMiddleware())
    r.Use(gin.Recovery())
    
    jwtUtils := utils.NewJwtUtils("secret-key")
    
    // 公开路由组（无需认证）
    public := r.Group("/api")
    {
        authHandler := handler.NewAuthHandler()
        authHandler.RegisterRoutes(public)
    }
    
    // 受保护路由组（需要认证）
    protected := r.Group("/api")
    protected.Use(middleware.AuthMiddleware(jwtUtils))
    {
        userHandler := handler.NewUserHandler()
        userHandler.RegisterRoutes(protected)
    }
    
    // 管理员路由组（需要认证和权限检查）
    admin := r.Group("/api/admin")
    admin.Use(middleware.AuthMiddleware(jwtUtils))
    admin.Use(middleware.AdminOnly())
    {
        adminHandler := handler.NewAdminHandler()
        adminHandler.RegisterRoutes(admin)
    }
    
    r.Run(":8080")
}
```

### 3.4 JWT 过滤器映射

基于项目中实际的 [JwtAuthenticationFilter.java](file:///e:/g/petshop/src/main/java/com/petshop/security/JwtAuthenticationFilter.java) 和 [SecurityConfig.java](file:///e:/g/petshop/src/main/java/com/petshop/config/SecurityConfig.java)：

**Spring Security JWT 过滤器:**
```java
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Autowired
    private JwtUtils jwtUtils;
    
    @Autowired
    private UserDetailsServiceImpl userDetailsService;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String jwt = parseJwt(request);
            if (jwt != null && jwtUtils.validateJwtToken(jwt)) {
                String username = jwtUtils.getUserNameFromJwtToken(jwt);
                
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                UsernamePasswordAuthenticationToken authentication = 
                    new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                authentication.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request));
                
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        } catch (Exception e) {
            logger.error("Cannot set user authentication: " + e.getMessage(), e);
        }
        
        filterChain.doFilter(request, response);
    }
    
    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");
        if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7);
        }
        return null;
    }
}
```

**Gin JWT 中间件:**
```go
package middleware

import (
    "net/http"
    "strings"
    
    "github.com/gin-gonic/gin"
    "petshop-go/utils"
)

// JWTAuthMiddleware JWT 认证中间件
type JWTAuthMiddleware struct {
    jwtUtils *utils.JWTUtils
}

func NewJWTAuthMiddleware(jwtUtils *utils.JWTUtils) *JWTAuthMiddleware {
    return &JWTAuthMiddleware{jwtUtils: jwtUtils}
}

// Middleware 返回 gin.HandlerFunc
func (m *JWTAuthMiddleware) Middleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        // 解析 JWT（等效于 parseJwt）
        token := m.parseJwt(c)
        
        if token != "" {
            // 验证 token（等效于 jwtUtils.validateJwtToken）
            claims, err := m.jwtUtils.ValidateToken(token)
            if err == nil {
                // 获取用户名（等效于 getUserNameFromJwtToken）
                username := claims.Subject
                
                // 加载用户详情（等效于 userDetailsService.loadUserByUsername）
                // 在 Gin 中，我们通常只存储必要信息到上下文
                c.Set("username", username)
                c.Set("userId", claims.UserID)
                c.Set("authorities", claims.Authorities)
                c.Set("authenticated", true)
            } else {
                // 验证失败，但不阻止请求（与 Spring 的过滤器行为一致）
                // 实际认证检查在后续处理中进行
                c.Set("authenticated", false)
            }
        } else {
            c.Set("authenticated", false)
        }
        
        // 继续处理（等效于 filterChain.doFilter）
        c.Next()
    }
}

// parseJwt 从请求头解析 JWT
func (m *JWTAuthMiddleware) parseJwt(c *gin.Context) string {
    headerAuth := c.GetHeader("Authorization")
    
    if headerAuth != "" && strings.HasPrefix(headerAuth, "Bearer ") {
        return headerAuth[7:]
    }
    
    return ""
}

// RequireAuth 要求认证的中间件
func (m *JWTAuthMiddleware) RequireAuth() gin.HandlerFunc {
    return func(c *gin.Context) {
        authenticated, exists := c.Get("authenticated")
        if !exists || !authenticated.(bool) {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code": 401,
                "message": "Unauthorized",
            })
            return
        }
        c.Next()
    }
}

// RequireRole 要求特定角色的中间件
func (m *JWTAuthMiddleware) RequireRole(roles ...string) gin.HandlerFunc {
    return func(c *gin.Context) {
        authenticated, exists := c.Get("authenticated")
        if !exists || !authenticated.(bool) {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
                "code": 401,
                "message": "Unauthorized",
            })
            return
        }
        
        userAuthorities, exists := c.Get("authorities")
        if !exists {
            c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
                "code": 403,
                "message": "Forbidden",
            })
            return
        }
        
        // 检查角色
        authorities := userAuthorities.([]string)
        for _, requiredRole := range roles {
            for _, authority := range authorities {
                if authority == requiredRole {
                    c.Next()
                    return
                }
            }
        }
        
        c.AbortWithStatusJSON(http.StatusForbidden, gin.H{
            "code": 403,
            "message": "Forbidden",
        })
    }
}
```

---

## 4. 控制器结构对比

### 4.1 依赖注入模式

**Spring Boot - 自动注入:**
```java
@RestController
@RequestMapping("/api/orders")
public class OrderController {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private PaymentService paymentService;
    
    // 使用服务...
}
```

**Gin - 构造函数注入:**
```go
package handler

import "petshop-go/service"

type OrderHandler struct {
    orderService   service.OrderService
    userService    service.UserService
    paymentService service.PaymentService
}

func NewOrderHandler(
    orderService service.OrderService,
    userService service.UserService,
    paymentService service.PaymentService,
) *OrderHandler {
    return &OrderHandler{
        orderService:   orderService,
        userService:    userService,
        paymentService: paymentService,
    }
}

// 或者使用配置结构
type HandlerConfig struct {
    OrderService   service.OrderService
    UserService    service.UserService
    PaymentService service.PaymentService
}

type OrderHandler struct {
    cfg *HandlerConfig
}

func NewOrderHandler(cfg *HandlerConfig) *OrderHandler {
    return &OrderHandler{cfg: cfg}
}
```

### 4.2 完整控制器示例

**Spring Boot:**
```java
@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    
    @Autowired
    private AppointmentService appointmentService;
    
    @Autowired
    private UserService userService;
    
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<Appointment>>> getUserAppointments(
            @RequestAttribute("userId") Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        List<Appointment> appointments = appointmentService
            .findByUserId(userId, page, size);
        
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Appointment>> createAppointment(
            @RequestAttribute("userId") Long userId,
            @RequestBody @Valid AppointmentDTO dto) {
        
        Appointment appointment = appointmentService
            .create(userId, dto);
        
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(appointment));
    }
}
```

**Gin:**
```go
package handler

import (
    "net/http"
    "strconv"
    
    "github.com/gin-gonic/gin"
    "petshop-go/dto"
    "petshop-go/middleware"
    "petshop-go/service"
)

type AppointmentHandler struct {
    appointmentService service.AppointmentService
    userService        service.UserService
}

func NewAppointmentHandler(
    appointmentService service.AppointmentService,
    userService service.UserService,
) *AppointmentHandler {
    return &AppointmentHandler{
        appointmentService: appointmentService,
        userService:        userService,
    }
}

func (h *AppointmentHandler) RegisterRoutes(router *gin.RouterGroup, authMiddleware *middleware.JWTAuthMiddleware) {
    appointments := router.Group("/appointments")
    // 应用认证中间件（等效于 @PreAuthorize）
    appointments.Use(authMiddleware.Middleware())
    appointments.Use(authMiddleware.RequireAuth())
    {
        appointments.GET("", h.GetUserAppointments)
        appointments.POST("", h.CreateAppointment)
    }
}

func (h *AppointmentHandler) GetUserAppointments(c *gin.Context) {
    // 从上下文获取 userId（等效于 @RequestAttribute）
    userId, _ := c.Get("userId")
    
    page, _ := strconv.Atoi(c.DefaultQuery("page", "0"))
    size, _ := strconv.Atoi(c.DefaultQuery("size", "10"))
    
    appointments, err := h.appointmentService.FindByUserId(
        userId.(int64), page, size)
    if err != nil {
        c.JSON(http.StatusInternalServerError, 
            dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessResponse(appointments))
}

func (h *AppointmentHandler) CreateAppointment(c *gin.Context) {
    userId, _ := c.Get("userId")
    
    var dto dto.AppointmentDTO
    if err := c.ShouldBindJSON(&dto); err != nil {
        c.JSON(http.StatusBadRequest, 
            dto.ErrorResponse(400, err.Error()))
        return
    }
    
    appointment, err := h.appointmentService.Create(
        userId.(int64), dto)
    if err != nil {
        c.JSON(http.StatusInternalServerError, 
            dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusCreated, dto.SuccessResponse(appointment))
}
```

---

## 5. 请求/响应处理

### 5.1 响应处理对比

| Spring 方式 | Gin 方式 | 说明 |
|-------------|----------|------|
| `ResponseEntity.ok(body)` | `c.JSON(200, body)` | 成功响应 |
| `ResponseEntity.status(201).body(body)` | `c.JSON(201, body)` | 指定状态码 |
| `ResponseEntity.noContent()` | `c.Status(204)` | 无内容响应 |
| `@ResponseStatus(HttpStatus.CREATED)` | `c.JSON(201, body)` | 状态码注解 |
| `ResponseEntity.badRequest()` | `c.JSON(400, body)` | 错误响应 |

### 5.2 统一响应格式

基于项目中实际的 [ApiResponse.java](file:///e:/g/petshop/src/main/java/com/petshop/dto/ApiResponse.java)：

**Java ApiResponse:**
```java
public class ApiResponse<T> {
    private int code;
    private String message;
    private T data;
    
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(200, "success", data);
    }
    
    public static <T> ApiResponse<T> error(int code, String message) {
        return new ApiResponse<>(code, message, null);
    }
}
```

**Go ApiResponse:**
```go
package dto

// ApiResponse 统一响应结构
type ApiResponse[T any] struct {
    Code    int    `json:"code"`
    Message string `json:"message"`
    Data    T      `json:"data,omitempty"`
}

// SuccessResponse 成功响应
func SuccessResponse[T any](data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: "success",
        Data:    data,
    }
}

// SuccessResponseWithMessage 带消息的成功响应
func SuccessResponseWithMessage[T any](message string, data T) ApiResponse[T] {
    return ApiResponse[T]{
        Code:    200,
        Message: message,
        Data:    data,
    }
}

// ErrorResponse 错误响应
func ErrorResponse(code int, message string) ApiResponse[any] {
    return ApiResponse[any]{
        Code:    code,
        Message: message,
        Data:    nil,
    }
}

// 常用错误响应快捷函数
func BadRequestResponse(message string) ApiResponse[any] {
    return ErrorResponse(400, message)
}

func UnauthorizedResponse(message string) ApiResponse[any] {
    return ErrorResponse(401, message)
}

func ForbiddenResponse(message string) ApiResponse[any] {
    return ErrorResponse(403, message)
}

func NotFoundResponse(message string) ApiResponse[any] {
    return ErrorResponse(404, message)
}

func InternalErrorResponse(message string) ApiResponse[any] {
    return ErrorResponse(500, message)
}
```

### 5.3 异常处理对比

基于项目中实际的 [GlobalExceptionHandler.java](file:///e:/g/petshop/src/main/java/com/petshop/exception/GlobalExceptionHandler.java)：

**Spring 全局异常处理:**
```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleResourceNotFound(
            ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(ApiResponse.error(404, ex.getMessage()));
    }
    
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiResponse<Object>> handleBadRequest(
            BadRequestException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ApiResponse.error(400, ex.getMessage()));
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(
            MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ApiResponse.error(400, "Validation failed"));
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGlobal(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ApiResponse.error(500, ex.getMessage()));
    }
}
```

**Gin 错误处理中间件:**
```go
package middleware

import (
    "net/http"
    
    "github.com/gin-gonic/gin"
    "github.com/go-playground/validator/v10"
    "petshop-go/dto"
    "petshop-go/errors"
)

// ErrorHandler 全局错误处理中间件
func ErrorHandler() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.Next()
        
        // 检查是否有错误
        if len(c.Errors) > 0 {
            err := c.Errors.Last().Err
            
            // 根据错误类型返回不同响应
            switch e := err.(type) {
            case *errors.ResourceNotFoundError:
                c.JSON(http.StatusNotFound, dto.ErrorResponse(404, e.Error()))
            case *errors.BadRequestError:
                c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, e.Error()))
            case *errors.UnauthorizedError:
                c.JSON(http.StatusUnauthorized, dto.ErrorResponse(401, e.Error()))
            case *errors.ForbiddenError:
                c.JSON(http.StatusForbidden, dto.ErrorResponse(403, e.Error()))
            case validator.ValidationErrors:
                // 处理验证错误
                errors := make(map[string]string)
                for _, fieldErr := range e {
                    errors[fieldErr.Field()] = fieldErr.Tag()
                }
                c.JSON(http.StatusBadRequest, dto.ApiResponse[any]{
                    Code:    400,
                    Message: "Validation failed",
                    Data:    errors,
                })
            default:
                c.JSON(http.StatusInternalServerError, 
                    dto.ErrorResponse(500, "Internal server error"))
            }
            
            c.Abort()
        }
    }
}

// 自定义错误类型
package errors

type ResourceNotFoundError struct {
    Message string
}

func (e *ResourceNotFoundError) Error() string {
    return e.Message
}

func NewResourceNotFoundError(message string) error {
    return &ResourceNotFoundError{Message: message}
}

type BadRequestError struct {
    Message string
}

func (e *BadRequestError) Error() string {
    return e.Message
}

func NewBadRequestError(message string) error {
    return &BadRequestError{Message: message}
}

type UnauthorizedError struct {
    Message string
}

func (e *UnauthorizedError) Error() string {
    return e.Message
}

func NewUnauthorizedError(message string) error {
    return &UnauthorizedError{Message: message}
}

type ForbiddenError struct {
    Message string
}

func (e *ForbiddenError) Error() string {
    return e.Message
}

func NewForbiddenError(message string) error {
    return &ForbiddenError{Message: message}
}
```

### 5.4 文件上传处理

**Spring Boot:**
```java
@PostMapping("/upload")
public ResponseEntity<ApiResponse<String>> uploadFile(
        @RequestParam("file") MultipartFile file) {
    String filename = fileStorageService.store(file);
    return ResponseEntity.ok(ApiResponse.success(filename));
}
```

**Gin:**
```go
func UploadFile(c *gin.Context) {
    file, header, err := c.Request.FormFile("file")
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.ErrorResponse(400, "No file uploaded"))
        return
    }
    defer file.Close()
    
    filename, err := fileStorageService.Store(file, header)
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.ErrorResponse(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.SuccessResponse(filename))
}
```

### 5.5 文件下载处理

**Spring Boot:**
```java
@GetMapping("/download/{filename}")
public ResponseEntity<Resource> downloadFile(@PathVariable String filename) {
    Resource resource = fileStorageService.load(filename);
    return ResponseEntity.ok()
        .contentType(MediaType.APPLICATION_OCTET_STREAM)
        .header(HttpHeaders.CONTENT_DISPOSITION, 
                "attachment; filename=\"" + filename + "\"")
        .body(resource);
}
```

**Gin:**
```go
func DownloadFile(c *gin.Context) {
    filename := c.Param("filename")
    
    filepath, err := fileStorageService.GetPath(filename)
    if err != nil {
        c.JSON(http.StatusNotFound, dto.ErrorResponse(404, "File not found"))
        return
    }
    
    c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
    c.Header("Content-Type", "application/octet-stream")
    c.File(filepath)
}
```

---

## 总结

### 快速参考表

| Spring 概念 | Gin 等价物 | 备注 |
|-------------|------------|------|
| `@RestController` | `gin.Engine` / `RouterGroup` | 路由组 |
| `@RequestMapping` | `router.Group()` | 路由前缀 |
| `@GetMapping` | `router.GET()` | GET 路由 |
| `@PostMapping` | `router.POST()` | POST 路由 |
| `@PutMapping` | `router.PUT()` | PUT 路由 |
| `@DeleteMapping` | `router.DELETE()` | DELETE 路由 |
| `@PathVariable` | `c.Param()` | 路径参数 |
| `@RequestParam` | `c.Query()` / `c.DefaultQuery()` | 查询参数 |
| `@RequestBody` | `c.ShouldBindJSON()` | JSON 绑定 |
| `@RequestHeader` | `c.GetHeader()` | 请求头 |
| `@CookieValue` | `c.Cookie()` | Cookie |
| `ResponseEntity` | `c.JSON()` | 响应 |
| `HandlerInterceptor` | `gin.HandlerFunc` | 中间件 |
| `@ExceptionHandler` | 错误处理中间件 | 错误处理 |
| `@PreAuthorize` | 自定义中间件 | 权限检查 |

### 迁移检查清单

- [ ] 将 `@RestController` 转换为 Handler 结构
- [ ] 将路由注解转换为显式路由注册
- [ ] 将 `@Autowired` 转换为构造函数注入
- [ ] 将参数注解转换为 `gin.Context` 方法调用
- [ ] 将 `ResponseEntity` 转换为 `c.JSON()`
- [ ] 将拦截器转换为 Gin 中间件
- [ ] 将 `@ExceptionHandler` 转换为错误处理中间件
- [ ] 将 `@PreAuthorize` 转换为权限检查中间件
- [ ] 调整请求属性存储方式（`request.setAttribute` → `c.Set`）
