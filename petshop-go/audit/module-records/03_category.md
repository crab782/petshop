# 模块 03：分类与服务模板——逐方法源码对照审计

审计对象：Java `/home/user/codebuddy/petshop/src/main/java/com/petshop/` 与 Go `/home/user/codebuddy/petshop/petshop-go/`。清单辅助：`/tmp/petshop_inventory.json`。所有结论均来自逐文件读取源码。

---

## 1. Java 所有对外接口和内部业务方法

### 1.1 对外端点（HTTP 方法 + 路径 + 方法名 + 入参 + 返回）

#### 分类与服务模板 Controller
- `controller/api/AdminCategoryController.java`（共 8 个端点）
  - `GetMapping` `/api/admin/categories/` → `getAllCategories`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<CategoryDTO>>>`
  - `GetMapping` `/api/admin/categories/tree` → `getCategoryTree`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<List<CategoryDTO>>>`
  - `PostMapping` `/api/admin/categories/` → `createCategory`(@RequestBody CategoryCreateRequest request) → `ResponseEntity<ApiResponse<CategoryDTO>>`
  - `PutMapping` `/api/admin/categories/{id}` → `updateCategory`(@PathVariable Integer id, @RequestBody CategoryUpdateRequest request) → `ResponseEntity<ApiResponse<CategoryDTO>>`
  - `DeleteMapping` `/api/admin/categories/{id}` → `deleteCategory`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Void>>`
  - `PutMapping` `/api/admin/categories/batch/sort` → `batchUpdateSort`(@RequestBody List<Map<String, Object>> items) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `PutMapping` `/api/admin/categories/{id}/toggle` → `toggleCategory`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<CategoryDTO>>`
  - `PutMapping` `/api/admin/categories/{id}/rules` → `updateSpecialRules`(@PathVariable Integer id, @RequestBody Map<String, String> request) → `ResponseEntity<ApiResponse<CategoryDTO>>`
- `controller/api/admin/CategoryAccessRuleController.java`（共 13 个端点）
  - `GetMapping` `/api/admin/category-access-rules/` → `getRules`() → `ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>`
  - `GetMapping` `/api/admin/category-access-rules/category/{categoryId}` → `getRulesByCategory`(@PathVariable Integer categoryId, @RequestParam String categoryType) → `ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>`
  - `GetMapping` `/api/admin/category-access-rules/by-type/{categoryType}` → `getRulesByType`(@PathVariable String categoryType) → `ResponseEntity<ApiResponse<List<CategoryAccessRuleDTO>>>`
  - `PostMapping` `/api/admin/category-access-rules/` → `createRule`(@RequestBody @Valid CategoryAccessRuleCreateRequest request) → `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`
  - `PutMapping` `/api/admin/category-access-rules/{id}` → `updateRule`(@PathVariable Integer id, @RequestBody @Valid CategoryAccessRuleUpdateRequest request) → `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`
  - `DeleteMapping` `/api/admin/category-access-rules/{id}` → `deleteRule`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<Boolean>>`
  - `PutMapping` `/api/admin/category-access-rules/{id}/toggle` → `toggleRuleStatus`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`
  - `DeleteMapping` `/api/admin/category-access-rules/batch` → `batchDelete`(@RequestBody List<Integer> ids) → `ResponseEntity<ApiResponse<Boolean>>`
  - `PutMapping` `/api/admin/category-access-rules/batch/enable` → `batchEnable`(@RequestBody List<Integer> ids) → `ResponseEntity<ApiResponse<Integer>>`
  - `PutMapping` `/api/admin/category-access-rules/batch/disable` → `batchDisable`(@RequestBody List<Integer> ids) → `ResponseEntity<ApiResponse<Integer>>`
  - `PostMapping` `/api/admin/category-access-rules/validate` → `validateQualification`(@RequestBody @Valid QualificationValidationRequest request) → `ResponseEntity<ApiResponse<QualificationValidationResult>>`
  - `GetMapping` `/api/admin/category-access-rules/statistics` → `getStatistics`() → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/admin/category-access-rules/{id}` → `getRuleDetail`(@PathVariable Integer id) → `ResponseEntity<ApiResponse<CategoryAccessRuleDTO>>`
- `controller/api/admin/CategoryOperationLogController.java`（共 5 个端点）
  - `GetMapping` `/api/admin/category-logs/` → `getLogs`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/admin/category-logs/{id}` → `getLogDetail`(@PathVariable @Parameter(description = "日志 ID") → `ResponseEntity<ApiResponse<CategoryOperationLogDTO>>`
  - `GetMapping` `/api/admin/category-logs/export` → `exportLogs`(@RequestParam(required = false) → `ResponseEntity<byte[]>`
  - `GetMapping` `/api/admin/category-logs/target/{targetType}/{targetId}` → `getLogsByTarget`(@PathVariable @Parameter(description = "目标类型") → `ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>>`
  - `GetMapping` `/api/admin/category-logs/operator/{operatorType}/{operatorId}` → `getLogsByOperator`(@PathVariable @Parameter(description = "操作人类型") → `ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>>`
- `controller/api/admin/ServiceCategoryController.java`（共 6 个端点）
  - `GetMapping` `/api/admin/service-categories/{id}/children` → `getChildren`(@PathVariable @Parameter(description = "父类目 ID") → `ResponseEntity<ApiResponse<List<ServiceCategoryDTO>>>`
  - `PutMapping` `/api/admin/service-categories/{id}/sort` → `updateSort`(@PathVariable @Parameter(description = "类目 ID") → `ResponseEntity<ApiResponse<Boolean>>`
  - `PutMapping` `/api/admin/service-categories/{id}/move` → `moveCategory`(@PathVariable @Parameter(description = "类目 ID") → `ResponseEntity<ApiResponse<Boolean>>`
  - `GetMapping` `/api/admin/service-categories/{id}/services` → `getServicesByCategory`(@PathVariable @Parameter(description = "类目 ID") → `ResponseEntity<ApiResponse<List<ServiceCategory>>>`
  - `PostMapping` `/api/admin/service-categories/import` → `importCategories`(@RequestParam @Parameter(description = "导入文件") → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/admin/service-categories/export` → `exportCategories`() → `ResponseEntity<ApiResponse<List<Map<String, Object>>>>`
- `controller/api/admin/ServiceTemplateController.java`（共 10 个端点）
  - `GetMapping` `/api/admin/service-templates` → `getTemplates`(@RequestParam(required = false) → `ResponseEntity<ApiResponse<Map<String, Object>>>`
  - `GetMapping` `/api/admin/service-templates/{id}` → `getTemplate`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<ServiceTemplateDTO>>`
  - `PostMapping` `/api/admin/service-templates` → `createTemplate`(@Valid @RequestBody @Parameter(description = "服务模板创建请求") → `ResponseEntity<ApiResponse<ServiceTemplateDTO>>`
  - `PutMapping` `/api/admin/service-templates/{id}` → `updateTemplate`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<ServiceTemplateDTO>>`
  - `DeleteMapping` `/api/admin/service-templates/{id}` → `deleteTemplate`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<Boolean>>`
  - `PostMapping` `/api/admin/service-templates/{id}/copy` → `copyTemplate`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<ServiceTemplateDTO>>`
  - `PutMapping` `/api/admin/service-templates/{id}/toggle` → `toggleTemplateStatus`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<ServiceTemplateDTO>>`
  - `GetMapping` `/api/admin/service-templates/{id}/usage-stats` → `getUsageStats`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<ServiceTemplateUsageStats>>`
  - `GetMapping` `/api/merchant/service-templates/available` → `getAvailableTemplates`() → `ResponseEntity<ApiResponse<List<ServiceTemplateDTO>>>`
  - `PostMapping` `/api/merchant/service-templates/{id}/apply` → `applyTemplate`(@PathVariable @Parameter(description = "模板 ID") → `ResponseEntity<ApiResponse<ServiceTemplateDTO>>`
- `controller/api/merchant/MerchantCategoryAccessRuleController.java`（共 4 个端点）
  - `GetMapping` `/api/merchant/category-access-rules/my-qualifications` → `getMyQualifications`(@RequestParam Integer merchantId) → `ResponseEntity<ApiResponse<List<MerchantQualificationStatusDTO>>>`
  - `GetMapping` `/api/merchant/category-access-rules/qualifications/{categoryId}` → `getQualificationByCategory`(@RequestParam Integer merchantId, @PathVariable Integer categoryId, @RequestParam String categoryType) → `ResponseEntity<ApiResponse<MerchantQualificationStatusDTO>>`
  - `PostMapping` `/api/merchant/category-access-rules/validate` → `validateQualification`(@RequestBody @Valid QualificationValidationRequest request) → `ResponseEntity<ApiResponse<QualificationValidationResult>>`
  - `GetMapping` `/api/merchant/category-access-rules/requirements/{categoryId}` → `getCategoryRequirements`(@PathVariable Integer categoryId, @RequestParam String categoryType) → `ResponseEntity<ApiResponse<List<com.petshop.dto.category.CategoryAccessRuleDTO>>>`
- `controller/erp/ProductCategoryController.java`（共 9 个端点）
  - `GetMapping` `/api/admin/erp/product-category/list` → `getList`(@Parameter(description = "关键字") → `ApiResponse<Map<String, Object>>`
  - `GetMapping` `/api/admin/erp/product-category/{id}` → `getDetail`(@Parameter(description = "分类 ID") → `ApiResponse<ProductCategory>`
  - `PostMapping` `/api/admin/erp/product-category/create` → `create`(@Parameter(description = "商品分类信息") → `ApiResponse<ProductCategory>`
  - `PutMapping` `/api/admin/erp/product-category/update` → `update`(@Parameter(description = "商品分类信息") → `ApiResponse<String>`
  - `DeleteMapping` `/api/admin/erp/product-category/{id}` → `delete`(@Parameter(description = "分类 ID") → `ApiResponse<String>`
  - `GetMapping` `/api/admin/erp/product-category/tree` → `getCategoryTree`() → `ApiResponse<List<ProductCategory>>`
  - `PutMapping` `/api/admin/erp/product-category/{id}/sort` → `adjustSort`(@Parameter(description = "分类 ID") → `ApiResponse<String>`
  - `DeleteMapping` `/api/admin/erp/product-category/batch` → `batchDelete`(@Parameter(description = "分类 ID 列表") → `ApiResponse<String>`
  - `GetMapping` `/api/admin/erp/product-category/active` → `getActiveCategories`() → `ApiResponse<List<ProductCategory>>`
- `controller/api/pms/PmsServiceCategoryController.java`（共 5 个端点）
  - `GetMapping` `/api/admin/pms/service/categories/` → `getCategoryList`(@RequestParam(required = false) → `ApiResponse<List<ServiceCategoryDTO>>`
  - `PostMapping` `/api/admin/pms/service/categories/` → `createCategory`(@Validated @RequestBody ServiceCategoryRequest request) → `ApiResponse<ServiceCategoryDTO>`
  - `PutMapping` `/api/admin/pms/service/categories/{id}` → `updateCategory`(@Parameter(description = "分类 ID") → `ApiResponse<ServiceCategoryDTO>`
  - `DeleteMapping` `/api/admin/pms/service/categories/{id}` → `deleteCategory`(@Parameter(description = "分类 ID") → `ApiResponse<Void>`
  - `PutMapping` `/api/admin/pms/service/categories/sort` → `sortCategories`(@Validated @RequestBody List<Long> categoryIds) → `ApiResponse<Void>`

#### 分类与服务模板 Service
- `service/CategoryService.java`（共 15 个方法，stub 标记 0 个）
  - create(Category category)->Category；update(Category category)->Category；findById(Integer id)->Category；findByMerchantId(Integer merchantId)->List<Category>；findByMerchantIdSorted(Integer merchantId)->List<Category>；findByMerchantIdAndStatus(Integer merchantId, String status)->List<Category>；findAll()->List<Category>；delete(Integer id)->void；toggleStatus(Integer id)->Category；batchDelete(List<Integer> ids)->void；batchEnable(List<Integer> ids)->int；batchDisable(List<Integer> ids)->int；incrementProductCount(Integer categoryId)->void；decrementProductCount(Integer categoryId)->void；countByMerchantIdAndStatus(Integer merchantId, String status)->long
- `service/AdminCategoryService.java`（共 9 个方法，stub 标记 0 个）
  - getAllCategories(Boolean enabled, Integer level, Integer parentId)->List<Category>；getCategoryTree(Boolean enabled)->List<CategoryDTO>；createCategory(Category category)->Category；updateCategory(Integer id, Category category)->Category；deleteCategory(Integer id)->void；updateSortOrder(Integer id, Integer sortOrder)->void；toggleCategory(Integer id)->CategoryDTO；updateSpecialRules(Integer id, String rules)->CategoryDTO；findById(Integer id)->Category
- `service/category/ServiceTemplateService.java`（共 14 个方法，stub 标记 0 个）
  - create(ServiceTemplateCreateRequest request)->ServiceTemplateDTO；update(Integer id, ServiceTemplateUpdateRequest request)->ServiceTemplateDTO；findById(Integer id)->ServiceTemplateDTO；findAll(String keyword, Integer categoryId, String templateType, String status, Integer page, Inte)->List<ServiceTemplateDTO>；findByCategoryId(Integer categoryId)->List<ServiceTemplateDTO>；findAvailableTemplates()->List<ServiceTemplateDTO>；delete(Integer id)->void；copyTemplate(Integer id, ServiceTemplateCopyRequest request)->ServiceTemplateDTO；toggleStatus(Integer id)->ServiceTemplateDTO；getUsageStats(Integer id)->ServiceTemplateUsageStats；applyTemplate(Integer id, ServiceTemplateApplyRequest request, Integer merchantId)->ServiceTemplateDTO；countTotal()->long；countByStatus(String status)->long；countByCategoryId(Integer categoryId)->long
- `service/category/CategoryAccessRuleService.java`（共 0 个方法，stub 标记 0 个）
  - 
- `service/category/CategoryOperationLogService.java`（共 0 个方法，stub 标记 0 个）
  - 
- `service/category/ProductCategoryService.java`（共 0 个方法，stub 标记 0 个）
  - 
- `service/impl/category/CategoryAccessRuleServiceImpl.java`（共 15 个方法，stub 标记 15 个）
  - create(CategoryAccessRuleCreateRequest request)->CategoryAccessRuleDTO[stub]；update(Integer id, CategoryAccessRuleUpdateRequest request)->CategoryAccessRuleDTO[stub]；findById(Integer id)->CategoryAccessRuleDTO[stub]；findAll()->List<CategoryAccessRuleDTO>[stub]；findByCategoryId(Integer categoryId, String categoryType)->List<CategoryAccessRuleDTO>[stub]；findByCategoryType(String categoryType)->List<CategoryAccessRuleDTO>[stub]；delete(Integer id)->void[stub]；toggleStatus(Integer id)->CategoryAccessRuleDTO[stub]；batchDelete(List<Integer> ids)->void[stub]；batchEnable(List<Integer> ids)->int[stub]；batchDisable(List<Integer> ids)->int[stub]；validateQualification(QualificationValidationRequest request)->QualificationValidationResult[stub]；getMerchantQualificationStatus(Integer merchantId, String categoryType, Integer categoryId)->MerchantQualificationStatusDTO[stub]；getMerchantAllQualifications(Integer merchantId)->List<MerchantQualificationStatusDTO>[stub]；getRuleStatistics()->Map<String, Object>[stub]
- `service/impl/category/CategoryOperationLogServiceImpl.java`（共 7 个方法，stub 标记 6 个）
  - queryLogs(CategoryOperationLogQueryRequest request)->Page<CategoryOperationLog>；getLogDetail(Integer id)->CategoryOperationLogDTO[stub]；exportLogs(CategoryOperationLogQueryRequest request)->List<CategoryOperationLog>[stub]；logOperation(Integer operatorId, String operatorType, String operationType, String targetType, Integer )->CategoryOperationLog[stub]；getByTargetId(String targetType, Integer targetId)->List<CategoryOperationLog>[stub]；getByOperatorId(String operatorType, Integer operatorId)->List<CategoryOperationLog>[stub]；countLogs()->long[stub]
- `service/impl/category/ServiceTemplateServiceImpl.java`：**清单未收录**（已直接读源码核对，见下方补齐清单）
- `service/impl/ServiceCategoryServiceImpl.java`（共 27 个方法，stub 标记 27 个）
  - create(ServiceCategory serviceCategory)->ServiceCategory[stub]；update(ServiceCategory serviceCategory)->ServiceCategory[stub]；findById(Integer id)->ServiceCategory[stub]；findAll()->List<ServiceCategory>[stub]；findRootCategories()->List<ServiceCategory>[stub]；findByParentId(Integer parentId)->List<ServiceCategory>[stub]；findTree()->List<ServiceCategory>[stub]；findByDepartmentId(Integer departmentId)->List<ServiceCategory>[stub]；delete(Integer id)->void[stub]；toggleStatus(Integer id)->ServiceCategory[stub]；batchDelete(List<Integer> ids)->void[stub]；batchEnable(List<Integer> ids)->int[stub]；batchDisable(List<Integer> ids)->int[stub]；enable(Integer id)->ServiceCategory[stub]；disable(Integer id)->ServiceCategory[stub]；countByStatus(String status)->long[stub]；findByStatus(String status)->List<ServiceCategory>[stub]；createCategory(CreateServiceCategoryDTO dto)->ServiceCategoryDTO[stub]；updateCategory(Integer id, UpdateServiceCategoryDTO dto)->ServiceCategoryDTO[stub]；deleteCategory(Integer id)->void[stub]；getChildren(Integer parentId, boolean lazy)->List<ServiceCategoryDTO>[stub]；getTree()->List<ServiceCategoryDTO>[stub]；updateSort(Integer id, Integer sortOrder)->void[stub]；moveCategory(Integer id, Integer parentId, Integer sortOrder)->void[stub]；getServicesByCategory(Integer categoryId)->List<ServiceCategory>[stub]；importCategories(List<ImportServiceCategoryDTO> categories)->int[stub]；exportCategories()->List<Map<String, Object>>[stub]
- `service/category/impl/ProductCategoryServiceImpl.java`（共 13 个方法，stub 标记 0 个）
  - getCategoryTree()->ApiResponse<List<ProductCategoryResponse>>；getChildCategories(Long parentId)->ApiResponse<List<ProductCategoryResponse>>；createCategory(ProductCategoryCreateRequest request)->ApiResponse<ProductCategoryResponse>；updateCategory(ProductCategoryUpdateRequest request)->ApiResponse<String>；deleteCategory(Long id)->ApiResponse<String>；updateCategorySort(Long id, Integer sortOrder)->ApiResponse<String>；getCategoryAttributes(Long id)->ApiResponse<Map<String, Object>>；updateCategoryAttributes(ProductCategoryAttributeRequest request)->ApiResponse<String>；importCategories(ProductCategoryImportRequest request)->ApiResponse<Map<String, Object>>；exportCategories()->ApiResponse<byte[]>；getCategoryPage(String keyword, Long parentId, String status, Integer pageNum, Integer pageSize)->ApiResponse<Map<String, Object>>；getCategoryDetail(Long id)->ApiResponse<ProductCategoryResponse>；batchDeleteCategories(List<Long> ids)->ApiResponse<String>

### 1.2 Mapper / Entity / DTO / XML 清单

- `mapper/category/CategoryAttributeMapper.java`：`selectByCategoryId(@Param("categoryType") String, @Param("categoryId") Integer)->List<CategoryAttribute>`（`:12`）；XML `resources/mapper/category/CategoryAttributeMapper.xml:29-33`：`WHERE category_id = #{categoryId} AND category_type = #{categoryType} AND status = 'enabled' ORDER BY sort_order ASC`，`attributeValues` 用 `JacksonTypeHandler`。
- `mapper/category/CategoryOperationLogMapper.java`：`selectByTargetId(String,String)->List<CategoryOperationLog>`（`:12`）；`selectByOperatorId(String,String)->List<CategoryOperationLog>`（`:14`）；XML `CategoryOperationLogMapper.xml:22-33`：`ORDER BY created_at DESC`。
- `mapper/category/ServiceTemplateItemMapper.java`：`selectByTemplateId(Integer)->List<ServiceTemplateItem>`（`:12`）；XML `ServiceTemplateItemMapper.xml:22-27`：`WHERE template_id = #{templateId} AND status = 'enabled' ORDER BY sort_order ASC`。
- `mapper/category/ServiceTemplateMapper.java`：`selectByCategoryId(Integer)->List<ServiceTemplate>`（`:12`）；XML `ServiceTemplateMapper.xml:22-27`：`WHERE category_id = #{categoryId} AND status = 'enabled' ORDER BY created_at DESC`。
- `mapper/CategoryMapper.java`（根包，供 `CategoryService`）：`incrementProductCount(Integer)->void`、`decrementProductCount(Integer)->void`（`CategoryService.java:161-168` 调用）；`mapper/AdminCategoryMapper.java` 供 `AdminCategoryService`；`mapper/ServiceCategoryMapper.java` 供 `ServiceTemplateService.findById` 查 `categoryName`。
- 其余 XML：`resources/mapper/category/CategoryAccessRuleMapper.xml`（`selectByCategoryId`：`category_id=#{categoryId} AND category_type=#{categoryType} AND status='enabled' ORDER BY sort_order ASC`，`requiredMaterials` 用 `JacksonTypeHandler`）；`ProductCategoryMapper.xml` / `ServiceCategoryMapper.xml` 含 `WITH RECURSIVE category_tree AS (...)` 递归树查询。
- `entity/category/`（7 个）：`CategoryAccessRule`、`CategoryAttribute`、`CategoryOperationLog`、`ProductCategory`、`ServiceCategory`、`ServiceTemplateItem`、`ServiceTemplate`；根包 `entity/Category.java`（含 `parentId/level/merchantId/code/icon/description/sort/sortOrder/status/enabled/productCount/specialRules/metadata`）。
- `dto/category/`（20 个）：`CategoryAccessRuleCreateRequest`、`CategoryAccessRuleDTO`、`CategoryAccessRuleUpdateRequest`、`CategoryOperationLogDTO`、`CategoryOperationLogQueryRequest`、`CreateServiceCategoryDTO`、`ImportServiceCategoryDTO`、`MerchantQualificationStatusDTO`、`MoveCategoryDTO`、`ProductCategoryAttributeRequest`、`ProductCategoryCreateRequest`、`ProductCategoryImportRequest`、`ProductCategoryResponse`、`ProductCategorySortRequest`、`ProductCategoryUpdateRequest`、`QualificationDetailDTO`、`QualificationValidationRequest`、`QualificationValidationResult`、`ServiceCategoryDTO`、`UpdateServiceCategoryDTO`。

**Java 方法总数（本模块范围）**：60 个端点 + 15 + 9 + 14 + 15 + 7 + 27 + 13 + (13+10+10+5+13+5 的重复/扩展 Controller 对应 Service 实现，见上) ≈ **160 项**（下文结论按 60 端点 + 108 Service 方法 + 6 Mapper 自定义方法 = **174 项** 统计，含重复列出的 `ServiceCategoryServiceImpl.java` 仅计一次）。

---

## 2. 对应 Go 实现

Go 路由 `internal/api/router.go:656-712`：

| Java 方法 | Go handler / service / repository 函数 |
|---|---|
| `AdminCategoryController.getAllCategories` / `AdminCategoryService.getAllCategories` | `internal/api/handler/category_handler.go:25-54 ListCategories` → `internal/service/category_service.go:22-24 List` → `internal/repository/category_repository.go:31-45 List`（`router.go:662`） |
| `AdminCategoryController.getCategoryTree` / `AdminCategoryService.getCategoryTree` / `buildCategoryTree` | `category_handler.go:56-58 CategoryTree`（**直接复用 `ListCategories`，无树构造**，`router.go:663`） |
| `AdminCategoryController.createCategory` / `AdminCategoryService.createCategory` | `category_handler.go:60-75 CreateCategory` → `category_service.go:30-41 Create` → `category_repository.go:56-58 Create`（`router.go:664`） |
| `AdminCategoryController.updateCategory` / `AdminCategoryService.updateCategory` | `category_handler.go:95-112 UpdateCategory` → `category_service.go:43-50 Update` → `category_repository.go:60-62 Update`（`router.go:665`） |
| `AdminCategoryController.deleteCategory` / `AdminCategoryService.deleteCategory` | `category_handler.go:114-125 DeleteCategory` → `category_service.go:52-59 Delete` → `category_repository.go:64-66 Delete`（`router.go:666`） |
| `AdminCategoryController.toggleCategory` / `AdminCategoryService.toggleCategory` | `category_handler.go:127-139 ToggleCategory` → `category_service.go:61-63 Toggle` → `category_repository.go:68-83 Toggle`（`router.go:667`） |
| `AdminCategoryController.updateSpecialRules` / `AdminCategoryService.updateSpecialRules` | `category_handler.go:141-143 UpdateCategoryRules`（**直接返回 `success:true`，无 DB 写入**，`router.go:668`） |
| `AdminCategoryController.batchUpdateSort` / `AdminCategoryService.updateSortOrder` | `category_handler.go:145-147 BatchSortCategories`（**硬编码 `updatedCount:0,totalCount:0`**，`router.go:669`） |
| `CategoryService.create/update/findById/findByMerchantId/findByMerchantIdSorted/findByMerchantIdAndStatus/findAll/delete/toggleStatus/batchDelete/batchEnable/batchDisable/incrementProductCount/decrementProductCount/countByMerchantIdAndStatus` | 无（`category_handler.go` 无对应方法，`CategoryService` 15 个方法在 Go 无任何入口） |
| `ServiceTemplateController` 10 端点 + `ServiceTemplateService` 14 方法 | **无**：`router.go:671-704` 26 条路径 × 4 方法（含 `/admin/service-templates`、`/:id`、`/:id/copy`、`/:id/toggle`、`/:id/usage-stats`、`/merchant/service-templates/:id/apply`）→ `categoryHandler.Forbidden`（403 `"forbidden"`） |
| `CategoryAccessRuleController` 13 端点 + `CategoryAccessRuleServiceImpl` 15 方法 + `CategoryAccessRuleMapper.xml` | **无**：`router.go:672-681` → `Forbidden`（403） |
| `CategoryOperationLogController` 5 端点 + `CategoryOperationLogServiceImpl` 7 方法 + `CategoryOperationLogMapper.xml` | **无**：`router.go:682-686` → `Forbidden`（403） |
| `ServiceCategoryController` 6 端点 + `ServiceCategoryServiceImpl` 27 方法 + `ServiceCategoryMapper.xml` | **无**：`router.go:687-692` → `Forbidden`（403）；`ServiceTemplateController.getAvailableTemplates` → `MerchantQualificationsForbidden`（`router.go:706`） |
| `MerchantCategoryAccessRuleController` 4 端点（`my-qualifications`、`qualifications/:id`、`validate`、`requirements/:id`） | `router.go:707-711`：`my-qualifications` / `qualifications/:id` / `validate` 路径改为 `:id` → `MerchantQualificationsForbidden` 403；`requirements/:id` → `category_handler.go:153-155 MerchantRequirements` 返回 `[]any{}` |
| `controller/erp/ProductCategoryController` 9 端点、`controller/api/pms/PmsServiceCategoryController` 5 端点 | **无**（`router.go` category 段未覆盖；`core_handler.go:355-357 ProductBusiness` 对 `/api/admin/categories` 无涉） |
| `entity/category/*`、`dto/category/*`、`mapper/category/*` | `internal/model/category.go:5-25 Category`：17 字段（`ID/ParentID/Level/MerchantID/Name/Code/Icon/Description/Sort/SortOrder/Status/Enabled/ProductCount/SpecialRules/Metadata/CreatedAt/UpdatedAt`），表名 `category`；**无 ServiceTemplate/ServiceTemplateItem/CategoryAccessRule/CategoryOperationLog/CategoryAttribute/ServiceCategory/ProductCategory 模型** |

---

## 3. 逐方法对照输入、输出、执行逻辑和副作用

### 3.1 已实现的 8 个 `AdminCategoryController` 端点

1. **`GET /api/admin/categories` ↔ `CategoryHandler.ListCategories`**
   - Java：`AdminCategoryController.java:28-36` 入参 `enabled`(Boolean)、`level`(Integer)、`parentId`(Integer) 均可选 → `AdminCategoryService.getAllCategories`（`AdminCategoryService.java:21-36`）用 `LambdaQueryWrapper` 逐个 `eq` 过滤，`orderByAsc(Category::getSortOrder)`，查 `admin_category_mapper` → `convertToDTOs` 拷 14 个字段到 `CategoryDTO` → HTTP 200 `ApiResponse.success(dtos)`（无 message）。
   - Go：`category_handler.go:25-54` 入参 `enabled`（`v == "true"`，非法字符串静默视为 false，非 Java Boolean 严格解析）、`level`（`strconv.Atoi`，>0 才生效）、`parentId`（>0 才生效）→ `category_service.go:22-24 List` → `category_repository.go:31-45` `Where("enabled = ?"/"level = ?"/"parent_id = ?")` + `Order("sort_order asc, id asc").Find(&out)` → `response.Success(c, "success", list)`（HTTP 200 envelope code 200，message `"success"`）。`model.Category` 含全部 17 字段。
   - 判定：**基本一致 / 偏差（message 由默认无消息变为 `"success"`；`level=0`/`parentId=0` 在 Go 被忽略而 Java 会按 0 过滤；额外 `id asc` 次级排序；`enabled` 解析宽松）**。
2. **`GET /api/admin/categories/tree` ↔ `CategoryHandler.CategoryTree`**
   - Java：`AdminCategoryController.java:38-43` → `AdminCategoryService.getCategoryTree(Boolean enabled)`（`:38-47`）查 `enabled` 过滤 + `sort_order asc`，`buildCategoryTree(allCategories, null)`（`:49-67`）递归把 `parentId==null` 作为根，按 `category.id` 找子节点塞入 `CategoryDTO.children` → 返回**嵌套树**。
   - Go：`category_handler.go:56-58 CategoryTree` 直接 `h.ListCategories(c)` → 返回**扁平数组** `[]model.Category`，`model.Category` 无 `Children` 字段，且 Go `ListCategories` 额外接受 `level`/`parentId`，忽略 `enabled` 以外的树语义。
   - 判定：**偏差（P0 功能缺失：树结构完全未构建）**。
3. **`POST /api/admin/categories` ↔ `CategoryHandler.CreateCategory`**
   - Java：`AdminCategoryController.java:45-54` `BeanUtils.copyProperties(request, category)` → `AdminCategoryService.createCategory`（`:87-118`）：`(1)` `code` 非空时查重 → `RuntimeException("分类代码已存在")`；`(2)` `merchantId==null` → 默认 `0`（注释说明 DB NOT NULL 无默认值）；`(3)` `sort==null` → `0`；`productCount==null` → `0`；`status==null` → `"enabled"`；`createdAt/updatedAt==null` → `LocalDateTime.now()`；`insert` 落库；返回 **HTTP 201** `ApiResponse.success("分类创建成功", CategoryDTO)`。
   - Go：`category_handler.go:60-75` 绑定 `model.Category` → `category_service.go:30-41 Create` 仅 `Status==""` → `"enabled"`、`Enabled = (Status=="enabled")`；`db.WithTransaction` 包裹 `repo.Create` → `category_repository.go:56-58` GORM `Create` 落 `category` 表；返回 **HTTP 200** `response.Success(c, "分类创建成功", cat)`（`pkg/response/response.go:21-23`）。
   - 判定：**偏差（P1）**：状态码 201 → 200；**无 `code` 唯一性校验**；**无 `merchantId=0`/`sort=0`/`productCount=0`/时间戳默认值**；Java `AdminCategoryService` 不改 `enabled` 字段，Go 强制用 `status` 覆盖 `enabled`；Java 事务 `@Transactional` ↔ Go `db.WithTransaction` 一致。
4. **`PUT /api/admin/categories/{id}` ↔ `CategoryHandler.UpdateCategory`**
   - Java：`AdminCategoryController.java:56-97` 先 `adminCategoryService.findById(id)`，null → **HTTP 404** `ApiResponse.error(404, "分类不存在")`；按 `CategoryUpdateRequest` 的 10 个非空字段逐项更新 `name/code/parentId/level/icon/description/sortOrder/specialRules/metadata` → `AdminCategoryService.updateCategory`（`:120-139`）校验 `code` 变更时查重（`"分类代码已存在"`）、置 `id=id`、`updatedAt=now`、`updateById` → 200 `"分类更新成功"` + DTO。
   - Go：`category_handler.go:95-112` 绑定 `model.Category` 后直接 `cat.ID = uint(id)` → `category_service.go:43-50 Update` → `category_repository.go:60-62` `Save(c)`（**GORM Save 在主键不存在时执行 INSERT**）；**无存在性检查、无 code 查重、无 updatedAt 更新、无 enabled/status 同步**；返回 200 `"分类更新成功"` + cat。
   - 判定：**偏差（P0：对不存在 ID 会插入新行而非 404；无唯一性校验）**。
5. **`DELETE /api/admin/categories/{id}` ↔ `CategoryHandler.DeleteCategory`**
   - Java：`AdminCategoryController.java:99-108` 调 `AdminCategoryService.deleteCategory`（`:141-155`）@Transactional：查 `selectById(id)`，null → `"分类不存在"`；查 `parent_id = id` 子分类，非空 → `"该分类下存在子分类，无法删除"`；`deleteById`；Controller 捕获 `RuntimeException` → **HTTP 400** `ApiResponse.error(400, e.getMessage())`；成功 200 `"分类删除成功"`。
   - Go：`category_handler.go:114-125` → `category_service.go:52-59 Delete` → `category_repository.go:64-66` `Delete(&model.Category{}, id)` 直接按主键删除；**无存在性检查、无子分类保护**；失败一律 `response.Error(c, 400, 400, err.Error())`，成功 200 `"分类删除成功"`。
   - 判定：**偏差（P0：无子分类删除保护，可破坏树结构且无级联处理）**。
6. **`PUT /api/admin/categories/{id}/toggle` ↔ `CategoryHandler.ToggleCategory`**
   - Java：`AdminCategoryController.java:130-139` → `AdminCategoryService.toggleCategory`（`:167-180`）@Transactional：查 id，null → `"分类不存在"`；`newStatus = !Boolean.TRUE.equals(category.getEnabled())`；**只改 `enabled` 与 `updatedAt`**，不碰 `status`；返回 `CategoryDTO`（Controller 消息 `"分类状态更新成功"`）；异常 → 400。
   - Go：`category_handler.go:127-139` → `category_service.go:61-63 Toggle` → `category_repository.go:68-83 Toggle`：`Get(id)` 后 `c.Enabled = !c.Enabled`，并**额外**把 `c.Status` 设为 `"enabled"`/`"disabled"`（`:73-78`），然后 `Update(c)`（GORM Save，不更新 `updatedAt`）；nil 时直接返回 `nil,nil` → handler 返回 200 `"success", nil`（**不是 404 `"分类不存在"`**）。
   - 判定：**偏差（P1：联动改写 `status` 与 Java `AdminCategoryService` 不一致，且 Java `CategoryService.toggleStatus` 是只改 `status` 不改 `enabled` 的另一套语义；不存在时 Go 返回 200 null 而非 404/400）**。
7. **`PUT /api/admin/categories/{id}/rules` ↔ `CategoryHandler.UpdateCategoryRules`**
   - Java：`AdminCategoryController.java:141-153`：从 body 取 `specialRules`，null → **400 `"特殊规则不能为空"`**；`AdminCategoryService.updateSpecialRules`（`:182-194`）@Transactional 查存在（`"分类不存在"`）→ 写 `special_rules` + `updated_at` → 200 `"特殊规则更新成功"` + DTO。
   - Go：`category_handler.go:141-143 UpdateCategoryRules`：**完全不读 body、不读 `:id`、不查库、不写库**，仅 `response.Success(c, "success", true)`。
   - 判定：**缺失（仅空响应）**。
8. **`PUT /api/admin/categories/batch/sort` ↔ `CategoryHandler.BatchSortCategories`**
   - Java：`AdminCategoryController.java:110-128` 遍历 `items`：`id` 与 `sortOrder` 均非 null 则 `updateSortOrder(id, sortOrder)`（写 `sort_order` + `updated_at`，`AdminCategoryService.java:157-165`），累加 `updatedCount`，返回 `{"updatedCount": 实际数, "totalCount": items.size()}`，消息 `"批量更新排序成功"`。
   - Go：`category_handler.go:145-147 BatchSortCategories`：**不读 body**，硬编码返回 `response.Success(c, "success", map[string]any{"updatedCount": 0, "totalCount": 0})`。
   - 判定：**缺失（模拟数据/默认返回）**。

### 3.2 服务模板（ServiceTemplate）

- Java：`ServiceTemplateController.java`（10 端点，带 `@PreAuthorize("hasRole('ADMIN')")` + `@RequirePermission` 如 `service:template:view/create/edit/delete`）→ `ServiceTemplateService.java`（14 方法，414 行真实逻辑）：
  - `create`（`:34-60`）：`status="enabled"`、时间戳、插 `service_template`，再逐条插 `service_template_item`（item `status` 默认 `"enabled"`），返回 `findById` 组装 DTO（含 `categoryName`、`items` 按 `sort_order asc`、`usageCount`），消息 `"服务模板创建成功"`。
  - `update`（`:62-113`）：`"模板不存在"`；按非空字段更新 7 个字段；若 `items != null` **先删旧 items 再全量重建**；返回 `findById`，`"服务模板更新成功"`。
  - `findById`（`:115-158`）：`"模板不存在"`；查 `service_category` 填 `categoryName`；查 items 按 `sort_order asc` 映射 `itemName/description/priceAdjustment/durationAdjustment/sortOrder/status/createdAt/updatedAt`；`countUsage`。
  - `findAll`（`:160-233`）：keyword `like templateName OR like description`、categoryId/templateType/status 过滤、`orderByDesc(createdAt)`，手动 `skip(page*pageSize).limit(pageSize)`（**默认 page=0,pageSize=10**，`ServiceTemplateController.java:32-33`），`buildPageResult` 返回 `content/totalElements/totalPages/number/size/hasNext/hasPrevious`（`:133-144`）。
  - `findAvailableTemplates`（`:278-280`）固定 `findAll(null,null,"standard","enabled",null,null)`；`delete`（`:282-293`）先删 items 再删 template；`copyTemplate`（`:295-330`）复制模板与全部 items（`id=null`、`templateName=request.getNewTemplateName()`）；`toggleStatus`（`:332-346`）`"enabled"/"disabled"` 切换；`getUsageStats`（`:348-368`）实为 `countUsage` 对 `ServiceTemplate` 自身计数（`:370-374` **逻辑有缺陷**：`countActiveServices`/`countMerchantsUsingTemplate` 恒返回 0，`getLastUsedTime` 恒返回 null，`:376-386`）；`applyTemplate`（`:388-399`）检查 `"enabled"` 否则 `"模板已禁用"`，但**仅返回 DTO，不创建服务**；`getCurrentMerchantId()` 硬编码 `return 1`（`ServiceTemplateController.java:151-153`）。
- Go：`router.go:693-697` 把这 8 个 admin 路由全部注册 → `categoryHandler.Forbidden`（`category_handler.go:149-151`），`response.Error(c, 403, 403, "forbidden")`；`router.go:706-707` 把商家端 `available`/`apply` 注册 → `MerchantQualificationsForbidden`（`:157-159`），也是 403 `"forbidden"`。
- 判定：**缺失（P0）**。Java 真实的模板创建/复制/更新/项目明细/统计/应用全部无迁移；Go 甚至没有 `service_template`、`service_template_item` 模型与 repository。

### 3.3 分类准入规则 / 操作日志 / 服务类目 / 商品类目

- Java：`CategoryAccessRuleController`（13 端点）、`CategoryOperationLogController`（5 端点）、`ServiceCategoryController`（6 端点）、`MerchantCategoryAccessRuleController`（4 端点）、`controller/erp/ProductCategoryController`（9 端点）、`controller/api/pms/PmsServiceCategoryController`（5 端点）；**其后端 Service 大多为 stub**：`CategoryAccessRuleServiceImpl`（15 方法全 `return null`/`List.of()`/`0`）、`CategoryOperationLogServiceImpl`（7 中 6 stub，仅 `queryLogs` 有 20 字符实现）、`ServiceCategoryServiceImpl`（27 全 stub）、`PmsServiceCategoryServiceImpl`（10 中 9 stub）、`service/category/impl/ProductCategoryServiceImpl`（13 方法固定 `ApiResponse...` 33 字符）、`service/erp/product/impl/ProductCategoryServiceImpl`（10 方法同）。但 XML 中有真实 SQL：`CategoryAccessRuleMapper.xml:23-29`、`CategoryAttributeMapper.xml:29-33`、`CategoryOperationLogMapper.xml:22-33`、`ProductCategoryMapper.xml:24-40 WITH RECURSIVE`、`ServiceCategoryMapper.xml:24-40 WITH RECURSIVE`。
- Go：`router.go:671-692` 26 条路径 × 4 方法 = **104 条路由全部 → `categoryHandler.Forbidden`（403 `"forbidden"`）**；`router.go:708-710` 3 条商家准入路由 → `MerchantQualificationsForbidden`（403）；仅 `router.go:711 GET /api/merchant/category-access-rules/requirements/:id` → `category_handler.go:153-155 MerchantRequirements` 返回 `[]any{}`。
- 判定：**缺失（Java 逻辑多为 stub，但 Go 用 403 伪装权限控制，与 Java「有 @PreAuthorize 的真实端点」语义不同）**。注意 Java 路径参数为 `categoryId`（`MerchantCategoryAccessRuleController.java`），Go 改为 `:id`（`router.go:709,711`），属于路径参数改名。

### 3.4  merchant 端 `CategoryService`（15 方法）与 `AdminCategoryService.deleteCategory` 的对照

- Java `CategoryService`（`service/CategoryService.java:18-175`）面向商家分类：创建按 `(merchantId,name)` 查重（`"分类名称已存在"`）、默认 `status="enabled"/sort=0/productCount=0`；更新按 name 变更查重；删除要求 `productCount==0`（`"该分类下存在商品，无法删除"`）；`toggleStatus` 切换 `status`（`"enabled"/"disabled"`）；`batchDelete` 先全量校验再逐条删（`"分类 ID X 不存在"` / `"分类 X 下存在商品，无法删除"`）；`batchEnable`/`batchDisable` 返回实际更新数；`incrementProductCount`/`decrementProductCount` 调 mapper 原子增减；`findByMerchantId*` 按 `orderByAsc(sort)`；`countByMerchantIdAndStatus`。
- Go 无对应入口（`category_handler.go` 仅 10 个函数，不区分 admin/merchant 分类），`category_repository.go` 无 `productCount` 条件更新、无 `merchantId` 过滤、无 `incrementProductCount`/`decrementProductCount`；`update` 也不处理 `Sort`（`model.Category` 同时有 `Sort` 与 `SortOrder` 两个字段）。
- 判定：**缺失**。

---

## 4. Java 有、Go 无的功能清单

| Java 功能 | Java 文件路径 | Go 现状 |
|---|---|---|
| 分类树递归构建（`CategoryDTO.children`） | `service/AdminCategoryService.java:38-67` | `category_handler.go:56-58` 返回扁平列表（无 Children） |
| 分类创建 `code` 唯一性校验与 `merchantId=0`/`sort=0`/`productCount=0`/时间戳默认 | `service/AdminCategoryService.java:87-118` | `category_service.go:30-41` 仅默认 `status="enabled"` |
| 分类更新存在性 404 与 `code` 查重 | `controller/api/AdminCategoryController.java:56-97`、`service/AdminCategoryService.java:120-139` | `category_handler.go:95-112` 无检查，`Save` 可能 UPSERT |
| 分类删除子分类保护与异常 400 文案 | `service/AdminCategoryService.java:141-155`、`controller/api/AdminCategoryController.java:99-108` | `category_repository.go:64-66` 直接删 |
| 特殊规则更新（写库 + `"特殊规则不能为空"`） | `controller/api/AdminCategoryController.java:141-153`、`service/AdminCategoryService.java:182-194` | `category_handler.go:141-143` 空响应 `true` |
| 批量排序（遍历写库 + 实际计数） | `controller/api/AdminCategoryController.java:110-128`、`service/AdminCategoryService.java:157-165` | `category_handler.go:145-147` 硬编码 `0/0` |
| 商家分类 `CategoryService` 15 方法（name 唯一、productCount 删除保护、批量启用/禁用、计数增减） | `service/CategoryService.java` | 无 |
| 服务模板 10 端点 + `ServiceTemplateService` 14 方法 + `ServiceTemplateMapper`/`ServiceTemplateItemMapper` | `controller/api/admin/ServiceTemplateController.java`、`service/category/ServiceTemplateService.java`、`mapper/category/ServiceTemplate*.java` | 403 `Forbidden`（`router.go:693-697,706-707`） |
| 分类准入规则 13 端点 + `CategoryAccessRuleServiceImpl` 15 方法 + `CategoryAccessRuleMapper.xml` | `controller/api/admin/CategoryAccessRuleController.java`、`service/impl/category/CategoryAccessRuleServiceImpl.java`、`resources/mapper/category/CategoryAccessRuleMapper.xml` | 403 `Forbidden`（`router.go:672-681`） |
| 分类操作日志 5 端点 + `CategoryOperationLogServiceImpl` 7 方法 + `CategoryOperationLogMapper.xml` | `controller/api/admin/CategoryOperationLogController.java`、`service/impl/category/CategoryOperationLogServiceImpl.java`、`resources/mapper/category/CategoryOperationLogMapper.xml` | 403 `Forbidden`（`router.go:682-686`） |
| 服务类目 6 端点 + `ServiceCategoryServiceImpl` 27 方法 + `ServiceCategoryMapper.xml` 递归 CTE | `controller/api/admin/ServiceCategoryController.java`、`service/impl/ServiceCategoryServiceImpl.java`、`resources/mapper/category/ServiceCategoryMapper.xml` | 403 `Forbidden`（`router.go:687-692`） |
| 商家分类准入 4 端点 + `CategoryAttributeMapper.xml` | `controller/api/merchant/MerchantCategoryAccessRuleController.java`、`mapper/category/CategoryAttributeMapper.java` | 403 `Forbidden` / 空数组 `[]any{}`（`router.go:708-711`） |
| ERP 商品分类 9 端点 + PMS 服务分类 5 端点 + `ProductCategoryMapper.xml` | `controller/erp/ProductCategoryController.java`、`controller/api/pms/PmsServiceCategoryController.java`、`resources/mapper/category/ProductCategoryMapper.xml` | 无 |
| 权限注解 `@PreAuthorize("hasRole('ADMIN')")` + `@RequirePermission` 细粒度权限 | `controller/api/AdminCategoryController.java:19`、`controller/api/admin/ServiceTemplateController.java:20,31,46,...` | 无（Go 仅 `RoleByPath` 前缀判断与统一 403） |

---

## 5. 只实现接口/路由但没有真实业务逻辑的情况

| Go 文件:行号 | 路由 | 具体返回内容 |
|---|---|---|
| `internal/api/handler/category_handler.go:141-143 UpdateCategoryRules` | `PUT /api/admin/categories/:id/rules`（`router.go:668`） | `response.Success(c, "success", true)` → HTTP 200 `{"code":200,"message":"success","data":true,"success":true}`，不读 body、不查库、不写库 |
| `category_handler.go:145-147 BatchSortCategories` | `PUT /api/admin/categories/batch/sort`（`router.go:669`） | `response.Success(c, "success", map[string]any{"updatedCount": 0, "totalCount": 0})`，硬编码 0 |
| `category_handler.go:149-151 Forbidden` | `router.go:699-704` 循环注册 26 条路径 × 4 方法 = **104 条路由** | `response.Error(c, 403, 403, "forbidden")` → HTTP 403 `{"code":403,"message":"forbidden","data":null,"success":false}` |
| `category_handler.go:157-159 MerchantQualificationsForbidden` | `router.go:706-710` 5 条路由 | `response.Error(c, 403, 403, "forbidden")` |
| `category_handler.go:153-155 MerchantRequirements` | `GET /api/merchant/category-access-rules/requirements/:id`（`router.go:711`） | `response.Success(c, "success", []any{})` 空数组 |
| `category_handler.go:25-29 ListCategories`（`h.svc == nil` 分支） | `GET /api/admin/categories`（防御分支） | `response.Success(c, "success", []any{})` |
| `category_handler.go:77-81 GetCategory`（`h.svc == nil` 分支） | `GET /api/admin/categories/:id`（防御分支） | `response.Success(c, "success", nil)` |
| `category_handler.go:95-99 UpdateCategory` / `:114-118 DeleteCategory` / `:127-131 ToggleCategory`（`h.svc == nil` 分支） | 对应 3 条路由 | `response.Success(c, "success", true)`（`main.go:77` 实际注入了 svc，正常不触发） |

---

## 6. 空函数、TODO、默认返回、硬编码、模拟数据和未完成分支

- Java 空壳：`service/impl/category/CategoryAccessRuleServiceImpl.java`（15 方法全 `return null`/`List.of()`/`0`）；`service/impl/category/CategoryOperationLogServiceImpl.java`（7 中 6 stub）；`service/impl/ServiceCategoryServiceImpl.java`（27 全 stub）；`service/impl/category/ServiceTemplateServiceImpl.java`（**0 字节空文件**）；`service/category/impl/ProductCategoryServiceImpl.java`（13 方法均 33 字符固定实现）；`service/erp/product/impl/ProductCategoryServiceImpl.java`（10 方法同）；`service/impl/ServiceCategoryServiceImpl.java` 与 `service/impl/category/...` 重复存在同名单文件。
- Java 模拟/硬编码：`service/category/ServiceTemplateService.java:376-386`（`countActiveServices` 恒 `0`、`countMerchantsUsingTemplate` 恒 `0`、`getLastUsedTime` 恒 `null`）；`ServiceTemplateService.java:370-374 countUsage` 统计的是 `ServiceTemplate` 自身行数而非真实使用次数；`controller/api/admin/ServiceTemplateController.java:151-153 getCurrentMerchantId()` 恒 `return 1`；`ServiceTemplateService.java:388-399 applyTemplate` 只返回 DTO，不创建服务。
- Go 硬编码/默认：`category_handler.go:141-147` `true` 与 `updatedCount:0/totalCount:0`；`:149-151,157-159` `"forbidden"`；`:153-155` `[]any{}`；`router.go:671-698` 26 条路径字符串硬编码循环注册为 403；`category_service.go:31-34` `Status="enabled"`、`Enabled=(Status=="enabled")`；`category_repository.go:73-78` `"enabled"/"disabled"` 硬编码；`category_handler.go:26-28` `b := v == "true"` 布尔宽松解析；`:37,43` 仅 `n > 0` 才应用 `level`/`parentId`。
- Go `internal/model/category.go:14-15` 同时存在 `Sort` 与 `SortOrder` 两个字段，而 Java `entity/Category` 用 `sort` 和 `sort_order` 两个不同列分别服务 `CategoryService`（`orderByAsc(sort)`）与 `AdminCategoryService`（`orderByAsc(sortOrder)`）；Go `Create` 不初始化 `Sort`/`SortOrder`，`List` 只按 `sort_order asc, id asc` 排序，商家分类的 `sort` 排序无对应。

---

## 7. Java 特殊业务判断、默认值、边界条件迁移核对

| Java 条件/默认值 | Java 证据 | Go 现状 |
|---|---|---|
| `code` 唯一性（创建/更新 `"分类代码已存在"`） | `AdminCategoryService.java:89-95,127-133` | **未迁移**（`category_service.go:30-50` 无查重） |
| `(merchantId, name)` 唯一性（`"分类名称已存在"`） | `CategoryService.java:19-24,46-53` | **未迁移** |
| 创建默认值：`merchantId=0`、`sort=0`、`productCount=0`、`status="enabled"`、时间戳 | `AdminCategoryService.java:98-115`；`CategoryService.java:25-35` | **仅迁移 `status="enabled"` + `Enabled`**（`category_service.go:31-34`）；无 `merchantId=0`、无 `sort`/`productCount`/时间戳 |
| 删除保护：存在子分类（`AdminCategoryService.java:148-152` `"该分类下存在子分类，无法删除"`）或 `productCount>0`（`CategoryService.java:97-99` `"该分类下存在商品，无法删除"`） | 同上 | **未迁移**（`category_repository.go:64-66` 直接删） |
| 更新存在性检查 → 404 `"分类不存在"` | `AdminCategoryController.java:60-64` | **未迁移**（`category_handler.go:95-112` 无检查） |
| `specialRules` 非空校验 → 400 `"特殊规则不能为空"` | `AdminCategoryController.java:145-149` | **未迁移**（`category_handler.go:141-143` 不读 body） |
| 排序：`orderByAsc(sortOrder)`（Admin）/ `orderByAsc(sort)`（商家）/ `orderByAsc(sortOrder)`（模板明细） | `AdminCategoryService.java:34,43`；`CategoryService.java:72,78`；`ServiceTemplateService.java:134` | 部分：`category_repository.go:43` `Order("sort_order asc, id asc")`，无 `sort` 排序；模板明细无对应 |
| `enabled` 过滤 + 树形递归 | `AdminCategoryService.java:24-26,38-67` | `ListCategories` 支持 `enabled`；`CategoryTree` 无递归（`:56-58`） |
| `toggleStatus` 两套语义：`AdminCategoryService` 只翻 `enabled`（`:174-178`）；`CategoryService` 只翻 `status`（`:109-113`） | 同上 | `category_repository.go:73-78` 同时翻 `enabled` 和 `status`，与两者皆不全一致 |
| 服务模板状态 `"enabled"/"disabled"` 切换、`"模板已禁用"` 校验、`items` 默认 `"enabled"` | `ServiceTemplateService.java:37,49,339,394-396` | **未迁移**（403） |
| 服务模板分页默认 `page=0,pageSize=10`、手动 `skip/limit`、`buildPageResult` 返回 `totalElements/totalPages/number/size/hasNext/hasPrevious` | `ServiceTemplateController.java:32-33,133-144`；`ServiceTemplateService.java:184-193` | **未迁移**（403） |
| `@PreAuthorize("hasRole('ADMIN')")` + `@RequirePermission` | `AdminCategoryController.java:19`、`ServiceTemplateController.java:20,31` | 简化为 `RoleByPath` 路径前缀 + 统一 403（`middleware/auth.go:187-227`、`category_handler.go:149-151`） |
| HTTP 状态码 201 Created | `AdminCategoryController.java:52` | `category_handler.go:74` 返回 200 |
| 幂等/并发锁 | Java 无显式锁，`delete`/`createCategory` 用 `@Transactional` | Go `Create`/`Update`/`Delete`/`Toggle` 均包 `db.WithTransaction`，但 `Toggle` 的 `Get`+`Update` 在 `Toggle` 内使用 `r.Update`（非事务 tx 的 repo！`category_repository.go:68-82`，`category_service.go:61-63 Toggle` 直接调 `s.repo.Toggle` **未包事务**），存在并发丢更新 |
| 软删除 | Java `deleteById` 物理删除 | Go `Delete` 物理删除，一致 |
| 错误码/文案 | Java 404 `"分类不存在"`、400 `"分类代码已存在"`/`"该分类下存在子分类，无法删除"`/`"特殊规则不能为空"` | Go 仅 `category_handler.go:89,135` `"分类不存在"`（404/400）、`:108,121,135` 400 `err.Error()`、`:151,159` 403 `"forbidden"`；**其余业务文案全无** |

---

## 8. 原有业务功能是否被合并、拆分或改变

1. **路由权限伪装为统一 403**：Java 中带 `@PreAuthorize`/`@RequirePermission` 的 26 条管理路径（服务模板、准入规则、操作日志、服务类目）在 Go 中不是「鉴权后转发给业务」，而是 `router.go:699-704` 对 4 种 HTTP 方法全部注册 `categoryHandler.Forbidden`，**无论调用者是否是 admin 都返回 403 `"forbidden"`**，Java 中 admin 可正常调用。
2. **路径参数改名**：Java `MerchantCategoryAccessRuleController` 的 `getQualificationByCategory(@PathVariable Integer categoryId)`、`getCategoryRequirements(@PathVariable Integer categoryId)` 在 Go `router.go:709,711` 改为 `:id`；Java `CategoryAccessRuleController.getRulesByCategory(@PathVariable Integer categoryId)` 在 `router.go:673` 改为 `:id`；Java `ServiceCategoryController` 的 `:id` 保持一致。
3. **树接口退化为列表**：`CategoryTree`（`category_handler.go:56-58`）直接调用 `ListCategories`，响应从 `children` 嵌套树变为平铺数组。
4. **响应结构/消息变化**：`CreateCategory` 从 HTTP 201 变 200；`AdminCategoryService.getAllCategories` 的 `ApiResponse.success(dtos)` 无 message，Go 统一 `"success"`；`ListCategories` 返回 `[]model.Category`（17 字段）而非 `CategoryDTO`（14 字段 + `children`）。
5. **两套 Java 分类服务被合并**：Java `AdminCategoryService`（平台端，`merchantId=0`, `enabled`, `sortOrder`）与 `CategoryService`（商家端，`merchantId` 过滤, `status`, `sort`, `productCount`）在 Go 被合并为单一 `CategoryService`/`CategoryRepository`/`model.Category`，没有 merchant 维度隔离，也没有 `productCount` 概念。
6. **403 与空数组掩盖 stub**：Java 的 `CategoryAccessRuleServiceImpl`、`ServiceCategoryServiceImpl` 本身多返回 null/空列表，Go 用 403/`[]any{}` 替代，客户端观测行为不同（Java 有权限时 200 null，Go 恒 403）。

---

## 9. Go 中是否存在功能重复或调用链断裂

- **104 条路由共用 1 个 403 函数**：`router.go:671-704` 的 `guarded` 切片包含 26 条路径，循环注册 GET/POST/PUT/DELETE 共 104 条，全部指向 `categoryHandler.Forbidden`（`category_handler.go:149-151`），包括许多 Java 中并不存在的 HTTP 方法组合（如 `PUT /admin/service-templates/:id/copy`），造成大量伪路由；而真实 10 个服务模板端点全部被挡在 403 之后。
- **`CategoryTree` 调用链断裂**：`category_handler.go:56-58` 复用 `ListCategories`，`service` 与 `repository` 没有树构建函数，`model.Category` 无 `Children` 字段。
- **`UpdateCategoryRules` / `BatchSortCategories` 无下游调用**：两个 handler 不调用 `CategoryService`/`CategoryRepository`，直接返回硬编码结果（`category_handler.go:141-147`）。
- **`Toggle` 事务边界断裂**：`category_service.go:61-63` 直接 `return s.repo.Toggle(ctx, id)`，未走 `db.WithTransaction`；`category_repository.go:68-83` 内部 `Get` 与 `Update` 使用 `r.db`，非事务连接，并发toggle存在丢更新风险（与 `Create`/`Update`/`Delete` 的事务包装不一致）。
- **重复 Service 实现文件**：Java 存在 `service/impl/ServiceCategoryServiceImpl.java` 与 `service/impl/category/ServiceTemplateServiceImpl.java`（空文件）；`service/category/impl/ProductCategoryServiceImpl.java` 与 `service/erp/product/impl/ProductCategoryServiceImpl.java` 功能重叠，均为 33 字符固定实现。
- **无事件/审计链路**：Java `CategoryOperationLogServiceImpl.logOperation` 即使有实现也应记录操作日志；Go 所有分类写操作（Create/Update/Delete/Toggle）均无日志或事件发布（`cmd/server/main.go:123-125` 事件总线无 Publish）。
- **未使用的 Go 函数**：`category_handler.go:77-93 GetCategory` 在 `router.go` 中**未被任何路由注册**（`router.go:662-669` 无 `GET /api/admin/categories/:id` 对应 Java 也无此端点），属于预置但断链的 handler。

---

## 10. 待验证映射

| 项 | 标记 | 原因 |
|---|---|---|
| `CategoryAccessRuleMapper.xml` / `CategoryOperationLogMapper.xml` / `ProductCategoryMapper.xml` / `ServiceCategoryMapper.xml` 的全部 SQL 语句（本轮只读取了前 30 行） | 待验证 | 已确认存在递归 CTE 与 JacksonTypeHandler 映射，未逐条核对所有 `<select>/<update>/<delete>` 及条件分支 |
| Java `CategoryAccessRuleController` / `CategoryOperationLogController` / `MerchantCategoryAccessRuleController` 的 HTTP 状态码与异常文案映射 | 待验证 | 本轮读取了 inventory 端点签名与对应 Service 实现（全 stub），未逐行打开全部 5 个 Controller 的 try/catch 分支 |
| Go `router.go:671-704` 的 26 条 403 路径与 Java `ServiceTemplateController`/`CategoryAccessRuleController` 是否有路径别名冲突（ Gin 路由树 panic 风险） | 待验证 | 静态代码显示 `guarded` 中同时注册 `/admin/category-access-rules/:id` 与 `/admin/category-access-rules/batch`、`/admin/service-templates/:id` 与 `/admin/service-templates`；Gin 对静态/通配同层通常允许，但需启动服务实测确认无 panic |
| `entity/category/*` 与 `dto/category/*` 的字段与 `internal/model/category.go` 的完整差集 | 待验证 | 已核对 `Category` 实体主要字段与 Go 模型 17 字段；其余 6 个实体与 20 个 DTO 未逐字段展开 |
| Go `CategoryService.Create` 中 `Enabled = c.Status == "enabled"` 与 `model.Category.Enabled` GORM 列 `enabled` 在 MySQL 中的实际类型（TINYINT(1) vs BOOLEAN） | 待验证 | 需比对 `petshop-go/db/migration/V0001__init_core_tables.sql` 与 Java migration 的 `category` 表 DDL |

---

## 模块结论

- **真实实现方法数 / Java 方法总数**：Java 本模块共 **174 项**（60 端点 + 108 Service 方法 + 6 Mapper 自定义方法），其中 Java 自身真实实现约 **46 项**（`AdminCategoryService` 9 + `CategoryService` 15 + `ServiceTemplateService` 14 + `CategoryOperationLogServiceImpl.queryLogs` 1 + Mapper 6 + XML 若干；其余 60+ 方法为 stub/空壳）；Go 有真实持久化逻辑的仅 **8 个 handler / 7 个 service / 7 个 repository 方法**，对应 **8 条** `/api/admin/categories*` 路由（其中 `UpdateCategoryRules`、`BatchSortCategories`、`CategoryTree` 仍为空实现），即 **5 条完整业务路由**（GET 列表、POST 创建、PUT 更新、DELETE 删除、PUT toggle）。按 Java 真实业务项计迁移率约 **11%（5/46）**；按全部项计约 **3%（5/174）**。
- **迁移状态**：**严重未迁移**。仅平台端分类的基础 CRUD 有数据库读写，分类树、规则更新、批量排序、服务模板、准入规则、操作日志、服务/商品类目全部缺失或被 403 伪装。
- **P0 缺陷清单**：
  1. `router.go:671-704` 104 条管理路由（含 Java 真实实现的 `ServiceTemplateController` 10 端点）全部返回 403 `"forbidden"`（`category_handler.go:149-151`），管理员无法使用服务模板、准入规则、日志、服务类目功能。
  2. `category_handler.go:56-58 CategoryTree` 返回扁平列表，无 `children` 递归树（`AdminCategoryService.java:38-67`）。
  3. `category_handler.go:95-112` + `category_repository.go:60-62` 更新不检查存在性且 GORM `Save` 会 UPSERT 新行；`category_repository.go:64-66` 删除无子分类保护，可破坏分类树。
  4. `category_handler.go:141-147` 规则更新与批量排序为空响应/硬编码 0，无数据库写入。
- **P1 缺陷清单**：
  1. `category_service.go:30-50` 无 `code` / `(merchantId,name)` 唯一性校验，无 `merchantId=0`/`sort=0`/`productCount=0`/时间戳默认值，更新无 `updatedAt`。
  2. `category_handler.go:74` 创建返回 200 而非 Java 的 201（`AdminCategoryController.java:52`）。
  3. `category_repository.go:68-83 Toggle` 同时改 `enabled` 与 `status`，与 Java 两套 `toggleStatus` 语义均不一致；且 `category_service.go:61-63` 未包事务，并发丢更新。
  4. `category_handler.go:133-139` 分类不存在时返回 200 `null` 而非 404/400 `"分类不存在"`；`category_handler.go:25-34` 布尔宽松解析（`v == "true"`）、`level`/`parentId` 仅 `>0` 生效。
  5. `router.go:708-711` 商家端参数由 `categoryId` 改名为 `:id`，`requirements/:id` 返回空数组 `[]any{}`（`category_handler.go:153-155`）。
  6. Java 侧 `CategoryAccessRuleServiceImpl`/`ServiceCategoryServiceImpl`/`CategoryOperationLogServiceImpl` 大量 stub 与 `ServiceTemplateService.java:376-386` 恒 0 统计、`ServiceTemplateController.java:151-153` 硬编码 merchantId=1 为存量缺陷，Go 未修复亦未迁移。
