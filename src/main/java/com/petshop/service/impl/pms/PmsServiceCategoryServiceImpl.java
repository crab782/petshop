package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsServiceCategory;
import com.petshop.service.impl.pms.PmsServiceCategoryServiceImpl;


import com.petshop.dto.pms.ServiceCategoryRequest;
import com.petshop.service.pms.PmsServiceCategoryService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class PmsServiceCategoryServiceImpl implements PmsServiceCategoryService {

    @Override
    public Page<PmsServiceCategory> listCategories(Integer parentId, Integer status, String keyword, Pageable pageable) {
        return new Page<>();
    }

    @Override
    public List<PmsServiceCategory> getTreeStructure(Integer parentId) {
        return List.of();
    }

    @Override
    public PmsServiceCategory getById(Integer id) {
        return null;
    }

    @Override
    public PmsServiceCategory create(ServiceCategoryRequest request) {
        return null;
    }

    @Override
    public PmsServiceCategory update(Integer id, ServiceCategoryRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public void updateStatus(Integer id, Integer status) {
        // TODO: implement
    }

    @Override
    public void updateSort(Integer id, Integer sort) {
        // TODO: implement
    }

    @Override
    public List<PmsServiceCategory> listEnabledCategories() {
        return List.of();
    }
}
