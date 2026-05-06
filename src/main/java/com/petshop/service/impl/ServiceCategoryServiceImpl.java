package com.petshop.service.impl;

import com.petshop.entity.ServiceCategory;
import com.petshop.service.impl.ServiceCategoryServiceImpl;


import com.petshop.dto.category.CreateServiceCategoryDTO;
import com.petshop.dto.category.ImportServiceCategoryDTO;
import com.petshop.dto.category.ServiceCategoryDTO;
import com.petshop.dto.category.UpdateServiceCategoryDTO;
import com.petshop.service.ServiceCategoryService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ServiceCategoryServiceImpl implements ServiceCategoryService {

    @Override
    public ServiceCategory create(ServiceCategory serviceCategory) {
        return null;
    }

    @Override
    public ServiceCategory update(ServiceCategory serviceCategory) {
        return null;
    }

    @Override
    public ServiceCategory findById(Integer id) {
        return null;
    }

    @Override
    public List<ServiceCategory> findAll() {
        return List.of();
    }

    @Override
    public List<ServiceCategory> findRootCategories() {
        return List.of();
    }

    @Override
    public List<ServiceCategory> findByParentId(Integer parentId) {
        return List.of();
    }

    @Override
    public List<ServiceCategory> findTree() {
        return List.of();
    }

    @Override
    public List<ServiceCategory> findByDepartmentId(Integer departmentId) {
        return List.of();
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public ServiceCategory toggleStatus(Integer id) {
        return null;
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public int batchEnable(List<Integer> ids) {
        return 0;
    }

    @Override
    public int batchDisable(List<Integer> ids) {
        return 0;
    }

    @Override
    public ServiceCategory enable(Integer id) {
        return null;
    }

    @Override
    public ServiceCategory disable(Integer id) {
        return null;
    }

    @Override
    public long countByStatus(String status) {
        return 0;
    }

    @Override
    public List<ServiceCategory> findByStatus(String status) {
        return List.of();
    }

    @Override
    public ServiceCategoryDTO createCategory(CreateServiceCategoryDTO dto) {
        return null;
    }

    @Override
    public ServiceCategoryDTO updateCategory(Integer id, UpdateServiceCategoryDTO dto) {
        return null;
    }

    @Override
    public void deleteCategory(Integer id) {
        // TODO: implement
    }

    @Override
    public List<ServiceCategoryDTO> getChildren(Integer parentId, boolean lazy) {
        return List.of();
    }

    @Override
    public List<ServiceCategoryDTO> getTree() {
        return List.of();
    }

    @Override
    public void updateSort(Integer id, Integer sortOrder) {
        // TODO: implement
    }

    @Override
    public void moveCategory(Integer id, Integer parentId, Integer sortOrder) {
        // TODO: implement
    }

    @Override
    public List<ServiceCategory> getServicesByCategory(Integer categoryId) {
        return List.of();
    }

    @Override
    public int importCategories(List<ImportServiceCategoryDTO> categories) {
        return 0;
    }

    @Override
    public List<Map<String, Object>> exportCategories() {
        return List.of();
    }
}
