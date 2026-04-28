package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopQualification;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * 店铺资质管理 Service 接口
 */
public interface ShopQualificationService extends IService<ShopQualification> {

    /**
     * 分页查询店铺资质列表
     *
     * @param shopId            店铺 ID
     * @param qualificationType 资质类型
     * @param status            资质状态
     * @param pageNum           页码
     * @param pageSize          每页大小
     * @return 店铺资质分页数据
     */
    ApiResponse<Map<String, Object>> getShopQualificationPage(Long shopId, Integer qualificationType, Integer status, Integer pageNum, Integer pageSize);

    /**
     * 查询店铺资质详情
     *
     * @param id 资质 ID
     * @return 店铺资质详情
     */
    ApiResponse<ShopQualification> getShopQualificationDetail(Long id);

    /**
     * 创建店铺资质记录
     *
     * @param shopQualification 店铺资质信息
     * @return 创建的店铺资质
     */
    ApiResponse<ShopQualification> createShopQualification(ShopQualification shopQualification);

    /**
     * 更新店铺资质
     *
     * @param shopQualification 店铺资质信息
     * @return 更新结果
     */
    ApiResponse<String> updateShopQualification(ShopQualification shopQualification);

    /**
     * 删除店铺资质
     *
     * @param id 资质 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteShopQualification(Long id);

    /**
     * 查询店铺所有资质
     *
     * @param shopId 店铺 ID
     * @return 资质列表
     */
    ApiResponse<List<ShopQualification>> getShopQualifications(Long shopId);

    /**
     * 审核资质
     *
     * @param id       资质 ID
     * @param approved 是否通过
     * @param reason   审核原因
     * @return 审核结果
     */
    ApiResponse<String> auditQualification(Long id, Boolean approved, String reason);

    /**
     * 查询即将过期的资质
     *
     * @param days 天数
     * @return 即将过期的资质列表
     */
    ApiResponse<List<ShopQualification>> getExpiringQualifications(Integer days);

    /**
     * 上传资质图片
     *
     * @param file 图片文件
     * @return 上传结果
     */
    ApiResponse<Map<String, String>> uploadQualificationImage(MultipartFile file);

    /**
     * 批量删除资质
     *
     * @param ids 资质 ID 列表
     * @return 删除结果
     */
    ApiResponse<String> batchDelete(List<Long> ids);

    /**
     * 统计资质数据
     *
     * @param shopId 店铺 ID
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getStatistics(Long shopId);

    /**
     * 查询已过期的资质
     *
     * @return 已过期的资质列表
     */
    ApiResponse<List<ShopQualification>> getExpiredQualifications();

    /**
     * 更新资质状态
     *
     * @param id     资质 ID
     * @param status 状态
     * @return 更新结果
     */
    ApiResponse<String> updateStatus(Long id, Integer status);

    /**
     * 查询待审核的资质
     *
     * @return 待审核的资质列表
     */
    ApiResponse<List<ShopQualification>> getPendingQualifications();
}
