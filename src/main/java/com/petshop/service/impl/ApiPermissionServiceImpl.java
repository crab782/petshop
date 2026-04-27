package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.ApiPermission;
import com.petshop.mapper.ApiPermissionMapper;
import com.petshop.service.ApiPermissionService;
import org.springframework.stereotype.Service;

@Service
public class ApiPermissionServiceImpl extends ServiceImpl<ApiPermissionMapper, ApiPermission> implements ApiPermissionService {
}
