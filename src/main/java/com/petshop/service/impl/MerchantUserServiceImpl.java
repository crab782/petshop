package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MerchantUser;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MerchantUserMapper;
import com.petshop.service.MerchantUserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Pageable;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Pattern;

@Service
@Slf4j
public class MerchantUserServiceImpl implements MerchantUserService {
    
    private static final Pattern PHONE_PATTERN = Pattern.compile("^1[3-9]\\d{9}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\\.[a-zA-Z0-9_-]+)+$");
    
    @Autowired
    private MerchantUserMapper merchantUserMapper;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public MerchantUser registerEmployee(MerchantUser user, String password) {
        log.info("注册商家员工账号：phone={}, email={}", user.getPhone(), user.getEmail());
        
        if (!StringUtils.hasText(user.getPhone())) {
            throw new BadRequestException("手机号不能为空");
        }
        
        if (!PHONE_PATTERN.matcher(user.getPhone()).matches()) {
            throw new BadRequestException("手机号格式不正确");
        }
        
        if (!StringUtils.hasText(user.getEmail())) {
            throw new BadRequestException("邮箱不能为空");
        }
        
        if (!EMAIL_PATTERN.matcher(user.getEmail()).matches()) {
            throw new BadRequestException("邮箱格式不正确");
        }
        
        if (password == null || password.length() < 6) {
            throw new BadRequestException("密码长度至少 6 位");
        }
        
        MerchantUser existingUser = merchantUserMapper.selectByPhone(user.getPhone());
        if (existingUser != null) {
            throw new BadRequestException("手机号已被使用");
        }
        
        existingUser = merchantUserMapper.selectByEmail(user.getEmail());
        if (existingUser != null) {
            throw new BadRequestException("邮箱已被使用");
        }
        
        if (user.getMerchantId() == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(user.getRole() != null ? user.getRole() : "staff");
        user.setStatus(user.getStatus() != null ? user.getStatus() : "active");
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        
        merchantUserMapper.insert(user);
        log.info("商家员工账号注册成功：id={}, phone={}", user.getId(), user.getPhone());
        
        return user;
    }
    
    @Override
    public MerchantUser login(String phone, String password) {
        log.info("商家员工登录：phone={}", phone);
        
        if (!StringUtils.hasText(phone) || !StringUtils.hasText(password)) {
            throw new BadRequestException("手机号和密码不能为空");
        }
        
        MerchantUser user = merchantUserMapper.selectByPhoneWithMerchant(phone);
        if (user == null) {
            log.warn("商家员工账号不存在：phone={}", phone);
            throw new ResourceNotFoundException("账号不存在");
        }
        
        if (!"active".equals(user.getStatus())) {
            log.warn("商家员工账号已禁用：phone={}", phone);
            throw new BadRequestException("账号已被禁用");
        }
        
        if (!passwordEncoder.matches(password, user.getPassword())) {
            log.warn("商家员工登录密码错误：phone={}", phone);
            throw new BadRequestException("密码错误");
        }
        
        log.info("商家员工登录成功：id={}, phone={}", user.getId(), user.getPhone());
        return user;
    }
    
    @Override
    public List<MerchantUser> findByMerchantId(Integer merchantId) {
        log.info("获取商家所有员工：merchantId={}", merchantId);
        if (merchantId == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        return merchantUserMapper.selectByMerchantId(merchantId);
    }
    
    @Override
    public Page<MerchantUser> findByMerchantIdWithPagination(Integer merchantId, Pageable pageable) {
        log.info("分页获取商家员工列表：merchantId={}, page={}, size={}", 
                merchantId, pageable.getPageNumber(), pageable.getPageSize());
        
        if (merchantId == null) {
            throw new BadRequestException("商家 ID 不能为空");
        }
        
        Page<MerchantUser> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<MerchantUser> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantUser::getMerchantId, merchantId)
                .orderByDesc(MerchantUser::getCreatedAt);
        
        return merchantUserMapper.selectPage(page, wrapper);
    }
    
    @Override
    public MerchantUser findById(Integer id) {
        log.info("根据 ID 获取商家员工：id={}", id);
        if (id == null) {
            throw new BadRequestException("员工 ID 不能为空");
        }
        MerchantUser user = merchantUserMapper.selectByIdWithMerchant(id);
        if (user == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        return user;
    }
    
    @Override
    public MerchantUser updateRole(Integer id, String role) {
        log.info("修改员工角色：id={}, role={}", id, role);
        
        if (id == null) {
            throw new BadRequestException("员工 ID 不能为空");
        }
        
        if (!StringUtils.hasText(role)) {
            throw new BadRequestException("角色不能为空");
        }
        
        MerchantUser user = merchantUserMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        user.setRole(role);
        user.setUpdatedAt(LocalDateTime.now());
        merchantUserMapper.updateById(user);
        
        log.info("员工角色修改成功：id={}, role={}", id, role);
        return user;
    }
    
    @Override
    public MerchantUser updateStatus(Integer id, String status) {
        log.info("修改员工状态：id={}, status={}", id, status);
        
        if (id == null) {
            throw new BadRequestException("员工 ID 不能为空");
        }
        
        if (!StringUtils.hasText(status)) {
            throw new BadRequestException("状态不能为空");
        }
        
        if (!"active".equals(status) && !"inactive".equals(status)) {
            throw new BadRequestException("状态必须是 active 或 inactive");
        }
        
        MerchantUser user = merchantUserMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        user.setStatus(status);
        user.setUpdatedAt(LocalDateTime.now());
        merchantUserMapper.updateById(user);
        
        log.info("员工状态修改成功：id={}, status={}", id, status);
        return user;
    }
    
    @Override
    public void deleteEmployee(Integer id) {
        log.info("删除员工账号：id={}", id);
        
        if (id == null) {
            throw new BadRequestException("员工 ID 不能为空");
        }
        
        MerchantUser user = merchantUserMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        merchantUserMapper.deleteById(id);
        log.info("员工账号删除成功：id={}", id);
    }
    
    @Override
    public MerchantUser findByPhone(String phone) {
        log.info("根据手机号查找员工：phone={}", phone);
        if (!StringUtils.hasText(phone)) {
            throw new BadRequestException("手机号不能为空");
        }
        return merchantUserMapper.selectByPhoneWithMerchant(phone);
    }
    
    @Override
    public MerchantUser findByEmail(String email) {
        log.info("根据邮箱查找员工：email={}", email);
        if (!StringUtils.hasText(email)) {
            throw new BadRequestException("邮箱不能为空");
        }
        return merchantUserMapper.selectByEmail(email);
    }
    
    @Override
    public MerchantUser updateEmployee(MerchantUser user) {
        log.info("更新员工信息：id={}", user.getId());
        
        if (user.getId() == null) {
            throw new BadRequestException("员工 ID 不能为空");
        }
        
        MerchantUser existingUser = merchantUserMapper.selectById(user.getId());
        if (existingUser == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        if (StringUtils.hasText(user.getPhone()) && !user.getPhone().equals(existingUser.getPhone())) {
            MerchantUser phoneUser = merchantUserMapper.selectByPhone(user.getPhone());
            if (phoneUser != null && !phoneUser.getId().equals(user.getId())) {
                throw new BadRequestException("手机号已被使用");
            }
            existingUser.setPhone(user.getPhone());
        }
        
        if (StringUtils.hasText(user.getEmail()) && !user.getEmail().equals(existingUser.getEmail())) {
            MerchantUser emailUser = merchantUserMapper.selectByEmail(user.getEmail());
            if (emailUser != null && !emailUser.getId().equals(user.getId())) {
                throw new BadRequestException("邮箱已被使用");
            }
            existingUser.setEmail(user.getEmail());
        }
        
        if (StringUtils.hasText(user.getUsername())) {
            existingUser.setUsername(user.getUsername());
        }
        
        if (StringUtils.hasText(user.getRealName())) {
            existingUser.setRealName(user.getRealName());
        }
        
        if (StringUtils.hasText(user.getAvatar())) {
            existingUser.setAvatar(user.getAvatar());
        }
        
        existingUser.setUpdatedAt(LocalDateTime.now());
        merchantUserMapper.updateById(existingUser);
        
        log.info("员工信息更新成功：id={}", user.getId());
        return existingUser;
    }
    
    @Override
    public void changePassword(Integer id, String oldPassword, String newPassword) {
        log.info("修改员工密码：id={}", id);
        
        if (id == null) {
            throw new BadRequestException("员工 ID 不能为空");
        }
        
        MerchantUser user = merchantUserMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("员工不存在");
        }
        
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadRequestException("原密码错误");
        }
        
        if (newPassword == null || newPassword.length() < 6) {
            throw new BadRequestException("新密码长度至少 6 位");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        merchantUserMapper.updateById(user);
        
        log.info("员工密码修改成功：id={}", id);
    }
}
