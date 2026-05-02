package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Product;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.ProductService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class ProductServiceImpl implements ProductService {

    @Resource
    private ProductMapper productMapper;

    private final ConcurrentHashMap<Long, ReentrantLock> stockLocks = new ConcurrentHashMap<>();

    private ReentrantLock getLock(Long productId) {
        return stockLocks.computeIfAbsent(productId, k -> new ReentrantLock());
    }

    @Override
    @Cacheable(value = "productById", key = "#id")
    public Product getProductById(Long id) {
        return productMapper.selectById(id);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"productById", "productsByMerchant"}, allEntries = true)
    public boolean reduceStock(Long productId, int quantity) {
        ReentrantLock lock = getLock(productId);
        lock.lock();
        try {
            Product product = productMapper.selectById(productId);
            if (product == null) {
                throw new RuntimeException("商品不存在");
            }

            if (product.getStock() < quantity) {
                throw new RuntimeException("库存不足");
            }

            product.setStock(product.getStock() - quantity);
            productMapper.updateById(product);

            return true;
        } finally {
            lock.unlock();
        }
    }

    @Override
    @CacheEvict(value = {"productById", "productsByMerchant"}, allEntries = true)
    public Product create(Product product) {
        productMapper.insert(product);
        return product;
    }

    @Override
    @Cacheable(value = "productById", key = "#id")
    public Product findById(Integer id) {
        return productMapper.selectById(id);
    }

    @Override
    public Product findByIdWithMerchant(Integer id) {
        return productMapper.selectByIdWithMerchant(id);
    }

    @Override
    @Cacheable(value = "productsByMerchant", key = "'merchant:' + #merchantId")
    public List<Product> findByMerchantId(Integer merchantId) {
        return productMapper.selectList(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId));
    }

    @Override
    public org.springframework.data.domain.Page<Product> findByMerchantId(Integer merchantId, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId);
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<Product> findByMerchantIdAndStatus(Integer merchantId, String status) {
        return productMapper.selectList(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .eq(Product::getStatus, status));
    }

    @Override
    public org.springframework.data.domain.Page<Product> findByMerchantIdAndStatus(Integer merchantId, String status, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .eq(Product::getStatus, status);
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<Product> findByMerchantIdAndCategory(Integer merchantId, String category) {
        return productMapper.selectList(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .eq(Product::getCategory, category));
    }

    @Override
    public org.springframework.data.domain.Page<Product> findByMerchantIdAndCategory(Integer merchantId, String category, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .eq(Product::getCategory, category);
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<Product> findByStatus(String status) {
        return productMapper.selectList(new LambdaQueryWrapper<Product>()
                .eq(Product::getStatus, status));
    }

    @Override
    public org.springframework.data.domain.Page<Product> findByStatus(String status, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .eq(Product::getStatus, status);
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<Product> findAll() {
        return productMapper.selectList(null);
    }

    @Override
    public org.springframework.data.domain.Page<Product> findAll(Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        Page<Product> result = productMapper.selectPage(page, null);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<Product> searchProducts(Integer merchantId, String name, String status, String category, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId);
        if (name != null && !name.isEmpty()) {
            wrapper.like(Product::getName, name);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Product::getStatus, status);
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(Product::getCategory, category);
        }
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<Product> searchAllProducts(String name, String status, String category, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>();
        if (name != null && !name.isEmpty()) {
            wrapper.like(Product::getName, name);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Product::getStatus, status);
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(Product::getCategory, category);
        }
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @CacheEvict(value = {"productById", "productsByMerchant"}, allEntries = true)
    public Product update(Product product) {
        productMapper.updateById(product);
        return product;
    }

    @Override
    @CacheEvict(value = {"productById", "productsByMerchant"}, allEntries = true)
    public void delete(Integer id) {
        productMapper.deleteById(id);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"productById", "productsByMerchant"}, allEntries = true)
    public void batchDelete(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        productMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"productById", "productsByMerchant"}, allEntries = true)
    public int batchUpdateStatus(List<Integer> ids, String status) {
        if (ids == null || ids.isEmpty()) {
            return 0;
        }
        
        LambdaUpdateWrapper<Product> updateWrapper = new LambdaUpdateWrapper<>();
        updateWrapper.in(Product::getId, ids)
                     .set(Product::getStatus, status);
        
        return productMapper.update(null, updateWrapper);
    }

    @Override
    public List<Product> findLowStockProducts(Integer merchantId) {
        return productMapper.selectList(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .lt(Product::getStock, 10));
    }

    @Override
    public List<Product> findAllLowStockProducts() {
        return productMapper.selectList(new LambdaQueryWrapper<Product>()
                .lt(Product::getStock, 10));
    }

    @Override
    @CacheEvict(value = "productById", key = "#id")
    public int updateStock(Integer id, Integer quantity) {
        Product product = productMapper.selectById(id);
        if (product != null) {
            product.setStock(product.getStock() + quantity);
            productMapper.updateById(product);
            return product.getStock();
        }
        return -1;
    }

    @Override
    @CacheEvict(value = "productById", key = "#id")
    public Product setStock(Integer id, Integer stock) {
        Product product = productMapper.selectById(id);
        if (product != null) {
            product.setStock(stock);
            productMapper.updateById(product);
        }
        return product;
    }

    @Override
    public long countByMerchantId(Integer merchantId) {
        return productMapper.selectCount(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId));
    }

    @Override
    public long countByMerchantIdAndStatus(Integer merchantId, String status) {
        return productMapper.selectCount(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .eq(Product::getStatus, status));
    }

    @Override
    public long countLowStockProducts(Integer merchantId) {
        return productMapper.selectCount(new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .lt(Product::getStock, 10));
    }

    @Override
    @CacheEvict(value = "productById", key = "#id")
    public Product enableProduct(Integer id) {
        Product product = productMapper.selectById(id);
        if (product != null) {
            product.setStatus("enabled");
            productMapper.updateById(product);
        }
        return product;
    }

    @Override
    @CacheEvict(value = "productById", key = "#id")
    public Product disableProduct(Integer id) {
        Product product = productMapper.selectById(id);
        if (product != null) {
            product.setStatus("disabled");
            productMapper.updateById(product);
        }
        return product;
    }

    @Override
    public org.springframework.data.domain.Page<Product> findAllByOrderByCreatedAtDesc(Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .orderByDesc(Product::getCreatedAt);
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<Product> adminSearchProducts(String keyword, String status, Integer merchantId, String category, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Product::getName, keyword);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Product::getStatus, status);
        }
        if (merchantId != null) {
            wrapper.eq(Product::getMerchantId, merchantId);
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(Product::getCategory, category);
        }
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<Product> adminSearchProducts(String keyword, String status, Integer merchantId, String category, String petType, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Product::getName, keyword);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Product::getStatus, status);
        }
        if (merchantId != null) {
            wrapper.eq(Product::getMerchantId, merchantId);
        }
        if (category != null && !category.isEmpty()) {
            wrapper.eq(Product::getCategory, category);
        }
        if (petType != null && !petType.isEmpty()) {
            wrapper.eq(Product::getPetType, petType);
        }
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<Product> searchProducts(String name, Double minPrice, Double maxPrice, Integer minStock, String status, Integer categoryId, int page, int pageSize) {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>();
        if (name != null && !name.isEmpty()) {
            wrapper.like(Product::getName, name);
        }
        if (minPrice != null) {
            wrapper.ge(Product::getPrice, minPrice);
        }
        if (maxPrice != null) {
            wrapper.le(Product::getPrice, maxPrice);
        }
        if (minStock != null) {
            wrapper.ge(Product::getStock, minStock);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Product::getStatus, status);
        }
        Page<Product> pageResult = productMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return pageResult.getRecords();
    }

    @Override
    public List<Product> searchProducts(String keyword, Integer merchantId, String sortBy, String sortOrder, int page, int pageSize) {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>();
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Product::getName, keyword);
        }
        if (merchantId != null) {
            wrapper.eq(Product::getMerchantId, merchantId);
        }
        if ("price".equals(sortBy)) {
            if ("desc".equalsIgnoreCase(sortOrder)) {
                wrapper.orderByDesc(Product::getPrice);
            } else {
                wrapper.orderByAsc(Product::getPrice);
            }
        } else if ("createdAt".equals(sortBy)) {
            if ("desc".equalsIgnoreCase(sortOrder)) {
                wrapper.orderByDesc(Product::getCreatedAt);
            } else {
                wrapper.orderByAsc(Product::getCreatedAt);
            }
        } else {
            wrapper.orderByDesc(Product::getCreatedAt);
        }
        Page<Product> pageResult = productMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return pageResult.getRecords();
    }

    @Override
    public org.springframework.data.domain.Page<Product> findByMerchantIdAndPetType(Integer merchantId, String petType, Pageable pageable) {
        Page<Product> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<Product>()
                .eq(Product::getMerchantId, merchantId)
                .eq(Product::getPetType, petType);
        Page<Product> result = productMapper.selectPage(page, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<Product> searchProductsWithFilters(
            String name, Double minPrice, Double maxPrice,
            Integer minStock, String status, Integer categoryId,
            Integer subCategoryId, Integer petTypeId, String petType,
            String tradeMode, String deliveryMethod,
            int page, int pageSize) {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        
        if (name != null && !name.isEmpty()) {
            wrapper.like(Product::getName, name);
        }
        if (minPrice != null) {
            wrapper.ge(Product::getPrice, minPrice);
        }
        if (maxPrice != null) {
            wrapper.le(Product::getPrice, maxPrice);
        }
        if (minStock != null) {
            wrapper.ge(Product::getStock, minStock);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Product::getStatus, status);
        }
        if (categoryId != null) {
            wrapper.eq(Product::getCategoryId, categoryId);
        }
        if (subCategoryId != null) {
            wrapper.eq(Product::getSubCategoryId, subCategoryId);
        }
        if (petTypeId != null) {
            wrapper.eq(Product::getPetTypeId, petTypeId);
        }
        if (petType != null && !petType.isEmpty()) {
            wrapper.eq(Product::getPetType, petType);
        }
        if (tradeMode != null && !tradeMode.isEmpty()) {
            wrapper.eq(Product::getTradeMode, tradeMode);
        }
        if (deliveryMethod != null && !deliveryMethod.isEmpty()) {
            wrapper.eq(Product::getDeliveryMethod, deliveryMethod);
        }
        
        Page<Product> pageResult = productMapper.selectPage(new Page<>(page + 1, pageSize), wrapper);
        return pageResult.getRecords();
    }
    
    @Async("taskExecutor")
    public CompletableFuture<List<Product>> asyncFindLowStockProducts(Integer merchantId) {
        return CompletableFuture.completedFuture(findLowStockProducts(merchantId));
    }
}
