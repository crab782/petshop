package com.petshop.finance.service.impl;

import com.petshop.finance.service.MerchantLoanProductService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.MerchantLoanProduct;
import com.petshop.finance.mapper.MerchantLoanProductMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.util.List;

@Service
public class MerchantLoanProductServiceImpl implements MerchantLoanProductService {

    @Resource
    private MerchantLoanProductMapper merchantLoanProductMapper;

    @Override
    public MerchantLoanProduct findById(Integer id) {
        return merchantLoanProductMapper.selectById(id);
    }

    @Override
    public List<MerchantLoanProduct> findAll() {
        return merchantLoanProductMapper.selectList(null);
    }

    @Override
    public Page<MerchantLoanProduct> findAll(int current, int size) {
        Page<MerchantLoanProduct> page = new Page<>(current, size);
        LambdaQueryWrapper<MerchantLoanProduct> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(MerchantLoanProduct::getCreatedAt);
        return merchantLoanProductMapper.selectPage(page, wrapper);
    }

    @Override
    public List<MerchantLoanProduct> findByStatus(String status) {
        return merchantLoanProductMapper.selectByStatus(status);
    }

    @Override
    public List<MerchantLoanProduct> findByAmountRange(BigDecimal amount) {
        return merchantLoanProductMapper.selectByAmountRange(amount);
    }

    @Override
    public List<MerchantLoanProduct> findByPeriodRange(Integer period) {
        return merchantLoanProductMapper.selectByPeriodRange(period);
    }

    @Override
    public List<MerchantLoanProduct> findByAmountAndPeriod(BigDecimal amount, Integer period) {
        return merchantLoanProductMapper.selectByAmountAndPeriod(amount, period);
    }

    @Override
    @Transactional
    public MerchantLoanProduct create(MerchantLoanProduct product) {
        product.setStatus("active");
        merchantLoanProductMapper.insert(product);
        return product;
    }

    @Override
    @Transactional
    public MerchantLoanProduct update(MerchantLoanProduct product) {
        MerchantLoanProduct existingProduct = merchantLoanProductMapper.selectById(product.getId());
        if (existingProduct == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        merchantLoanProductMapper.updateById(product);
        return product;
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        MerchantLoanProduct product = merchantLoanProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        merchantLoanProductMapper.deleteById(id);
    }

    @Override
    @Transactional
    public MerchantLoanProduct enableProduct(Integer id) {
        MerchantLoanProduct product = merchantLoanProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        product.setStatus("active");
        merchantLoanProductMapper.updateById(product);
        return product;
    }

    @Override
    @Transactional
    public MerchantLoanProduct disableProduct(Integer id) {
        MerchantLoanProduct product = merchantLoanProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("贷款产品不存在");
        }
        product.setStatus("inactive");
        merchantLoanProductMapper.updateById(product);
        return product;
    }

    @Override
    public Page<MerchantLoanProduct> searchProducts(String name, String status, int current, int size) {
        Page<MerchantLoanProduct> page = new Page<>(current, size);
        LambdaQueryWrapper<MerchantLoanProduct> wrapper = new LambdaQueryWrapper<>();

        if (name != null && !name.trim().isEmpty()) {
            wrapper.like(MerchantLoanProduct::getName, name);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(MerchantLoanProduct::getStatus, status);
        }

        wrapper.orderByDesc(MerchantLoanProduct::getCreatedAt);
        return merchantLoanProductMapper.selectPage(page, wrapper);
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<MerchantLoanProduct> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanProduct::getStatus, status);
        return merchantLoanProductMapper.selectCount(wrapper);
    }

    @Override
    public List<MerchantLoanProduct> getActiveProducts() {
        LambdaQueryWrapper<MerchantLoanProduct> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantLoanProduct::getStatus, "active");
        wrapper.orderByAsc(MerchantLoanProduct::getMinInterestRate);
        return merchantLoanProductMapper.selectList(wrapper);
    }
}
