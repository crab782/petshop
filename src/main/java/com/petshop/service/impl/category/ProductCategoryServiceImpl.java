package com.petshop.service.impl.category;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.*;
import com.petshop.entity.category.ProductCategory;
import com.petshop.mapper.category.ProductCategoryMapper;
import com.petshop.service.category.ProductCategoryService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 商品类目管理 Service 实现类
 */
@Slf4j
@Service("categoryProductCategoryServiceImpl")
public class ProductCategoryServiceImpl extends ServiceImpl<ProductCategoryMapper, ProductCategory> implements ProductCategoryService {

    @Autowired
    private ProductCategoryMapper productCategoryMapper;

    @Override
    public ApiResponse<List<ProductCategoryResponse>> getCategoryTree() {
        try {
            List<ProductCategory> allCategories = this.list();
            List<ProductCategoryResponse> rootCategories = buildCategoryTree(allCategories, 0L);
            return ApiResponse.success(rootCategories);
        } catch (Exception e) {
            log.error("获取商品类目树失败", e);
            return ApiResponse.error("获取商品类目树失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<List<ProductCategoryResponse>> getChildCategories(Long parentId) {
        try {
            LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(ProductCategory::getParentId, parentId)
                    .orderByAsc(ProductCategory::getSortOrder);
            List<ProductCategory> categories = this.list(wrapper);
            
            List<ProductCategoryResponse> responseList = categories.stream()
                    .map(this::convertToResponse)
                    .collect(Collectors.toList());
            
            return ApiResponse.success(responseList);
        } catch (Exception e) {
            log.error("获取子类目列表失败，parentId={}", parentId, e);
            return ApiResponse.error("获取子类目列表失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<ProductCategoryResponse> createCategory(ProductCategoryCreateRequest request) {
        try {
            if (request.getParentId() == null || request.getParentId() == 0) {
                request.setLevel(1);
            } else {
                ProductCategory parent = this.getById(request.getParentId());
                if (parent == null) {
                    return ApiResponse.error("父分类不存在");
                }
                request.setLevel(parent.getLevel() + 1);
            }

            ProductCategory category = new ProductCategory();
            BeanUtils.copyProperties(request, category);
            category.setStatus(StrUtil.isNotBlank(request.getStatus()) ? request.getStatus() : "1");
            category.setIsLeaf(request.getIsLeaf() != null ? request.getIsLeaf() : 0);
            category.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
            category.setCreatedAt(LocalDateTime.now());
            category.setUpdatedAt(LocalDateTime.now());

            this.save(category);
            
            ProductCategoryResponse response = convertToResponse(category);
            return ApiResponse.success("创建成功", response);
        } catch (Exception e) {
            log.error("创建商品类目失败", e);
            return ApiResponse.error("创建商品类目失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> updateCategory(ProductCategoryUpdateRequest request) {
        try {
            ProductCategory existing = this.getById(request.getId());
            if (existing == null) {
                return ApiResponse.error("商品类目不存在");
            }

            if (request.getParentId() != null && !request.getParentId().equals(existing.getParentId())) {
                if (request.getParentId().equals(request.getId())) {
                    return ApiResponse.error("父分类不能是自己");
                }
                
                boolean hasCycle = checkCategoryCycle(request.getId(), request.getParentId());
                if (hasCycle) {
                    return ApiResponse.error("不能将父分类设置为子分类，会形成循环");
                }

                ProductCategory parent = this.getById(request.getParentId());
                if (parent != null) {
                    request.setLevel(parent.getLevel() + 1);
                }
            }

            ProductCategory category = new ProductCategory();
            BeanUtils.copyProperties(request, category);
            category.setUpdatedAt(LocalDateTime.now());

            this.updateById(category);
            
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            log.error("更新商品类目失败", e);
            return ApiResponse.error("更新商品类目失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> deleteCategory(Long id) {
        try {
            ProductCategory category = this.getById(id);
            if (category == null) {
                return ApiResponse.error("商品类目不存在");
            }

            LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(ProductCategory::getParentId, id);
            Long count = this.count(wrapper);
            if (count > 0) {
                return ApiResponse.error("该分类下存在子分类，无法删除");
            }

            this.removeById(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            log.error("删除商品类目失败，id={}", id, e);
            return ApiResponse.error("删除商品类目失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> updateCategorySort(Long id, Integer sortOrder) {
        try {
            ProductCategory category = this.getById(id);
            if (category == null) {
                return ApiResponse.error("商品类目不存在");
            }

            category.setSortOrder(sortOrder);
            category.setUpdatedAt(LocalDateTime.now());
            this.updateById(category);
            
            return ApiResponse.success("排序更新成功");
        } catch (Exception e) {
            log.error("调整类目排序失败，id={}", id, e);
            return ApiResponse.error("调整类目排序失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getCategoryAttributes(Long id) {
        try {
            ProductCategory category = this.getById(id);
            if (category == null) {
                return ApiResponse.error("商品类目不存在");
            }

            Map<String, Object> result = new HashMap<>();
            result.put("categoryId", id);
            result.put("categoryName", category.getName());
            
            String description = category.getDescription();
            if (StrUtil.isNotBlank(description) && description.startsWith("{")) {
                try {
                    com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    Map<String, Object> attributes = objectMapper.readValue(description, Map.class);
                    result.put("attributes", attributes);
                } catch (Exception e) {
                    result.put("attributes", new ArrayList<>());
                }
            } else {
                result.put("attributes", new ArrayList<>());
            }
            
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取类目属性失败，id={}", id, e);
            return ApiResponse.error("获取类目属性失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> updateCategoryAttributes(ProductCategoryAttributeRequest request) {
        try {
            ProductCategory category = this.getById(request.getCategoryId());
            if (category == null) {
                return ApiResponse.error("商品类目不存在");
            }

            try {
                com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
                String attributesJson = objectMapper.writeValueAsString(request.getAttributes());
                category.setDescription(attributesJson);
                category.setUpdatedAt(LocalDateTime.now());
                this.updateById(category);
                
                return ApiResponse.success("属性配置成功");
            } catch (Exception e) {
                return ApiResponse.error("属性配置失败：" + e.getMessage());
            }
        } catch (Exception e) {
            log.error("配置类目属性失败", e);
            return ApiResponse.error("配置类目属性失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Map<String, Object>> importCategories(ProductCategoryImportRequest request) {
        try {
            if (request.getCategories() == null || request.getCategories().isEmpty()) {
                return ApiResponse.error("导入数据不能为空");
            }

            Map<String, Object> result = new HashMap<>();
            int successCount = 0;
            int failCount = 0;
            List<String> errors = new ArrayList<>();

            if (Boolean.TRUE.equals(request.getOverwrite())) {
                this.remove(new LambdaQueryWrapper<>());
            }

            Map<String, Long> nameIdMap = new HashMap<>();
            List<ProductCategory> allCategories = this.list();
            for (ProductCategory cat : allCategories) {
                nameIdMap.put(cat.getName(), cat.getId().longValue());
            }

            for (ProductCategoryImportRequest.CategoryData data : request.getCategories()) {
                try {
                    Long parentId = 0L;
                    if (StrUtil.isNotBlank(data.getParentName())) {
                        parentId = nameIdMap.get(data.getParentName());
                        if (parentId == null) {
                            errors.add(String.format("父分类'%s'不存在", data.getParentName()));
                            failCount++;
                            continue;
                        }
                    }

                    LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
                    wrapper.eq(ProductCategory::getName, data.getName());
                    wrapper.eq(ProductCategory::getParentId, parentId);
                    ProductCategory existing = this.getOne(wrapper);

                    ProductCategory category;
                    if (existing != null) {
                        category = existing;
                        category.setIcon(data.getIcon());
                        category.setDescription(data.getDescription());
                        category.setSortOrder(data.getSortOrder());
                        category.setIsLeaf(data.getIsLeaf());
                        category.setUpdatedAt(LocalDateTime.now());
                        this.updateById(category);
                    } else {
                        category = new ProductCategory();
                        category.setParentId(parentId.intValue());
                        category.setName(data.getName());
                        category.setIcon(data.getIcon());
                        category.setDescription(data.getDescription());
                        category.setSortOrder(data.getSortOrder());
                        category.setIsLeaf(data.getIsLeaf());
                        category.setLevel(parentId == 0 ? 1 : 2);
                        category.setStatus("1");
                        category.setCreatedAt(LocalDateTime.now());
                        category.setUpdatedAt(LocalDateTime.now());
                        this.save(category);
                    }

                    nameIdMap.put(data.getName(), category.getId().longValue());
                    successCount++;
                } catch (Exception e) {
                    errors.add(String.format("导入'%s'失败：%s", data.getName(), e.getMessage()));
                    failCount++;
                }
            }

            result.put("successCount", successCount);
            result.put("failCount", failCount);
            result.put("errors", errors);
            
            return ApiResponse.success(String.format("导入完成，成功%d条，失败%d条", successCount, failCount), result);
        } catch (Exception e) {
            log.error("批量导入商品类目失败", e);
            return ApiResponse.error("批量导入商品类目失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<byte[]> exportCategories() {
        try {
            List<ProductCategory> categories = this.list();
            
            try (Workbook workbook = new XSSFWorkbook();
                 ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
                
                Sheet sheet = workbook.createSheet("商品类目");
                
                Row headerRow = sheet.createRow(0);
                String[] headers = {"分类 ID", "父分类 ID", "分类名称", "分类图标", "分类描述", "分类层级", "排序值", "状态", "是否叶子节点"};
                for (int i = 0; i < headers.length; i++) {
                    Cell cell = headerRow.createCell(i);
                    cell.setCellValue(headers[i]);
                }

                int rowNum = 1;
                for (ProductCategory category : categories) {
                    Row row = sheet.createRow(rowNum++);
                    row.createCell(0).setCellValue(category.getId());
                    row.createCell(1).setCellValue(category.getParentId());
                    row.createCell(2).setCellValue(category.getName());
                    row.createCell(3).setCellValue(category.getIcon() != null ? category.getIcon() : "");
                    row.createCell(4).setCellValue(category.getDescription() != null ? category.getDescription() : "");
                    row.createCell(5).setCellValue(category.getLevel());
                    row.createCell(6).setCellValue(category.getSortOrder());
                    row.createCell(7).setCellValue(category.getStatus());
                    row.createCell(8).setCellValue(category.getIsLeaf());
                }

                for (int i = 0; i < headers.length; i++) {
                    sheet.autoSizeColumn(i);
                }

                workbook.write(baos);
                return ApiResponse.success(baos.toByteArray());
            }
        } catch (Exception e) {
            log.error("导出商品类目失败", e);
            return ApiResponse.error("导出商品类目失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getCategoryPage(String keyword, Long parentId, String status, Integer pageNum, Integer pageSize) {
        try {
            Page<ProductCategory> page = new Page<>(pageNum, pageSize);
            LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
            
            if (StrUtil.isNotBlank(keyword)) {
                wrapper.like(ProductCategory::getName, keyword)
                        .or().like(ProductCategory::getDescription, keyword);
            }
            if (parentId != null) {
                wrapper.eq(ProductCategory::getParentId, parentId);
            }
            if (StrUtil.isNotBlank(status)) {
                wrapper.eq(ProductCategory::getStatus, status);
            }
            wrapper.orderByAsc(ProductCategory::getSortOrder);
            
            Page<ProductCategory> resultPage = this.page(page, wrapper);
            
            List<ProductCategoryResponse> responseList = resultPage.getRecords().stream()
                    .map(this::convertToResponse)
                    .collect(Collectors.toList());
            
            Map<String, Object> response = new HashMap<>();
            response.put("list", responseList);
            response.put("total", resultPage.getTotal());
            response.put("pageNum", pageNum);
            response.put("pageSize", pageSize);
            
            return ApiResponse.success(response);
        } catch (Exception e) {
            log.error("分页查询商品类目失败", e);
            return ApiResponse.error("分页查询商品类目失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<ProductCategoryResponse> getCategoryDetail(Long id) {
        try {
            ProductCategory category = this.getById(id);
            if (category == null) {
                return ApiResponse.error("商品类目不存在");
            }
            
            ProductCategoryResponse response = convertToResponse(category);
            return ApiResponse.success(response);
        } catch (Exception e) {
            log.error("查询商品类目详情失败，id={}", id, e);
            return ApiResponse.error("查询商品类目详情失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> batchDeleteCategories(List<Long> ids) {
        try {
            if (ids == null || ids.isEmpty()) {
                return ApiResponse.error("删除的 ID 列表不能为空");
            }

            int successCount = 0;
            int failCount = 0;
            List<String> errors = new ArrayList<>();

            for (Long id : ids) {
                LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
                wrapper.eq(ProductCategory::getParentId, id);
                Long count = this.count(wrapper);
                if (count == 0) {
                    this.removeById(id);
                    successCount++;
                } else {
                    errors.add(String.format("分类 ID %d 下存在子分类，无法删除", id));
                    failCount++;
                }
            }
            
            return ApiResponse.success(String.format("批量删除完成，成功%d条，失败%d条", successCount, failCount));
        } catch (Exception e) {
            log.error("批量删除商品类目失败", e);
            return ApiResponse.error("批量删除商品类目失败：" + e.getMessage());
        }
    }

    private List<ProductCategoryResponse> buildCategoryTree(List<ProductCategory> allCategories, Long parentId) {
        return allCategories.stream()
                .filter(c -> c.getParentId().equals(parentId))
                .sorted(Comparator.comparingInt(ProductCategory::getSortOrder))
                .map(category -> {
                    ProductCategoryResponse response = convertToResponse(category);
                    List<ProductCategoryResponse> children = buildCategoryTree(allCategories, category.getId().longValue());
                    response.setChildren(children);
                    return response;
                })
                .collect(Collectors.toList());
    }

    private ProductCategoryResponse convertToResponse(ProductCategory category) {
        ProductCategoryResponse response = new ProductCategoryResponse();
        BeanUtils.copyProperties(category, response);
        return response;
    }

    private boolean checkCategoryCycle(Long categoryId, Long newParentId) {
        Set<Long> visited = new HashSet<>();
        Long currentId = newParentId;
        
        while (currentId != null && currentId != 0) {
            if (currentId.equals(categoryId)) {
                return true;
            }
            
            if (visited.contains(currentId)) {
                return true;
            }
            visited.add(currentId);
            
            ProductCategory parent = this.getById(currentId);
            if (parent == null) {
                break;
            }
            currentId = parent.getParentId().longValue();
        }
        
        return false;
    }
}
