package com.petshop.service.impl;

import com.petshop.service.OaMaterialCategoryService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OaMaterialCategory;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaMaterialCategoryServiceImpl extends ServiceImpl<BaseMapper<OaMaterialCategory>, OaMaterialCategory> implements OaMaterialCategoryService {

    public OaMaterialCategoryServiceImpl() { super(); }

    @Override
    public Long createCategory(String name, Integer parentId, String icon, String description, Integer sortOrder) {
        return 0L;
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