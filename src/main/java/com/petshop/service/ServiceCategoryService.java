package com.petshop.service;

import com.petshop.entity.ServiceCategory;

import java.util.List;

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
}
