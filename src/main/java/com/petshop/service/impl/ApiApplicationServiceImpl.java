package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.ApiApplication;
import com.petshop.mapper.ApiApplicationMapper;
import com.petshop.service.ApiApplicationService;
import org.springframework.stereotype.Service;

@Service
public class ApiApplicationServiceImpl extends ServiceImpl<ApiApplicationMapper, ApiApplication> implements ApiApplicationService {
}
