# 测试规范文档

## 1. 测试命名规范

### 1.1 测试类命名
- **单元测试**: `{ClassName}Test.java`
  - 示例: `UserServiceTest.java`, `ProductServiceTest.java`
- **集成测试**: `{ClassName}IntegrationTest.java`
  - 示例: `UserAuthenticationIntegrationTest.java`
- **API测试**: `{ClassName}ApiTest.java`
  - 示例: `UserApiTest.java`
- **性能测试**: `{ClassName}PerformanceTest.java`
  - 示例: `CachePerformanceTest.java`

### 1.2 测试方法命名
使用 `@DisplayName` 注解提供清晰的中文描述，方法名使用 `test{方法名}_{场景}` 格式：

```java
@Test
@DisplayName("用户创建 - 正常创建")
void testCreate_Success() {
    // ...
}

@Test
@DisplayName("用户创建 - 重复邮箱")
void testCreate_DuplicateEmail() {
    // ...
}
```

### 1.3 测试分组
使用 `@Nested` 注解对测试进行逻辑分组：

```java
@DisplayName("UserService 单元测试")
class UserServiceTest {

    @Nested
    @DisplayName("用户创建测试")
    class CreateUserTests {
        // 创建相关测试
    }

    @Nested
    @DisplayName("用户查询测试")
    class QueryUserTests {
        // 查询相关测试
    }
}
```

## 2. 测试代码规范

### 2.1 测试结构 (AAA模式)
每个测试应遵循 Arrange-Act-Assert 模式：

```java
@Test
@DisplayName("用户登录 - 成功")
void testLogin_Success() {
    // Arrange (准备)
    String username = "testuser";
    String password = "password123";
    User mockUser = createTestUser();
    when(userMapper.selectOne(any())).thenReturn(mockUser);
    
    // Act (执行)
    User result = userService.login(username, password);
    
    // Assert (断言)
    assertThat(result).isNotNull();
    assertThat(result.getUsername()).isEqualTo("testuser");
    verify(userMapper, times(1)).selectOne(any());
}
```

### 2.2 使用 AssertJ 断言
推荐使用 AssertJ 的流式断言：

```java
// 推荐
assertThat(result)
    .isNotNull()
    .extracting("username", "email")
    .containsExactly("testuser", "test@example.com");

// 不推荐
assertNotNull(result);
assertEquals("testuser", result.getUsername());
assertEquals("test@example.com", result.getEmail());
```

### 2.3 使用 Mockito Mock
```java
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserMapper userMapper;

    @InjectMocks
    private UserService userService;

    @Test
    void testExample() {
        when(userMapper.selectById(1)).thenReturn(mockUser);
        // ...
    }
}
```

### 2.4 参数化测试
对于多个相似测试场景，使用参数化测试：

```java
@ParameterizedTest
@CsvSource({
    "user1, user1@example.com",
    "user2, user2@example.com",
    "user3, user3@example.com"
})
@DisplayName("参数化测试 - 创建不同用户")
void testCreate_Parameterized(String username, String email) {
    // 测试逻辑
}
```

## 3. 测试覆盖率要求

### 3.1 覆盖率目标
- **Service层**: 不低于 90%
- **Controller层**: 不低于 80%
- **整体项目**: 不低于 80%

### 3.2 覆盖范围
必须覆盖以下场景：
- ✅ 正常流程 (Happy Path)
- ✅ 异常流程 (Exception Cases)
- ✅ 边界条件 (Boundary Conditions)
- ✅ 空值/Null值处理
- ✅ 并发场景（如适用）

### 3.3 覆盖率检查
JaCoCo 配置在 `pom.xml` 中：

```xml
<rule>
    <element>PACKAGE</element>
    <limits>
        <limit>
            <counter>LINE</counter>
            <value>COVEREDRATIO</value>
            <minimum>0.80</minimum>
        </limit>
    </limits>
</rule>
```

## 4. 测试类型划分

### 4.1 单元测试
- **范围**: 单个类或方法
- **依赖**: 使用 Mock 隔离外部依赖
- **执行**: 快速，无外部资源
- **命名**: `*Test.java`
- **运行**: `mvn test`

### 4.2 集成测试
- **范围**: 多个组件协作
- **依赖**: 使用真实数据库、Redis等
- **执行**: 使用 TestContainers
- **命名**: `*IntegrationTest.java`
- **运行**: `mvn verify -Pintegration-test`

### 4.3 API测试
- **范围**: 完整的HTTP请求响应流程
- **依赖**: 使用 MockMvc
- **执行**: 快速，无需启动完整服务器
- **命名**: `*ApiTest.java`
- **运行**: `mvn verify -Papi-test`

### 4.4 性能测试
- **范围**: 性能指标验证
- **工具**: JMH
- **命名**: `*PerformanceTest.java`
- **运行**: `mvn test -Pperformance-test`

## 5. 测试数据管理

### 5.1 使用 TestDataFactory
统一使用 `TestDataFactory` 创建测试数据：

```java
@Test
void testExample() {
    User user = TestDataFactory.createUser();
    Product product = TestDataFactory.createProduct("Test Product", new BigDecimal("99.99"), 100);
}
```

### 5.2 测试数据隔离
- 每个测试方法应独立，不依赖其他测试
- 使用 `@BeforeEach` 初始化测试数据
- 使用 `@Transactional` 自动回滚数据库操作

## 6. CI/CD 集成

### 6.1 测试执行流程
1. **编译检查**: `mvn compile`
2. **单元测试**: `mvn test`
3. **集成测试**: `mvn verify`
4. **覆盖率报告**: `mvn jacoco:report`
5. **质量检查**: SonarQube 扫描

### 6.2 失败处理
- 测试失败时，CI 流水线停止
- 必须修复所有失败的测试才能合并代码
- 覆盖率不达标时，构建失败

## 7. 最佳实践

### 7.1 测试独立性
```java
// 推荐：每个测试独立
@BeforeEach
void setUp() {
    testUser = TestDataFactory.createUser();
}

// 不推荐：测试之间共享状态
static User sharedUser;
```

### 7.2 测试可读性
```java
// 推荐：清晰的测试描述
@Test
@DisplayName("用户登录 - 邮箱不存在时返回null")
void testLogin_EmailNotFound() {
    // ...
}

// 不推荐：模糊的测试描述
@Test
void testLogin1() {
    // ...
}
```

### 7.3 异常测试
```java
@Test
@DisplayName("创建用户 - 邮箱重复时抛出异常")
void testCreate_DuplicateEmail() {
    when(userMapper.selectOne(any())).thenReturn(existingUser);
    
    assertThatThrownBy(() -> userService.create(user))
        .isInstanceOf(DuplicateEmailException.class)
        .hasMessageContaining("邮箱已存在");
}
```

### 7.4 超时测试
```java
@Test
@Timeout(value = 2, unit = TimeUnit.SECONDS)
@DisplayName("查询性能测试 - 应在2秒内完成")
void testQueryPerformance() {
    // 性能测试逻辑
}
```

## 8. 测试报告

### 8.1 生成报告
```bash
# 生成 JaCoCo 覆盖率报告
mvn jacoco:report

# 报告位置
target/site/jacoco/index.html
```

### 8.2 查看报告
- **本地**: 打开 `target/site/jacoco/index.html`
- **CI**: GitHub Actions Artifacts 中下载
- **SonarQube**: 项目仪表板查看

## 9. 常见问题

### 9.1 测试数据库配置
使用 H2 内存数据库进行单元测试：
```yaml
spring:
  datasource:
    url: jdbc:h2:mem:testdb
    driver-class-name: org.h2.Driver
```

### 9.2 TestContainers 配置
集成测试使用 TestContainers：
```java
@Container
static MySQLContainer<?> mysql = new MySQLContainer<>("mysql:8.0");
```

### 9.3 Mock 静态方法
使用 Mockito Inline：
```xml
<dependency>
    <groupId>org.mockito</groupId>
    <artifactId>mockito-inline</artifactId>
    <version>5.8.0</version>
    <scope>test</scope>
</dependency>
```

## 10. 持续改进

### 10.1 定期审查
- 每月审查测试覆盖率
- 删除过时或冗余的测试
- 更新测试数据工厂

### 10.2 团队培训
- 新成员入职培训
- 定期分享测试最佳实践
- 代码评审中关注测试质量

---

**最后更新**: 2024-01-01  
**维护者**: 开发团队
