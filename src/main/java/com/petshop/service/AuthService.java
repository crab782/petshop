package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.*;
import com.petshop.entity.User;
import com.petshop.entity.Merchant;
import com.petshop.entity.Admin;
import com.petshop.entity.MerchantUser;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.AdminMapper;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.MerchantUserMapper;
import com.petshop.security.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    @Autowired
    private UserMapper userRepository;

    @Autowired
    private MerchantMapper merchantRepository;

    @Autowired
    private AdminMapper adminRepository;

    @Autowired
    private MerchantUserMapper merchantUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private AuthenticationManager authenticationManager;

    private final Map<String, String> verifyCodeStore = new HashMap<>();
    private final Map<String, Long> verifyCodeExpiry = new HashMap<>();
    private static final long VERIFY_CODE_EXPIRY_MS = 5 * 60 * 1000;

    @Transactional
    public LoginResponse login(LoginRequest request) {
        String loginIdentifier = request.getLoginIdentifier();
        
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        User user = userRepository.selectByPhone(userDetails.getUsername());
        if (user == null) {
            user = userRepository.selectByEmail(userDetails.getUsername());
        }
        
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        UserDTO userDTO = convertToDTO(user);
        return LoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .build();
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {
        if (request.getPhone() == null || request.getPhone().isEmpty()) {
            throw new BadRequestException("Phone number is required");
        }

        LambdaQueryWrapper<User> phoneWrapper = new LambdaQueryWrapper<>();
        phoneWrapper.eq(User::getPhone, request.getPhone());
        if (userRepository.selectCount(phoneWrapper) > 0) {
            throw new BadRequestException("Phone number already registered");
        }

        User user = new User();
        user.setUsername(request.getUsername() != null && !request.getUsername().isEmpty() ? request.getUsername() : request.getPhone());
        user.setEmail(request.getEmail() != null ? request.getEmail() : "");
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        userRepository.insert(user);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getPhone(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDTO userDTO = convertToDTO(user);
        return LoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .build();
    }

    @Transactional
    public Map<String, String> merchantRegister(MerchantRegisterRequest request) {
        LambdaQueryWrapper<Merchant> phoneWrapper = new LambdaQueryWrapper<>();
        phoneWrapper.eq(Merchant::getPhone, request.getPhone());
        if (merchantRepository.selectCount(phoneWrapper) > 0) {
            throw new BadRequestException("Phone number already registered");
        }

        Merchant merchant = new Merchant();
        merchant.setName(request.getName() != null && !request.getName().isEmpty() ? request.getName() : "商家" + request.getPhone());
        merchant.setEmail(request.getEmail() != null && !request.getEmail().isEmpty() ? request.getEmail() : "");
        merchant.setPassword(passwordEncoder.encode(request.getPassword()));
        merchant.setPhone(request.getPhone());
        merchant.setContactPerson(request.getContact_person() != null ? request.getContact_person() : "");
        merchant.setLogo(request.getLogo() != null ? request.getLogo() : "");
        merchant.setAddress(request.getAddress() != null ? request.getAddress() : "");
        merchant.setStatus("pending");
        merchant.setCreatedAt(LocalDateTime.now());
        merchant.setUpdatedAt(LocalDateTime.now());

        merchantRepository.insert(merchant);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Merchant registration successful. Please wait for admin approval.");
        return result;
    }

    @Transactional
    public LoginResponse merchantLogin(LoginRequest request) {
        String loginIdentifier = request.getLoginIdentifier();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        Merchant merchant = merchantRepository.selectByPhone(userDetails.getUsername());
        if (merchant == null) {
            merchant = merchantRepository.selectByEmail(userDetails.getUsername());
        }

        if (merchant == null) {
            throw new ResourceNotFoundException("Merchant not found");
        }

        if (!"approved".equals(merchant.getStatus())) {
            throw new BadRequestException("Merchant account is not approved. Current status: " + merchant.getStatus());
        }

        UserDTO userDTO = UserDTO.builder()
                .id(merchant.getId())
                .username(merchant.getName())
                .email(merchant.getEmail())
                .phone(merchant.getPhone())
                .avatar(merchant.getLogo())
                .role("merchant")
                .build();

        return LoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .build();
    }

    @Transactional
    public LoginResponse adminLogin(LoginRequest request) {
        String loginIdentifier = request.getLoginIdentifier();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginIdentifier, request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        Admin admin = adminRepository.selectByUsername(userDetails.getUsername());

        if (admin == null) {
            throw new ResourceNotFoundException("Admin not found");
        }

        UserDTO userDTO = UserDTO.builder()
                .id(admin.getId())
                .username(admin.getUsername())
                .role("admin")
                .build();

        return LoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .build();
    }

    @Transactional
    public Map<String, String> adminRegister(AdminRegisterRequest request) {
        String username = request.getUsername();
        if (username == null || username.isEmpty()) {
            username = request.getPhone();
        }
        
        if (username == null || username.isEmpty()) {
            throw new BadRequestException("Username or phone is required");
        }

        Admin existingAdmin = adminRepository.selectByUsername(username);
        if (existingAdmin != null) {
            throw new BadRequestException("Username already exists");
        }

        Admin admin = new Admin();
        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode(request.getPassword()));
        admin.setCreatedAt(LocalDateTime.now());
        admin.setUpdatedAt(LocalDateTime.now());

        adminRepository.insert(admin);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Admin registration successful");
        return result;
    }

    public void logout() {
        SecurityContextHolder.clearContext();
    }

    public UserDTO getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        return convertToDTO(user);
    }

    @Transactional
    public UserDTO updateUserInfo(UserDTO userDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (userDTO.getUsername() != null && !userDTO.getUsername().isEmpty()) {
            user.setUsername(userDTO.getUsername());
        }

        if (userDTO.getEmail() != null && !userDTO.getEmail().isEmpty()) {
            user.setEmail(userDTO.getEmail());
        }

        if (userDTO.getPhone() != null && !userDTO.getPhone().isEmpty()) {
            LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getPhone, userDTO.getPhone())
                   .ne(User::getId, user.getId());
            if (userRepository.selectCount(wrapper) > 0) {
                throw new BadRequestException("Phone number already in use");
            }
            user.setPhone(userDTO.getPhone());
        }

        if (userDTO.getAvatar() != null) {
            user.setAvatar(userDTO.getAvatar());
        }

        user.setUpdatedAt(LocalDateTime.now());
        userRepository.updateById(user);

        return convertToDTO(user);
    }

    @Transactional
    public Map<String, Object> changePassword(ChangePasswordRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("Not authenticated");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "Old password is incorrect");
            return result;
        }

        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("message", "New password must be at least 6 characters");
            return result;
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.updateById(user);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Password changed successfully");
        return result;
    }

    public void sendVerifyCode(SendVerifyCodeRequest request) {
        if (request.getEmail() == null || request.getEmail().isEmpty()) {
            throw new BadRequestException("Email is required");
        }

        String verifyCode = generateVerifyCode();
        verifyCodeStore.put(request.getEmail(), verifyCode);
        verifyCodeExpiry.put(request.getEmail(), System.currentTimeMillis() + VERIFY_CODE_EXPIRY_MS);

        System.out.println("Verification code for " + request.getEmail() + ": " + verifyCode);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (request.getEmail() == null || request.getEmail().isEmpty()) {
            throw new BadRequestException("Email is required");
        }

        if (request.getVerifyCode() == null || request.getVerifyCode().isEmpty()) {
            throw new BadRequestException("Verification code is required");
        }

        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }

        String storedCode = verifyCodeStore.get(request.getEmail());
        Long expiryTime = verifyCodeExpiry.get(request.getEmail());

        if (storedCode == null || !storedCode.equals(request.getVerifyCode())) {
            throw new BadRequestException("Invalid verification code");
        }

        if (expiryTime == null || System.currentTimeMillis() > expiryTime) {
            verifyCodeStore.remove(request.getEmail());
            verifyCodeExpiry.remove(request.getEmail());
            throw new BadRequestException("Verification code has expired");
        }

        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getEmail, request.getEmail()));
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.updateById(user);

        verifyCodeStore.remove(request.getEmail());
        verifyCodeExpiry.remove(request.getEmail());
    }

    private String generateVerifyCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }

    private UserDTO convertToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
    }
    
    @Transactional
    public MerchantLoginResponse merchantLoginWithEmployee(MerchantLoginRequest request) {
        String loginIdentifier = request.getLoginIdentifier();
        log.info("商家登录（支持员工账号）：loginIdentifier={}", loginIdentifier);
        
        MerchantUser merchantUser = null;
        Merchant merchant = null;
        
        merchantUser = merchantUserRepository.selectByPhoneWithMerchant(loginIdentifier);
        if (merchantUser == null && loginIdentifier.contains("@")) {
            merchantUser = merchantUserRepository.selectByEmail(loginIdentifier);
            if (merchantUser != null) {
                merchant = merchantRepository.selectById(merchantUser.getMerchantId());
            }
        }
        
        if (merchantUser != null) {
            if (!"active".equals(merchantUser.getStatus())) {
                throw new BadRequestException("账号已被禁用");
            }
            
            if (!passwordEncoder.matches(request.getPassword(), merchantUser.getPassword())) {
                throw new BadRequestException("密码错误");
            }
            
            if (merchant == null) {
                merchant = merchantRepository.selectById(merchantUser.getMerchantId());
            }
            
            if (merchant == null) {
                throw new ResourceNotFoundException("商家不存在");
            }
            
            if (!"approved".equals(merchant.getStatus())) {
                throw new BadRequestException("商家账号未审核通过，当前状态：" + merchant.getStatus());
            }
            
            List<String> permissions = getPermissionsByRole(merchantUser.getRole());
            
            String jwt = jwtUtils.generateTokenFromMerchantUser(
                merchantUser.getUsername() != null ? merchantUser.getUsername() : merchantUser.getPhone(),
                merchantUser.getMerchantId(),
                merchantUser.getRole(),
                permissions
            );
            
            MerchantLoginResponse.MerchantUserDTO userDTO = MerchantLoginResponse.MerchantUserDTO.builder()
                    .id(merchantUser.getId())
                    .merchantId(merchantUser.getMerchantId())
                    .username(merchantUser.getUsername())
                    .phone(merchantUser.getPhone())
                    .email(merchantUser.getEmail())
                    .avatar(merchantUser.getAvatar())
                    .role(merchantUser.getRole())
                    .status(merchantUser.getStatus())
                    .realName(merchantUser.getRealName())
                    .build();
            
            MerchantLoginResponse response = MerchantLoginResponse.builder()
                    .token(jwt)
                    .user(userDTO)
                    .merchantId(merchant.getId())
                    .merchantName(merchant.getName())
                    .role(merchantUser.getRole())
                    .permissions(permissions)
                    .build();
            
            log.info("商家员工登录成功：id={}, phone={}, role={}", merchantUser.getId(), merchantUser.getPhone(), merchantUser.getRole());
            return response;
        }
        
        merchant = merchantRepository.selectByPhone(loginIdentifier);
        if (merchant == null && loginIdentifier.contains("@")) {
            merchant = merchantRepository.selectByEmail(loginIdentifier);
        }
        
        if (merchant == null) {
            throw new ResourceNotFoundException("商家不存在");
        }
        
        if (!"approved".equals(merchant.getStatus())) {
            throw new BadRequestException("商家账号未审核通过，当前状态：" + merchant.getStatus());
        }
        
        if (!passwordEncoder.matches(request.getPassword(), merchant.getPassword())) {
            throw new BadRequestException("密码错误");
        }
        
        List<String> permissions = Arrays.asList("merchant.all");
        
        String jwt = jwtUtils.generateTokenFromMerchantUser(
            merchant.getName(),
            merchant.getId(),
            "owner",
            permissions
        );
        
        MerchantLoginResponse.MerchantUserDTO userDTO = MerchantLoginResponse.MerchantUserDTO.builder()
                .id(merchant.getId())
                .merchantId(merchant.getId())
                .username(merchant.getName())
                .phone(merchant.getPhone())
                .email(merchant.getEmail())
                .avatar(merchant.getLogo())
                .role("owner")
                .status(merchant.getStatus())
                .realName(merchant.getContactPerson())
                .build();
        
        MerchantLoginResponse response = MerchantLoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .merchantId(merchant.getId())
                .merchantName(merchant.getName())
                .role("owner")
                .permissions(permissions)
                .build();
        
        log.info("商家登录成功：id={}, name={}", merchant.getId(), merchant.getName());
        return response;
    }
    
    @Transactional
    public MerchantLoginResponse merchantStaffLogin(MerchantLoginRequest request) {
        String phone = request.getLoginIdentifier();
        log.info("商家员工登录：phone={}", phone);
        
        if (!StringUtils.hasText(phone) || !StringUtils.hasText(request.getPassword())) {
            throw new BadRequestException("手机号和密码不能为空");
        }
        
        MerchantUser merchantUser = merchantUserRepository.selectByPhoneWithMerchant(phone);
        if (merchantUser == null) {
            throw new ResourceNotFoundException("员工账号不存在");
        }
        
        if (!"active".equals(merchantUser.getStatus())) {
            throw new BadRequestException("账号已被禁用");
        }
        
        if (!passwordEncoder.matches(request.getPassword(), merchantUser.getPassword())) {
            throw new BadRequestException("密码错误");
        }
        
        Merchant merchant = merchantRepository.selectById(merchantUser.getMerchantId());
        if (merchant == null) {
            throw new ResourceNotFoundException("商家不存在");
        }
        
        if (!"approved".equals(merchant.getStatus())) {
            throw new BadRequestException("商家账号未审核通过");
        }
        
        List<String> permissions = getPermissionsByRole(merchantUser.getRole());
        
        String jwt = jwtUtils.generateTokenFromMerchantUser(
            merchantUser.getUsername() != null ? merchantUser.getUsername() : merchantUser.getPhone(),
            merchantUser.getMerchantId(),
            merchantUser.getRole(),
            permissions
        );
        
        MerchantLoginResponse.MerchantUserDTO userDTO = MerchantLoginResponse.MerchantUserDTO.builder()
                .id(merchantUser.getId())
                .merchantId(merchantUser.getMerchantId())
                .username(merchantUser.getUsername())
                .phone(merchantUser.getPhone())
                .email(merchantUser.getEmail())
                .avatar(merchantUser.getAvatar())
                .role(merchantUser.getRole())
                .status(merchantUser.getStatus())
                .realName(merchantUser.getRealName())
                .build();
        
        MerchantLoginResponse response = MerchantLoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .merchantId(merchant.getId())
                .merchantName(merchant.getName())
                .role(merchantUser.getRole())
                .permissions(permissions)
                .build();
        
        log.info("商家员工登录成功：id={}, phone={}, role={}", merchantUser.getId(), merchantUser.getPhone(), merchantUser.getRole());
        return response;
    }
    
    @Transactional
    public Map<String, Object> registerEmployee(EmployeeRegisterRequest request) {
        log.info("注册商家员工账号：phone={}, merchantId={}", request.getPhone(), request.getMerchantId());
        
        if (!StringUtils.hasText(request.getPhone())) {
            throw new BadRequestException("手机号不能为空");
        }
        
        if (!request.getPhone().matches("^1[3-9]\\d{9}$")) {
            throw new BadRequestException("手机号格式不正确");
        }
        
        if (!StringUtils.hasText(request.getEmail())) {
            throw new BadRequestException("邮箱不能为空");
        }
        
        if (!request.getEmail().matches("^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\\.[a-zA-Z0-9_-]+)+$")) {
            throw new BadRequestException("邮箱格式不正确");
        }
        
        MerchantUser existingUser = merchantUserRepository.selectByPhone(request.getPhone());
        if (existingUser != null) {
            throw new BadRequestException("手机号已被使用");
        }
        
        existingUser = merchantUserRepository.selectByEmail(request.getEmail());
        if (existingUser != null) {
            throw new BadRequestException("邮箱已被使用");
        }
        
        Merchant merchant = merchantRepository.selectById(request.getMerchantId());
        if (merchant == null) {
            throw new ResourceNotFoundException("商家不存在");
        }
        
        if (!"approved".equals(merchant.getStatus())) {
            throw new BadRequestException("商家账号未审核通过");
        }
        
        MerchantUser user = new MerchantUser();
        user.setMerchantId(request.getMerchantId());
        user.setUsername(request.getUsername() != null ? request.getUsername() : request.getPhone());
        user.setPhone(request.getPhone());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : "staff");
        user.setStatus("active");
        user.setRealName(request.getRealName());
        user.setAvatar(request.getAvatar());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        
        merchantUserRepository.insert(user);
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", user.getId());
        result.put("username", user.getUsername());
        result.put("phone", user.getPhone());
        result.put("email", user.getEmail());
        result.put("role", user.getRole());
        
        log.info("商家员工账号注册成功：id={}, phone={}", user.getId(), user.getPhone());
        return result;
    }
    
    public MerchantLoginResponse.MerchantUserDTO getCurrentMerchantUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }
        
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();
        
        MerchantUser merchantUser = merchantUserRepository.selectByPhoneWithMerchant(phone);
        if (merchantUser == null) {
            throw new ResourceNotFoundException("用户不存在");
        }
        
        return MerchantLoginResponse.MerchantUserDTO.builder()
                .id(merchantUser.getId())
                .merchantId(merchantUser.getMerchantId())
                .username(merchantUser.getUsername())
                .phone(merchantUser.getPhone())
                .email(merchantUser.getEmail())
                .avatar(merchantUser.getAvatar())
                .role(merchantUser.getRole())
                .status(merchantUser.getStatus())
                .realName(merchantUser.getRealName())
                .build();
    }
    
    private List<String> getPermissionsByRole(String role) {
        if (role == null) {
            role = "staff";
        }
        
        switch (role) {
            case "owner":
                return Arrays.asList("merchant.all", "merchant.read", "merchant.write", "merchant.delete", 
                                   "service.manage", "product.manage", "order.manage", "review.manage", 
                                   "stats.view", "employee.manage");
            case "manager":
                return Arrays.asList("merchant.read", "merchant.write", 
                                   "service.manage", "product.manage", "order.manage", "review.manage", 
                                   "stats.view");
            case "staff":
            default:
                return Arrays.asList("merchant.read", "service.read", "product.read", 
                                   "order.read", "order.write", "review.read");
        }
    }
    
    private final Map<String, String> smsCodeStore = new HashMap<>();
    private final Map<String, Long> smsCodeExpiry = new HashMap<>();
    private static final long SMS_CODE_EXPIRY_MS = 5 * 60 * 1000;
    
    @Transactional
    public LoginResponse loginByPhone(String phone, String code) {
        log.info("手机验证码登录：phone={}", phone);
        
        if (!StringUtils.hasText(phone) || !StringUtils.hasText(code)) {
            throw new BadRequestException("手机号和验证码不能为空");
        }
        
        String storedCode = smsCodeStore.get(phone);
        Long expiryTime = smsCodeExpiry.get(phone);
        
        if (storedCode == null || !storedCode.equals(code)) {
            throw new BadRequestException("验证码错误");
        }
        
        if (expiryTime == null || System.currentTimeMillis() > expiryTime) {
            smsCodeStore.remove(phone);
            smsCodeExpiry.remove(phone);
            throw new BadRequestException("验证码已过期");
        }
        
        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            user = new User();
            user.setUsername(phone);
            user.setPhone(phone);
            user.setPassword(passwordEncoder.encode(generateRandomPassword()));
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            userRepository.insert(user);
            log.info("自动创建新用户：phone={}", phone);
        }
        
        smsCodeStore.remove(phone);
        smsCodeExpiry.remove(phone);
        
        Authentication authentication = new UsernamePasswordAuthenticationToken(
            phone, null, List.of(() -> "ROLE_USER"));
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserDTO userDTO = convertToDTO(user);
        return LoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .build();
    }
    
    @Transactional
    public LoginResponse loginByWechat(String code) {
        log.info("微信登录：code={}", code);
        
        if (!StringUtils.hasText(code)) {
            throw new BadRequestException("微信授权码不能为空");
        }
        
        String openid = "wechat_" + code.hashCode();
        String phone = "wechat_" + code.hashCode();
        
        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, phone));
        if (user == null) {
            user = new User();
            user.setUsername("微信用户");
            user.setPhone(phone);
            user.setPassword(passwordEncoder.encode(generateRandomPassword()));
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            userRepository.insert(user);
            log.info("自动创建微信用户：phone={}", phone);
        }
        
        Authentication authentication = new UsernamePasswordAuthenticationToken(
            phone, null, List.of(() -> "ROLE_USER"));
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        
        UserDTO userDTO = convertToDTO(user);
        return LoginResponse.builder()
                .token(jwt)
                .user(userDTO)
                .build();
    }
    
    public void sendSmsCode(String phone) {
        log.info("发送短信验证码：phone={}", phone);
        
        if (!StringUtils.hasText(phone)) {
            throw new BadRequestException("手机号不能为空");
        }
        
        if (!phone.matches("^1[3-9]\\d{9}$")) {
            throw new BadRequestException("手机号格式不正确");
        }
        
        String code = generateVerifyCode();
        smsCodeStore.put(phone, code);
        smsCodeExpiry.put(phone, System.currentTimeMillis() + SMS_CODE_EXPIRY_MS);
        
        log.info("验证码已生成：phone={}, code={}", phone, code);
    }
    
    @Transactional
    public void bindPhone(String phone, String code) {
        log.info("绑定手机号：phone={}", phone);
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }
        
        if (!StringUtils.hasText(phone) || !StringUtils.hasText(code)) {
            throw new BadRequestException("手机号和验证码不能为空");
        }
        
        String storedCode = smsCodeStore.get(phone);
        Long expiryTime = smsCodeExpiry.get(phone);
        
        if (storedCode == null || !storedCode.equals(code)) {
            throw new BadRequestException("验证码错误");
        }
        
        if (expiryTime == null || System.currentTimeMillis() > expiryTime) {
            smsCodeStore.remove(phone);
            smsCodeExpiry.remove(phone);
            throw new BadRequestException("验证码已过期");
        }
        
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String currentPhone = userDetails.getUsername();
        
        User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, currentPhone));
        if (user == null) {
            throw new ResourceNotFoundException("用户不存在");
        }
        
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getPhone, phone).ne(User::getId, user.getId());
        if (userRepository.selectCount(wrapper) > 0) {
            throw new BadRequestException("手机号已被其他用户绑定");
        }
        
        user.setPhone(phone);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.updateById(user);
        
        smsCodeStore.remove(phone);
        smsCodeExpiry.remove(phone);
        
        log.info("手机号绑定成功：userId={}, phone={}", user.getId(), phone);
    }
    
    public Map<String, Object> refreshToken(String refreshToken) {
        log.info("刷新Token");
        
        if (!StringUtils.hasText(refreshToken)) {
            throw new BadRequestException("刷新令牌不能为空");
        }
        
        try {
            String username = jwtUtils.getUserNameFromJwtToken(refreshToken);
            
            User user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getPhone, username));
            if (user == null) {
                user = userRepository.selectOne(new LambdaQueryWrapper<User>().eq(User::getEmail, username));
            }
            
            if (user == null) {
                throw new BadRequestException("用户不存在");
            }
            
            Authentication authentication = new UsernamePasswordAuthenticationToken(
                username, null, List.of(() -> "ROLE_USER"));
            String newToken = jwtUtils.generateJwtToken(authentication);
            
            Map<String, Object> result = new HashMap<>();
            result.put("token", newToken);
            result.put("refreshToken", refreshToken);
            return result;
        } catch (Exception e) {
            log.error("刷新Token失败：{}", e.getMessage());
            throw new BadRequestException("刷新令牌无效或已过期");
        }
    }
    
    private String generateRandomPassword() {
        Random random = new Random();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 16; i++) {
            sb.append((char) (random.nextInt(26) + 'a'));
        }
        return sb.toString();
    }
}
