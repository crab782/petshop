# Java Spring Boot 到 Go Gin 类型映射指南

本文档提供从 Java Spring Boot 迁移到 Go Gin 框架时的完整类型映射参考。

## 目录

1. [类型系统概述](#1-类型系统概述)
2. [基本类型映射](#2-基本类型映射)
3. [包装类型映射](#3-包装类型映射)
4. [集合类型映射](#4-集合类型映射)
5. [时间类型映射](#5-时间类型映射)
6. [特殊类型映射](#6-特殊类型映射)
7. [面向对象到 Go 模式](#7-面向对象到-go-模式)

---

## 1. 类型系统概述

### Java 类型系统特点

- **静态类型**：编译时类型检查
- **面向对象**：一切皆对象（除基本类型）
- **泛型支持**：编译时类型擦除
- **空值**：任何引用类型可为 `null`
- **继承体系**：单继承、多实现

### Go 类型系统特点

- **静态类型**：编译时类型检查
- **值语义**：默认按值传递
- **零值初始化**：所有类型有默认零值
- **空值**：使用 `nil`（仅引用类型）
- **组合优于继承**：通过嵌入实现复用
- **结构类型**：接口实现是隐式的

### 关键差异

| 特性 | Java | Go |
|------|------|-----|
| 空值处理 | `null` 可用于任何引用类型 | `nil` 仅用于指针、切片、map、channel、函数、接口 |
| 泛型 | 编译时擦除 | Go 1.18+ 原生支持 |
| 异常处理 | `try-catch-finally` | 显式错误返回 `error` |
| 继承 | `extends`/`implements` | 组合（embedding） |
| 访问控制 | `public`/`private`/`protected` | 首字母大小写 |

---

## 2. 基本类型映射

### 2.1 基本类型对照表

| Java 类型 | Go 类型 | 大小 | 范围/说明 | 示例代码 |
|-----------|---------|------|-----------|----------|
| `byte` | `int8` 或 `byte` | 8-bit | -128 ~ 127 | `var b byte = 127` |
| `short` | `int16` | 16-bit | -32768 ~ 32767 | `var s int16 = 1000` |
| `int` | `int` 或 `int32` | 32/64-bit | 平台相关 | `var i int = 42` |
| `long` | `int64` | 64-bit | -2^63 ~ 2^63-1 | `var l int64 = 1000000` |
| `float` | `float32` | 32-bit | IEEE-754 | `var f float32 = 3.14` |
| `double` | `float64` | 64-bit | IEEE-754 | `var d float64 = 3.14159` |
| `boolean` | `bool` | 1-bit | `true`/`false` | `var b bool = true` |
| `char` | `rune` | 32-bit | Unicode 码点 | `var r rune = '中'` |

### 2.2 代码示例

**Java:**
```java
public class PrimitiveTypes {
    private byte byteValue = 127;
    private short shortValue = 1000;
    private int intValue = 42;
    private long longValue = 1000000L;
    private float floatValue = 3.14f;
    private double doubleValue = 3.14159;
    private boolean boolValue = true;
    private char charValue = 'A';
}
```

**Go:**
```go
package main

type PrimitiveTypes struct {
    ByteValue   int8    `json:"byteValue"`
    ShortValue  int16   `json:"shortValue"`
    IntValue    int     `json:"intValue"`
    LongValue   int64   `json:"longValue"`
    FloatValue  float32 `json:"floatValue"`
    DoubleValue float64 `json:"doubleValue"`
    BoolValue   bool    `json:"boolValue"`
    CharValue   rune    `json:"charValue"`
}

func main() {
    p := PrimitiveTypes{
        ByteValue:   127,
        ShortValue:  1000,
        IntValue:    42,
        LongValue:   1000000,
        FloatValue:  3.14,
        DoubleValue: 3.14159,
        BoolValue:   true,
        CharValue:   'A',
    }
}
```

### 2.3 无符号类型

Go 提供无符号整数类型，Java 需通过 `long` 模拟：

| Java 模拟 | Go 类型 | 范围 |
|-----------|---------|------|
| `long` (0 ~ 2^32-1) | `uint32` | 0 ~ 4294967295 |
| `BigInteger` | `uint64` | 0 ~ 18446744073709551615 |

```go
// Go 无符号类型示例
var unsigned32 uint32 = 4000000000
var unsigned64 uint64 = 18000000000000000000
```

---

## 3. 包装类型映射

### 3.1 包装类型对照表

| Java 包装类型 | Go 类型 | 空值处理 | 说明 |
|---------------|---------|----------|------|
| `Byte` | `*int8` | `nil` | 指针表示可为空 |
| `Short` | `*int16` | `nil` | 指针表示可为空 |
| `Integer` | `*int` 或 `*int32` | `nil` | 指针表示可为空 |
| `Long` | `*int64` | `nil` | 指针表示可为空 |
| `Float` | `*float32` | `nil` | 指针表示可为空 |
| `Double` | `*float64` | `nil` | 指针表示可为空 |
| `Boolean` | `*bool` | `nil` | 指针表示可为空 |
| `Character` | `*rune` | `nil` | 指针表示可为空 |
| `String` | `string` 或 `*string` | `""` 或 `nil` | 字符串本身可为空 |

### 3.2 使用 sql.Null 类型处理数据库 NULL

```go
package model

import (
    "database/sql"
    "time"
)

type User struct {
    ID        int64           `gorm:"primaryKey" json:"id"`
    Name      string          `gorm:"not null" json:"name"`
    Age       sql.NullInt32   `json:"age"`        // 可为空的整数
    Email     sql.NullString  `json:"email"`      // 可为空的字符串
    Score     sql.NullFloat64 `json:"score"`      // 可为空的浮点数
    IsActive  sql.NullBool    `json:"isActive"`   // 可为空的布尔值
    CreatedAt time.Time       `json:"createdAt"`
}
```

### 3.3 自定义 Null 类型（更友好的 JSON 处理）

```go
package types

import (
    "database/sql/driver"
    "encoding/json"
    "fmt"
)

// NullInt32 可空的 int32
type NullInt32 struct {
    Int32 int32 `json:"-"`
    Valid bool  `json:"-"`
}

func (n *NullInt32) Scan(value interface{}) error {
    if value == nil {
        n.Int32, n.Valid = 0, false
        return nil
    }
    n.Valid = true
    switch v := value.(type) {
    case int64:
        n.Int32 = int32(v)
    case int32:
        n.Int32 = v
    case int:
        n.Int32 = int32(v)
    default:
        return fmt.Errorf("cannot scan %T into NullInt32", value)
    }
    return nil
}

func (n NullInt32) Value() (driver.Value, error) {
    if !n.Valid {
        return nil, nil
    }
    return int64(n.Int32), nil
}

func (n NullInt32) MarshalJSON() ([]byte, error) {
    if !n.Valid {
        return []byte("null"), nil
    }
    return json.Marshal(n.Int32)
}

func (n *NullInt32) UnmarshalJSON(data []byte) error {
    if string(data) == "null" {
        n.Int32, n.Valid = 0, false
        return nil
    }
    n.Valid = true
    return json.Unmarshal(data, &n.Int32)
}
```

---

## 4. 集合类型映射

### 4.1 集合类型对照表

| Java 集合 | Go 类型 | 说明 | 适用场景 |
|-----------|---------|------|----------|
| `List<T>` | `[]T` (slice) | 动态数组 | 有序列表 |
| `ArrayList<T>` | `[]T` | 动态数组 | 频繁读取 |
| `LinkedList<T>` | `[]T` 或 `list.List` | 双向链表 | 频繁插入删除 |
| `Set<T>` | `map[T]struct{}` | 使用 map 模拟 | 去重集合 |
| `HashSet<T>` | `map[T]struct{}` | hash 实现 | 快速查找 |
| `TreeSet<T>` | 排序后 `[]T` | 需手动排序 | 有序集合 |
| `Map<K, V>` | `map[K]V` | 内置 map | 键值对存储 |
| `HashMap<K, V>` | `map[K]V` | hash 实现 | 快速查找 |
| `TreeMap<K, V>` | 自定义结构 | 需配合排序 | 有序键值对 |
| `Queue<T>` | `chan T` 或 `[]T` | channel 或 slice | 队列 |
| `Stack<T>` | `[]T` | slice 模拟 | 栈 |

### 4.2 List 映射

**Java:**
```java
List<String> names = new ArrayList<>();
names.add("Alice");
names.add("Bob");
names.add(0, "Charlie"); // 插入到头部

String first = names.get(0);        // 获取
names.remove(1);                     // 删除
int size = names.size();             // 大小
boolean exists = names.contains("Alice"); // 包含检查
```

**Go:**
```go
package main

import "fmt"

func main() {
    // 创建 slice
    names := []string{"Alice", "Bob"}
    
    // 追加元素
    names = append(names, "Charlie")
    
    // 插入到头部
    names = append([]string{"David"}, names...)
    
    // 获取元素
    first := names[0]
    
    // 删除元素（索引 1）
    names = append(names[:1], names[2:]...)
    
    // 大小
    size := len(names)
    
    // 包含检查
    exists := contains(names, "Alice")
    
    fmt.Println(first, size, exists)
}

func contains(slice []string, item string) bool {
    for _, s := range slice {
        if s == item {
            return true
        }
    }
    return false
}
```

### 4.3 Set 映射

**Java:**
```java
Set<String> uniqueNames = new HashSet<>();
uniqueNames.add("Alice");
uniqueNames.add("Bob");
uniqueNames.add("Alice"); // 重复，不会添加

boolean exists = uniqueNames.contains("Alice");
uniqueNames.remove("Bob");
int size = uniqueNames.size();
```

**Go:**
```go
package main

// StringSet 字符串集合
type StringSet map[string]struct{}

func NewStringSet() StringSet {
    return make(StringSet)
}

func (s StringSet) Add(item string) {
    s[item] = struct{}{}
}

func (s StringSet) Contains(item string) bool {
    _, exists := s[item]
    return exists
}

func (s StringSet) Remove(item string) {
    delete(s, item)
}

func (s StringSet) Size() int {
    return len(s)
}

func (s StringSet) ToSlice() []string {
    result := make([]string, 0, len(s))
    for item := range s {
        result = append(result, item)
    }
    return result
}

// 泛型 Set（Go 1.18+）
type Set[T comparable] map[T]struct{}

func NewSet[T comparable]() Set[T] {
    return make(Set[T])
}

func (s Set[T]) Add(item T) {
    s[item] = struct{}{}
}

func (s Set[T]) Contains(item T) bool {
    _, exists := s[item]
    return exists
}

func main() {
    // 使用字符串 Set
    uniqueNames := NewStringSet()
    uniqueNames.Add("Alice")
    uniqueNames.Add("Bob")
    uniqueNames.Add("Alice") // 重复，不会添加
    
    exists := uniqueNames.Contains("Alice")
    uniqueNames.Remove("Bob")
    size := uniqueNames.Size()
    
    // 使用泛型 Set
    intSet := NewSet[int]()
    intSet.Add(1)
    intSet.Add(2)
}
```

### 4.4 Map 映射

**Java:**
```java
Map<String, Integer> scores = new HashMap<>();
scores.put("Alice", 100);
scores.put("Bob", 90);

Integer aliceScore = scores.get("Alice");
scores.remove("Bob");
boolean hasAlice = scores.containsKey("Alice");
int size = scores.size();

// 遍历
for (Map.Entry<String, Integer> entry : scores.entrySet()) {
    System.out.println(entry.getKey() + ": " + entry.getValue());
}
```

**Go:**
```go
package main

import "fmt"

func main() {
    // 创建 map
    scores := map[string]int{
        "Alice": 100,
        "Bob":   90,
    }
    
    // 或使用 make
    scores = make(map[string]int)
    scores["Alice"] = 100
    scores["Bob"] = 90
    
    // 获取值（注意：如果不存在返回零值）
    aliceScore := scores["Alice"]
    
    // 安全获取（检查是否存在）
    if score, exists := scores["Charlie"]; exists {
        fmt.Println("Charlie's score:", score)
    } else {
        fmt.Println("Charlie not found")
    }
    
    // 删除
    delete(scores, "Bob")
    
    // 检查 key 是否存在
    _, hasAlice := scores["Alice"]
    
    // 大小
    size := len(scores)
    
    // 遍历
    for name, score := range scores {
        fmt.Printf("%s: %d\n", name, score)
    }
    
    fmt.Println(aliceScore, hasAlice, size)
}
```

---

## 5. 时间类型映射

### 5.1 时间类型对照表

| Java 类型 | Go 类型 | 说明 |
|-----------|---------|------|
| `java.util.Date` | `time.Time` | 时间点 |
| `java.time.LocalDateTime` | `time.Time` | 本地日期时间 |
| `java.time.LocalDate` | `time.Time` 或自定义类型 | 本地日期 |
| `java.time.LocalTime` | `time.Time` 或自定义类型 | 本地时间 |
| `java.time.ZonedDateTime` | `time.Time` | 带时区时间 |
| `java.time.Instant` | `time.Time` | 时间戳 |
| `java.time.Duration` | `time.Duration` | 时间段 |

### 5.2 时间类型使用示例

**Java:**
```java
import java.time.*;
import java.time.format.DateTimeFormatter;

public class TimeExample {
    public static void main(String[] args) {
        // 当前时间
        LocalDateTime now = LocalDateTime.now();
        
        // 创建特定时间
        LocalDateTime specific = LocalDateTime.of(2024, 1, 15, 10, 30, 0);
        
        // 格式化
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        String formatted = now.format(formatter);
        
        // 解析
        LocalDateTime parsed = LocalDateTime.parse("2024-01-15 10:30:00", formatter);
        
        // 时间戳
        long epochMilli = Instant.now().toEpochMilli();
        
        // 时间段
        Duration duration = Duration.between(specific, now);
        long minutes = duration.toMinutes();
    }
}
```

**Go:**
```go
package main

import (
    "fmt"
    "time"
)

func main() {
    // 当前时间
    now := time.Now()
    
    // 创建特定时间
    specific := time.Date(2024, 1, 15, 10, 30, 0, 0, time.Local)
    
    // 格式化
    formatted := now.Format("2006-01-02 15:04:05")
    
    // 解析
    parsed, _ := time.Parse("2006-01-02 15:04:05", "2024-01-15 10:30:00")
    
    // 时间戳（毫秒）
    epochMilli := now.UnixMilli()
    
    // 时间段
    duration := now.Sub(specific)
    minutes := duration.Minutes()
    
    fmt.Println(formatted, parsed, epochMilli, minutes)
}
```

### 5.3 自定义日期类型（仅日期）

```go
package types

import (
    "database/sql/driver"
    "encoding/json"
    "fmt"
    "time"
)

// Date 仅日期类型
type Date struct {
    Year  int `json:"year"`
    Month int `json:"month"`
    Day   int `json:"day"`
}

func NewDate(t time.Time) Date {
    return Date{
        Year:  t.Year(),
        Month: int(t.Month()),
        Day:   t.Day(),
    }
}

func (d Date) ToTime() time.Time {
    return time.Date(d.Year, time.Month(d.Month), d.Day, 0, 0, 0, 0, time.Local)
}

func (d Date) String() string {
    return fmt.Sprintf("%04d-%02d-%02d", d.Year, d.Month, d.Day)
}

func (d Date) MarshalJSON() ([]byte, error) {
    return json.Marshal(d.String())
}

func (d *Date) UnmarshalJSON(data []byte) error {
    var s string
    if err := json.Unmarshal(data, &s); err != nil {
        return err
    }
    t, err := time.Parse("2006-01-02", s)
    if err != nil {
        return err
    }
    *d = NewDate(t)
    return nil
}

func (d Date) Value() (driver.Value, error) {
    return d.ToTime(), nil
}

func (d *Date) Scan(value interface{}) error {
    if value == nil {
        *d = Date{}
        return nil
    }
    switch v := value.(type) {
    case time.Time:
        *d = NewDate(v)
    default:
        return fmt.Errorf("cannot scan %T into Date", value)
    }
    return nil
}
```

### 5.4 GORM 时间戳自动处理

```go
package model

import (
    "time"
    "gorm.io/gorm"
)

type BaseModel struct {
    ID        uint64         `gorm:"primaryKey" json:"id"`
    CreatedAt time.Time      `json:"createdAt"`
    UpdatedAt time.Time      `json:"updatedAt"`
    DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

// 自定义时间格式 JSON 序列化
type JSONTime time.Time

func (t JSONTime) MarshalJSON() ([]byte, error) {
    formatted := time.Time(t).Format("2006-01-02 15:04:05")
    return []byte(`"` + formatted + `"`), nil
}

func (t *JSONTime) UnmarshalJSON(data []byte) error {
    s := string(data)
    s = s[1 : len(s)-1] // 去除引号
    parsed, err := time.Parse("2006-01-02 15:04:05", s)
    if err != nil {
        return err
    }
    *t = JSONTime(parsed)
    return nil
}
```

---

## 6. 特殊类型映射

### 6.1 特殊类型对照表

| Java 类型 | Go 类型 | 说明 |
|-----------|---------|------|
| `BigDecimal` | `decimal.Decimal` (shopspring) 或 `float64` | 精确小数 |
| `UUID` | `string` 或 `uuid.UUID` (google/uuid) | 唯一标识符 |
| `Enum` | `const` + `iota` 或 `string` | 枚举类型 |
| `Optional<T>` | `*T` | 可选类型 |
| `Stream<T>` | 函数式处理或循环 | 流式处理 |
| `CompletableFuture<T>` | `chan T` 或 `context.Context` | 异步处理 |

### 6.2 BigDecimal 映射

**Java:**
```java
import java.math.BigDecimal;
import java.math.RoundingMode;

public class DecimalExample {
    public static void main(String[] args) {
        BigDecimal price = new BigDecimal("99.99");
        BigDecimal quantity = new BigDecimal("3");
        
        // 算术运算
        BigDecimal total = price.multiply(quantity);
        BigDecimal discount = total.multiply(new BigDecimal("0.9"));
        
        // 舍入
        BigDecimal rounded = discount.setScale(2, RoundingMode.HALF_UP);
        
        // 比较
        int cmp = price.compareTo(new BigDecimal("100"));
    }
}
```

**Go:**
```go
package main

import (
    "fmt"
    "github.com/shopspring/decimal"
)

func main() {
    // 创建 Decimal
    price := decimal.RequireFromString("99.99")
    quantity := decimal.NewFromInt(3)
    
    // 算术运算
    total := price.Mul(quantity)
    discount := total.Mul(decimal.RequireFromString("0.9"))
    
    // 舍入
    rounded := discount.Round(2)
    
    // 比较
    cmp := price.Cmp(decimal.NewFromInt(100))
    
    // 转换为 float64（不推荐用于精确计算）
    floatVal, _ := price.Float64()
    
    fmt.Println(total, discount, rounded, cmp, floatVal)
}
```

### 6.3 UUID 映射

**Java:**
```java
import java.util.UUID;

public class UUIDExample {
    public static void main(String[] args) {
        // 生成 UUID
        UUID uuid = UUID.randomUUID();
        String uuidString = uuid.toString();
        
        // 解析
        UUID parsed = UUID.fromString("550e8400-e29b-41d4-a716-446655440000");
    }
}
```

**Go:**
```go
package main

import (
    "fmt"
    "github.com/google/uuid"
)

func main() {
    // 生成 UUID
    u := uuid.New()
    uuidString := u.String()
    
    // 解析
    parsed, err := uuid.Parse("550e8400-e29b-41d4-a716-446655440000")
    if err != nil {
        panic(err)
    }
    
    fmt.Println(uuidString, parsed)
}
```

### 6.4 Enum 映射

**Java:**
```java
public enum OrderStatus {
    PENDING("待处理"),
    CONFIRMED("已确认"),
    COMPLETED("已完成"),
    CANCELLED("已取消");
    
    private final String description;
    
    OrderStatus(String description) {
        this.description = description;
    }
    
    public String getDescription() {
        return description;
    }
}
```

**Go - 使用 const + iota:**
```go
package model

// OrderStatus 订单状态
type OrderStatus int

const (
    OrderStatusPending    OrderStatus = iota // 待处理
    OrderStatusConfirmed                     // 已确认
    OrderStatusCompleted                     // 已完成
    OrderStatusCancelled                     // 已取消
)

func (s OrderStatus) String() string {
    switch s {
    case OrderStatusPending:
        return "待处理"
    case OrderStatusConfirmed:
        return "已确认"
    case OrderStatusCompleted:
        return "已完成"
    case OrderStatusCancelled:
        return "已取消"
    default:
        return "未知"
    }
}

// 用于 JSON 序列化
func (s OrderStatus) MarshalJSON() ([]byte, error) {
    return json.Marshal(s.String())
}

func (s *OrderStatus) UnmarshalJSON(data []byte) error {
    var str string
    if err := json.Unmarshal(data, &str); err != nil {
        return err
    }
    switch str {
    case "待处理":
        *s = OrderStatusPending
    case "已确认":
        *s = OrderStatusConfirmed
    case "已完成":
        *s = OrderStatusCompleted
    case "已取消":
        *s = OrderStatusCancelled
    default:
        return fmt.Errorf("invalid OrderStatus: %s", str)
    }
    return nil
}
```

**Go - 使用 string 类型:**
```go
package model

// OrderStatus 订单状态（字符串版本）
type OrderStatus string

const (
    OrderStatusPending    OrderStatus = "pending"
    OrderStatusConfirmed  OrderStatus = "confirmed"
    OrderStatusCompleted  OrderStatus = "completed"
    OrderStatusCancelled  OrderStatus = "cancelled"
)

func (s OrderStatus) IsValid() bool {
    switch s {
    case OrderStatusPending, OrderStatusConfirmed, 
         OrderStatusCompleted, OrderStatusCancelled:
        return true
    default:
        return false
    }
}
```

### 6.5 Optional 映射

**Java:**
```java
import java.util.Optional;

public class OptionalExample {
    public Optional<String> findUserName(Long id) {
        // 可能返回空值
        if (id == null) {
            return Optional.empty();
        }
        return Optional.of("User" + id);
    }
    
    public void useOptional() {
        Optional<String> name = findUserName(1L);
        
        // 使用
        String value = name.orElse("Unknown");
        name.ifPresent(n -> System.out.println(n));
    }
}
```

**Go:**
```go
package main

// Optional 泛型可选类型（Go 1.18+）
type Optional[T any] struct {
    value T
    valid bool
}

func Some[T any](v T) Optional[T] {
    return Optional[T]{value: v, valid: true}
}

func None[T any]() Optional[T] {
    return Optional[T]{valid: false}
}

func (o Optional[T]) IsPresent() bool {
    return o.valid
}

func (o Optional[T]) OrElse(defaultValue T) T {
    if o.valid {
        return o.value
    }
    return defaultValue
}

func (o Optional[T]) IfPresent(fn func(T)) {
    if o.valid {
        fn(o.value)
    }
}

func (o Optional[T]) Get() (T, bool) {
    return o.value, o.valid
}

// 使用示例
func findUserName(id *int64) Optional[string] {
    if id == nil {
        return None[string]()
    }
    return Some(fmt.Sprintf("User%d", *id))
}

func main() {
    id := int64(1)
    name := findUserName(&id)
    
    // 使用
    value := name.OrElse("Unknown")
    name.IfPresent(func(n string) {
        fmt.Println(n)
    })
}
```

---

## 7. 面向对象到 Go 模式

### 7.1 继承到组合

**Java - 继承:**
```java
public class Animal {
    protected String name;
    
    public void speak() {
        System.out.println("Some sound");
    }
}

public class Dog extends Animal {
    private String breed;
    
    @Override
    public void speak() {
        System.out.println("Woof!");
    }
}
```

**Go - 组合:**
```go
package main

// Animal 基础结构
type Animal struct {
    Name string
}

func (a Animal) Speak() string {
    return "Some sound"
}

// Dog 通过嵌入组合 Animal
type Dog struct {
    Animal  // 嵌入（匿名字段）
    Breed string
}

func (d Dog) Speak() string {
    return "Woof!"
}

// 或者使用显式组合
type Cat struct {
    animal Animal  // 命名字段
    Color  string
}

func (c Cat) Speak() string {
    return "Meow!"
}

func main() {
    // 嵌入方式
    dog := Dog{
        Animal: Animal{Name: "Buddy"},
        Breed:  "Golden Retriever",
    }
    fmt.Println(dog.Name)  // 直接访问嵌入字段
    fmt.Println(dog.Speak())
    
    // 显式组合
    cat := Cat{
        animal: Animal{Name: "Kitty"},
        Color:  "White",
    }
    fmt.Println(cat.animal.Name)  // 通过字段访问
}
```

### 7.2 接口映射

**Java:**
```java
public interface Animal {
    void speak();
    String getName();
}

public class Dog implements Animal {
    private String name;
    
    @Override
    public void speak() {
        System.out.println("Woof!");
    }
    
    @Override
    public String getName() {
        return name;
    }
}
```

**Go:**
```go
package main

// Animal 接口
type Animal interface {
    Speak() string
    GetName() string
}

// Dog 实现 Animal 接口（隐式实现）
type Dog struct {
    name string
}

func (d Dog) Speak() string {
    return "Woof!"
}

func (d Dog) GetName() string {
    return d.name
}

// 使用接口
func MakeSound(a Animal) {
    fmt.Printf("%s says: %s\n", a.GetName(), a.Speak())
}

func main() {
    dog := Dog{name: "Buddy"}
    MakeSound(dog)  // Dog 自动实现 Animal 接口
}
```

### 7.3 泛型映射（Go 1.18+）

**Java:**
```java
public class Box<T> {
    private T content;
    
    public void setContent(T content) {
        this.content = content;
    }
    
    public T getContent() {
        return content;
    }
}

public class GenericMethod {
    public <T> void printArray(T[] array) {
        for (T element : array) {
            System.out.println(element);
        }
    }
}
```

**Go:**
```go
package main

// Box 泛型结构
type Box[T any] struct {
    content T
}

func (b *Box[T]) SetContent(content T) {
    b.content = content
}

func (b Box[T]) GetContent() T {
    return b.content
}

// 泛型函数
func PrintArray[T any](array []T) {
    for _, element := range array {
        fmt.Println(element)
    }
}

// 带约束的泛型
type Number interface {
    ~int | ~int8 | ~int16 | ~int32 | ~int64 |
    ~uint | ~uint8 | ~uint16 | ~uint32 | ~uint64 | ~uintptr |
    ~float32 | ~float64
}

func Sum[T Number](values []T) T {
    var sum T
    for _, v := range values {
        sum += v
    }
    return sum
}

func main() {
    // 使用泛型 Box
    intBox := Box[int]{}
    intBox.SetContent(42)
    fmt.Println(intBox.GetContent())
    
    stringBox := Box[string]{}
    stringBox.SetContent("Hello")
    fmt.Println(stringBox.GetContent())
    
    // 使用泛型函数
    PrintArray([]int{1, 2, 3})
    PrintArray([]string{"a", "b", "c"})
    
    // 使用带约束的泛型
    fmt.Println(Sum([]int{1, 2, 3}))
    fmt.Println(Sum([]float64{1.1, 2.2, 3.3}))
}
```

### 7.4 构造函数模式

**Java:**
```java
public class User {
    private Long id;
    private String name;
    private String email;
    
    // 私有构造函数
    private User() {}
    
    // Builder 模式
    public static class Builder {
        private User user = new User();
        
        public Builder id(Long id) {
            user.id = id;
            return this;
        }
        
        public Builder name(String name) {
            user.name = name;
            return this;
        }
        
        public Builder email(String email) {
            user.email = email;
            return this;
        }
        
        public User build() {
            return user;
        }
    }
}

// 使用
User user = new User.Builder()
    .id(1L)
    .name("Alice")
    .email("alice@example.com")
    .build();
```

**Go:**
```go
package main

// User 用户结构
type User struct {
    ID    int64
    Name  string
    Email string
}

// NewUser 构造函数
func NewUser(name, email string) *User {
    return &User{
        Name:  name,
        Email: email,
    }
}

// 函数选项模式（Functional Options Pattern）
type UserOption func(*User)

func WithID(id int64) UserOption {
    return func(u *User) {
        u.ID = id
    }
}

func WithName(name string) UserOption {
    return func(u *User) {
        u.Name = name
    }
}

func WithEmail(email string) UserOption {
    return func(u *User) {
        u.Email = email
    }
}

func NewUserWithOptions(options ...UserOption) *User {
    user := &User{}
    for _, opt := range options {
        opt(user)
    }
    return user
}

// Builder 模式
type UserBuilder struct {
    user *User
}

func NewUserBuilder() *UserBuilder {
    return &UserBuilder{user: &User{}}
}

func (b *UserBuilder) ID(id int64) *UserBuilder {
    b.user.ID = id
    return b
}

func (b *UserBuilder) Name(name string) *UserBuilder {
    b.user.Name = name
    return b
}

func (b *UserBuilder) Email(email string) *UserBuilder {
    b.user.Email = email
    return b
}

func (b *UserBuilder) Build() *User {
    return b.user
}

func main() {
    // 简单构造函数
    user1 := NewUser("Alice", "alice@example.com")
    
    // 函数选项模式
    user2 := NewUserWithOptions(
        WithID(1),
        WithName("Bob"),
        WithEmail("bob@example.com"),
    )
    
    // Builder 模式
    user3 := NewUserBuilder().
        ID(2).
        Name("Charlie").
        Email("charlie@example.com").
        Build()
    
    fmt.Println(user1, user2, user3)
}
```

---

## 总结

### 快速参考表

| Java 概念 | Go 等价物 | 备注 |
|-----------|-----------|------|
| `class` | `struct` | 值类型，使用指针实现引用语义 |
| `interface` | `interface` | 隐式实现，结构类型 |
| `extends` | 嵌入（embedding） | 组合优于继承 |
| `implements` | 自动实现 | 满足方法集即实现 |
| `null` | `nil` | 仅用于引用类型 |
| `try-catch` | `if err != nil` | 显式错误处理 |
| `final` | 常量或不可导出 | 使用首字母大小写控制访问 |
| `static` | 包级变量/函数 | 无类和实例之分 |
| `public` | 首字母大写 | 导出标识符 |
| `private` | 首字母小写 | 未导出标识符 |
| `synchronized` | `sync.Mutex` | 显式锁 |
| `Thread` | `goroutine` | 轻量级线程 |
| `Future` | `channel` | CSP 并发模型 |

### 迁移检查清单

- [ ] 将所有类转换为结构体
- [ ] 将继承关系转换为组合
- [ ] 将异常处理转换为错误返回
- [ ] 将集合类型转换为 slice 和 map
- [ ] 将包装类型转换为空指针或 sql.Null 类型
- [ ] 将日期时间类型转换为 time.Time
- [ ] 将 BigDecimal 转换为 decimal.Decimal
- [ ] 将枚举转换为 const + iota
- [ ] 将 Optional 转换为指针
- [ ] 调整访问控制（public/private → 大小写）
