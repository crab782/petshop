package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductSku;
import com.petshop.entity.ProductSpec;
import com.petshop.entity.ProductSpecCategory;
import com.petshop.entity.ProductSpecTemplate;
import com.petshop.entity.ProductSpecValue;
import com.petshop.mapper.ProductSkuMapper;
import com.petshop.mapper.ProductSpecCategoryMapper;
import com.petshop.mapper.ProductSpecMapper;
import com.petshop.mapper.ProductSpecTemplateMapper;
import com.petshop.mapper.ProductSpecValueMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductSpecService extends ServiceImpl<ProductSpecMapper, ProductSpec> {

    @Autowired
    private ProductSpecMapper productSpecMapper;
    
    @Autowired
    private ProductSpecValueMapper productSpecValueMapper;
    
    @Autowired
    private ProductSpecTemplateMapper productSpecTemplateMapper;
    
    @Autowired
    private ProductSkuMapper productSkuMapper;
    
    @Autowired
    private ProductSpecCategoryMapper productSpecCategoryMapper;

    /**
     * 获取商家的所有规格
     */
    public List<ProductSpec> getSpecsByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<ProductSpec> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSpec::getMerchantId, merchantId)
               .or().eq(ProductSpec::getMerchantId, 0); // 包含平台默认规格
        wrapper.eq(ProductSpec::getEnabled, true)
               .orderByAsc(ProductSpec::getSortOrder);
        return productSpecMapper.selectList(wrapper);
    }

    /**
     * 获取规格的所有值
     */
    public List<ProductSpecValue> getSpecValues(Integer specId) {
        LambdaQueryWrapper<ProductSpecValue> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSpecValue::getSpecId, specId)
               .eq(ProductSpecValue::getEnabled, true)
               .orderByAsc(ProductSpecValue::getSortOrder);
        return productSpecValueMapper.selectList(wrapper);
    }

    /**
     * 保存规格和规格值
     */
    @Transactional
    public ApiResponse<Void> saveSpec(ProductSpec spec, List<ProductSpecValue> values) {
        if (spec.getId() == null) {
            productSpecMapper.insert(spec);
        } else {
            productSpecMapper.updateById(spec);
            // 删除旧的规格值
            LambdaQueryWrapper<ProductSpecValue> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(ProductSpecValue::getSpecId, spec.getId());
            productSpecValueMapper.delete(wrapper);
        }
        
        // 插入新的规格值
        if (values != null) {
            for (ProductSpecValue value : values) {
                value.setSpecId(spec.getId());
                productSpecValueMapper.insert(value);
            }
        }
        
        return ApiResponse.success(null);
    }

    /**
     * 删除规格
     */
    @Transactional
    public ApiResponse<Void> deleteSpec(Integer id) {
        // 删除规格值
        LambdaQueryWrapper<ProductSpecValue> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSpecValue::getSpecId, id);
        productSpecValueMapper.delete(wrapper);
        
        // 删除规格
        productSpecMapper.deleteById(id);
        
        return ApiResponse.success(null);
    }

    /**
     * 获取规格模板列表
     */
    public List<ProductSpecTemplate> getTemplates(Integer merchantId) {
        LambdaQueryWrapper<ProductSpecTemplate> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSpecTemplate::getMerchantId, merchantId)
               .or().eq(ProductSpecTemplate::getIsCommon, true);
        wrapper.orderByDesc(ProductSpecTemplate::getCreatedAt);
        return productSpecTemplateMapper.selectList(wrapper);
    }

    /**
     * 保存规格模板
     */
    public ApiResponse<ProductSpecTemplate> saveTemplate(ProductSpecTemplate template) {
        if (template.getId() == null) {
            productSpecTemplateMapper.insert(template);
        } else {
            productSpecTemplateMapper.updateById(template);
        }
        return ApiResponse.success(template);
    }

    /**
     * 删除规格模板
     */
    public ApiResponse<Void> deleteTemplate(Integer id) {
        productSpecTemplateMapper.deleteById(id);
        return ApiResponse.success(null);
    }

    /**
     * 应用模板生成 SKU
     */
    public List<Map<String, Object>> generateSkuCombinations(List<Map<String, Object>> specs) {
        if (specs == null || specs.isEmpty()) {
            return new ArrayList<>();
        }
        
        // 使用笛卡尔积生成所有组合
        List<Map<String, Object>> result = new ArrayList<>();
        generateCombinations(specs, 0, new HashMap<>(), result);
        
        return result;
    }

    /**
     * 递归生成规格组合
     */
    private void generateCombinations(List<Map<String, Object>> specs, int index, 
                                     Map<String, Object> current, List<Map<String, Object>> result) {
        if (index == specs.size()) {
            result.add(new HashMap<>(current));
            return;
        }
        
        Map<String, Object> spec = specs.get(index);
        String specCode = (String) spec.get("code");
        List<Map<String, Object>> values = (List<Map<String, Object>>) spec.get("values");
        
        for (Map<String, Object> value : values) {
            current.put(specCode, value);
            generateCombinations(specs, index + 1, current, result);
            current.remove(specCode);
        }
    }

    /**
     * 保存商品 SKU 列表
     */
    @Transactional
    public ApiResponse<Void> saveProductSkus(Integer productId, Integer merchantId, List<ProductSku> skus) {
        // 删除旧的 SKU
        LambdaQueryWrapper<ProductSku> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSku::getProductId, productId);
        productSkuMapper.delete(wrapper);
        
        // 插入新的 SKU
        if (skus != null) {
            for (ProductSku sku : skus) {
                sku.setProductId(productId);
                sku.setMerchantId(merchantId);
                productSkuMapper.insert(sku);
            }
        }
        
        return ApiResponse.success(null);
    }

    /**
     * 获取商品的 SKU 列表
     */
    public List<ProductSku> getProductSkus(Integer productId) {
        LambdaQueryWrapper<ProductSku> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSku::getProductId, productId)
               .orderByAsc(ProductSku::getSortOrder);
        return productSkuMapper.selectList(wrapper);
    }

    /**
     * 批量删除 SKU
     */
    @Transactional
    public ApiResponse<Void> batchDeleteSkus(List<Integer> ids) {
        productSkuMapper.deleteBatchIds(ids);
        return ApiResponse.success(null);
    }

    /**
     * 更新 SKU 状态
     */
    public ApiResponse<Void> updateSkuStatus(Integer id, String status) {
        ProductSku sku = productSkuMapper.selectById(id);
        if (sku != null) {
            sku.setStatus(status);
            productSkuMapper.updateById(sku);
        }
        return ApiResponse.success(null);
    }

    /**
     * 获取分类关联的规格
     */
    public List<ProductSpec> getSpecsByCategoryId(Integer categoryId) {
        LambdaQueryWrapper<ProductSpecCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductSpecCategory::getCategoryId, categoryId);
        List<ProductSpecCategory> specCategories = productSpecCategoryMapper.selectList(wrapper);
        
        if (specCategories.isEmpty()) {
            return new ArrayList<>();
        }
        
        List<Integer> specIds = specCategories.stream()
                .map(ProductSpecCategory::getSpecId)
                .collect(Collectors.toList());
        
        LambdaQueryWrapper<ProductSpec> specWrapper = new LambdaQueryWrapper<>();
        specWrapper.in(ProductSpec::getId, specIds)
                   .eq(ProductSpec::getEnabled, true);
        
        return productSpecMapper.selectList(specWrapper);
    }
}
