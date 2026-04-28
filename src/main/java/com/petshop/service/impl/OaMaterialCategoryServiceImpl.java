package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.OaMaterial;
import com.petshop.entity.OaMaterialCategory;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaMaterialCategoryMapper;
import com.petshop.mapper.OaMaterialMapper;
import com.petshop.service.OaMaterialCategoryService;
import com.petshop.utils.CacheUtil;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 资料分类服务实现类
 */
@Service
public class OaMaterialCategoryServiceImpl extends ServiceImpl<OaMaterialCategoryMapper, OaMaterialCategory> implements OaMaterialCategoryService {

    private final OaMaterialMapper materialMapper;
    private final CacheUtil cacheUtil;

    public OaMaterialCategoryServiceImpl(OaMaterialMapper materialMapper,
                                          CacheUtil cacheUtil) {
        this.materialMapper = materialMapper;
        this.cacheUtil = cacheUtil;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "materialCategory", allEntries = true)
    public Long createCategory(String name, Integer parentId, String icon, String description, Integer sortOrder) {
        // 验证分类名称
        if (name == null || name.trim().isEmpty()) {
            throw new BusinessException("分类名称不能为空");
        }

        // 检查同级分类名称是否重复
        LambdaQueryWrapper<OaMaterialCategory> queryWrapper = new LambdaQueryWrapper<>();
        if (parentId != null) {
            queryWrapper.eq(OaMaterialCategory::getParentId, parentId);
        } else {
            queryWrapper.isNull(OaMaterialCategory::getParentId);
        }
        queryWrapper.eq(OaMaterialCategory::getName, name.trim());
        
        OaMaterialCategory existing = getOne(queryWrapper);
        if (existing != null) {
            throw new BusinessException("同级分类下已存在相同名称的分类");
        }

        // 创建分类
        OaMaterialCategory category = OaMaterialCategory.builder()
                .name(name.trim())
                .parentId(parentId)
                .icon(icon)
                .description(description)
                .sortOrder(sortOrder != null ? sortOrder : 0)
                .status(1) // 默认启用
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        save(category);
        return category.getId().longValue();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "materialCategory", allEntries = true)
    public boolean updateCategory(Integer categoryId, String name, String icon, String description, Integer sortOrder, Integer status) {
        OaMaterialCategory category = getById(categoryId);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }

        // 如果修改了名称，检查同级分类名称是否重复
        if (name != null && !name.trim().isEmpty() && !name.trim().equals(category.getName())) {
            LambdaQueryWrapper<OaMaterialCategory> queryWrapper = new LambdaQueryWrapper<>();
            if (category.getParentId() != null) {
                queryWrapper.eq(OaMaterialCategory::getParentId, category.getParentId());
            } else {
                queryWrapper.isNull(OaMaterialCategory::getParentId);
            }
            queryWrapper.eq(OaMaterialCategory::getName, name.trim())
                       .ne(OaMaterialCategory::getId, categoryId);
            
            OaMaterialCategory existing = getOne(queryWrapper);
            if (existing != null) {
                throw new BusinessException("同级分类下已存在相同名称的分类");
            }
            category.setName(name.trim());
        }

        // 更新其他字段
        if (icon != null) {
            category.setIcon(icon);
        }
        if (description != null) {
            category.setDescription(description);
        }
        if (sortOrder != null) {
            category.setSortOrder(sortOrder);
        }
        if (status != null && (status == 0 || status == 1)) {
            category.setStatus(status);
        }
        
        category.setUpdatedAt(LocalDateTime.now());
        updateById(category);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "materialCategory", allEntries = true)
    public boolean deleteCategory(Integer categoryId) {
        OaMaterialCategory category = getById(categoryId);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }

        // 检查分类下是否有资料
        int materialCount = materialMapper.countMaterials(categoryId);
        if (materialCount > 0) {
            throw new BusinessException("分类下存在资料，无法删除");
        }

        // 递归删除子分类
        List<OaMaterialCategory> children = list(new LambdaQueryWrapper<OaMaterialCategory>()
                .eq(OaMaterialCategory::getParentId, categoryId));
        
        for (OaMaterialCategory child : children) {
            deleteCategory(child.getId());
        }

        removeById(categoryId);
        return true;
    }

    @Override
    @Cacheable(value = "materialCategory", key = "'tree'", unless = "#result == null")
    public List<OaMaterialCategory> getActiveCategoryTree() {
        log.debug("从数据库加载分类树");
        List<OaMaterialCategory> allCategories = list(new LambdaQueryWrapper<OaMaterialCategory>()
                .eq(OaMaterialCategory::getStatus, 1)
                .orderByAsc(OaMaterialCategory::getSortOrder));
        
        return allCategories;
    }

    @Override
    public List<OaMaterialCategory> getAllCategories() {
        return list(new LambdaQueryWrapper<OaMaterialCategory>()
                .orderByAsc(OaMaterialCategory::getSortOrder));
    }

    @Override
    public OaMaterialCategory getCategoryById(Integer categoryId) {
        OaMaterialCategory category = getById(categoryId);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        return category;
    }

    @Override
    public List<OaMaterialCategory> getChildCategories(Integer parentId) {
        LambdaQueryWrapper<OaMaterialCategory> queryWrapper = new LambdaQueryWrapper<>();
        if (parentId != null) {
            queryWrapper.eq(OaMaterialCategory::getParentId, parentId);
        } else {
            queryWrapper.isNull(OaMaterialCategory::getParentId);
        }
        queryWrapper.orderByAsc(OaMaterialCategory::getSortOrder);
        
        return list(queryWrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean toggleCategoryStatus(Integer categoryId, Integer status) {
        OaMaterialCategory category = getById(categoryId);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        
        if (status != 0 && status != 1) {
            throw new BusinessException("状态值必须为 0 或 1");
        }
        
        category.setStatus(status);
        category.setUpdatedAt(LocalDateTime.now());
        updateById(category);
        
        return true;
    }

    @Override
    public int countMaterials(Integer categoryId) {
        return materialMapper.countByCategory(categoryId);
    }
}
