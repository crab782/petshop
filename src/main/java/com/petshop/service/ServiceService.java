package com.petshop.service;

import com.petshop.dto.CategoryDTO;
import com.petshop.dto.PetServiceDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ServiceService {

    Page<PetServiceDTO> getServiceList(Pageable pageable, Long categoryId, String keyword);

    PetServiceDTO getServiceById(Long id);

    List<PetServiceDTO> getServicesByCategory(Long categoryId);

    List<PetServiceDTO> getHotServices(int limit);

    PetServiceDTO createService(PetServiceDTO serviceDTO);

    PetServiceDTO updateService(Long id, PetServiceDTO serviceDTO);

    void deleteService(Long id);

    void updateServiceStatus(Long id, String status);

    List<CategoryDTO> getServiceCategories();

    List<PetServiceDTO> getRecommendServices();
}
