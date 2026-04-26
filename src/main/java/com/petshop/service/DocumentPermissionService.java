package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.DocumentPermission;
import com.petshop.mapper.DocumentPermissionMapper;
import com.petshop.util.PermissionUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

/**
 * 资料权限服务
 */
@Service
public class DocumentPermissionService {
    
    @Autowired
    private DocumentPermissionMapper documentPermissionMapper;
    
    @Autowired
    private PermissionUtil permissionUtil;
    
    /**
     * 检查用户是否有权限访问指定资料
     */
    public boolean hasAccess(Integer documentId, String documentType, Integer userId) {
        DocumentPermission permission = documentPermissionMapper.selectOne(
            new LambdaQueryWrapper<DocumentPermission>()
                .eq(DocumentPermission::getDocumentId, documentId)
                .eq(DocumentPermission::getDocumentType, documentType)
        );
        
        if (permission == null) {
            // 没有权限记录，默认不允许访问
            return false;
        }
        
        String permissionType = permission.getPermissionType();
        
        // 公开资料：所有人都可访问
        if ("public".equals(permissionType)) {
            return true;
        }
        
        // 私密资料：只有上传人可访问
        if ("private".equals(permissionType)) {
            return permission.getCreatorId().equals(userId);
        }
        
        // 指定人员：只有指定人员可访问
        if ("assigned".equals(permissionType)) {
            String authorizedUserIds = permission.getAuthorizedUserIds();
            if (authorizedUserIds == null || authorizedUserIds.isEmpty()) {
                return false;
            }
            
            return Arrays.stream(authorizedUserIds.split(","))
                    .map(String::trim)
                    .map(Integer::valueOf)
                    .anyMatch(id -> id.equals(userId));
        }
        
        return false;
    }
    
    /**
     * 检查当前用户是否有权限访问指定资料
     */
    public boolean hasAccess(Integer documentId, String documentType) {
        Integer userId = permissionUtil.getCurrentUser().getUserId();
        return hasAccess(documentId, documentType, userId);
    }
    
    /**
     * 设置资料权限
     */
    @Transactional
    public void setPermission(Integer documentId, String documentType, 
                             String permissionType, List<Integer> authorizedUserIds) {
        DocumentPermission permission = documentPermissionMapper.selectOne(
            new LambdaQueryWrapper<DocumentPermission>()
                .eq(DocumentPermission::getDocumentId, documentId)
                .eq(DocumentPermission::getDocumentType, documentType)
        );
        
        if (permission == null) {
            permission = new DocumentPermission();
            permission.setDocumentId(documentId);
            permission.setDocumentType(documentType);
            permission.setMerchantId(permissionUtil.getCurrentMerchantId());
            permission.setCreatorId(permissionUtil.getCurrentUser().getUserId());
        }
        
        permission.setPermissionType(permissionType);
        
        if ("assigned".equals(permissionType) && authorizedUserIds != null) {
            permission.setAuthorizedUserIds(String.join(",", 
                authorizedUserIds.stream().map(String::valueOf).toArray(String[]::new)));
        } else {
            permission.setAuthorizedUserIds(null);
        }
        
        if (permission.getId() == null) {
            documentPermissionMapper.insert(permission);
        } else {
            documentPermissionMapper.updateById(permission);
        }
    }
    
    /**
     * 获取资料的权限设置
     */
    public DocumentPermission getPermission(Integer documentId, String documentType) {
        return documentPermissionMapper.selectOne(
            new LambdaQueryWrapper<DocumentPermission>()
                .eq(DocumentPermission::getDocumentId, documentId)
                .eq(DocumentPermission::getDocumentType, documentType)
        );
    }
    
    /**
     * 删除资料权限
     */
    @Transactional
    public void deletePermission(Integer documentId, String documentType) {
        documentPermissionMapper.delete(
            new LambdaQueryWrapper<DocumentPermission>()
                .eq(DocumentPermission::getDocumentId, documentId)
                .eq(DocumentPermission::getDocumentType, documentType)
        );
    }
}
