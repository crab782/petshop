# 金融与保险模块开发文档

## 目录

1. [模块架构说明](#模块架构说明)
2. [代码结构说明](#代码结构说明)
3. [扩展开发指南](#扩展开发指南)
4. [第三方API对接指南](#第三方api对接指南)

---

## 模块架构说明

### 1. 整体架构

金融与保险模块采用分层架构设计，主要包括以下层次：

```
┌─────────────────────────────────────────────────────────┐
│                    Controller Layer                      │
│  (处理HTTP请求，参数验证，响应封装)                         │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    Service Layer                         │
│  (业务逻辑处理，事务管理，数据转换)                         │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    Mapper Layer                          │
│  (数据库访问，SQL映射)                                     │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    Database                              │
│  (MySQL数据存储)                                          │
└─────────────────────────────────────────────────────────┘
```

### 2. 模块划分

金融与保险模块包含以下子模块：

| 子模块 | 说明 | 主要功能 |
|--------|------|----------|
| 保险模块 | Insurance | 保险产品管理、保单管理、理赔管理 |
| 分期模块 | Installment | 分期方案管理、分期订单管理、还款管理 |
| 贷款模块 | Loan | 贷款产品管理、贷款申请管理、贷款发放、还款管理 |
| 信用评估模块 | Credit | 信用评分、信用等级评定、风险评估 |

### 3. 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Spring Boot | 3.2.0 | 应用框架 |
| MyBatis-Plus | 3.5.5 | ORM框架 |
| MySQL | 8.x | 数据库 |
| Redis | 6.0+ | 缓存 |
| Spring Security | - | 安全框架 |
| JWT | - | 认证授权 |
| Lombok | - | 代码简化 |

---

## 代码结构说明

### 1. 目录结构

```
src/main/java/com/petshop/finance/
├── config/                    # 配置类
│   ├── FinanceConfig.java     # 金融模块配置
│   └── ThirdPartyApiConfig.java # 第三方API配置
├── controller/                # 控制器
│   ├── InsuranceProductController.java
│   ├── InsurancePolicyController.java
│   ├── InsuranceClaimController.java
│   ├── InstallmentPlanController.java
│   ├── InstallmentOrderController.java
│   ├── MerchantLoanProductController.java
│   ├── MerchantLoanApplicationController.java
│   ├── MerchantLoanController.java
│   └── CreditAssessmentController.java
├── service/                   # 服务接口
│   ├── InsuranceProductService.java
│   ├── InsurancePolicyService.java
│   ├── InsuranceClaimService.java
│   ├── InstallmentPlanService.java
│   ├── InstallmentOrderService.java
│   ├── MerchantLoanProductService.java
│   ├── MerchantLoanApplicationService.java
│   ├── MerchantLoanService.java
│   └── CreditAssessmentService.java
├── service/impl/              # 服务实现
│   ├── InsuranceProductServiceImpl.java
│   ├── InsurancePolicyServiceImpl.java
│   ├── InsuranceClaimServiceImpl.java
│   ├── InstallmentPlanServiceImpl.java
│   ├── InstallmentOrderServiceImpl.java
│   ├── MerchantLoanProductServiceImpl.java
│   ├── MerchantLoanApplicationServiceImpl.java
│   ├── MerchantLoanServiceImpl.java
│   └── CreditAssessmentServiceImpl.java
├── mapper/                    # Mapper接口
│   ├── InsuranceProductMapper.java
│   ├── InsurancePolicyMapper.java
│   ├── InsuranceClaimMapper.java
│   ├── InstallmentPlanMapper.java
│   ├── InstallmentOrderMapper.java
│   ├── InstallmentRepaymentMapper.java
│   ├── MerchantLoanProductMapper.java
│   ├── MerchantLoanApplicationMapper.java
│   ├── MerchantLoanMapper.java
│   ├── MerchantLoanRepaymentMapper.java
│   └── CreditAssessmentMapper.java
├── entity/                    # 实体类
│   ├── InsuranceProduct.java
│   ├── InsurancePolicy.java
│   ├── InsuranceClaim.java
│   ├── InstallmentPlan.java
│   ├── InstallmentOrder.java
│   ├── InstallmentRepayment.java
│   ├── MerchantLoanProduct.java
│   ├── MerchantLoanApplication.java
│   ├── MerchantLoan.java
│   ├── MerchantLoanRepayment.java
│   ├── CreditAssessment.java
│   └── CollectionRecord.java
├── dto/                       # 数据传输对象
│   ├── PurchaseInsuranceRequest.java
│   ├── InsurancePolicyDTO.java
│   ├── ClaimApplicationRequest.java
│   ├── InsuranceClaimDTO.java
│   ├── CreateInstallmentOrderRequest.java
│   ├── RepayRequest.java
│   └── ...
├── enums/                     # 枚举类
│   ├── InsurancePolicyStatus.java
│   ├── InsuranceClaimStatus.java
│   ├── InstallmentStatus.java
│   └── LoanStatus.java
├── exception/                 # 异常类
│   ├── FinanceException.java
│   └── InsuranceException.java
└── util/                      # 工具类
    ├── PolicyNumberGenerator.java
    ├── ClaimNumberGenerator.java
    └── CreditScoreCalculator.java
```

### 2. 核心类说明

#### 2.1 实体类 (Entity)

实体类对应数据库表，使用MyBatis-Plus注解：

```java
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("insurance_product")
public class InsuranceProduct implements Serializable {
    
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;
    
    @TableField("name")
    private String name;
    
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
    
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
```

#### 2.2 数据传输对象 (DTO)

DTO用于前后端数据传输：

```java
@Data
public class InsurancePolicyDTO {
    private Integer id;
    private String policyNumber;
    private Integer userId;
    private String userName;
    private Integer petId;
    private String petName;
    private String status;
    private String statusText;
}
```

#### 2.3 服务接口 (Service)

服务接口定义业务方法：

```java
public interface InsurancePolicyService {
    InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request);
    InsurancePolicyDTO findById(Integer id);
    Page<InsurancePolicyDTO> findByUserId(Integer userId, Pageable pageable);
    InsurancePolicyDTO cancelPolicy(Integer id, String reason);
}
```

#### 2.4 服务实现 (ServiceImpl)

服务实现包含业务逻辑：

```java
@Service
public class InsurancePolicyServiceImpl implements InsurancePolicyService {
    
    @Resource
    private InsurancePolicyMapper insurancePolicyMapper;
    
    @Override
    @Transactional
    public InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request) {
        // 业务逻辑实现
    }
}
```

#### 2.5 控制器 (Controller)

控制器处理HTTP请求：

```java
@RestController
@RequestMapping("/api/finance/insurance")
public class InsurancePolicyController {
    
    @Autowired
    private InsurancePolicyService insurancePolicyService;
    
    @PostMapping("/policy")
    public ResponseEntity<ApiResponse<InsurancePolicyDTO>> purchaseInsurance(
            @RequestBody @Valid PurchaseInsuranceRequest request) {
        InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(request);
        return ResponseEntity.ok(ApiResponse.success(policy));
    }
}
```

---

## 扩展开发指南

### 1. 添加新的保险产品类型

#### 1.1 修改枚举类

在 `InsuranceType` 枚举中添加新类型：

```java
public enum InsuranceType {
    PET_MEDICAL("pet_medical", "宠物医疗险"),
    LIVE_QUALITY("live_quality", "活体质保险"),
    PET_ACCIDENT("pet_accident", "宠物意外险");  // 新增
    
    private final String code;
    private final String description;
}
```

#### 1.2 更新数据库

```sql
ALTER TABLE insurance_product 
MODIFY COLUMN type ENUM('pet_medical', 'live_quality', 'pet_accident');
```

#### 1.3 添加业务逻辑

在服务实现中添加新类型的处理逻辑：

```java
@Override
public InsurancePolicyDTO purchaseInsurance(PurchaseInsuranceRequest request) {
    InsuranceProduct product = insuranceProductMapper.selectById(request.getProductId());
    
    if ("pet_accident".equals(product.getType())) {
        // 意外险特殊处理逻辑
    }
    
    // 通用处理逻辑
}
```

### 2. 添加新的分期方案

#### 2.1 创建分期方案实体

```java
@Data
@TableName("installment_plan")
public class InstallmentPlan {
    // 现有字段...
    
    @TableField("special_rules")
    private String specialRules;  // 新增字段
}
```

#### 2.2 更新数据库

```sql
ALTER TABLE installment_plan 
ADD COLUMN special_rules TEXT COMMENT '特殊规则';
```

#### 2.3 实现分期计算逻辑

```java
@Override
public InstallmentCalculation calculate(Integer planId, BigDecimal totalAmount, Integer periods) {
    InstallmentPlan plan = installmentPlanMapper.selectById(planId);
    
    // 添加特殊规则处理
    if (plan.getSpecialRules() != null) {
        // 解析并应用特殊规则
    }
    
    // 计算分期金额
}
```

### 3. 添加新的贷款产品

#### 3.1 创建贷款产品

在数据库中添加新的贷款产品：

```sql
INSERT INTO merchant_loan_product 
(name, min_amount, max_amount, min_period, max_period, min_interest_rate, max_interest_rate, eligibility_criteria, status)
VALUES
('商户信用贷', 10000.00, 100000.00, 6, 24, 0.006, 0.012, '信用评分700分以上，经营满1年', 'active');
```

#### 3.2 实现产品选择逻辑

```java
@Override
public List<MerchantLoanProduct> findEligibleProducts(Integer merchantId) {
    CreditAssessment assessment = creditAssessmentService.findLatestByMerchantId(merchantId);
    
    LambdaQueryWrapper<MerchantLoanProduct> wrapper = new LambdaQueryWrapper<>();
    wrapper.eq(MerchantLoanProduct::getStatus, "active");
    
    // 根据信用评分筛选产品
    if (assessment.getCreditScore() >= 700) {
        wrapper.le(MerchantLoanProduct::getMinInterestRate, 0.012);
    }
    
    return merchantLoanProductMapper.selectList(wrapper);
}
```

### 4. 自定义信用评分算法

#### 4.1 实现评分策略接口

```java
public interface CreditScoreStrategy {
    int calculate(Integer userId, Integer merchantId);
}

@Service
public class UserCreditScoreStrategy implements CreditScoreStrategy {
    @Override
    public int calculate(Integer userId, Integer merchantId) {
        // 用户信用评分计算逻辑
        return 0;
    }
}

@Service
public class MerchantCreditScoreStrategy implements CreditScoreStrategy {
    @Override
    public int calculate(Integer userId, Integer merchantId) {
        // 商户信用评分计算逻辑
        return 0;
    }
}
```

#### 4.2 使用策略模式

```java
@Service
public class CreditAssessmentServiceImpl implements CreditAssessmentService {
    
    @Resource
    private Map<String, CreditScoreStrategy> strategyMap;
    
    @Override
    public CreditAssessment assessUserCredit(Integer userId) {
        CreditScoreStrategy strategy = strategyMap.get("userCreditScoreStrategy");
        int score = strategy.calculate(userId, null);
        
        CreditAssessment assessment = new CreditAssessment();
        assessment.setCreditScore(score);
        // 设置其他字段...
        
        creditAssessmentMapper.insert(assessment);
        return assessment;
    }
}
```

### 5. 添加新的API接口

#### 5.1 创建DTO

```java
@Data
public class NewFeatureRequest {
    @NotNull(message = "用户ID不能为空")
    private Integer userId;
    
    @NotBlank(message = "功能名称不能为空")
    @Size(max = 100, message = "功能名称最长100字符")
    private String featureName;
}
```

#### 5.2 添加服务方法

```java
public interface NewFeatureService {
    void process(NewFeatureRequest request);
}

@Service
public class NewFeatureServiceImpl implements NewFeatureService {
    @Override
    @Transactional
    public void process(NewFeatureRequest request) {
        // 业务逻辑实现
    }
}
```

#### 5.3 创建控制器

```java
@RestController
@RequestMapping("/api/finance/new-feature")
public class NewFeatureController {
    
    @Autowired
    private NewFeatureService newFeatureService;
    
    @PostMapping
    public ResponseEntity<ApiResponse<Void>> process(
            @RequestBody @Valid NewFeatureRequest request) {
        newFeatureService.process(request);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
```

---

## 第三方API对接指南

### 1. 保险公司API对接

#### 1.1 创建API客户端

```java
@Component
public class InsuranceApiClient {
    
    @Value("${insurance.api.url}")
    private String apiUrl;
    
    @Value("${insurance.api.app-id}")
    private String appId;
    
    @Value("${insurance.api.app-secret}")
    private String appSecret;
    
    private final RestTemplate restTemplate;
    
    public InsuranceApiClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }
    
    public PolicySyncResponse syncPolicy(InsurancePolicy policy) {
        String url = apiUrl + "/policy/sync";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("App-Id", appId);
        headers.set("App-Secret", appSecret);
        
        PolicySyncRequest request = new PolicySyncRequest();
        request.setPolicyNumber(policy.getPolicyNumber());
        request.setCoverageAmount(policy.getCoverageAmount());
        // 设置其他字段...
        
        HttpEntity<PolicySyncRequest> entity = new HttpEntity<>(request, headers);
        
        ResponseEntity<PolicySyncResponse> response = 
            restTemplate.postForEntity(url, entity, PolicySyncResponse.class);
        
        return response.getBody();
    }
}
```

#### 1.2 处理回调

```java
@RestController
@RequestMapping("/api/finance/insurance/callback")
public class InsuranceCallbackController {
    
    @Autowired
    private InsurancePolicyService insurancePolicyService;
    
    @PostMapping("/pingan")
    public ResponseEntity<String> pinganCallback(
            @RequestBody PolicyCallbackRequest request) {
        // 验证签名
        if (!verifySignature(request)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid signature");
        }
        
        // 处理回调
        insurancePolicyService.handleCallback(request);
        
        return ResponseEntity.ok("success");
    }
    
    private boolean verifySignature(PolicyCallbackRequest request) {
        // 签名验证逻辑
        return true;
    }
}
```

### 2. 分期服务API对接

#### 2.1 创建分期服务客户端

```java
@Component
public class InstallmentApiClient {
    
    @Value("${installment.huabei.api-url}")
    private String apiUrl;
    
    public InstallmentCreateResponse createOrder(InstallmentOrder order) {
        String url = apiUrl + "/order/create";
        
        InstallmentCreateRequest request = new InstallmentCreateRequest();
        request.setOrderNo(order.getOrderNo());
        request.setAmount(order.getLoanAmount());
        request.setPeriods(order.getPeriods());
        // 设置其他字段...
        
        ResponseEntity<InstallmentCreateResponse> response = 
            restTemplate.postForEntity(url, request, InstallmentCreateResponse.class);
        
        return response.getBody();
    }
    
    public InstallmentDeductResponse deduct(InstallmentRepayment repayment) {
        String url = apiUrl + "/order/deduct";
        
        InstallmentDeductRequest request = new InstallmentDeductRequest();
        request.setOrderNo(repayment.getOrderNo());
        request.setAmount(repayment.getRepaymentAmount());
        
        ResponseEntity<InstallmentDeductResponse> response = 
            restTemplate.postForEntity(url, request, InstallmentDeductResponse.class);
        
        return response.getBody();
    }
}
```

### 3. 征信服务API对接

#### 3.1 创建征信客户端

```java
@Component
public class CreditApiClient {
    
    @Value("${credit.api.url}")
    private String apiUrl;
    
    public CreditReportResponse queryCreditReport(Integer userId) {
        String url = apiUrl + "/credit/report";
        
        CreditReportRequest request = new CreditReportRequest();
        request.setUserId(userId);
        
        ResponseEntity<CreditReportResponse> response = 
            restTemplate.postForEntity(url, request, CreditReportResponse.class);
        
        return response.getBody();
    }
    
    public void reportCreditEvent(CreditEventRequest request) {
        String url = apiUrl + "/credit/event";
        
        restTemplate.postForEntity(url, request, Void.class);
    }
}
```

### 4. 支付服务API对接

#### 4.1 支付宝支付

```java
@Component
public class AlipayClient {
    
    @Value("${payment.alipay.app-id}")
    private String appId;
    
    @Value("${payment.alipay.private-key}")
    private String privateKey;
    
    public String createPayment(PaymentRequest request) {
        AlipayTradePagePayRequest alipayRequest = new AlipayTradePagePayRequest();
        alipayRequest.setReturnUrl(request.getReturnUrl());
        alipayRequest.setNotifyUrl(request.getNotifyUrl());
        
        JSONObject bizContent = new JSONObject();
        bizContent.put("out_trade_no", request.getOrderNo());
        bizContent.put("total_amount", request.getAmount());
        bizContent.put("subject", request.getSubject());
        bizContent.put("product_code", "FAST_INSTANT_TRADE_PAY");
        
        alipayRequest.setBizContent(bizContent.toString());
        
        AlipayTradePagePayResponse response = alipayClient.pageExecute(alipayRequest);
        return response.getBody();
    }
}
```

#### 4.2 微信支付

```java
@Component
public class WechatPayClient {
    
    @Value("${payment.wechat.app-id}")
    private String appId;
    
    @Value("${payment.wechat.mch-id}")
    private String mchId;
    
    public String createPayment(PaymentRequest request) {
        Map<String, String> params = new HashMap<>();
        params.put("appid", appId);
        params.put("mch_id", mchId);
        params.put("nonce_str", generateNonceStr());
        params.put("body", request.getSubject());
        params.put("out_trade_no", request.getOrderNo());
        params.put("total_fee", String.valueOf(request.getAmount().multiply(new BigDecimal("100")).intValue()));
        params.put("notify_url", request.getNotifyUrl());
        params.put("trade_type", "NATIVE");
        
        String sign = generateSignature(params);
        params.put("sign", sign);
        
        String xml = mapToXml(params);
        String response = httpClient.post("https://api.mch.weixin.qq.com/pay/unifiedorder", xml);
        
        return parseCodeUrl(response);
    }
}
```

### 5. 错误处理

#### 5.1 创建异常处理器

```java
@RestControllerAdvice
public class FinanceExceptionHandler {
    
    @ExceptionHandler(InsuranceException.class)
    public ResponseEntity<ApiResponse<Void>> handleInsuranceException(InsuranceException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(ApiResponse.error(e.getMessage()));
    }
    
    @ExceptionHandler(ThirdPartyApiException.class)
    public ResponseEntity<ApiResponse<Void>> handleThirdPartyApiException(ThirdPartyApiException e) {
        // 记录日志
        log.error("Third party API error: {}", e.getMessage(), e);
        
        // 返回友好错误信息
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
            .body(ApiResponse.error("服务暂时不可用，请稍后重试"));
    }
}
```

#### 5.2 重试机制

```java
@Service
public class InsuranceApiClient {
    
    @Retryable(
        value = {ThirdPartyApiException.class},
        maxAttempts = 3,
        backoff = @Backoff(delay = 1000, multiplier = 2)
    )
    public PolicySyncResponse syncPolicy(InsurancePolicy policy) {
        try {
            // 调用第三方API
            return callThirdPartyApi(policy);
        } catch (Exception e) {
            throw new ThirdPartyApiException("API调用失败", e);
        }
    }
    
    @Recover
    public PolicySyncResponse recover(ThirdPartyApiException e, InsurancePolicy policy) {
        // 重试失败后的处理
        log.error("API调用重试失败: {}", e.getMessage());
        return null;
    }
}
```

### 6. 日志记录

```java
@Aspect
@Component
public class ApiLoggingAspect {
    
    @Around("execution(* com.petshop.finance.service..*.*(..))")
    public Object logApiCall(ProceedingJoinPoint joinPoint) throws Throwable {
        String methodName = joinPoint.getSignature().getName();
        Object[] args = joinPoint.getArgs();
        
        log.info("API调用开始: {}, 参数: {}", methodName, Arrays.toString(args));
        
        long startTime = System.currentTimeMillis();
        try {
            Object result = joinPoint.proceed();
            long duration = System.currentTimeMillis() - startTime;
            
            log.info("API调用成功: {}, 耗时: {}ms", methodName, duration);
            return result;
        } catch (Exception e) {
            long duration = System.currentTimeMillis() - startTime;
            log.error("API调用失败: {}, 耗时: {}ms, 错误: {}", methodName, duration, e.getMessage());
            throw e;
        }
    }
}
```

---

## 测试指南

### 1. 单元测试

```java
@ExtendWith(MockitoExtension.class)
class InsurancePolicyServiceTest {
    
    @Mock
    private InsurancePolicyMapper insurancePolicyMapper;
    
    @InjectMocks
    private InsurancePolicyServiceImpl insurancePolicyService;
    
    @Test
    void testPurchaseInsurance_Success() {
        // Given
        PurchaseInsuranceRequest request = new PurchaseInsuranceRequest();
        request.setUserId(1);
        request.setProductId(1);
        
        InsuranceProduct product = new InsuranceProduct();
        product.setId(1);
        
        when(insuranceProductMapper.selectById(1)).thenReturn(product);
        when(insurancePolicyMapper.insert(any())).thenReturn(1);
        
        // When
        InsurancePolicyDTO result = insurancePolicyService.purchaseInsurance(request);
        
        // Then
        assertNotNull(result);
        verify(insurancePolicyMapper, times(1)).insert(any());
    }
}
```

### 2. 集成测试

```java
@SpringBootTest
@AutoConfigureMockMvc
class InsuranceFlowIntegrationTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @Test
    void testCompleteInsuranceFlow() throws Exception {
        // 购买保险
        mockMvc.perform(post("/api/finance/insurance/policy")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(purchaseRequest)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.policyNumber").exists());
    }
}
```

---

## 性能优化建议

### 1. 数据库优化

- 为常用查询字段添加索引
- 使用分页查询避免大量数据加载
- 使用连接池管理数据库连接

### 2. 缓存优化

```java
@Service
public class InsuranceProductServiceImpl implements InsuranceProductService {
    
    @Cacheable(value = "insurance_products", key = "#id")
    @Override
    public InsuranceProduct findById(Integer id) {
        return insuranceProductMapper.selectById(id);
    }
    
    @CacheEvict(value = "insurance_products", key = "#product.id")
    @Override
    public InsuranceProduct update(InsuranceProduct product) {
        insuranceProductMapper.updateById(product);
        return product;
    }
}
```

### 3. 异步处理

```java
@Service
public class InsurancePolicyServiceImpl implements InsurancePolicyService {
    
    @Async
    @Override
    public void syncWithInsuranceCompany(Integer policyId) {
        // 异步同步保单信息到保险公司
    }
}
```

---

## 安全建议

### 1. 参数验证

```java
@PostMapping
public ResponseEntity<ApiResponse<InsurancePolicyDTO>> purchaseInsurance(
        @RequestBody @Valid PurchaseInsuranceRequest request) {
    // ...
}
```

### 2. 权限控制

```java
@PreAuthorize("hasRole('USER')")
@PostMapping("/policy")
public ResponseEntity<ApiResponse<InsurancePolicyDTO>> purchaseInsurance(
        @RequestBody @Valid PurchaseInsuranceRequest request) {
    // ...
}
```

### 3. 敏感信息加密

```java
@Component
public class SensitiveDataEncryptor {
    
    @Value("${encryption.key}")
    private String encryptionKey;
    
    public String encrypt(String data) {
        // 加密逻辑
    }
    
    public String decrypt(String encryptedData) {
        // 解密逻辑
    }
}
```
