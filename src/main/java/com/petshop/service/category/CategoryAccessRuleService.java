package com.petshop.service.category;

import com.petshop.dto.category.CategoryAccessRuleDTO;
import com.petshop.dto.category.CategoryAccessRuleCreateRequest;
import com.petshop.dto.category.CategoryAccessRuleUpdateRequest;
import com.petshop.dto.category.MerchantQualificationStatusDTO;
import com.petshop.dto.category.QualificationValidationRequest;
import com.petshop.dto.category.QualificationValidationResult;
import com.petshop.entity.category.CategoryAccessRule;

import java.util.List;
import java.util.Map;

public interface CategoryAccessRuleService {

    CategoryAccessRuleDTO create(CategoryAccessRuleCreateRequest request);

    CategoryAccessRuleDTO update(Integer id, CategoryAccessRuleUpdateRequest request);

    CategoryAccessRuleDTO findById(Integer id);

    List<CategoryAccessRuleDTO> findAll();

    List<CategoryAccessRuleDTO> findByCategoryId(Integer categoryId, String categoryType);

    List<CategoryAccessRuleDTO> findByCategoryType(String categoryType);

    void delete(Integer id);

    CategoryAccessRuleDTO toggleStatus(Integer id);

    void batchDelete(List<Integer> ids);

    int batchEnable(List<Integer> ids);

    int batchDisable(List<Integer> ids);

    QualificationValidationResult validateQualification(QualificationValidationRequest request);

    MerchantQualificationStatusDTO getMerchantQualificationStatus(Integer merchantId, String categoryType, Integer categoryId);

    List<MerchantQualificationStatusDTO> getMerchantAllQualifications(Integer merchantId);

    Map<String, Object> getRuleStatistics();
}
