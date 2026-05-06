package com.petshop.merchant.lifecycle.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.merchant.lifecycle.dto.QualificationTemplateDTO;
import com.petshop.merchant.lifecycle.entity.QualificationTemplate;

import java.util.List;

/**
 * 资质模板服务接口
 * 
 * 提供资质模板管理的核心业务操作，包括模板查询、分类管理等功能。
 */
public interface QualificationTemplateService extends IService<QualificationTemplate> {

    /**
     * 根据商户类型获取资质模板列表
     * 
     * @param merchantType 商户类型
     * @return 资质模板列表
     */
    List<QualificationTemplateDTO> getTemplatesByMerchantType(String merchantType);

    /**
     * 根据商户类型和资质类型获取模板
     * 
     * @param merchantType 商户类型
     * @param qualificationType 资质类型
     * @return 资质模板
     */
    QualificationTemplateDTO getTemplateByType(String merchantType, String qualificationType);

    /**
     * 获取指定商户类型的必填资质模板
     * 
     * @param merchantType 商户类型
     * @return 必填资质模板列表
     */
    List<QualificationTemplateDTO> getRequiredTemplates(String merchantType);

    /**
     * 获取所有资质模板
     * 
     * @return 资质模板列表
     */
    List<QualificationTemplateDTO> getAllTemplates();
}
