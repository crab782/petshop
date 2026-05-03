package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.category.CreateServiceCategoryDTO;
import com.petshop.dto.category.UpdateServiceCategoryDTO;
import com.petshop.dto.category.ImportServiceCategoryDTO;
import com.petshop.dto.category.ServiceCategoryDTO;
import com.petshop.entity.ServiceCategory;
import com.petshop.mapper.category.ServiceCategoryMapper;
import com.petshop.service.ServiceCategoryService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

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

    @Override
    @Transactional
    public ServiceCategoryDTO createCategory(CreateServiceCategoryDTO dto) {
        ServiceCategory existing = serviceCategoryMapper.selectOne(new LambdaQueryWrapper<ServiceCategory>()
                .eq(ServiceCategory::getName, dto.getName()));
        if (existing != null) {
            throw new RuntimeException("服务类目名称已存在");
        }

        ServiceCategory category = new ServiceCategory();
        BeanUtils.copyProperties(dto, category);
        
        if (dto.getParentId() == null || dto.getParentId() == 0) {
            category.setLevel(1);
            category.setParentId(0);
        } else {
            ServiceCategory parent = serviceCategoryMapper.selectById(dto.getParentId());
            if (parent == null) {
                throw new RuntimeException("父类目不存在");
            }
            category.setLevel(parent.getLevel() + 1);
            if (parent.getIsLeaf() == 1) {
                parent.setIsLeaf(0);
                serviceCategoryMapper.updateById(parent);
            }
        }
        
        category.setStatus("enabled");
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(LocalDateTime.now());
        
        serviceCategoryMapper.insert(category);
        
        return convertToDTO(category);
    }

    @Override
    @Transactional
    public ServiceCategoryDTO updateCategory(Integer id, UpdateServiceCategoryDTO dto) {
        ServiceCategory existingCategory = serviceCategoryMapper.selectById(id);
        if (existingCategory == null) {
            throw new RuntimeException("服务类目不存在");
        }

        if (!existingCategory.getName().equals(dto.getName())) {
            ServiceCategory duplicate = serviceCategoryMapper.selectOne(new LambdaQueryWrapper<ServiceCategory>()
                    .eq(ServiceCategory::getName, dto.getName()));
            if (duplicate != null && !duplicate.getId().equals(id)) {
                throw new RuntimeException("服务类目名称已存在");
            }
        }

        BeanUtils.copyProperties(dto, existingCategory);
        existingCategory.setUpdatedAt(LocalDateTime.now());

        serviceCategoryMapper.updateById(existingCategory);
        return convertToDTO(existingCategory);
    }

    @Override
    @Transactional
    public void deleteCategory(Integer id) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("服务类目不存在");
        }

        List<ServiceCategory> children = serviceCategoryMapper.selectByParentId(id);
        if (!children.isEmpty()) {
            throw new RuntimeException("该类目下存在子类目，无法删除");
        }

        int serviceCount = countServicesByCategory(id);
        if (serviceCount > 0) {
            throw new RuntimeException("该类目下存在关联服务，无法删除");
        }

        serviceCategoryMapper.deleteById(id);
    }

    @Override
    public List<ServiceCategoryDTO> getChildren(Integer parentId, boolean lazy) {
        List<ServiceCategory> categories = serviceCategoryMapper.selectByParentId(parentId);
        List<ServiceCategoryDTO> dtos = new ArrayList<>();
        
        for (ServiceCategory category : categories) {
            ServiceCategoryDTO dto = convertToDTO(category);
            if (!lazy) {
                dto.setChildren(getChildren(category.getId(), lazy));
            } else {
                Long childrenCountLong = serviceCategoryMapper.selectCount(new LambdaQueryWrapper<ServiceCategory>()
                        .eq(ServiceCategory::getParentId, category.getId()));
                int childrenCount = childrenCountLong.intValue();
                dto.setChildrenCount(childrenCount);
            }
            dtos.add(dto);
        }
        
        return dtos;
    }

    @Override
    public List<ServiceCategoryDTO> getTree() {
        return buildCategoryTreeDTO(0);
    }

    private List<ServiceCategoryDTO> buildCategoryTreeDTO(Integer parentId) {
        List<ServiceCategory> children = serviceCategoryMapper.selectByParentId(parentId);
        List<ServiceCategoryDTO> dtos = new ArrayList<>();
        
        for (ServiceCategory category : children) {
            ServiceCategoryDTO dto = convertToDTO(category);
            dto.setChildren(buildCategoryTreeDTO(category.getId()));
            dtos.add(dto);
        }
        
        return dtos;
    }

    @Override
    @Transactional
    public void updateSort(Integer id, Integer sortOrder) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("服务类目不存在");
        }
        
        category.setSortOrder(sortOrder);
        category.setUpdatedAt(LocalDateTime.now());
        serviceCategoryMapper.updateById(category);
    }

    @Override
    @Transactional
    public void moveCategory(Integer id, Integer parentId, Integer sortOrder) {
        ServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category == null) {
            throw new RuntimeException("服务类目不存在");
        }

        if (parentId != null && !parentId.equals(category.getParentId())) {
            if (parentId != 0) {
                ServiceCategory parent = serviceCategoryMapper.selectById(parentId);
                if (parent == null) {
                    throw new RuntimeException("目标父类目不存在");
                }
                if (isDescendant(parent.getId(), id)) {
                    throw new RuntimeException("不能将类目移动到其子类目下");
                }
            }
            
            category.setParentId(parentId);
            if (parentId == 0) {
                category.setLevel(1);
            } else {
                ServiceCategory parent = serviceCategoryMapper.selectById(parentId);
                category.setLevel(parent.getLevel() + 1);
            }
        }
        
        if (sortOrder != null) {
            category.setSortOrder(sortOrder);
        }
        
        category.setUpdatedAt(LocalDateTime.now());
        serviceCategoryMapper.updateById(category);
    }

    @Override
    public List<ServiceCategory> getServicesByCategory(Integer categoryId) {
        return serviceCategoryMapper.selectByDepartmentId(categoryId);
    }

    @Override
    @Transactional
    public int importCategories(List<ImportServiceCategoryDTO> categories) {
        int count = 0;
        for (ImportServiceCategoryDTO dto : categories) {
            try {
                ServiceCategory parent = null;
                if (dto.getParentName() != null && !dto.getParentName().isEmpty()) {
                    parent = serviceCategoryMapper.selectOne(new LambdaQueryWrapper<ServiceCategory>()
                            .eq(ServiceCategory::getName, dto.getParentName()));
                }
                
                ServiceCategory existing = serviceCategoryMapper.selectOne(new LambdaQueryWrapper<ServiceCategory>()
                        .eq(ServiceCategory::getName, dto.getName())
                        .eq(ServiceCategory::getParentId, parent != null ? parent.getId() : 0));
                
                if (existing == null) {
                    ServiceCategory category = new ServiceCategory();
                    category.setName(dto.getName());
                    category.setDescription(dto.getDescription());
                    category.setIcon(dto.getIcon());
                    category.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
                    category.setLevel(dto.getLevel() != null ? dto.getLevel() : (parent != null ? parent.getLevel() + 1 : 1));
                    category.setParentId(parent != null ? parent.getId() : 0);
                    category.setIsLeaf(0);
                    category.setStatus("enabled");
                    category.setCreatedAt(LocalDateTime.now());
                    category.setUpdatedAt(LocalDateTime.now());
                    
                    serviceCategoryMapper.insert(category);
                    count++;
                }
            } catch (Exception e) {
                throw new RuntimeException("导入类目失败：" + dto.getName() + ", 原因：" + e.getMessage());
            }
        }
        return count;
    }

    @Override
    public List<Map<String, Object>> exportCategories() {
        List<ServiceCategory> categories = serviceCategoryMapper.selectList(
                new LambdaQueryWrapper<ServiceCategory>().orderByAsc(ServiceCategory::getSortOrder));
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (ServiceCategory category : categories) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", category.getId());
            map.put("name", category.getName());
            map.put("level", category.getLevel());
            map.put("parentId", category.getParentId());
            map.put("description", category.getDescription());
            map.put("icon", category.getIcon());
            map.put("sortOrder", category.getSortOrder());
            map.put("status", category.getStatus());
            map.put("isLeaf", category.getIsLeaf());
            map.put("createdAt", category.getCreatedAt());
            map.put("updatedAt", category.getUpdatedAt());
            
            int serviceCount = countServicesByCategory(category.getId());
            map.put("serviceCount", serviceCount);
            
            result.add(map);
        }
        
        return result;
    }

    private ServiceCategoryDTO convertToDTO(ServiceCategory category) {
        ServiceCategoryDTO dto = new ServiceCategoryDTO();
        BeanUtils.copyProperties(category, dto);
        
        int serviceCount = countServicesByCategory(category.getId());
        dto.setServiceCount(serviceCount);
        
        long childrenCount = serviceCategoryMapper.selectCount(new LambdaQueryWrapper<ServiceCategory>()
                .eq(ServiceCategory::getParentId, category.getId()));
        dto.setChildrenCount((int) childrenCount);
        
        return dto;
    }

    private int countServicesByCategory(Integer categoryId) {
        // TODO: 实际项目中需要查询 service 表中关联该类目的服务数量
        // 这里暂时返回 0
        return 0;
    }

    private boolean isDescendant(Integer ancestorId, Integer descendantId) {
        if (ancestorId.equals(descendantId)) {
            return true;
        }
        
        ServiceCategory category = serviceCategoryMapper.selectById(descendantId);
        if (category == null || category.getParentId() == 0) {
            return false;
        }
        
        return isDescendant(ancestorId, category.getParentId());
    }
}
