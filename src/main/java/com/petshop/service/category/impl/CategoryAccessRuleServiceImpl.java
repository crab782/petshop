package com.petshop.service.category.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.category.*;
import com.petshop.entity.ServiceCategory;
import com.petshop.entity.ProductCategory;
import com.petshop.entity.category.CategoryAccessRule;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.category.CategoryAccessRuleMapper;
import com.petshop.mapper.category.ServiceCategoryMapper;
import com.petshop.mapper.category.ProductCategoryMapper;
import com.petshop.service.category.CategoryAccessRuleService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CategoryAccessRuleServiceImpl implements CategoryAccessRuleService {

    @Autowired
    private CategoryAccessRuleMapper categoryAccessRuleMapper;

    @Autowired
    private ServiceCategoryMapper serviceCategoryMapper;

    @Autowired
    private ProductCategoryMapper productCategoryMapper;

    @Override
    @Transactional
    public CategoryAccessRuleDTO create(CategoryAccessRuleCreateRequest request) {
        if ("service".equals(request.getCategoryType())) {
            ServiceCategory category = serviceCategoryMapper.selectById(request.getCategoryId());
            if (category == null) {
                throw new BusinessException("服务类目不存在");
            }
        } else if ("product".equals(request.getCategoryType())) {
            ProductCategory category = productCategoryMapper.selectById(request.getCategoryId().longValue());
            if (category == null) {
                throw new BusinessException("商品类目不存在");
            }
        } else {
            throw new BusinessException("无效的类目类型");
        }

        CategoryAccessRule existing = categoryAccessRuleMapper.selectOne(new LambdaQueryWrapper<CategoryAccessRule>()
                .eq(CategoryAccessRule::getCategoryId, request.getCategoryId())
                .eq(CategoryAccessRule::getCategoryType, request.getCategoryType())
                .eq(CategoryAccessRule::getRuleName, request.getRuleName()));
        if (existing != null) {
            throw new BusinessException("该类目下已存在同名规则");
        }

        CategoryAccessRule rule = new CategoryAccessRule();
        BeanUtils.copyProperties(request, rule);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        if (rule.getStatus() == null) {
            rule.setStatus("enabled");
        }
        if (rule.getSortOrder() == null) {
            rule.setSortOrder(0);
        }

        categoryAccessRuleMapper.insert(rule);
        return convertToDTO(rule);
    }

    @Override
    @Transactional
    public CategoryAccessRuleDTO update(Integer id, CategoryAccessRuleUpdateRequest request) {
        CategoryAccessRule existing = categoryAccessRuleMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("准入规则不存在");
        }

        if (request.getRuleName() != null) {
            CategoryAccessRule duplicate = categoryAccessRuleMapper.selectOne(new LambdaQueryWrapper<CategoryAccessRule>()
                    .eq(CategoryAccessRule::getCategoryId, existing.getCategoryId())
                    .eq(CategoryAccessRule::getCategoryType, existing.getCategoryType())
                    .eq(CategoryAccessRule::getRuleName, request.getRuleName())
                    .ne(CategoryAccessRule::getId, id));
            if (duplicate != null) {
                throw new BusinessException("该类目下已存在同名规则");
            }
            existing.setRuleName(request.getRuleName());
        }

        if (request.getRuleDescription() != null) {
            existing.setRuleDescription(request.getRuleDescription());
        }
        if (request.getRequiredMaterials() != null) {
            existing.setRequiredMaterials(request.getRequiredMaterials());
        }
        if (request.getIsMandatory() != null) {
            existing.setIsMandatory(request.getIsMandatory());
        }
        if (request.getSortOrder() != null) {
            existing.setSortOrder(request.getSortOrder());
        }
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }
        existing.setUpdatedAt(LocalDateTime.now());

        categoryAccessRuleMapper.updateById(existing);
        return convertToDTO(existing);
    }

    @Override
    public CategoryAccessRuleDTO findById(Integer id) {
        CategoryAccessRule rule = categoryAccessRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException("准入规则不存在");
        }
        return convertToDTO(rule);
    }

    @Override
    public List<CategoryAccessRuleDTO> findAll() {
        List<CategoryAccessRule> rules = categoryAccessRuleMapper.selectList(new LambdaQueryWrapper<CategoryAccessRule>()
                .orderByAsc(CategoryAccessRule::getCategoryType)
                .orderByAsc(CategoryAccessRule::getCategoryId)
                .orderByAsc(CategoryAccessRule::getSortOrder));
        return rules.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<CategoryAccessRuleDTO> findByCategoryId(Integer categoryId, String categoryType) {
        List<CategoryAccessRule> rules = categoryAccessRuleMapper.selectByCategoryId(categoryId, categoryType);
        return rules.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<CategoryAccessRuleDTO> findByCategoryType(String categoryType) {
        List<CategoryAccessRule> rules = categoryAccessRuleMapper.selectByCategoryType(categoryType);
        return rules.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        CategoryAccessRule rule = categoryAccessRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException("准入规则不存在");
        }
        categoryAccessRuleMapper.deleteById(id);
    }

    @Override
    @Transactional
    public CategoryAccessRuleDTO toggleStatus(Integer id) {
        CategoryAccessRule rule = categoryAccessRuleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException("准入规则不存在");
        }
        String newStatus = "enabled".equals(rule.getStatus()) ? "disabled" : "enabled";
        rule.setStatus(newStatus);
        rule.setUpdatedAt(LocalDateTime.now());
        categoryAccessRuleMapper.updateById(rule);
        return convertToDTO(rule);
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            CategoryAccessRule rule = categoryAccessRuleMapper.selectById(id);
            if (rule == null) {
                throw new BusinessException("准入规则 ID " + id + " 不存在");
            }
        }
        for (Integer id : ids) {
            categoryAccessRuleMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public int batchEnable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            CategoryAccessRule rule = categoryAccessRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus("enabled");
                rule.setUpdatedAt(LocalDateTime.now());
                categoryAccessRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public int batchDisable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            CategoryAccessRule rule = categoryAccessRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus("disabled");
                rule.setUpdatedAt(LocalDateTime.now());
                categoryAccessRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
    }

    @Override
    public QualificationValidationResult validateQualification(QualificationValidationRequest request) {
        QualificationValidationResult result = new QualificationValidationResult();
        
        List<CategoryAccessRule> rules = categoryAccessRuleMapper.selectByCategoryId(
                request.getCategoryId(), request.getCategoryType());
        
        if (rules.isEmpty()) {
            result.setPassed(true);
            result.setMessage("该类目暂无准入要求");
            result.setTotalRules(0);
            result.setCompliantRules(0);
            result.setNonCompliantRules(0);
            result.setMissingQualifications(new ArrayList<>());
            result.setValidQualifications(new ArrayList<>());
            return result;
        }

        List<Map<String, Object>> missingQualifications = new ArrayList<>();
        List<Map<String, Object>> validQualifications = new ArrayList<>();
        
        for (CategoryAccessRule rule : rules) {
            Map<String, Object> qualInfo = new HashMap<>();
            qualInfo.put("ruleId", rule.getId());
            qualInfo.put("ruleName", rule.getRuleName());
            qualInfo.put("ruleType", rule.getRuleType());
            qualInfo.put("isMandatory", rule.getIsMandatory());
            qualInfo.put("requiredMaterials", rule.getRequiredMaterials());
            
            boolean isCompliant = checkQualification(request, rule);
            if (isCompliant) {
                qualInfo.put("status", "valid");
                validQualifications.add(qualInfo);
            } else {
                qualInfo.put("status", "missing");
                missingQualifications.add(qualInfo);
            }
        }

        result.setMissingQualifications(missingQualifications);
        result.setValidQualifications(validQualifications);
        result.setTotalRules(rules.size());
        result.setCompliantRules(validQualifications.size());
        result.setNonCompliantRules(missingQualifications.size());
        
        boolean allMandatoryCompliant = missingQualifications.stream()
                .noneMatch(q -> Integer.valueOf(1).equals(q.get("isMandatory")));
        
        result.setPassed(allMandatoryCompliant);
        if (allMandatoryCompliant) {
            result.setMessage("资质校验通过");
        } else {
            long missingMandatory = missingQualifications.stream()
                    .filter(q -> Integer.valueOf(1).equals(q.get("isMandatory")))
                    .count();
            result.setMessage("缺少 " + missingMandatory + " 项必填资质");
        }

        return result;
    }

    @Override
    public MerchantQualificationStatusDTO getMerchantQualificationStatus(Integer merchantId, String categoryType, Integer categoryId) {
        List<CategoryAccessRule> rules = categoryAccessRuleMapper.selectByCategoryId(categoryId, categoryType);
        
        MerchantQualificationStatusDTO statusDTO = new MerchantQualificationStatusDTO();
        statusDTO.setCategoryId(categoryId);
        statusDTO.setCategoryType(categoryType);
        
        if ("service".equals(categoryType)) {
            ServiceCategory category = serviceCategoryMapper.selectById(categoryId);
            if (category != null) {
                statusDTO.setCategoryName(category.getName());
            }
        } else if ("product".equals(categoryType)) {
            ProductCategory category = productCategoryMapper.selectById(categoryId.longValue());
            if (category != null) {
                statusDTO.setCategoryName(category.getCategoryName());
            }
        }
        
        statusDTO.setTotalRules(rules.size());
        
        List<QualificationDetailDTO> qualificationDetails = new ArrayList<>();
        int compliantCount = 0;
        
        for (CategoryAccessRule rule : rules) {
            QualificationDetailDTO detail = new QualificationDetailDTO();
            detail.setRuleId(rule.getId());
            detail.setRuleName(rule.getRuleName());
            detail.setRuleType(rule.getRuleType());
            detail.setIsMandatory(rule.getIsMandatory());
            
            QualificationValidationRequest validationRequest = new QualificationValidationRequest();
            validationRequest.setMerchantId(merchantId);
            validationRequest.setCategoryType(categoryType);
            validationRequest.setCategoryId(categoryId);
            validationRequest.setQualificationType(rule.getRuleType());
            
            boolean isCompliant = checkQualification(validationRequest, rule);
            detail.setIsCompliant(isCompliant);
            
            if (isCompliant) {
                compliantCount++;
            }
            
            qualificationDetails.add(detail);
        }
        
        statusDTO.setCompliantRules(compliantCount);
        statusDTO.setNonCompliantRules(rules.size() - compliantCount);
        statusDTO.setComplianceRate(rules.size() > 0 ? (compliantCount * 100.0 / rules.size()) : 0.0);
        statusDTO.setQualifications(qualificationDetails);
        
        if (compliantCount == rules.size()) {
            statusDTO.setStatus("compliant");
        } else if (compliantCount > 0) {
            statusDTO.setStatus("partial");
        } else {
            statusDTO.setStatus("non_compliant");
        }
        
        return statusDTO;
    }

    @Override
    public List<MerchantQualificationStatusDTO> getMerchantAllQualifications(Integer merchantId) {
        List<MerchantQualificationStatusDTO> results = new ArrayList<>();
        
        List<CategoryAccessRule> allRules = categoryAccessRuleMapper.selectList(null);
        Map<String, List<CategoryAccessRule>> rulesByCategory = allRules.stream()
                .collect(Collectors.groupingBy(r -> r.getCategoryType() + "_" + r.getCategoryId()));
        
        for (Map.Entry<String, List<CategoryAccessRule>> entry : rulesByCategory.entrySet()) {
            String[] parts = entry.getKey().split("_");
            String categoryType = parts[0];
            Integer categoryId = Integer.parseInt(parts[1]);
            
            MerchantQualificationStatusDTO statusDTO = getMerchantQualificationStatus(merchantId, categoryType, categoryId);
            results.add(statusDTO);
        }
        
        return results;
    }

    @Override
    public Map<String, Object> getRuleStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        List<CategoryAccessRule> allRules = categoryAccessRuleMapper.selectList(null);
        
        statistics.put("totalRules", allRules.size());
        
        long enabledCount = allRules.stream().filter(r -> "enabled".equals(r.getStatus())).count();
        long disabledCount = allRules.stream().filter(r -> "disabled".equals(r.getStatus())).count();
        statistics.put("enabledRules", enabledCount);
        statistics.put("disabledRules", disabledCount);
        
        Map<String, Long> byCategoryType = allRules.stream()
                .collect(Collectors.groupingBy(CategoryAccessRule::getCategoryType, Collectors.counting()));
        statistics.put("byCategoryType", byCategoryType);
        
        Map<String, Long> byRuleType = allRules.stream()
                .collect(Collectors.groupingBy(CategoryAccessRule::getRuleType, Collectors.counting()));
        statistics.put("byRuleType", byRuleType);
        
        Map<Integer, Long> byCategory = allRules.stream()
                .collect(Collectors.groupingBy(CategoryAccessRule::getCategoryId, Collectors.counting()));
        statistics.put("byCategory", byCategory);
        
        long mandatoryCount = allRules.stream().filter(r -> Integer.valueOf(1).equals(r.getIsMandatory())).count();
        statistics.put("mandatoryRules", mandatoryCount);
        statistics.put("optionalRules", allRules.size() - mandatoryCount);
        
        return statistics;
    }

    private CategoryAccessRuleDTO convertToDTO(CategoryAccessRule rule) {
        CategoryAccessRuleDTO dto = new CategoryAccessRuleDTO();
        BeanUtils.copyProperties(rule, dto);
        
        if ("service".equals(rule.getCategoryType())) {
            ServiceCategory category = serviceCategoryMapper.selectById(rule.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        } else if ("product".equals(rule.getCategoryType())) {
            ProductCategory category = productCategoryMapper.selectById(rule.getCategoryId().longValue());
            if (category != null) {
                dto.setCategoryName(category.getCategoryName());
            }
        }
        
        return dto;
    }

    private boolean checkQualification(QualificationValidationRequest request, CategoryAccessRule rule) {
        if (request.getQualificationUrl() != null && !request.getQualificationUrl().isEmpty()) {
            return true;
        }
        
        return false;
    }
}
