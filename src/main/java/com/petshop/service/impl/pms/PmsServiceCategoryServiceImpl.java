package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.pms.PmsServiceCategory;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceCategoryMapper;
import com.petshop.service.pms.PmsServiceCategoryService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 服务分类服务实现类
 */
@Slf4j
@Service
public class PmsServiceCategoryServiceImpl implements PmsServiceCategoryService {

    @Resource
    private PmsServiceCategoryMapper serviceCategoryMapper;

    @Override
    public List<PmsServiceCategory> getTreeList() {
        List<PmsServiceCategory> allCategories = serviceCategoryMapper.selectList(
            new LambdaQueryWrapper<PmsServiceCategory>().orderByAsc(PmsServiceCategory::getSort)
        );
        
        List<PmsServiceCategory> rootCategories = allCategories.stream()
            .filter(c -> c.getParentId() == null || c.getParentId() == 0)
            .collect(Collectors.toList());
        
        for (PmsServiceCategory root : rootCategories) {
            List<PmsServiceCategory> children = findChildren(root.getId(), allCategories);
            root.setChildren(children);
        }
        
        return rootCategories;
    }

    @Override
    public List<PmsServiceCategory> getFirstLevelCategories() {
        LambdaQueryWrapper<PmsServiceCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.and(w -> w.isNull(PmsServiceCategory::getParentId)
                       .or().eq(PmsServiceCategory::getParentId, 0))
               .eq(PmsServiceCategory::getStatus, 1)
               .orderByAsc(PmsServiceCategory::getSort);
        return serviceCategoryMapper.selectList(wrapper);
    }

    @Override
    public List<PmsServiceCategory> getChildren(Integer parentId) {
        LambdaQueryWrapper<PmsServiceCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceCategory::getParentId, parentId)
               .eq(PmsServiceCategory::getStatus, 1)
               .orderByAsc(PmsServiceCategory::getSort);
        return serviceCategoryMapper.selectList(wrapper);
    }

    @Override
    public PmsServiceCategory getById(Integer id) {
        PmsServiceCategory category = serviceCategoryMapper.selectById(id);
        if (category == null) {
            throw new ResourceNotFoundException("分类不存在");
        }
        return category;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceCategory create(PmsServiceCategory category) {
        if (category.getParentId() != null && category.getParentId() != 0) {
            PmsServiceCategory parent = getById(category.getParentId());
            category.setLevel(parent.getLevel() + 1);
        } else {
            category.setLevel(1);
            category.setParentId(0);
        }
        
        category.setCreatedAt(LocalDateTime.now());
        category.setStatus(category.getStatus() != null ? category.getStatus() : 1);
        category.setSort(category.getSort() != null ? category.getSort() : 0);
        
        serviceCategoryMapper.insert(category);
        log.info("创建服务分类，categoryName: {}, level: {}", category.getName(), category.getLevel());
        return category;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceCategory update(PmsServiceCategory category) {
        PmsServiceCategory existCategory = getById(category.getId());
        
        if (category.getName() != null) {
            existCategory.setName(category.getName());
        }
        if (category.getCode() != null) {
            existCategory.setCode(category.getCode());
        }
        if (category.getIcon() != null) {
            existCategory.setIcon(category.getIcon());
        }
        if (category.getDescription() != null) {
            existCategory.setDescription(category.getDescription());
        }
        if (category.getSort() != null) {
            existCategory.setSort(category.getSort());
        }
        if (category.getStatus() != null) {
            existCategory.setStatus(category.getStatus());
        }
        
        existCategory.setUpdatedAt(LocalDateTime.now());
        serviceCategoryMapper.updateById(existCategory);
        log.info("更新服务分类，categoryId: {}", category.getId());
        return existCategory;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        PmsServiceCategory category = getById(id);
        
        LambdaQueryWrapper<PmsServiceCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceCategory::getParentId, id);
        Long count = serviceCategoryMapper.selectCount(wrapper);
        
        if (count > 0) {
            throw new BadRequestException("该分类下存在子分类，无法删除");
        }
        
        serviceCategoryMapper.deleteById(id);
        log.info("删除服务分类，categoryId: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchUpdateStatus(List<Integer> ids, Integer status) {
        for (Integer id : ids) {
            PmsServiceCategory category = getById(id);
            category.setStatus(status);
            category.setUpdatedAt(LocalDateTime.now());
            serviceCategoryMapper.updateById(category);
        }
        log.info("批量更新分类状态，ids: {}, status: {}", ids, status);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateSort(Integer id, Integer sort) {
        PmsServiceCategory category = getById(id);
        category.setSort(sort);
        category.setUpdatedAt(LocalDateTime.now());
        serviceCategoryMapper.updateById(category);
        log.info("更新分类排序，categoryId: {}, sort: {}", id, sort);
    }

    private List<PmsServiceCategory> findChildren(Integer parentId, List<PmsServiceCategory> allCategories) {
        List<PmsServiceCategory> children = allCategories.stream()
            .filter(c -> parentId.equals(c.getParentId()))
            .collect(Collectors.toList());
        
        for (PmsServiceCategory child : children) {
            List<PmsServiceCategory> subChildren = findChildren(child.getId(), allCategories);
            child.setChildren(subChildren);
        }
        
        children.sort(Comparator.comparingInt(PmsServiceCategory::getSort));
        return children;
    }
}
