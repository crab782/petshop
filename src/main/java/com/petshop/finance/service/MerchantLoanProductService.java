package com.petshop.finance.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.MerchantLoanProduct;

import java.math.BigDecimal;
import java.util.List;

public interface MerchantLoanProductService {

    MerchantLoanProduct findById(Integer id);

    List<MerchantLoanProduct> findAll();

    Page<MerchantLoanProduct> findAll(int current, int size);

    List<MerchantLoanProduct> findByStatus(String status);

    List<MerchantLoanProduct> findByAmountRange(BigDecimal amount);

    List<MerchantLoanProduct> findByPeriodRange(Integer period);

    List<MerchantLoanProduct> findByAmountAndPeriod(BigDecimal amount, Integer period);

    MerchantLoanProduct create(MerchantLoanProduct product);

    MerchantLoanProduct update(MerchantLoanProduct product);

    void delete(Integer id);

    MerchantLoanProduct enableProduct(Integer id);

    MerchantLoanProduct disableProduct(Integer id);

    Page<MerchantLoanProduct> searchProducts(String name, String status, int current, int size);

    long countByStatus(String status);

    List<MerchantLoanProduct> getActiveProducts();
}
