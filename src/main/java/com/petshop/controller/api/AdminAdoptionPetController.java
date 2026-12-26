package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;
import com.petshop.service.AdoptionPetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/adoption-pets")
@PreAuthorize("hasAnyAuthority('ROLE_admin', 'ROLE_ADMIN')")
public class AdminAdoptionPetController {

    @Autowired
    private AdoptionPetService adoptionPetService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AdoptionPet>>> getPets(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        PageResponse<AdoptionPet> pets = adoptionPetService.getPets(
                keyword, type, gender, minAge, maxAge, status, page, pageSize);
        return ResponseEntity.ok(ApiResponse.success(pets));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AdoptionPet>> getPet(@PathVariable Integer id) {
        AdoptionPet pet = adoptionPetService.getPetById(id);
        if (pet == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.notFound("领养宠物不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(pet));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<AdoptionPet>> createPet(@RequestBody AdoptionPet pet) {
        try {
            AdoptionPet created = adoptionPetService.createPet(pet);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("领养宠物创建成功", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.badRequest(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AdoptionPet>> updatePet(
            @PathVariable Integer id,
            @RequestBody AdoptionPet pet) {
        try {
            AdoptionPet updated = adoptionPetService.updatePet(id, pet);
            if (updated == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.notFound("领养宠物不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("领养宠物更新成功", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.badRequest(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deletePet(@PathVariable Integer id) {
        if (!adoptionPetService.deletePet(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.notFound("领养宠物不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("领养宠物删除成功", null));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<AdoptionPet>> updatePetStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        try {
            AdoptionPet updated = adoptionPetService.updatePetStatus(id, status);
            if (updated == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.notFound("领养宠物不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success("领养宠物状态更新成功", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.badRequest(e.getMessage()));
        }
    }
}
