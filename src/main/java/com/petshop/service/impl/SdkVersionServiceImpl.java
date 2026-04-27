package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.SdkVersion;
import com.petshop.mapper.SdkVersionMapper;
import com.petshop.service.SdkVersionService;
import org.springframework.stereotype.Service;

@Service
public class SdkVersionServiceImpl extends ServiceImpl<SdkVersionMapper, SdkVersion> implements SdkVersionService {
}
