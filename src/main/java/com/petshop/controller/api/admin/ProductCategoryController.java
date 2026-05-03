package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.*;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.category.ProductCategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.validation.Valid;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

/**
 * 商品类目管理 Controller
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/product-categories")
@Tag(name = "商品类目管理", description = "商品类目配置、层级管理、属性配置")
public class ProductCategoryController {

    @Autowired
    private ProductCategoryService productCategoryService;

    /**
     * 获取商品类目树
     */
    @GetMapping("/tree")
    @RequirePermission(value = {"category:view"})
    @Operation(summary = "获取商品类目树", description = "获取商品类目的完整树形层级结构")
    public ApiResponse<List<ProductCategoryResponse>> getCategoryTree() {
        return productCategoryService.getCategoryTree();
    }

    /**
     * 获取子类目列表
     */
    @GetMapping("/{id}/children")
    @RequirePermission(value = {"category:view"})
    @Operation(summary = "获取子类目列表", description = "获取指定父分类下的所有子分类")
    public ApiResponse<List<ProductCategoryResponse>> getChildCategories(
            @PathVariable @Parameter(description = "父分类 ID") Long id) {
        return productCategoryService.getChildCategories(id);
    }

    /**
     * 创建商品类目
     */
    @PostMapping
    @RequirePermission(value = {"category:create"})
    @Operation(summary = "创建商品类目", description = "新增商品分类")
    public ApiResponse<ProductCategoryResponse> createCategory(
            @Valid @RequestBody @Parameter(description = "商品类目创建请求") ProductCategoryCreateRequest request) {
        return productCategoryService.createCategory(request);
    }

    /**
     * 更新商品类目
     */
    @PutMapping("/{id}")
    @RequirePermission(value = {"category:edit"})
    @Operation(summary = "更新商品类目", description = "修改商品分类信息")
    public ApiResponse<String> updateCategory(
            @PathVariable @Parameter(description = "分类 ID") Long id,
            @Valid @RequestBody @Parameter(description = "商品类目更新请求") ProductCategoryUpdateRequest request) {
        request.setId(id);
        return productCategoryService.updateCategory(request);
    }

    /**
     * 删除商品类目
     */
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"category:delete"})
    @Operation(summary = "删除商品类目", description = "删除指定的商品分类")
    public ApiResponse<String> deleteCategory(
            @PathVariable @Parameter(description = "分类 ID") Long id) {
        return productCategoryService.deleteCategory(id);
    }

    /**
     * 调整类目排序
     */
    @PutMapping("/{id}/sort")
    @RequirePermission(value = {"category:edit"})
    @Operation(summary = "调整类目排序", description = "调整商品分类的显示顺序")
    public ApiResponse<String> updateCategorySort(
            @PathVariable @Parameter(description = "分类 ID") Long id,
            @RequestParam @Parameter(description = "排序值") Integer sortOrder) {
        return productCategoryService.updateCategorySort(id, sortOrder);
    }

    /**
     * 获取类目属性
     */
    @GetMapping("/{id}/attributes")
    @RequirePermission(value = {"category:view"})
    @Operation(summary = "获取类目属性", description = "获取指定类目的属性配置")
    public ApiResponse<Map<String, Object>> getCategoryAttributes(
            @PathVariable @Parameter(description = "分类 ID") Long id) {
        return productCategoryService.getCategoryAttributes(id);
    }

    /**
     * 配置类目属性
     */
    @PutMapping("/{id}/attributes")
    @RequirePermission(value = {"category:edit"})
    @Operation(summary = "配置类目属性", description = "配置商品类目的属性（如品牌、规格等）")
    public ApiResponse<String> updateCategoryAttributes(
            @PathVariable @Parameter(description = "分类 ID") Long id,
            @Valid @RequestBody @Parameter(description = "类目属性配置请求") ProductCategoryAttributeRequest request) {
        request.setCategoryId(id);
        return productCategoryService.updateCategoryAttributes(request);
    }

    /**
     * 批量导入商品类目
     */
    @PostMapping("/import")
    @RequirePermission(value = {"category:import"})
    @Operation(summary = "批量导入商品类目", description = "通过 Excel 文件批量导入商品分类")
    public ApiResponse<Map<String, Object>> importCategories(
            @RequestParam @Parameter(description = "导入文件") MultipartFile file,
            @RequestParam(required = false, defaultValue = "false") @Parameter(description = "是否覆盖现有数据") Boolean overwrite) {
        try {
            if (file.isEmpty()) {
                return ApiResponse.error("导入文件不能为空");
            }

            byte[] bytes = file.getBytes();
            String fileName = file.getOriginalFilename();
            
            if (fileName == null || (!fileName.endsWith(".xlsx") && !fileName.endsWith(".xls"))) {
                return ApiResponse.error("只支持 Excel 文件格式（.xlsx 或.xls）");
            }

            try {
                org.apache.poi.ss.usermodel.Workbook workbook;
                if (fileName.endsWith(".xlsx")) {
                    workbook = new org.apache.poi.xssf.usermodel.XSSFWorkbook(java.io.ByteArrayInputStream.class.cast(new java.io.ByteArrayInputStream(bytes)));
                } else {
                    workbook = new org.apache.poi.hssf.usermodel.HSSFWorkbook(java.io.ByteArrayInputStream.class.cast(new java.io.ByteArrayInputStream(bytes)));
                }
                
                ProductCategoryImportRequest request = parseExcel(workbook);
                request.setOverwrite(overwrite);
                
                return productCategoryService.importCategories(request);
            } catch (IOException e) {
                return ApiResponse.error("解析 Excel 文件失败：" + e.getMessage());
            }
        } catch (IOException e) {
            log.error("批量导入商品类目失败", e);
            return ApiResponse.error("批量导入商品类目失败：" + e.getMessage());
        }
    }

    /**
     * 导出商品类目
     */
    @GetMapping("/export")
    @RequirePermission(value = {"category:export"})
    @Operation(summary = "导出商品类目", description = "导出商品分类数据为 Excel 文件")
    public ResponseEntity<byte[]> exportCategories() {
        ApiResponse<byte[]> response = productCategoryService.exportCategories();
        
        if (response.getCode() == 200 && response.getData() != null) {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", "product-categories-" + 
                java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".xlsx");
            
            return new ResponseEntity<>(response.getData(), headers, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(response.getMessage().getBytes(StandardCharsets.UTF_8), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * 分页查询商品类目列表
     */
    @GetMapping("/list")
    @RequirePermission(value = {"category:view"})
    @Operation(summary = "分页查询商品类目列表", description = "支持按分类名称、上级分类 ID 筛选")
    public ApiResponse<Map<String, Object>> getList(
            @RequestParam(required = false) @Parameter(description = "关键字") String keyword,
            @RequestParam(required = false) @Parameter(description = "父分类 ID") Long parentId,
            @RequestParam(required = false) @Parameter(description = "状态") String status,
            @RequestParam(defaultValue = "1") @Parameter(description = "页码") Integer pageNum,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") Integer pageSize) {
        return productCategoryService.getCategoryPage(keyword, parentId, status, pageNum, pageSize);
    }

    /**
     * 查询商品类目详情
     */
    @GetMapping("/{id}")
    @RequirePermission(value = {"category:view"})
    @Operation(summary = "查询商品类目详情", description = "根据分类 ID 查询详细信息")
    public ApiResponse<ProductCategoryResponse> getDetail(
            @PathVariable @Parameter(description = "分类 ID") Long id) {
        return productCategoryService.getCategoryDetail(id);
    }

    /**
     * 批量删除类目
     */
    @DeleteMapping("/batch")
    @RequirePermission(value = {"category:delete"})
    @Operation(summary = "批量删除类目", description = "批量删除商品分类")
    public ApiResponse<String> batchDeleteCategories(
            @RequestBody @Parameter(description = "分类 ID 列表") List<Long> ids) {
        return productCategoryService.batchDeleteCategories(ids);
    }

    /**
     * 解析 Excel 文件
     */
    private ProductCategoryImportRequest parseExcel(org.apache.poi.ss.usermodel.Workbook workbook) {
        ProductCategoryImportRequest request = new ProductCategoryImportRequest();
        List<ProductCategoryImportRequest.CategoryData> categories = new java.util.ArrayList<>();
        
        try {
            Sheet sheet = workbook.getSheetAt(0);
            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) {
                    continue;
                }

                ProductCategoryImportRequest.CategoryData data = new ProductCategoryImportRequest.CategoryData();
                
                Cell parentCell = row.getCell(0);
                if (parentCell != null) {
                    data.setParentName(getCellValueAsString(parentCell));
                }
                
                Cell nameCell = row.getCell(1);
                if (nameCell != null) {
                    data.setName(getCellValueAsString(nameCell));
                }
                
                Cell iconCell = row.getCell(2);
                if (iconCell != null) {
                    data.setIcon(getCellValueAsString(iconCell));
                }
                
                Cell descCell = row.getCell(3);
                if (descCell != null) {
                    data.setDescription(getCellValueAsString(descCell));
                }
                
                Cell sortCell = row.getCell(4);
                if (sortCell != null) {
                    data.setSortOrder((int) sortCell.getNumericCellValue());
                }
                
                Cell leafCell = row.getCell(5);
                if (leafCell != null) {
                    String leafValue = getCellValueAsString(leafCell);
                    data.setIsLeaf("是".equals(leafValue) || "1".equals(leafValue) ? 1 : 0);
                }
                
                if (data.getName() != null && !data.getName().trim().isEmpty()) {
                    categories.add(data);
                }
            }
            
            request.setCategories(categories);
        } finally {
            try {
                workbook.close();
            } catch (IOException e) {
                log.warn("关闭 Excel 工作簿失败", e);
            }
        }
        
        return request;
    }

    /**
     * 获取单元格值并转换为字符串
     */
    private String getCellValueAsString(Cell cell) {
        if (cell == null) {
            return "";
        }
        
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue().trim();
            case NUMERIC:
                if (org.apache.poi.ss.usermodel.DateUtil.isCellDateFormatted(cell)) {
                    return cell.getDateCellValue().toString();
                } else {
                    double value = cell.getNumericCellValue();
                    if (value == (int) value) {
                        return String.valueOf((int) value);
                    }
                    return String.valueOf(value);
                }
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                return cell.getCellFormula();
            default:
                return "";
        }
    }
}
