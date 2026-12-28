package com.petshop.service;

import com.petshop.dto.CategoryDTO;
import com.petshop.entity.Category;
import com.petshop.mapper.AdminCategoryMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AdminCategoryService {
    
    @Autowired
    private AdminCategoryMapper adminCategoryMapper;
    
    public List<Category> getAllCategories(Boolean enabled, Integer level, Integer parentId) {
        LambdaQueryWrapper<Category> wrapper = new LambdaQueryWrapper<>();
        
        if (enabled != null) {
            wrapper.eq(Category::getEnabled, enabled);
        }
        if (level != null) {
            wrapper.eq(Category::getLevel, level);
        }
        if (parentId != null) {
            wrapper.eq(Category::getParentId, parentId);
        }
        
        wrapper.orderByAsc(Category::getSortOrder);
        return adminCategoryMapper.selectList(wrapper);
    }
    
    public List<CategoryDTO> getCategoryTree(Boolean enabled) {
        LambdaQueryWrapper<Category> wrapper = new LambdaQueryWrapper<>();
        if (enabled != null) {
            wrapper.eq(Category::getEnabled, enabled);
        }
        wrapper.orderByAsc(Category::getSortOrder);
        
        List<Category> allCategories = adminCategoryMapper.selectList(wrapper);
        return buildCategoryTree(allCategories, null);
    }
    
    private List<CategoryDTO> buildCategoryTree(List<Category> allCategories, Integer parentId) {
        List<CategoryDTO> tree = new ArrayList<>();
        
        for (Category category : allCategories) {
            boolean matchesParent = (category.getParentId() == null && parentId == null) || 
                (category.getParentId() != null && category.getParentId().equals(parentId));
            
            if (matchesParent) {
                CategoryDTO dto = convertToDTO(category);
                List<CategoryDTO> children = buildCategoryTree(allCategories, category.getId());
                if (!children.isEmpty()) {
                    dto.setChildren(children);
                }
                tree.add(dto);
            }
        }
        
        return tree;
    }
    
    private CategoryDTO convertToDTO(Category category) {
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setParentId(category.getParentId());
        dto.setLevel(category.getLevel());
        dto.setName(category.getName());
        dto.setCode(category.getCode());
        dto.setIcon(category.getIcon());
        dto.setDescription(category.getDescription());
        dto.setSortOrder(category.getSortOrder());
        dto.setEnabled(category.getEnabled());
        dto.setSpecialRules(category.getSpecialRules());
        dto.setMetadata(category.getMetadata());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        return dto;
    }
    
    @Transactional
    public Category createCategory(Category category) {
        if (category.getCode() != null && !category.getCode().trim().isEmpty()) {
            Category existing = adminCategoryMapper.selectOne(
                new LambdaQueryWrapper<Category>().eq(Category::getCode, category.getCode()));
            if (existing != null) {
                throw new RuntimeException("分类代码已存在");
            }
        }
        
        // 平台端创建的分类没有商家归属，使用 0 表示平台级分类；数据库列为 NOT NULL 且无默认值
        if (category.getMerchantId() == null) {
            category.setMerchantId(0);
        }
        if (category.getSort() == null) {
            category.setSort(0);
        }
        if (category.getProductCount() == null) {
            category.setProductCount(0);
        }
        if (category.getStatus() == null) {
            category.setStatus("enabled");
        }
        if (category.getCreatedAt() == null) {
            category.setCreatedAt(LocalDateTime.now());
        }
        if (category.getUpdatedAt() == null) {
            category.setUpdatedAt(LocalDateTime.now());
        }
        adminCategoryMapper.insert(category);
        return category;
    }
    
    @Transactional
    public Category updateCategory(Integer id, Category category) {
        Category existing = adminCategoryMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("分类不存在");
        }
        
        if (category.getCode() != null && !category.getCode().equals(existing.getCode())) {
            Category duplicate = adminCategoryMapper.selectOne(
                new LambdaQueryWrapper<Category>().eq(Category::getCode, category.getCode()));
            if (duplicate != null) {
                throw new RuntimeException("分类代码已存在");
            }
        }
        
        category.setId(id);
        category.setUpdatedAt(LocalDateTime.now());
        adminCategoryMapper.updateById(category);
        return category;
    }
    
    @Transactional
    public void deleteCategory(Integer id) {
        Category category = adminCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("分类不存在");
        }
        
        List<Category> children = adminCategoryMapper.selectList(
            new LambdaQueryWrapper<Category>().eq(Category::getParentId, id));
        if (!children.isEmpty()) {
            throw new RuntimeException("该分类下存在子分类，无法删除");
        }
        
        adminCategoryMapper.deleteById(id);
    }
    
    @Transactional
    public void updateSortOrder(Integer id, Integer sortOrder) {
        Category category = adminCategoryMapper.selectById(id);
        if (category != null) {
            category.setSortOrder(sortOrder);
            category.setUpdatedAt(LocalDateTime.now());
            adminCategoryMapper.updateById(category);
        }
    }
    
    @Transactional
    public CategoryDTO toggleCategory(Integer id) {
        Category category = adminCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("分类不存在");
        }
        
        boolean newStatus = !Boolean.TRUE.equals(category.getEnabled());
        category.setEnabled(newStatus);
        category.setUpdatedAt(LocalDateTime.now());
        adminCategoryMapper.updateById(category);
        
        return convertToDTO(category);
    }
    
    @Transactional
    public CategoryDTO updateSpecialRules(Integer id, String rules) {
        Category category = adminCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("分类不存在");
        }
        
        category.setSpecialRules(rules);
        category.setUpdatedAt(LocalDateTime.now());
        adminCategoryMapper.updateById(category);
        
        return convertToDTO(category);
    }
    
    public Category findById(Integer id) {
        return adminCategoryMapper.selectById(id);
    }
}
