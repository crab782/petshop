package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.QualificationTemplateService;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.merchant.lifecycle.dto.QualificationTemplateDTO;
import com.petshop.merchant.lifecycle.entity.QualificationTemplate;
import com.petshop.merchant.lifecycle.mapper.QualificationTemplateMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 资质模板服务实现类
 * 
 * 实现资质模板管理的核心业务逻辑，包括模板查询、分类管理等功能。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class QualificationTemplateServiceImpl extends ServiceImpl<QualificationTemplateMapper, QualificationTemplate>
        implements QualificationTemplateService {

    @Override
    public List<QualificationTemplateDTO> getTemplatesByMerchantType(String merchantType) {
        log.info("获取商户资质模板: merchantType={}", merchantType);

        List<QualificationTemplate> templates = getBaseMapper().selectByMerchantType(merchantType);

        return templates.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public QualificationTemplateDTO getTemplateByType(String merchantType, String qualificationType) {
        log.info("获取资质模板: merchantType={}, qualificationType={}", merchantType, qualificationType);

        QualificationTemplate template = getBaseMapper()
                .selectByMerchantTypeAndQualificationType(merchantType, qualificationType);

        if (template == null) {
            return null;
        }

        return convertToDTO(template);
    }

    @Override
    public List<QualificationTemplateDTO> getRequiredTemplates(String merchantType) {
        log.info("获取必填资质模板: merchantType={}", merchantType);

        List<QualificationTemplate> templates = getBaseMapper().selectRequiredTemplates(merchantType);

        return templates.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<QualificationTemplateDTO> getAllTemplates() {
        log.info("获取所有资质模板");

        List<QualificationTemplate> templates = list();

        return templates.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    /**
     * 将实体转换为DTO
     */
    private QualificationTemplateDTO convertToDTO(QualificationTemplate template) {
        QualificationTemplateDTO dto = new QualificationTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        // 设置商户类型描述
        dto.setMerchantTypeDescription(getMerchantTypeDescription(template.getMerchantType()));

        return dto;
    }

    /**
     * 获取商户类型描述
     */
    private String getMerchantTypeDescription(String merchantType) {
        Map<String, String> descMap = new HashMap<>();
        descMap.put("pet_food", "宠物食品");
        descMap.put("pet_supplies", "宠物用品");
        descMap.put("pet_service", "宠物服务");
        descMap.put("pet_medical", "宠物医疗");
        descMap.put("pet_grooming", "宠物美容");

        return descMap.getOrDefault(merchantType, merchantType);
    }
}
