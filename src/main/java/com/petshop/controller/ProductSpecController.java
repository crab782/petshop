package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductSku;
import com.petshop.entity.ProductSpec;
import com.petshop.entity.ProductSpecTemplate;
import com.petshop.entity.ProductSpecValue;
import com.petshop.security.annotation.CurrentUser;
import com.petshop.service.ProductSpecService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Tag(name = "商家 - 商品规格管理")
@RestController
@RequestMapping("/api/merchant/product-specs")
public class ProductSpecController {

    @Autowired
    private ProductSpecService productSpecService;

    @Operation(summary = "获取规格列表")
    @GetMapping
    public ApiResponse<List<ProductSpec>> getSpecs(@CurrentUser Integer merchantId) {
        List<ProductSpec> specs = productSpecService.getSpecsByMerchantId(merchantId);
        return ApiResponse.success(specs);
    }

    @Operation(summary = "获取规格值")
    @GetMapping("/{specId}/values")
    public ApiResponse<List<ProductSpecValue>> getSpecValues(@PathVariable Integer specId) {
        List<ProductSpecValue> values = productSpecService.getSpecValues(specId);
        return ApiResponse.success(values);
    }

    @Operation(summary = "保存规格")
    @PostMapping
    public ApiResponse<Void> saveSpec(@CurrentUser Integer merchantId,
                                     @RequestBody Map<String, Object> data) {
        ProductSpec spec = new ProductSpec();
        spec.setMerchantId(merchantId);
        spec.setName((String) data.get("name"));
        spec.setCode((String) data.get("code"));
        spec.setType((String) data.get("type"));
        spec.setSortOrder((Integer) data.get("sortOrder"));
        spec.setEnabled((Boolean) data.get("enabled"));
        
        List<ProductSpecValue> values = null;
        if (data.get("values") instanceof List) {
            values = (List<ProductSpecValue>) data.get("values");
        }
        
        return productSpecService.saveSpec(spec, values);
    }

    @Operation(summary = "删除规格")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteSpec(@PathVariable Integer id) {
        return productSpecService.deleteSpec(id);
    }

    @Operation(summary = "获取规格模板列表")
    @GetMapping("/templates")
    public ApiResponse<List<ProductSpecTemplate>> getTemplates(@CurrentUser Integer merchantId) {
        List<ProductSpecTemplate> templates = productSpecService.getTemplates(merchantId);
        return ApiResponse.success(templates);
    }

    @Operation(summary = "保存规格模板")
    @PostMapping("/templates")
    public ApiResponse<ProductSpecTemplate> saveTemplate(@RequestBody ProductSpecTemplate template) {
        return productSpecService.saveTemplate(template);
    }

    @Operation(summary = "删除规格模板")
    @DeleteMapping("/templates/{id}")
    public ApiResponse<Void> deleteTemplate(@PathVariable Integer id) {
        return productSpecService.deleteTemplate(id);
    }

    @Operation(summary = "生成 SKU 组合")
    @PostMapping("/generate-sku-combinations")
    public ApiResponse<List<Map<String, Object>>> generateSkuCombinations(
            @RequestBody List<Map<String, Object>> specs) {
        List<Map<String, Object>> combinations = productSpecService.generateSkuCombinations(specs);
        return ApiResponse.success(combinations);
    }

    @Operation(summary = "保存商品 SKU 列表")
    @PostMapping("/products/{productId}/skus")
    public ApiResponse<Void> saveProductSkus(@PathVariable Integer productId,
                                             @CurrentUser Integer merchantId,
                                             @RequestBody List<ProductSku> skus) {
        return productSpecService.saveProductSkus(productId, merchantId, skus);
    }

    @Operation(summary = "获取商品 SKU 列表")
    @GetMapping("/products/{productId}/skus")
    public ApiResponse<List<ProductSku>> getProductSkus(@PathVariable Integer productId) {
        List<ProductSku> skus = productSpecService.getProductSkus(productId);
        return ApiResponse.success(skus);
    }

    @Operation(summary = "批量删除 SKU")
    @DeleteMapping("/skus/batch")
    public ApiResponse<Void> batchDeleteSkus(@RequestBody List<Integer> ids) {
        return productSpecService.batchDeleteSkus(ids);
    }

    @Operation(summary = "更新 SKU 状态")
    @PutMapping("/skus/{id}/status")
    public ApiResponse<Void> updateSkuStatus(@PathVariable Integer id,
                                             @RequestParam String status) {
        return productSpecService.updateSkuStatus(id, status);
    }
}
