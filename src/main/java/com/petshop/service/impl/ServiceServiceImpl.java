package com.petshop.service.impl;

import com.petshop.service.ServiceService;

import com.petshop.dto.CategoryDTO;
import com.petshop.dto.PetServiceDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ServiceServiceImpl implements ServiceService {

    @Override
    public Page<PetServiceDTO> getServiceList(Pageable pageable, Long categoryId, String keyword) {
        return null;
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
        // TODO
    }

    @Override
    public void updateServiceStatus(Long id, String status) {
        // TODO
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