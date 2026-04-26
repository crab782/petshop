# Entity Mappings - Java to Go Migration Guide

## 目录

1. [Type Mapping Overview](#type-mapping-overview)
2. [Complete Type Mapping Tables](#complete-type-mapping-tables)
3. [Validation Mapping](#validation-mapping)
4. [Annotation Mapping](#annotation-mapping)
5. [Common Patterns](#common-patterns)
6. [Entity Examples](#entity-examples)

---

## Type Mapping Overview

### 映射原则

| Java概念 | Go对应 | 说明 |
|----------|--------|------|
| 类 (Class) | 结构体 (Struct) | Go使用struct定义数据模型 |
| 继承 | 组合 (Composition) | Go不支持继承，使用嵌入结构体 |
| 泛型 | 泛型 (Go 1.18+) | 使用 `type Xxx[T any] struct` |
| 包 (Package) | 包 (Package) | 相同概念，小写命名 |
| 访问修饰符 | 大小写 | 大写开头=public，小写开头=private |

---

## Complete Type Mapping Tables

### 2.1 Java Primitive Types → Go Types

| Java类型 | Go类型 | 说明 | 示例 |
|----------|--------|------|------|
| `byte` | `int8` | 有符号8位整数 | `int8(-128 to 127)` |
| `short` | `int16` | 有符号16位整数 | `int16` |
| `int` | `int` | 平台相关整数(32/64位) | `int` |
| `long` | `int64` | 有符号64位整数 | `int64` |
| `float` | `float32` | 32位浮点数 | `float32` |
| `double` | `float64` | 64位浮点数 | `float64` |
| `boolean` | `bool` | 布尔值 | `bool` |
| `char` | `rune` | Unicode字符 | `rune` |

### 2.2 Java Wrapper Types → Go Types

| Java类型 | Go类型 | 说明 | 零值处理 |
|----------|--------|------|----------|
| `Byte` | `*int8` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Short` | `*int16` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Integer` | `*int` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Long` | `*int64` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Float` | `*float32` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Double` | `*float64` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Boolean` | `*bool` | 指针或直接使用值类型 | 使用指针表示nullable |
| `Character` | `*rune` | 指针或直接使用值类型 | 使用指针表示nullable |

### 2.3 Java Collection Types → Go Types

| Java类型 | Go类型 | 说明 | 示例 |
|----------|--------|------|------|
| `List<T>` | `[]T` | 切片(Slice) | `[]User` |
| `ArrayList<T>` | `[]T` | 切片 | `[]Product` |
| `LinkedList<T>` | `[]T` | 切片 | `[]Order` |
| `Set<T>` | `map[T]struct{}` | 使用map模拟集合 | `map[int]struct{}` |
| `HashSet<T>` | `map[T]struct{}` | 使用map模拟集合 | `map[string]struct{}` |
| `Map<K,V>` | `map[K]V` | 映射(Map) | `map[int]string` |
| `HashMap<K,V>` | `map[K]V` | 映射 | `map[string]User` |

### 2.4 Java Time Types → Go Types

| Java类型 | Go类型 | 说明 | 库依赖 |
|----------|--------|------|--------|
| `java.util.Date` | `time.Time` | 时间点 | 标准库 |
| `java.sql.Date` | `time.Time` | SQL日期 | 标准库 |
| `java.sql.Timestamp` | `time.Time` | 时间戳 | 标准库 |
| `java.time.LocalDate` | `time.Time` | 本地日期 | 标准库 |
| `java.time.LocalDateTime` | `time.Time` | 本地日期时间 | 标准库 |
| `java.time.Instant` | `time.Time` | 瞬间 | 标准库 |
| `java.time.Duration` | `time.Duration` | 持续时间 | 标准库 |

### 2.5 Java BigDecimal → Go Types

| Java类型 | Go类型 | 说明 | 库依赖 |
|----------|--------|------|--------|
| `BigDecimal` | `decimal.Decimal` | 高精度小数 | `github.com/shopspring/decimal` |
| `BigInteger` | `big.Int` | 大整数 | 标准库 `math/big` |

**Go Decimal 使用示例:**

```go
import "github.com/shopspring/decimal"

// 定义
type Product struct {
    Price decimal.Decimal `json:"price"`
}

// 创建
price := decimal.NewFromFloat(99.99)
price2 := decimal.RequireFromString("123.456")

// 运算
sum := price.Add(price2)
diff := price.Sub(price2)
product := price.Mul(price2)
quotient := price.Div(price2)

// 比较
if price.GreaterThan(price2) { }
if price.Equal(price2) { }

// 转换
f64, _ := price.Float64()
str := price.String()
```

### 2.6 Java Enum → Go Types

| Java类型 | Go类型 | 说明 |
|----------|--------|------|
| `enum` | `const` + `string` / `int` | 使用常量定义 |

**Java Enum:**

```java
public enum OrderStatus {
    PENDING("待支付"),
    PAID("已支付"),
    SHIPPED("已发货"),
    COMPLETED("已完成"),
    CANCELLED("已取消");
    
    private final String description;
    
    OrderStatus(String description) {
        this.description = description;
    }
}
```

**Go 等效实现:**

```go
package enum

// OrderStatus 订单状态
type OrderStatus string

const (
    OrderStatusPending   OrderStatus = "pending"
    OrderStatusPaid      OrderStatus = "paid"
    OrderStatusShipped   OrderStatus = "shipped"
    OrderStatusCompleted OrderStatus = "completed"
    OrderStatusCancelled OrderStatus = "cancelled"
)

// Description 获取状态描述
func (s OrderStatus) Description() string {
    switch s {
    case OrderStatusPending:
        return "待支付"
    case OrderStatusPaid:
        return "已支付"
    case OrderStatusShipped:
        return "已发货"
    case OrderStatusCompleted:
        return "已完成"
    case OrderStatusCancelled:
        return "已取消"
    default:
        return "未知"
    }
}

// IsValid 验证状态是否有效
func (s OrderStatus) IsValid() bool {
    switch s {
    case OrderStatusPending, OrderStatusPaid, OrderStatusShipped, 
         OrderStatusCompleted, OrderStatusCancelled:
        return true
    default:
        return false
    }
}

// AllOrderStatuses 获取所有状态
func AllOrderStatuses() []OrderStatus {
    return []OrderStatus{
        OrderStatusPending,
        OrderStatusPaid,
        OrderStatusShipped,
        OrderStatusCompleted,
        OrderStatusCancelled,
    }
}
```

---

## Validation Mapping

### 3.1 Java Bean Validation → Go Validator Tags

| Java注解 | Go标签 | 说明 | 示例 |
|----------|--------|------|------|
| `@NotNull` | `validate:"required"` | 非空 | `Name string validate:"required"` |
| `@NotEmpty` | `validate:"required"` | 非空字符串 | `Title string validate:"required"` |
| `@NotBlank` | `validate:"required"` | 非空白字符串 | `Content string validate:"required"` |
| `@Size(min=, max=)` | `validate:"min=,max="` | 长度限制 | `Name string validate:"min=2,max=50"` |
| `@Min(value)` | `validate:"gte="` | 最小值 | `Age int validate:"gte=0"` |
| `@Max(value)` | `validate:"lte="` | 最大值 | `Age int validate:"lte=150"` |
| `@DecimalMin` | `validate:"gte="` | 最小数值 | `Price float64 validate:"gte=0"` |
| `@DecimalMax` | `validate:"lte="` | 最大数值 | `Price float64 validate:"lte=999999"` |
| `@Email` | `validate:"email"` | 邮箱格式 | `Email string validate:"email"` |
| `@Pattern(regexp)` | `validate:"regexp="` | 正则匹配 | `Phone string validate:"regexp=^1[3-9]\\d{9}$"` |
| `@Positive` | `validate:"gt=0"` | 正数 | `Quantity int validate:"gt=0"` |
| `@PositiveOrZero` | `validate:"gte=0"` | 非负数 | `Stock int validate:"gte=0"` |
| `@Negative` | `validate:"lt=0"` | 负数 | - |
| `@NegativeOrZero` | `validate:"lte=0"` | 非正数 | - |
| `@Future` | 自定义验证 | 未来时间 | 需自定义 |
| `@Past` | 自定义验证 | 过去时间 | 需自定义 |
| `@AssertTrue` | 自定义验证 | 必须为true | 需自定义 |
| `@AssertFalse` | 自定义验证 | 必须为false | 需自定义 |

### 3.2 复杂验证场景

**Java:**

```java
public class User {
    @NotNull
    @Size(min = 3, max = 50)
    @Pattern(regexp = "^[a-zA-Z0-9_]+$")
    private String username;
    
    @NotNull
    @Email
    private String email;
    
    @Min(0)
    @Max(150)
    private Integer age;
    
    @NotNull
    @Size(min = 6)
    private String password;
}
```

**Go:**

```go
type User struct {
    Username string `json:"username" validate:"required,min=3,max=50,alphanum"`
    Email    string `json:"email" validate:"required,email"`
    Age      int    `json:"age" validate:"gte=0,lte=150"`
    Password string `json:"password" validate:"required,min=6"`
}

// 自定义验证器
var validate *validator.Validate

func init() {
    validate = validator.New()
    
    // 注册自定义验证
    validate.RegisterValidation("alphanum_", validateAlphanumUnderscore)
}

func validateAlphanumUnderscore(fl validator.FieldLevel) bool {
    matched, _ := regexp.MatchString("^[a-zA-Z0-9_]+$", fl.Field().String())
    return matched
}

func ValidateUser(user *User) error {
    return validate.Struct(user)
}
```

---

## Annotation Mapping

### 4.1 Spring Annotations → Gin Equivalents

| Spring | Gin | 说明 |
|--------|-----|------|
| `@RestController` | `gin.Engine` 或路由组 | REST控制器 |
| `@RequestMapping("/api")` | `router.Group("/api")` | 路由前缀 |
| `@GetMapping("/users")` | `router.GET("/users", handler)` | GET请求 |
| `@PostMapping("/users")` | `router.POST("/users", handler)` | POST请求 |
| `@PutMapping("/users/{id}")` | `router.PUT("/users/:id", handler)` | PUT请求 |
| `@DeleteMapping("/users/{id}")` | `router.DELETE("/users/:id", handler)` | DELETE请求 |
| `@PathVariable` | `c.Param("id")` | 路径参数 |
| `@RequestParam` | `c.Query("name")` | 查询参数 |
| `@RequestBody` | `c.ShouldBindJSON(&obj)` | 请求体绑定 |
| `@RequestHeader` | `c.GetHeader("X-Token")` | 请求头 |
| `@ResponseBody` | 自动处理 | Gin自动序列化JSON |
| `@Valid` | `validate.Struct(obj)` | 验证对象 |

**Spring Controller:**

```java
@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @GetMapping("/{id}")
    public ApiResponse<UserDTO> getUser(@PathVariable Integer id) {
        // ...
    }
    
    @PostMapping
    public ApiResponse<UserDTO> createUser(@RequestBody @Valid UserRequest request) {
        // ...
    }
    
    @GetMapping
    public ApiResponse<List<UserDTO>> listUsers(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        // ...
    }
}
```

**Gin Handler:**

```go
package handler

import (
    "github.com/gin-gonic/gin"
    "net/http"
    "strconv"
)

func RegisterUserRoutes(router *gin.RouterGroup, handler *UserHandler) {
    users := router.Group("/users")
    {
        users.GET("/:id", handler.GetUser)
        users.POST("", handler.CreateUser)
        users.GET("", handler.ListUsers)
    }
}

type UserHandler struct {
    service *service.UserService
}

func (h *UserHandler) GetUser(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, dto.Error(400, "invalid id"))
        return
    }
    
    user, err := h.service.GetUser(c.Request.Context(), id)
    if err != nil {
        c.JSON(http.StatusNotFound, dto.Error(404, "user not found"))
        return
    }
    
    c.JSON(http.StatusOK, dto.Success(user))
}

func (h *UserHandler) CreateUser(c *gin.Context) {
    var req dto.UserRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error(400, err.Error()))
        return
    }
    
    if err := validator.ValidateStruct(&req); err != nil {
        c.JSON(http.StatusBadRequest, dto.Error(400, err.Error()))
        return
    }
    
    user, err := h.service.CreateUser(c.Request.Context(), &req)
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusCreated, dto.Success(user))
}

func (h *UserHandler) ListUsers(c *gin.Context) {
    page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
    size, _ := strconv.Atoi(c.DefaultQuery("size", "10"))
    
    users, total, err := h.service.ListUsers(c.Request.Context(), page, size)
    if err != nil {
        c.JSON(http.StatusInternalServerError, dto.Error(500, err.Error()))
        return
    }
    
    c.JSON(http.StatusOK, dto.Success(dto.NewPageResponse(users, total, page, size)))
}
```

### 4.2 Lombok → Go Conventions

| Lombok | Go等效 | 说明 |
|--------|--------|------|
| `@Data` | 结构体定义 | Go结构体自动包含字段 |
| `@Getter/@Setter` | 直接访问/方法 | Go推荐直接访问，或自定义方法 |
| `@Builder` | 构造函数/工厂函数 | Go使用函数式选项模式或构造函数 |
| `@NoArgsConstructor` | 零值初始化 | Go结构体自动零值初始化 |
| `@AllArgsConstructor` | 构造函数 | 自定义构造函数 |
| `@EqualsAndHashCode` | 自定义方法 | 实现Equal和Hash方法 |
| `@ToString` | String()方法 | 实现Stringer接口 |
| `@Slf4j` | 日志库 | 使用 `log` 或 `zap` 等 |

**Java with Lombok:**

```java
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private Integer id;
    private String username;
    private String email;
}

// 使用
User user = User.builder()
    .id(1)
    .username("john")
    .email("john@example.com")
    .build();
```

**Go等效:**

```go
package model

// User 用户实体
type User struct {
    ID       int
    Username string
    Email    string
}

// NewUser 创建用户（构造函数）
func NewUser(id int, username, email string) *User {
    return &User{
        ID:       id,
        Username: username,
        Email:    email,
    }
}

// 函数式选项模式
type UserOption func(*User)

func WithID(id int) UserOption {
    return func(u *User) {
        u.ID = id
    }
}

func WithUsername(username string) UserOption {
    return func(u *User) {
        u.Username = username
    }
}

func WithEmail(email string) UserOption {
    return func(u *User) {
        u.Email = email
    }
}

func NewUserWithOptions(opts ...UserOption) *User {
    user := &User{}
    for _, opt := range opts {
        opt(user)
    }
    return user
}

// 使用
user := NewUser(1, "john", "john@example.com")

// 或使用选项模式
user2 := NewUserWithOptions(
    WithID(2),
    WithUsername("jane"),
    WithEmail("jane@example.com"),
)
```

### 4.3 Jackson → encoding/json

| Jackson | encoding/json | 说明 |
|---------|---------------|------|
| `@JsonProperty("name")` | `json:"name"` | JSON字段名 |
| `@JsonIgnore` | `json:"-"` | 忽略字段 |
| `@JsonIgnoreProperties` | - | 在结构体标签中处理 |
| `@JsonFormat(pattern)` | 自定义MarshalJSON | 时间格式 |
| `@JsonInclude(Include.NON_NULL)` | `json:"name,omitempty"` | 空值忽略 |
| `@JsonDeserialize` | 自定义UnmarshalJSON | 自定义反序列化 |

**Java:**

```java
public class User {
    @JsonProperty("user_id")
    private Integer id;
    
    @JsonIgnore
    private String password;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String avatar;
}
```

**Go:**

```go
package model

import (
    "encoding/json"
    "time"
)

// User 用户模型
type User struct {
    ID        int       `json:"user_id"`
    Username  string    `json:"username"`
    Password  string    `json:"-"` // 忽略
    Avatar    string    `json:"avatar,omitempty"` // 空值忽略
    CreatedAt time.Time `json:"createdAt"`
}

// 自定义时间格式
const timeFormat = "2006-01-02 15:04:05"

func (u User) MarshalJSON() ([]byte, error) {
    type Alias User
    return json.Marshal(&struct {
        CreatedAt string `json:"createdAt"`
        *Alias
    }{
        CreatedAt: u.CreatedAt.Format(timeFormat),
        Alias:     (*Alias)(&u),
    })
}

func (u *User) UnmarshalJSON(data []byte) error {
    type Alias User
    aux := &struct {
        CreatedAt string `json:"createdAt"`
        *Alias
    }{
        Alias: (*Alias)(u),
    }
    if err := json.Unmarshal(data, &aux); err != nil {
        return err
    }
    var err error
    u.CreatedAt, err = time.Parse(timeFormat, aux.CreatedAt)
    return err
}
```

### 4.4 JPA → GORM

| JPA | GORM | 说明 |
|-----|------|------|
| `@Entity` | 结构体定义 | GORM自动识别结构体 |
| `@Table(name="users")` | `gorm:"table:users"` | 表名 |
| `@Id` | `gorm:"primaryKey"` | 主键 |
| `@GeneratedValue` | `gorm:"autoIncrement"` | 自增 |
| `@Column(name="user_name")` | `gorm:"column:user_name"` | 列名 |
| `@Column(nullable=false)` | `gorm:"not null"` | 非空 |
| `@Column(unique=true)` | `gorm:"unique"` | 唯一 |
| `@Column(length=100)` | `gorm:"size:100"` | 长度 |
| `@Temporal` | `gorm:"type:datetime"` | 时间类型 |
| `@Transient` | `gorm:"-"` | 忽略字段 |
| `@OneToMany` | 关联定义 | 使用外键关联 |
| `@ManyToOne` | 关联定义 | 使用外键关联 |
| `@JoinColumn` | `gorm:"foreignKey:xxx"` | 外键 |

**Java JPA:**

```java
@Entity
@Table(name = "user")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    @Column(name = "username", nullable = false, unique = true, length = 50)
    private String username;
    
    @Column(name = "created_at")
    @Temporal(TemporalType.TIMESTAMP)
    private Date createdAt;
    
    @Transient
    private String tempField;
    
    @OneToMany(mappedBy = "user")
    private List<Order> orders;
}
```

**Go GORM:**

```go
package model

import (
    "time"
    "gorm.io/gorm"
)

// User 用户实体
type User struct {
    ID        int            `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string         `gorm:"column:username;not null;unique;size:50" json:"username"`
    Password  string         `gorm:"column:password;not null" json:"-"`
    Email     string         `gorm:"column:email;size:100" json:"email"`
    CreatedAt time.Time      `gorm:"column:created_at;type:datetime" json:"createdAt"`
    UpdatedAt time.Time      `gorm:"column:updated_at" json:"updatedAt"`
    DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
    
    // 关联
    Orders []Order `gorm:"foreignKey:UserID" json:"orders,omitempty"`
    
    // 忽略字段
    TempField string `gorm:"-" json:"-"`
}

// TableName 指定表名
func (User) TableName() string {
    return "user"
}
```

---

## Common Patterns

### 5.1 Pagination Handling

**Java (MyBatis-Plus):**

```java
@Service
public class UserService {
    
    public PageResponse<UserDTO> listUsers(int page, int size) {
        Page<User> pageParam = new Page<>(page, size);
        Page<User> userPage = userMapper.selectPage(pageParam, null);
        
        List<UserDTO> dtoList = userPage.getRecords().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
            
        return PageResponse.<UserDTO>builder()
            .data(dtoList)
            .total(userPage.getTotal())
            .page(page)
            .pageSize(size)
            .totalPages((int) Math.ceil((double) userPage.getTotal() / size))
            .build();
    }
}
```

**Go (GORM):**

```go
package service

import (
    "context"
    "gorm.io/gorm"
)

type UserService struct {
    db *gorm.DB
}

func (s *UserService) ListUsers(ctx context.Context, page, size int) (*dto.PageResponse[dto.UserDTO], error) {
    var users []model.User
    var total int64
    
    // 获取总数
    if err := s.db.WithContext(ctx).Model(&model.User{}).Count(&total).Error; err != nil {
        return nil, err
    }
    
    // 分页查询
    offset := (page - 1) * size
    if err := s.db.WithContext(ctx).Offset(offset).Limit(size).Find(&users).Error; err != nil {
        return nil, err
    }
    
    // 转换DTO
    dtoList := make([]dto.UserDTO, len(users))
    for i, user := range users {
        dtoList[i] = convertToDTO(&user)
    }
    
    resp := dto.NewPageResponse(dtoList, total, page, size)
    return &resp, nil
}
```

### 5.2 Time Serialization

**统一时间处理:**

```go
package util

import (
    "encoding/json"
    "time"
)

const TimeFormat = "2006-01-02 15:04:05"

// JSONTime 自定义时间类型
type JSONTime time.Time

func (t JSONTime) MarshalJSON() ([]byte, error) {
    formatted := "\"" + time.Time(t).Format(TimeFormat) + "\""
    return []byte(formatted), nil
}

func (t *JSONTime) UnmarshalJSON(data []byte) error {
    s := string(data)
    s = s[1 : len(s)-1] // 去除引号
    parsed, err := time.Parse(TimeFormat, s)
    if err != nil {
        return err
    }
    *t = JSONTime(parsed)
    return nil
}

func (t JSONTime) String() string {
    return time.Time(t).Format(TimeFormat)
}

// 使用
type Entity struct {
    CreatedAt JSONTime `json:"createdAt"`
}
```

### 5.3 Null Handling

**使用指针表示Nullable:**

```go
package model

import (
    "database/sql"
    "time"
)

// 方式1: 使用指针
type Product struct {
    ID          int
    Name        string
    Description *string    // 可为null
    Price       float64
    DeletedAt   *time.Time // 可为null
}

// 方式2: 使用sql.Null类型
type ProductV2 struct {
    ID          int
    Name        string
    Description sql.NullString  // 可为null
    Price       float64
    DeletedAt   sql.NullTime    // 可为null
}

// 方式3: 使用gorm.io/datatypes
type ProductV3 struct {
    ID          int
    Name        string
    Description datatypes.JSON  // JSON类型
}
```

### 5.4 Enum Handling

```go
package enum

// UserStatus 用户状态
type UserStatus int

const (
    UserStatusActive UserStatus = iota + 1
    UserStatusInactive
    UserStatusBanned
)

func (s UserStatus) String() string {
    switch s {
    case UserStatusActive:
        return "active"
    case UserStatusInactive:
        return "inactive"
    case UserStatusBanned:
        return "banned"
    default:
        return "unknown"
    }
}

// 数据库扫描
func (s *UserStatus) Scan(value interface{}) error {
    if v, ok := value.(int64); ok {
        *s = UserStatus(v)
    }
    return nil
}

// 数据库值
func (s UserStatus) Value() (driver.Value, error) {
    return int64(s), nil
}
```

---

## Entity Examples

### 6.1 User Entity

**Java:**

```java
@Data
@TableName("user")
public class User implements Serializable {
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;
    
    @TableField("username")
    private String username;
    
    @TableField("email")
    private String email;
    
    @TableField("password")
    private String password;
    
    @TableField("phone")
    private String phone;
    
    @TableField("avatar")
    private String avatar;
    
    @TableField("status")
    private String status = "active";
    
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
```

**Go:**

```go
package model

import (
    "time"
    "gorm.io/gorm"
)

// User 用户实体
type User struct {
    ID        int            `gorm:"primaryKey;autoIncrement" json:"id"`
    Username  string         `gorm:"column:username;not null;unique;size:50" json:"username"`
    Email     string         `gorm:"column:email;not null;unique;size:100" json:"email"`
    Password  string         `gorm:"column:password;not null;size:255" json:"-"`
    Phone     string         `gorm:"column:phone;size:20" json:"phone,omitempty"`
    Avatar    string         `gorm:"column:avatar;size:500" json:"avatar,omitempty"`
    Status    string         `gorm:"column:status;size:20;default:active" json:"status"`
    CreatedAt time.Time      `gorm:"column:created_at;autoCreateTime" json:"createdAt"`
    UpdatedAt time.Time      `gorm:"column:updated_at;autoUpdateTime" json:"updatedAt"`
    DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (User) TableName() string {
    return "user"
}

// BeforeCreate 创建前钩子
func (u *User) BeforeCreate(tx *gorm.DB) error {
    if u.Status == "" {
        u.Status = "active"
    }
    return nil
}
```

### 6.2 Order Entity (关联示例)

**Java:**

```java
@Data
@TableName("product_order")
public class ProductOrder implements Serializable {
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;
    
    @TableField("order_no")
    private String orderNo;
    
    @TableField("user_id")
    private Integer userId;
    
    @TableField("total_price")
    private BigDecimal totalPrice;
    
    @TableField("status")
    private String status = "pending";
    
    @TableField(exist = false)
    private List<ProductOrderItem> items;
    
    @TableField(exist = false)
    private User user;
}
```

**Go:**

```go
package model

import (
    "time"
    "github.com/shopspring/decimal"
    "gorm.io/gorm"
)

// ProductOrder 商品订单
type ProductOrder struct {
    ID              int             `gorm:"primaryKey;autoIncrement" json:"id"`
    OrderNo         string          `gorm:"column:order_no;not null;unique;size:32" json:"orderNo"`
    UserID          int             `gorm:"column:user_id;not null;index" json:"userId"`
    MerchantID      int             `gorm:"column:merchant_id;not null;index" json:"merchantId"`
    TotalPrice      decimal.Decimal `gorm:"column:total_price;type:decimal(10,2);not null" json:"totalPrice"`
    Freight         decimal.Decimal `gorm:"column:freight;type:decimal(10,2);default:0" json:"freight"`
    Status          string          `gorm:"column:status;size:20;default:pending" json:"status"`
    PayMethod       string          `gorm:"column:pay_method;size:20" json:"payMethod,omitempty"`
    Remark          string          `gorm:"column:remark;size:500" json:"remark,omitempty"`
    ShippingAddress string          `gorm:"column:shipping_address;size:500" json:"shippingAddress,omitempty"`
    PaidAt          *time.Time      `gorm:"column:paid_at" json:"paidAt,omitempty"`
    ShippedAt       *time.Time      `gorm:"column:shipped_at" json:"shippedAt,omitempty"`
    CompletedAt     *time.Time      `gorm:"column:completed_at" json:"completedAt,omitempty"`
    CancelledAt     *time.Time      `gorm:"column:cancelled_at" json:"cancelledAt,omitempty"`
    CreatedAt       time.Time       `gorm:"column:created_at;autoCreateTime" json:"createdAt"`
    UpdatedAt       time.Time       `gorm:"column:updated_at;autoUpdateTime" json:"updatedAt"`
    DeletedAt       gorm.DeletedAt  `gorm:"index" json:"-"`
    
    // 关联
    Items    []ProductOrderItem `gorm:"foreignKey:OrderID" json:"items,omitempty"`
    User     *User              `gorm:"foreignKey:UserID" json:"user,omitempty"`
    Merchant *Merchant          `gorm:"foreignKey:MerchantID" json:"merchant,omitempty"`
}

func (ProductOrder) TableName() string {
    return "product_order"
}

// ProductOrderItem 订单商品项
type ProductOrderItem struct {
    ID        int             `gorm:"primaryKey;autoIncrement" json:"id"`
    OrderID   int             `gorm:"column:order_id;not null;index" json:"orderId"`
    ProductID int             `gorm:"column:product_id;not null" json:"productId"`
    Quantity  int             `gorm:"column:quantity;not null" json:"quantity"`
    Price     decimal.Decimal `gorm:"column:price;type:decimal(10,2);not null" json:"price"`
    
    // 关联
    Product *Product `gorm:"foreignKey:ProductID" json:"product,omitempty"`
}

func (ProductOrderItem) TableName() string {
    return "product_order_item"
}
```

---

## 完整类型映射速查表

| Java | Go | GORM标签 | JSON标签 |
|------|-----|----------|----------|
| `Integer id` | `int` | `primaryKey;autoIncrement` | `json:"id"` |
| `String username` | `string` | `size:50;not null;unique` | `json:"username"` |
| `String password` | `string` | `size:255;not null` | `json:"-"` |
| `String email` | `string` | `size:100;unique` | `json:"email"` |
| `String phone` | `string` | `size:20` | `json:"phone,omitempty"` |
| `String avatar` | `string` | `size:500` | `json:"avatar,omitempty"` |
| `BigDecimal price` | `decimal.Decimal` | `type:decimal(10,2)` | `json:"price"` |
| `Integer stock` | `int` | `default:0` | `json:"stock"` |
| `Boolean isDefault` | `bool` | `default:false` | `json:"isDefault"` |
| `LocalDateTime createdAt` | `time.Time` | `autoCreateTime` | `json:"createdAt"` |
| `LocalDateTime updatedAt` | `time.Time` | `autoUpdateTime` | `json:"updatedAt"` |
| `LocalDateTime deletedAt` | `gorm.DeletedAt` | `index` | `json:"-"` |
| `String status` | `string` | `size:20;default:active` | `json:"status"` |
| `Integer age` | `int` | `check:age >= 0` | `json:"age"` |
| `Double rating` | `float64` | - | `json:"rating"` |
| `Long count` | `int64` | - | `json:"count"` |
| `List<T> items` | `[]T` | `foreignKey:ParentID` | `json:"items,omitempty"` |
| `T parent` | `*T` | `belongsTo:ParentID` | `json:"parent,omitempty"` |

---

## 推荐Go项目结构

```
project/
├── cmd/                    # 应用程序入口
│   └── api/
│       └── main.go
├── internal/               # 私有代码
│   ├── config/            # 配置
│   ├── handler/           # HTTP处理器
│   ├── service/           # 业务逻辑
│   ├── repository/        # 数据访问
│   ├── model/             # 数据模型(实体)
│   └── dto/               # 数据传输对象
├── pkg/                    # 公共库
│   ├── util/              # 工具函数
│   ├── validator/         # 验证器
│   └── enum/              # 枚举定义
├── migrations/             # 数据库迁移
├── docs/                   # 文档
├── go.mod
└── go.sum
```

## 依赖推荐

| 用途 | 库 | 安装命令 |
|------|-----|----------|
| Web框架 | Gin | `go get -u github.com/gin-gonic/gin` |
| ORM | GORM | `go get -u gorm.io/gorm` |
| MySQL驱动 | GORM MySQL | `go get -u gorm.io/driver/mysql` |
| 验证 | go-playground/validator | `go get -u github.com/go-playground/validator/v10` |
| 高精度小数 | shopspring/decimal | `go get -u github.com/shopspring/decimal` |
| JWT | golang-jwt/jwt | `go get -u github.com/golang-jwt/jwt/v5` |
| 配置 | viper | `go get -u github.com/spf13/viper` |
| 日志 | zap | `go get -u go.uber.org/zap` |
| 测试 | testify | `go get -u github.com/stretchr/testify` |
