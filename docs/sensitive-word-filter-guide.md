# 敏感词过滤模块使用说明

## 概述

敏感词过滤模块基于 DFA（Deterministic Finite Automaton，确定有穷自动机）算法实现，提供高效的敏感词检测、过滤功能。

## 功能特性

1. **DFA 算法**: O(n) 时间复杂度检测敏感词
2. **支持多种分类**: politics/pornography/violence/fraud/advertisement/abuse/other
3. **多级敏感度**: low/medium/high/critical
4. **实时检测**: 检测文本是否包含敏感词
5. **过滤替换**: 将敏感词替换为*
6. **批量操作**: 支持批量导入、启用、禁用、删除
7. **统计分析**: 按分类、级别、状态统计

## API 接口

### 1. 创建敏感词

```http
POST /api/risk/sensitive-word
Content-Type: application/json
Authorization: Bearer {token}

{
  "word": "敏感词",
  "wordType": "other",
  "sensitivityLevel": "medium"
}
```

### 2. 更新敏感词

```http
PUT /api/risk/sensitive-word/{id}
Content-Type: application/json
Authorization: Bearer {token}

{
  "word": "新敏感词",
  "wordType": "fraud",
  "sensitivityLevel": "high",
  "status": "enabled"
}
```

### 3. 删除敏感词

```http
DELETE /api/risk/sensitive-word/{id}
Authorization: Bearer {token}
```

### 4. 批量导入

```http
POST /api/risk/sensitive-word/batch
Content-Type: application/json
Authorization: Bearer {token}

{
  "words": [
    {
      "word": "敏感词 1",
      "wordType": "other",
      "sensitivityLevel": "medium"
    },
    {
      "word": "敏感词 2",
      "wordType": "fraud",
      "sensitivityLevel": "high"
    }
  ]
}
```

### 5. 批量操作

```http
POST /api/risk/sensitive-word/batch-operation
Content-Type: application/json
Authorization: Bearer {token}

{
  "ids": [1, 2, 3],
  "operation": "enable"
}
```

operation 可选值：enable/disable/delete

### 6. 分页查询

```http
GET /api/risk/sensitive-word/page?pageNum=1&pageSize=10&keyword=敏感&wordType=other&sensitivityLevel=high&enabled=true
Authorization: Bearer {token}
```

### 7. 检测敏感词

```http
POST /api/risk/sensitive-word/detect?text=这是一段包含敏感词的文本
Authorization: Bearer {token}

响应:
{
  "code": 200,
  "data": {
    "contains": true,
    "detectedWords": ["敏感词"],
    "count": 1
  }
}
```

### 8. 过滤敏感词

```http
POST /api/risk/sensitive-word/filter?text=这是一段包含敏感词的文本
Authorization: Bearer {token}

响应:
{
  "code": 200,
  "data": {
    "original": "这是一段包含敏感词的文本",
    "filtered": "这是一段包含***的文本"
  }
}
```

### 9. 获取启用的敏感词

```http
GET /api/risk/sensitive-word/enabled
Authorization: Bearer {token}
```

### 10. 获取高风险敏感词

```http
GET /api/risk/sensitive-word/high-risk
Authorization: Bearer {token}
```

### 11. 按分类查询

```http
GET /api/risk/sensitive-word/category/{category}
Authorization: Bearer {token}
```

### 12. 搜索敏感词

```http
GET /api/risk/sensitive-word/search?keyword=敏感
Authorization: Bearer {token}
```

### 13. 统计接口

```http
# 按分类统计
GET /api/risk/sensitive-word/stats/category

# 按级别统计
GET /api/risk/sensitive-word/stats/level

# 按状态统计
GET /api/risk/sensitive-word/stats/status
```

### 14. 切换状态

```http
PUT /api/risk/sensitive-word/{id}/status?enabled=true
Authorization: Bearer {token}
```

## 代码使用示例

### Spring Boot 中使用

```java
@Autowired
private SensitiveWordService sensitiveWordService;

// 检测是否包含敏感词
boolean contains = sensitiveWordService.containsSensitiveWord("待检测文本");

// 过滤敏感词
String filtered = sensitiveWordService.filterSensitiveWord("待过滤文本");

// 检测并获取命中的敏感词列表
List<RiskSensitiveWord> detected = sensitiveWordService.detectSensitiveWords("待检测文本");
```

### 在业务代码中集成

#### 1. 评价内容审核

```java
@Service
public class ReviewServiceImpl implements ReviewService {
    
    @Autowired
    private SensitiveWordService sensitiveWordService;
    
    @Override
    @Transactional
    public Review createReview(ReviewDTO reviewDTO) {
        // 检测敏感词
        if (sensitiveWordService.containsSensitiveWord(reviewDTO.getComment())) {
            throw new BusinessException("评论包含敏感词，请修改后重新提交");
        }
        
        // 创建评价
        Review review = new Review();
        review.setComment(reviewDTO.getComment());
        // ... 其他字段
        reviewMapper.insert(review);
        return review;
    }
}
```

#### 2. 商品描述过滤

```java
@Service
public class ProductServiceImpl implements ProductService {
    
    @Autowired
    private SensitiveWordService sensitiveWordService;
    
    @Override
    public Product createProduct(ProductDTO productDTO) {
        // 过滤敏感词
        String filteredDescription = sensitiveWordService.filterSensitiveWord(productDTO.getDescription());
        
        Product product = new Product();
        product.setDescription(filteredDescription);
        // ... 其他字段
        productMapper.insert(product);
        return product;
    }
}
```

#### 3. 用户昵称检测

```java
@Service
public class UserServiceImpl implements UserService {
    
    @Autowired
    private SensitiveWordService sensitiveWordService;
    
    @Override
    public User register(RegisterRequest request) {
        // 检测昵称
        if (sensitiveWordService.containsSensitiveWord(request.getUsername())) {
            throw new BusinessException("用户名包含敏感词，请重新输入");
        }
        
        User user = new User();
        user.setUsername(request.getUsername());
        // ... 其他字段
        userMapper.insert(user);
        return user;
    }
}
```

## DFA 算法原理

### 1. 构建敏感词树

```
敏感词 -> 根节点 -> 敏 -> 感 -> 词 (end=true)
暴力   -> 根节点 -> 暴 -> 力 (end=true)
```

### 2. 检测过程

```
遍历文本：这 -> 是 -> 一 -> 段 -> 包 -> 含 -> 敏 -> 感 -> 词 -> 的 -> 文 -> 本
匹配过程：                                根 -> 敏 -> 感 -> 词 (匹配成功)
```

### 3. 时间复杂度

- 构建敏感词树：O(m * n)，m 为敏感词数量，n 为平均长度
- 检测文本：O(n)，n 为文本长度
- 过滤文本：O(n)，n 为文本长度

## 数据库表结构

```sql
CREATE TABLE `risk_sensitive_word` (
  `id` INT PRIMARY KEY AUTO_INCREMENT COMMENT '主键 ID',
  `word` VARCHAR(100) NOT NULL COMMENT '敏感词',
  `category` ENUM('politics', 'pornography', 'violence', 'fraud', 'advertisement', 'abuse', 'other') NOT NULL DEFAULT 'other' COMMENT '敏感词分类',
  `level` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium' COMMENT '敏感级别',
  `status` ENUM('enabled', 'disabled') NOT NULL DEFAULT 'enabled' COMMENT '状态',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE INDEX `uk_word` (`word`),
  INDEX `idx_category` (`category`),
  INDEX `idx_level` (`level`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='敏感词库表';
```

## 敏感词分类说明

| 分类 | 说明 | 示例 |
|------|------|------|
| politics | 政治类 | 国家领导人、政府机关 |
| pornography | 色情类 | 色情、淫秽、裸聊 |
| violence | 暴力类 | 暴力、恐怖、杀人 |
| fraud | 诈骗类 | 诈骗、传销、非法集资 |
| advertisement | 广告类 | 微商、代理、加盟 |
| abuse | 辱骂类 | 傻逼、SB、脑残 |
| other | 其他类 | 枪支、弹药、毒品 |

## 敏感级别说明

| 级别 | 说明 | 处理方式 |
|------|------|----------|
| low | 低级 | 警告、过滤 |
| medium | 中级 | 拦截、审核 |
| high | 高级 | 拦截、封禁 |
| critical | 严重 | 拦截、封禁、上报 |

## 注意事项

1. **性能优化**: 敏感词库较大时，建议定期重新加载到内存
2. **热更新**: 增删改敏感词后会自动重新加载到过滤器
3. **并发安全**: DFA 树使用 ConcurrentHashMap 保证并发安全
4. **符号处理**: 自动忽略空格和特殊符号，防止绕过
5. **权限控制**: 所有管理接口需要 ADMIN 角色权限

## 测试用例

```java
@SpringBootTest
class SensitiveWordServiceTest {
    
    @Autowired
    private SensitiveWordService sensitiveWordService;
    
    @Test
    void testDetect() {
        String text = "这是一段包含敏感词的文本";
        boolean contains = sensitiveWordService.containsSensitiveWord(text);
        assertTrue(contains);
    }
    
    @Test
    void testFilter() {
        String text = "这是一段包含敏感词的文本";
        String filtered = sensitiveWordService.filterSensitiveWord(text);
        assertTrue(filtered.contains("***"));
    }
}
```

## 常见问题

### Q: 如何避免误判？
A: 可以设置敏感词级别，对于低级敏感词仅做警告处理，对于高级敏感词才做拦截处理。

### Q: 如何处理变体敏感词？
A: DFA 算法会自动忽略空格和特殊符号，可以检测出"敏 感 词"这样的变体。

### Q: 性能如何？
A: DFA 算法时间复杂度为 O(n)，n 为文本长度，与敏感词数量无关，性能非常优秀。

### Q: 如何更新敏感词库？
A: 通过 API 增删改敏感词后，系统会自动重新加载敏感词到过滤器，无需重启服务。

## 总结

敏感词过滤模块提供了完整的敏感词管理和检测功能，基于 DFA 算法实现，具有高性能、易扩展、易集成的特点。可以广泛应用于用户生成内容（UGC）的审核场景，如评价、评论、昵称、商品描述等。
