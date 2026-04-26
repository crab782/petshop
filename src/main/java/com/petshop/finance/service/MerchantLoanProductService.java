package com.petshop.finance.service;

import com.petshop.finance.entity.MerchantLoanProduct;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 商户贷款产品服务接口
 * 提供贷款产品的业务逻辑操作
 */
public interface MerchantLoanProductService {

    /**
     * 根据ID查询贷款产品
     *
     * @param id 产品ID
     * @return 贷款产品
     */
    MerchantLoanProduct findById(Integer id);

    /**
     * 查询所有贷款产品
     *
     * @return 贷款产品列表
     */
    List<MerchantLoanProduct> findAll();

    /**
     * 分页查询所有贷款产品
     *
     * @param pageable 分页参数
     * @return 分页结果
     */
    Page<MerchantLoanProduct> findAll(Pageable pageable);

    /**
     * 根据状态查询贷款产品列表
     *
     * @param status 产品状态
     * @return 贷款产品列表
     */
    List<MerchantLoanProduct> findByStatus(String status);

    /**
     * 根据金额范围查询可用的贷款产品
     *
     * @param amount 申请金额
     * @return 符合条件的贷款产品列表
     */
    List<MerchantLoanProduct> findByAmountRange(BigDecimal amount);

    /**
     * 根据期限范围查询可用的贷款产品
     *
     * @param period 申请期限（月）
     * @return 符合条件的贷款产品列表
     */
    List<MerchantLoanProduct> findByPeriodRange(Integer period);

    /**
     * 根据金额和期限查询可用的贷款产品
     *
     * @param amount 申请金额
     * @param period 申请期限（月）
     * @return 符合条件的贷款产品列表
     */
    List<MerchantLoanProduct> findByAmountAndPeriod(BigDecimal amount, Integer period);

    /**
     * 创建贷款产品
     *
     * @param product 贷款产品信息
     * @return 创建后的贷款产品
     */
    MerchantLoanProduct create(MerchantLoanProduct product);

    /**
     * 更新贷款产品
     *
     * @param product 贷款产品信息
     * @return 更新后的贷款产品
     */
    MerchantLoanProduct update(MerchantLoanProduct product);

    /**
     * 删除贷款产品
     *
     * @param id 产品ID
     */
    void delete(Integer id);

    /**
     * 启用贷款产品
     *
     * @param id 产品ID
     * @return 更新后的贷款产品
     */
    MerchantLoanProduct enableProduct(Integer id);

    /**
     * 禁用贷款产品
     *
     * @param id 产品ID
     * @return 更新后的贷款产品
     */
    MerchantLoanProduct disableProduct(Integer id);

    /**
     * 搜索贷款产品
     *
     * @param name     产品名称（模糊查询）
     * @param status   产品状态
     * @param pageable 分页参数
     * @return 分页结果
     */
    Page<MerchantLoanProduct> searchProducts(String name, String status, Pageable pageable);

    /**
     * 统计指定状态的贷款产品数量
     *
     * @param status 产品状态
     * @return 产品数量
     */
    long countByStatus(String status);

    /**
     * 获取启用的贷款产品列表
     *
     * @return 启用的贷款产品列表
     */
    List<MerchantLoanProduct> getActiveProducts();
}
