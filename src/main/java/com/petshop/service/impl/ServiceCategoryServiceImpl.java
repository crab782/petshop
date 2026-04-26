package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.ServiceCategory;
import com.petshop.mapper.ServiceCategoryMapper;
import com.petshop.service.ServiceCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ServiceCategoryServiceImpl implements ServiceCategoryService {

    @Autowired
    private ServiceCategoryMapper serviceCategoryMapper;

    @Override
    @Transactional
    public ServiceCategory create(ServiceCategory serviceCategory) {
        ServiceCategory existing = serviceCategoryMapper.selectOne(new LambdaQueryWrapper<ServiceCategory>()
                .eq(ServiceCategory::getName, serviceCategory.getName()));
        if (existing != null) {
            throw new RuntimeException("服务分类名称已存在");
        }
        serviceCategory.setCreatedAt(LocalDateTime.now());
        serviceCategory.setUpdatedAt(LocalDateTime.now());
        if (serviceCategory.getStatus() == null) {
            serviceCategory.setStatus("enabled");
        }
        if (serviceCategory.getSortOrder() == null) {
            serviceCategory.setSortOrder(0);
        }
        if (serviceCategory.getParentId() == null) {
            serviceCategory.setParentId(0);
        }
        serviceCategoryMapper.insert(serviceCategory);
        return serviceCategory;
    }

    @Override
    @Transactional
    public ServiceCategory update(ServiceCategory serviceCategory) {
        ServiceCategory existingCategory = serviceCategoryMapper.selectById(serviceCategory.getId());
        if (existingCategory == null) {
            throw new RuntimeException("服务分类不存在");
        }
        
        if (!existingCategory.getName().equals(serviceCategory.getName())) {
            ServiceCategory duplicate = serviceCategoryMapper.selectOne(new LambdaQueryWrapper<ServiceCategory>()
                    .eq(ServiceCategory::getName, serviceCategory.getName()));
            if (duplicate != null) {
                throw new RuntimeException("服务分类名称已存在");
            }
        }
        
        existingCategory.setName(serviceCategory.getName());
        existingCategory.setIcon(serviceCategory.getIcon());
        existingCategory.setParentId(serviceCategory.getParentId());
        existingCategory.setSortOrder(serviceCategory.getSortOrder());
        existingCategory.setUpdatedAt(LocalDateTime.now());
        
        serviceCategoryMapper.updateById(existingCategory);
        return existingCategory;
    }

    @Override
    public ServiceCategory findById(Integer id) {
        return serviceCategoryMapper.selectById(id);
    }

    @Override
    public List<ServiceCategory> findAll() {
        return serviceCategoryMapper.selectList(new LambdaQueryWrapper<ServiceCategory>()
                .orderByAsc(ServiceCategory::getSortOrder));
    }

    @Override
    public List<ServiceCategory> findRootCategories() {
        List<ServiceCategory> rootCategories = serviceCategoryMapper.selectRootCategories();
        for (ServiceCategory category : rootCategories) {
            List<ServiceCategory> children = serviceCategoryMapper.selectByParentId(category.getId());
            category.setChildren(children);
        }
        return rootCategories;
    }

    @Override
    public List<ServiceCategory> findByParentId(Integer parentId) {
        return serviceCategoryMapper.selectByParentId(parentId);
    }

    @Override
    public List<ServiceCategory> findTree() {
        return buildCategoryTree(0);
    }

    private List<ServiceCategory> buildCategoryTree(Integer parentId) {
        List<ServiceCategory> children = serviceCategoryMapper.selectByParentId(parentId);
        for (ServiceCategory category : children) {
            List<ServiceCategory> subChildren = buildCategoryTree(category.getId());
            category.setChildren(subChildren);
        }
        return children;
    }

    @Override
    public List<ServiceCategory> findByDepartmentId(Integer departmentId) {
        return serviceCategoryMapper.selectByDepartmentId(departmentId);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("服务分类不存在");
        }
        List<ServiceCategory> children = serviceCategoryMapper.selectByParentId(id);
        if (!children.isEmpty()) {
            throw new RuntimeException("该分类下存在子分类，无法删除");
        }
        serviceCategoryMapper.deleteById(id);
    }

    @Override
    @Transactional
    public ServiceCategory toggleStatus(Integer id) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("服务分类不存在");
        }
        String newStatus = "enabled".equals(category.getStatus()) ? "disabled" : "enabled";
        category.setStatus(newStatus);
        category.setUpdatedAt(LocalDateTime.now());
        serviceCategoryMapper.updateById(category);
        return category;
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            ServiceCategory category = serviceCategoryMapper.selectById(id);
            if (category == null) {
                throw new RuntimeException("服务分类 ID " + id + " 不存在");
            }
            List<ServiceCategory> children = serviceCategoryMapper.selectByParentId(id);
            if (!children.isEmpty()) {
                throw new RuntimeException("服务分类 " + category.getName() + " 下存在子分类，无法删除");
            }
        }
        for (Integer id : ids) {
            serviceCategoryMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public int batchEnable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            ServiceCategory category = serviceCategoryMapper.selectById(id);
            if (category != null) {
                category.setStatus("enabled");
                category.setUpdatedAt(LocalDateTime.now());
                serviceCategoryMapper.updateById(category);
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
            ServiceCategory category = serviceCategoryMapper.selectById(id);
            if (category != null) {
                category.setStatus("disabled");
                category.setUpdatedAt(LocalDateTime.now());
                serviceCategoryMapper.updateById(category);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public ServiceCategory enable(Integer id) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category != null) {
            category.setStatus("enabled");
            category.setUpdatedAt(LocalDateTime.now());
            serviceCategoryMapper.updateById(category);
        }
        return category;
    }

    @Override
    @Transactional
    public ServiceCategory disable(Integer id) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category != null) {
            category.setStatus("disabled");
            category.setUpdatedAt(LocalDateTime.now());
            serviceCategoryMapper.updateById(category);
        }
        return category;
    }

    @Override
    public long countByStatus(String status) {
        return serviceCategoryMapper.selectCount(new LambdaQueryWrapper<ServiceCategory>()
                .eq(ServiceCategory::getStatus, status));
    }

    @Override
    public List<ServiceCategory> findByStatus(String status) {
        return serviceCategoryMapper.selectList(new LambdaQueryWrapper<ServiceCategory>()
                .eq(ServiceCategory::getStatus, status)
                .orderByAsc(ServiceCategory::getSortOrder));
    }
}
