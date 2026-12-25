package com.petshop.service.impl;

import com.petshop.service.ApiPermissionService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.ApiPermission;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service("apiPermissionServiceImpl_com_petshop_service_impl")
public class ApiPermissionServiceImpl extends ServiceImpl<BaseMapper<ApiPermission>, ApiPermission> implements ApiPermissionService {

    public ApiPermissionServiceImpl() { super(); }

}