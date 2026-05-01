package com.petshop.finance.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.finance.entity.InsuranceProduct;
import com.petshop.finance.mapper.InsuranceProductMapper;
import com.petshop.finance.service.InsuranceProductService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.util.List;

/**
 * 保险产品服务实现类
 * 实现保险产品的业务逻辑操作
 */
@Service
public class InsuranceProductServiceImpl implements InsuranceProductService {

    @Resource
    private InsuranceProductMapper insuranceProductMapper;

    @Override
    public InsuranceProduct findById(Integer id) {
        return insuranceProductMapper.selectById(id);
    }

    @Override
    public List<InsuranceProduct> findAll() {
        return insuranceProductMapper.selectList(null);
    }

    @Override
    public Page<InsuranceProduct> findAll(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct> mpPage = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceProduct> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(InsuranceProduct::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct> result = 
            insuranceProductMapper.selectPage(mpPage, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<InsuranceProduct> findByType(String type) {
        return insuranceProductMapper.selectByType(type);
    }

    @Override
    public List<InsuranceProduct> findByStatus(String status) {
        return insuranceProductMapper.selectByStatus(status);
    }

    @Override
    public List<InsuranceProduct> findByInsuranceCompany(String insuranceCompany) {
        return insuranceProductMapper.selectByInsuranceCompany(insuranceCompany);
    }

    @Override
    public List<InsuranceProduct> findByTypeAndStatus(String type, String status) {
        return insuranceProductMapper.selectByTypeAndStatus(type, status);
    }

    @Override
    @Transactional
    public InsuranceProduct create(InsuranceProduct product) {
        product.setStatus("active");
        insuranceProductMapper.insert(product);
        return product;
    }

    @Override
    @Transactional
    public InsuranceProduct update(InsuranceProduct product) {
        InsuranceProduct existingProduct = insuranceProductMapper.selectById(product.getId());
        if (existingProduct == null) {
            throw new RuntimeException("保险产品不存在");
        }
        insuranceProductMapper.updateById(product);
        return product;
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        insuranceProductMapper.deleteById(id);
    }

    @Override
    @Transactional
    public InsuranceProduct enableProduct(Integer id) {
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        product.setStatus("active");
        insuranceProductMapper.updateById(product);
        return product;
    }

    @Override
    @Transactional
    public InsuranceProduct disableProduct(Integer id) {
        InsuranceProduct product = insuranceProductMapper.selectById(id);
        if (product == null) {
            throw new RuntimeException("保险产品不存在");
        }
        product.setStatus("inactive");
        insuranceProductMapper.updateById(product);
        return product;
    }

    @Override
    public Page<InsuranceProduct> searchProducts(
            String name,
            String type,
            String status,
            String insuranceCompany,
            Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct> mpPage = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<InsuranceProduct> wrapper = new LambdaQueryWrapper<>();

        if (name != null && !name.trim().isEmpty()) {
            wrapper.like(InsuranceProduct::getName, name);
        }
        if (type != null && !type.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getType, type);
        }
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getStatus, status);
        }
        if (insuranceCompany != null && !insuranceCompany.trim().isEmpty()) {
            wrapper.eq(InsuranceProduct::getInsuranceCompany, insuranceCompany);
        }

        wrapper.orderByDesc(InsuranceProduct::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<InsuranceProduct> result = 
            insuranceProductMapper.selectPage(mpPage, wrapper);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public long countByStatus(String status) {
        LambdaQueryWrapper<InsuranceProduct> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InsuranceProduct::getStatus, status);
        return insuranceProductMapper.selectCount(wrapper);
    }
}
