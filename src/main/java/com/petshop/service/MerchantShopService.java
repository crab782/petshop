package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Merchant;
import com.petshop.entity.ShopQualification;

import java.util.List;

/**
 * 商家店铺服务接口
 */
public interface MerchantShopService {

    /**
     * 根据 ID 获取商家信息
     */
    Merchant getMerchantById(Long merchantId);

    /**
     * 更新商家信息
     */
    Merchant updateMerchant(Merchant merchant);

    /**
     * 获取商家资质列表
     */
    List<ShopQualification> getQualifications(Long merchantId);

    /**
     * 获取商家资质详情
     */
    ShopQualification getQualificationById(Long qualificationId);

    /**
     * 添加商家资质
     */
    ShopQualification addQualification(ShopQualification qualification);

    /**
     * 更新商家资质
     */
    ShopQualification updateQualification(ShopQualification qualification);

    /**
     * 删除商家资质
     */
    void deleteQualification(Long qualificationId);

    /**
     * 上传商家图片（Logo 等）
     */
    String uploadMerchantImage(Long merchantId, String imageUrl, String imageType);

    /**
     * 获取商家图片列表
     */
    List<String> getMerchantImages(Long merchantId, String imageType);

    /**
     * 删除商家图片
     */
    void deleteMerchantImage(Long merchantId, String imageUrl);

    /**
     * 分页查询商家资质
     */
    Page<ShopQualification> getQualificationsPage(Long merchantId, int page, int size);

    /**
     * 检查资质是否有效
     */
    boolean checkQualificationValid(Long qualificationId);

    /**
     * 更新资质状态
     */
    void updateQualificationStatus(Long qualificationId, Integer status);
}
