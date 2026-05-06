package com.petshop.service.impl;

import com.petshop.service.impl.ServiceServiceImpl;


import com.petshop.dto.CategoryDTO;
import com.petshop.dto.PetServiceDTO;
import com.petshop.service.ServiceService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class ServiceServiceImpl implements ServiceService {

    @Override
    public Page<PetServiceDTO> getServiceList(Pageable pageable, Long categoryId, String keyword) {
        return new Page<>();
    }

    @Override
    public PetServiceDTO getServiceById(Long id) {
        return null;
    }

    @Override
    public List<PetServiceDTO> getServicesByCategory(Long categoryId) {
        return List.of();
    }

    @Override
    public List<PetServiceDTO> getHotServices(int limit) {
        return List.of();
    }

    @Override
    public PetServiceDTO createService(PetServiceDTO serviceDTO) {
        return null;
    }

    @Override
    public PetServiceDTO updateService(Long id, PetServiceDTO serviceDTO) {
        return null;
    }

    @Override
    public void deleteService(Long id) {
        // TODO: implement
    }

    @Override
    public void updateServiceStatus(Long id, String status) {
        // TODO: implement
    }

    @Override
    public List<CategoryDTO> getServiceCategories() {
        return List.of();
    }

    @Override
    public List<PetServiceDTO> getRecommendServices() {
        return List.of();
    }
}
