package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.PetTypeDTO;
import com.petshop.entity.PetType;
import com.petshop.service.PetTypeService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/pet-types")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPetTypeController {
    
    @Autowired
    private PetTypeService petTypeService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<PetTypeDTO>>> getAllPetTypes() {
        List<PetType> petTypes = petTypeService.findAll();
        List<PetTypeDTO> dtos = petTypes.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(dtos));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<PetTypeDTO>> createPetType(@RequestBody PetType petType) {
        if (petType.getName() == null || petType.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "宠物类型名称不能为空"));
        }
        
        PetType created = petTypeService.create(petType);
        PetTypeDTO dto = convertToDTO(created);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("宠物类型创建成功", dto));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PetTypeDTO>> updatePetType(
            @PathVariable Integer id,
            @RequestBody PetType petType) {
        PetType existing = petTypeService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "宠物类型不存在"));
        }
        
        if (petType.getName() != null) {
            existing.setName(petType.getName());
        }
        if (petType.getCode() != null) {
            existing.setCode(petType.getCode());
        }
        if (petType.getIcon() != null) {
            existing.setIcon(petType.getIcon());
        }
        if (petType.getSpecialRequirements() != null) {
            existing.setSpecialRequirements(petType.getSpecialRequirements());
        }
        if (petType.getSortOrder() != null) {
            existing.setSortOrder(petType.getSortOrder());
        }
        if (petType.getEnabled() != null) {
            existing.setEnabled(petType.getEnabled());
        }
        
        PetType updated = petTypeService.update(existing);
        PetTypeDTO dto = convertToDTO(updated);
        return ResponseEntity.ok(ApiResponse.success("宠物类型更新成功", dto));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePetType(@PathVariable Integer id) {
        PetType existing = petTypeService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "宠物类型不存在"));
        }
        
        petTypeService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("宠物类型删除成功", null));
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<PetTypeDTO>> togglePetType(@PathVariable Integer id) {
        PetType existing = petTypeService.findById(id);
        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "宠物类型不存在"));
        }
        
        PetType updated = petTypeService.toggleStatus(id);
        PetTypeDTO dto = convertToDTO(updated);
        return ResponseEntity.ok(ApiResponse.success("宠物类型状态更新成功", dto));
    }
    
    private PetTypeDTO convertToDTO(PetType petType) {
        PetTypeDTO dto = new PetTypeDTO();
        BeanUtils.copyProperties(petType, dto);
        return dto;
    }
}
