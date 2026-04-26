package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaMaterialDTO;
import com.petshop.entity.OaMaterial;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface OaMaterialService extends IService<OaMaterial> {
    
    Long uploadMaterial(MultipartFile file, String title, String description, String permission, Long merchantId, Long userId);
    
    boolean downloadMaterial(Long materialId, Long userId);
    
    boolean updatePermission(Long materialId, String permission, Long userId);
    
    boolean deleteMaterial(Long materialId, Long userId);
    
    List<OaMaterialDTO> getMyMaterials(Long merchantId, Long userId);
    
    List<OaMaterialDTO> searchMaterials(Long merchantId, Long userId, String keyword);
    
    OaMaterialDTO getMaterialDetail(Long materialId, Long userId);
    
    int getMaterialCount(Long merchantId, Long userId);
}
