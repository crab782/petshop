package com.petshop.service;

import com.petshop.dto.category.CreateServiceCategoryDTO;
import com.petshop.dto.category.UpdateServiceCategoryDTO;
import com.petshop.dto.category.ImportServiceCategoryDTO;
import com.petshop.dto.category.ServiceCategoryDTO;
import com.petshop.entity.ServiceCategory;

import java.util.List;
import java.util.Map;

public interface ServiceCategoryService {

    ServiceCategory create(ServiceCategory serviceCategory);

    ServiceCategory update(ServiceCategory serviceCategory);

    ServiceCategory findById(Integer id);

    List<ServiceCategory> findAll();

    List<ServiceCategory> findRootCategories();

    List<ServiceCategory> findByParentId(Integer parentId);

    List<ServiceCategory> findTree();

    List<ServiceCategory> findByDepartmentId(Integer departmentId);

    void delete(Integer id);

    ServiceCategory toggleStatus(Integer id);

    void batchDelete(List<Integer> ids);

    int batchEnable(List<Integer> ids);

    int batchDisable(List<Integer> ids);

    ServiceCategory enable(Integer id);

    ServiceCategory disable(Integer id);

    long countByStatus(String status);

    List<ServiceCategory> findByStatus(String status);

    ServiceCategoryDTO createCategory(CreateServiceCategoryDTO dto);

    ServiceCategoryDTO updateCategory(Integer id, UpdateServiceCategoryDTO dto);

    void deleteCategory(Integer id);

    List<ServiceCategoryDTO> getChildren(Integer parentId, boolean lazy);

    List<ServiceCategoryDTO> getTree();

    void updateSort(Integer id, Integer sortOrder);

    void moveCategory(Integer id, Integer parentId, Integer sortOrder);

    List<ServiceCategory> getServicesByCategory(Integer categoryId);

    int importCategories(List<ImportServiceCategoryDTO> categories);

    List<Map<String, Object>> exportCategories();
}
