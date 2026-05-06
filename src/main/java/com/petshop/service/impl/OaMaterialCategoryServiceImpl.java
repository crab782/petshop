package com.petshop.service.impl;

import com.petshop.entity.OaMaterialCategory;
import com.petshop.service.impl.OaMaterialCategoryServiceImpl;


import com.petshop.service.OaMaterialCategoryService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OaMaterialCategoryServiceImpl implements OaMaterialCategoryService {

    @Override
    public Long createCategory(String name, Integer parentId, String icon, String description, Integer sortOrder) {
        return 0;
    }

    @Override
    public boolean updateCategory(Integer categoryId, String name, String icon, String description, Integer sortOrder, Integer status) {
        return false;
    }

    @Override
    public boolean deleteCategory(Integer categoryId) {
        return false;
    }

    @Override
    public List<OaMaterialCategory> getActiveCategoryTree() {
        return List.of();
    }

    @Override
    public List<OaMaterialCategory> getAllCategories() {
        return List.of();
    }

    @Override
    public OaMaterialCategory getCategoryById(Integer categoryId) {
        return null;
    }

    @Override
    public List<OaMaterialCategory> getChildCategories(Integer parentId) {
        return List.of();
    }

    @Override
    public boolean toggleCategoryStatus(Integer categoryId, Integer status) {
        return false;
    }

    @Override
    public int countMaterials(Integer categoryId) {
        return 0;
    }
}
