package com.petshop.finance.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.finance.entity.InsuranceProduct;

import java.util.List;

/**
 * 保险产品服务接口
 * 提供保险产品的业务逻辑操作
 */
public interface InsuranceProductService {

    /**
     * 根据ID查询保险产品
     *
     * @param id 产品ID
     * @return 保险产品
     */
    InsuranceProduct findById(Integer id);

    /**
     * 查询所有保险产品
     *
     * @return 保险产品列表
     */
    List<InsuranceProduct> findAll();

    /**
     * 分页查询所有保险产品
     *
     * @param current 当前页
     * @param size 每页大小
     * @return 分页结果
     */
    Page<InsuranceProduct> findAll(int current, int size);

    /**
     * 根据保险类型查询产品列表
     *
     * @param type 保险类型
     * @return 保险产品列表
     */
    List<InsuranceProduct> findByType(String type);

    /**
     * 根据状态查询产品列表
     *
     * @param status 产品状态
     * @return 保险产品列表
     */
    List<InsuranceProduct> findByStatus(String status);

    /**
     * 根据保险公司查询产品列表
     *
     * @param insuranceCompany 保险公司名称
     * @return 保险产品列表
     */
    List<InsuranceProduct> findByInsuranceCompany(String insuranceCompany);

    /**
     * 根据类型和状态查询产品列表
     *
     * @param type   保险类型
     * @param status 产品状态
     * @return 保险产品列表
     */
    List<InsuranceProduct> findByTypeAndStatus(String type, String status);

    /**
     * 创建保险产品
     *
     * @param product 保险产品信息
     * @return 创建后的保险产品
     */
    InsuranceProduct create(InsuranceProduct product);

    /**
     * 更新保险产品
     *
     * @param product 保险产品信息
     * @return 更新后的保险产品
     */
    InsuranceProduct update(InsuranceProduct product);

    /**
     * 删除保险产品
     *
     * @param id 产品ID
     */
    void delete(Integer id);

    /**
     * 启用保险产品
     *
     * @param id 产品ID
     * @return 更新后的保险产品
     */
    InsuranceProduct enableProduct(Integer id);

    /**
     * 禁用保险产品
     *
     * @param id 产品ID
     * @return 更新后的保险产品
     */
    InsuranceProduct disableProduct(Integer id);

    /**
     * 搜索保险产品
     *
     * @param name              产品名称（模糊查询）
     * @param type              保险类型
     * @param status            产品状态
     * @param insuranceCompany  保险公司
     * @param current           当前页
     * @param size              每页大小
     * @return 分页结果
     */
    Page<InsuranceProduct> searchProducts(
            String name,
            String type,
            String status,
            String insuranceCompany,
            int current,
            int size);

    /**
     * 统计指定状态的保险产品数量
     *
     * @param status 产品状态
     * @return 产品数量
     */
    long countByStatus(String status);
}
