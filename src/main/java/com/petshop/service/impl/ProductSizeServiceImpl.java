package com.petshop.service.impl;

import com.petshop.entity.Product;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.ProductSizeService;
import org.springframework.stereotype.Service;

import jakarta.annotation.Resource;
import java.util.*;

@Service
public class ProductSizeServiceImpl implements ProductSizeService {

    @Resource
    private ProductMapper productMapper;

    @Override
    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> parseSizeOptions(String sizeOptionsJson) {
        if (sizeOptionsJson == null || sizeOptionsJson.trim().isEmpty()) {
            return List.of();
        }

        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.readValue(sizeOptionsJson, List.class);
        } catch (Exception e) {
            throw new BusinessException("尺码配置格式错误");
        }
    }

    @Override
    public boolean validateSizeSelection(String sizeOptionsJson, String selectedSize) {
        if (selectedSize == null || selectedSize.trim().isEmpty()) {
            return false;
        }

        List<Map<String, Object>> sizeOptions = parseSizeOptions(sizeOptionsJson);
        if (sizeOptions.isEmpty()) {
            return true;
        }

        return sizeOptions.stream()
                .anyMatch(option -> selectedSize.equals(option.get("size")));
    }

    @Override
    public Integer getSizeStock(Integer productId, String size) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            return 0;
        }

        if (product.getSizeOptions() == null || product.getSizeOptions().trim().isEmpty()) {
            return product.getStock();
        }

        List<Map<String, Object>> sizeOptions = parseSizeOptions(product.getSizeOptions());
        for (Map<String, Object> option : sizeOptions) {
            if (size.equals(option.get("size"))) {
                Object stockObj = option.get("stock");
                if (stockObj instanceof Integer) {
                    return (Integer) stockObj;
                } else if (stockObj instanceof Number) {
                    return ((Number) stockObj).intValue();
                }
            }
        }

        return 0;
    }

    @Override
    public boolean isSizeStockSufficient(Integer productId, String size, int quantity) {
        Integer stock = getSizeStock(productId, size);
        return stock != null && stock >= quantity;
    }

    @Override
    public List<String> getAvailableSizes(Integer productId) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            return List.of();
        }

        if (product.getSizeOptions() == null || product.getSizeOptions().trim().isEmpty()) {
            return List.of("均码");
        }

        List<Map<String, Object>> sizeOptions = parseSizeOptions(product.getSizeOptions());
        return sizeOptions.stream()
                .filter(option -> {
                    Object stockObj = option.get("stock");
                    int stock = 0;
                    if (stockObj instanceof Integer) {
                        stock = (Integer) stockObj;
                    } else if (stockObj instanceof Number) {
                        stock = ((Number) stockObj).intValue();
                    }
                    return stock > 0;
                })
                .map(option -> (String) option.get("size"))
                .toList();
    }

    @Override
    public boolean reduceSizeStock(Integer productId, String size, int quantity) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new BusinessException("商品不存在");
        }

        if (product.getSizeOptions() == null || product.getSizeOptions().trim().isEmpty()) {
            if (product.getStock() < quantity) {
                throw new BusinessException("库存不足");
            }
            product.setStock(product.getStock() - quantity);
            productMapper.updateById(product);
            return true;
        }

        List<Map<String, Object>> sizeOptions = parseSizeOptions(product.getSizeOptions());
        boolean found = false;

        for (Map<String, Object> option : sizeOptions) {
            if (size.equals(option.get("size"))) {
                Object stockObj = option.get("stock");
                int currentStock = 0;
                if (stockObj instanceof Integer) {
                    currentStock = (Integer) stockObj;
                } else if (stockObj instanceof Number) {
                    currentStock = ((Number) stockObj).intValue();
                }

                if (currentStock < quantity) {
                    throw new BusinessException("该尺码库存不足");
                }

                option.put("stock", currentStock - quantity);
                found = true;
                break;
            }
        }

        if (!found) {
            throw new BusinessException("该尺码不存在");
        }

        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            product.setSizeOptions(mapper.writeValueAsString(sizeOptions));
            productMapper.updateById(product);
            return true;
        } catch (Exception e) {
            throw new BusinessException("更新尺码库存失败");
        }
    }

    @Override
    public String generateStandardSizeConfig(String sizeType) {
        List<Map<String, Object>> sizeOptions = new ArrayList<>();

        if ("clothing".equals(sizeType)) {
            sizeOptions.add(createSizeOption("XS", "加小", 0, 100));
            sizeOptions.add(createSizeOption("S", "小", 0, 100));
            sizeOptions.add(createSizeOption("M", "中", 0, 100));
            sizeOptions.add(createSizeOption("L", "大", 0, 100));
            sizeOptions.add(createSizeOption("XL", "加大", 0, 100));
            sizeOptions.add(createSizeOption("XXL", "加加大", 0, 100));
        } else if ("shoes".equals(sizeType)) {
            sizeOptions.add(createSizeOption("35", "35 码", 0, 100));
            sizeOptions.add(createSizeOption("36", "36 码", 0, 100));
            sizeOptions.add(createSizeOption("37", "37 码", 0, 100));
            sizeOptions.add(createSizeOption("38", "38 码", 0, 100));
            sizeOptions.add(createSizeOption("39", "39 码", 0, 100));
            sizeOptions.add(createSizeOption("40", "40 码", 0, 100));
        } else {
            sizeOptions.add(createSizeOption("ONE_SIZE", "均码", 0, 100));
        }

        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.writeValueAsString(sizeOptions);
        } catch (Exception e) {
            return "[]";
        }
    }

    private Map<String, Object> createSizeOption(String size, String label, int minStock, int maxStock) {
        Map<String, Object> option = new HashMap<>();
        option.put("size", size);
        option.put("label", label);
        option.put("stock", minStock);
        option.put("maxStock", maxStock);
        return option;
    }
}
