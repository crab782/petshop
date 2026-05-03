package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.CustomerDTO;
import com.petshop.dto.CustomerPortraitDTO;
import com.petshop.dto.CustomerStatsDTO;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.CrmCustomerService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.context.event.EventListener;
import org.springframework.transaction.event.TransactionalEventListener;

import jakarta.annotation.Resource;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmCustomerServiceImpl extends ServiceImpl<CrmCustomerMapper, CrmCustomer> implements CrmCustomerService {

    private static final Logger logger = LoggerFactory.getLogger(CrmCustomerServiceImpl.class);

    @Resource
    private CrmCustomerMapper crmCustomerMapper;

    @Resource
    private CrmCustomerTagMapper crmCustomerTagMapper;

    @Resource
    private CrmCustomerFollowupMapper crmCustomerFollowupMapper;

    @Resource
    private UserMapper userMapper;

    @Resource
    private AppointmentMapper appointmentMapper;

    @Resource
    private ProductOrderMapper productOrderMapper;

    @Resource
    private AdminMapper adminMapper;

    @Override
    public CustomerDTO getCustomerById(Integer id, Integer merchantId) {
        CrmCustomer customer = crmCustomerMapper.selectById(id);
        if (customer != null) {
            loadRelatedData(customer);
        }
        return convertToDTO(customer);
    }

    @Override
    public org.springframework.data.domain.Page<CustomerDTO> getCustomers(Integer merchantId, String keyword, String level, String status, LocalDate startDate, LocalDate endDate, Pageable pageable) {
        Page<CrmCustomer> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmCustomer> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmCustomer::getName, keyword)
                    .or().like(CrmCustomer::getPhone, keyword));
        }
        if (level != null && !level.isEmpty()) {
            wrapper.eq(CrmCustomer::getLevel, level);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmCustomer::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(CrmCustomer::getJoinDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(CrmCustomer::getJoinDate, endDate);
        }
        wrapper.orderByDesc(CrmCustomer::getCreatedAt);
        
        Page<CrmCustomer> result = crmCustomerMapper.selectPage(page, wrapper);
        List<CustomerDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public CustomerDTO createCustomer(CustomerDTO customerDTO, Integer merchantId) {
        CrmCustomer customer = new CrmCustomer();
        customer.setName(customerDTO.getName());
        customer.setPhone(customerDTO.getPhone());
        customer.setEmail(customerDTO.getEmail());
        customer.setLevel(customerDTO.getLevel() != null ? customerDTO.getLevel() : "normal");
        customer.setStatus(customerDTO.getStatus() != null ? customerDTO.getStatus() : "active");
        customer.setJoinDate(LocalDate.now());
        customer.setTotalConsumption(java.math.BigDecimal.ZERO);
        customer.setConsumptionCount(0);
        customer.setPoints(0);
        crmCustomerMapper.insert(customer);
        return convertToDTO(customer);
    }

    @Override
    public CustomerDTO updateCustomer(Integer id, CustomerDTO customerDTO, Integer merchantId) {
        CrmCustomer customer = crmCustomerMapper.selectById(id);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }
        if (customerDTO.getName() != null) customer.setName(customerDTO.getName());
        if (customerDTO.getPhone() != null) customer.setPhone(customerDTO.getPhone());
        if (customerDTO.getEmail() != null) customer.setEmail(customerDTO.getEmail());
        if (customerDTO.getLevel() != null) customer.setLevel(customerDTO.getLevel());
        if (customerDTO.getStatus() != null) customer.setStatus(customerDTO.getStatus());
        crmCustomerMapper.updateById(customer);
        return convertToDTO(customer);
    }

    @Override
    public boolean deleteCustomer(Integer id, Integer merchantId) {
        CrmCustomer customer = crmCustomerMapper.selectById(id);
        if (customer == null) {
            return false;
        }
        crmCustomerMapper.deleteById(id);
        return true;
    }

    @Override
    public CustomerDTO addTag(Integer customerId, String tagName, Integer merchantId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }
        CrmCustomerTag tag = new CrmCustomerTag();
        tag.setCustomerId(customerId);
        tag.setTagName(tagName);
        tag.setCreatedAt(LocalDateTime.now());
        crmCustomerTagMapper.insert(tag);
        return convertToDTO(customer);
    }

    @Override
    public CustomerDTO removeTag(Integer customerId, Integer tagId, Integer merchantId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }
        crmCustomerTagMapper.deleteById(tagId);
        return convertToDTO(customer);
    }

    @Override
    public List<CrmCustomerFollowup> getFollowups(Integer customerId, Integer merchantId) {
        LambdaQueryWrapper<CrmCustomerFollowup> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerFollowup::getCustomerId, customerId)
                .orderByDesc(CrmCustomerFollowup::getCreatedAt);
        return crmCustomerFollowupMapper.selectList(wrapper);
    }

    @Override
    public CrmCustomerFollowup addFollowup(Integer customerId, String content, String followupType, LocalDateTime nextFollowupTime, Integer merchantId) {
        CrmCustomerFollowup followup = new CrmCustomerFollowup();
        followup.setCustomerId(customerId);
        followup.setContent(content);
        followup.setFollowupType(followupType);
        followup.setNextFollowupDate(nextFollowupTime);
        followup.setCreatedAt(LocalDateTime.now());
        crmCustomerFollowupMapper.insert(followup);
        return followup;
    }

    @Override
    public CustomerPortraitDTO getCustomerPortrait(Integer customerId, Integer merchantId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            return null;
        }
        CustomerPortraitDTO portrait = new CustomerPortraitDTO();
        portrait.setCustomerId(customer.getId());
        portrait.setName(customer.getName());
        portrait.setGender(customer.getGender());
        portrait.setConsumptionLevel(customer.getLevel());
        portrait.setLastPurchaseDate(customer.getLastConsumptionDate() != null ? customer.getLastConsumptionDate().toString() : null);
        return portrait;
    }

    @Override
    public CustomerStatsDTO getCustomerStats(Integer merchantId) {
        CustomerStatsDTO stats = new CustomerStatsDTO();
        long totalCustomers = crmCustomerMapper.selectCount(null);
        long activeCustomers = crmCustomerMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomer>().eq(CrmCustomer::getStatus, "active")
        );
        stats.setTotalCustomers(totalCustomers);
        stats.setActiveCustomers(activeCustomers);
        return stats;
    }

    @Override
    public byte[] exportCustomers(Integer merchantId, String keyword, String level, String status, LocalDate startDate, LocalDate endDate, String format) {
        return new byte[0];
    }

    @Override
    public CrmCustomer getCustomerByUserId(Integer userId) {
        CrmCustomer customer = crmCustomerMapper.selectByUserId(userId);
        if (customer != null) {
            loadRelatedData(customer);
        }
        return customer;
    }

    @Override
    public CrmCustomer getCustomerByPhone(String phone) {
        CrmCustomer customer = crmCustomerMapper.selectByPhone(phone);
        if (customer != null) {
            loadRelatedData(customer);
        }
        return customer;
    }

    @Override
    public CrmCustomer getCustomerByEmail(String email) {
        CrmCustomer customer = crmCustomerMapper.selectByEmail(email);
        if (customer != null) {
            loadRelatedData(customer);
        }
        return customer;
    }

    @Override
    public List<CrmCustomer> getAllCustomers() {
        List<CrmCustomer> customers = crmCustomerMapper.selectList(null);
        customers.forEach(this::loadRelatedData);
        return customers;
    }

    public org.springframework.data.domain.Page<CrmCustomer> getCustomers(Pageable pageable) {
        Page<CrmCustomer> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        Page<CrmCustomer> result = crmCustomerMapper.selectPage(page, null);
        result.getRecords().forEach(this::loadRelatedData);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<CrmCustomer> searchCustomers(String keyword, String level, String status, Pageable pageable) {
        Page<CrmCustomer> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmCustomer> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmCustomer::getName, keyword)
                    .or().like(CrmCustomer::getPhone, keyword)
                    .or().like(CrmCustomer::getEmail, keyword));
        }
        
        if (level != null && !level.isEmpty()) {
            wrapper.eq(CrmCustomer::getLevel, level);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmCustomer::getStatus, status);
        }
        
        Page<CrmCustomer> result = crmCustomerMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Transactional
    public CrmCustomer createCustomer(CrmCustomer customer) {
        if (customer.getCustomerNo() == null || customer.getCustomerNo().isEmpty()) {
            customer.setCustomerNo(generateCustomerNo());
        }
        
        if (customer.getJoinDate() == null) {
            customer.setJoinDate(LocalDate.now());
        }
        
        crmCustomerMapper.insert(customer);
        
        autoArchiveCustomer(customer.getId());
        
        return customer;
    }

    @Transactional
    public CrmCustomer updateCustomer(CrmCustomer customer) {
        crmCustomerMapper.updateById(customer);
        return getCustomerById(customer.getId());
    }

    @Transactional
    public void deleteCustomer(Integer id) {
        crmCustomerMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteCustomers(List<Integer> ids) {
        crmCustomerMapper.deleteBatchIds(ids);
    }

    @Transactional
    public CrmCustomer addTagToCustomer(Integer customerId, String tagName) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        CrmCustomerTag tag = new CrmCustomerTag();
        tag.setCustomerId(customerId);
        tag.setTagName(tagName);
        tag.setCreatedAt(LocalDateTime.now());
        crmCustomerTagMapper.insert(tag);

        updateCustomerTags(customerId);
        
        return customer;
    }

    @Transactional
    public CrmCustomer removeTagFromCustomer(Integer customerId, String tagName) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        LambdaQueryWrapper<CrmCustomerTag> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerTag::getCustomerId, customerId)
                .eq(CrmCustomerTag::getTagName, tagName);
        crmCustomerTagMapper.delete(wrapper);

        updateCustomerTags(customerId);
        
        return customer;
    }

    @Override
    public List<CrmCustomerTag> getCustomerTags(Integer customerId) {
        LambdaQueryWrapper<CrmCustomerTag> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerTag::getCustomerId, customerId)
                .orderByAsc(CrmCustomerTag::getCreatedAt);
        return crmCustomerTagMapper.selectList(wrapper);
    }

    @Transactional
    public CrmCustomerFollowup createFollowup(CrmCustomerFollowup followup) {
        followup.setCreatedAt(LocalDateTime.now());
        crmCustomerFollowupMapper.insert(followup);
        return followup;
    }

    @Override
    public List<CrmCustomerFollowup> getCustomerFollowups(Integer customerId) {
        LambdaQueryWrapper<CrmCustomerFollowup> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmCustomerFollowup::getCustomerId, customerId)
                .orderByDesc(CrmCustomerFollowup::getCreatedAt);
        List<CrmCustomerFollowup> followups = crmCustomerFollowupMapper.selectList(wrapper);
        
        for (CrmCustomerFollowup followup : followups) {
            if (followup.getFollowedBy() != null) {
                followup.setFollower(adminMapper.selectById(followup.getFollowedBy()));
            }
        }
        
        return followups;
    }

    @Override
    public List<CrmCustomerFollowup> getUpcomingFollowups() {
        LambdaQueryWrapper<CrmCustomerFollowup> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(CrmCustomerFollowup::getNextFollowupDate, LocalDateTime.now())
                .orderByAsc(CrmCustomerFollowup::getNextFollowupDate);
        return crmCustomerFollowupMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public CrmCustomer updateCustomerConsumption(Integer customerId, java.math.BigDecimal amount) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        customer.setTotalConsumption(customer.getTotalConsumption().add(amount));
        customer.setConsumptionCount(customer.getConsumptionCount() + 1);
        customer.setLastConsumptionDate(LocalDate.now());
        
        int pointsToAdd = amount.intValue();
        customer.setPoints(customer.getPoints() + pointsToAdd);
        
        crmCustomerMapper.updateById(customer);
        
        autoArchiveCustomer(customerId);
        
        return customer;
    }

    @Override
    public Map<String, Object> getCustomerProfile(Integer customerId) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        Map<String, Object> profile = new HashMap<>();
        profile.put("customer", customer);
        profile.put("tags", getCustomerTags(customerId));
        profile.put("followups", getCustomerFollowups(customerId));

        Map<String, Object> statistics = new HashMap<>();
        
        long totalAppointments = appointmentMapper.selectCount(
            new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, customer.getUserId())
        );
        long totalOrders = productOrderMapper.selectCount(
            new LambdaQueryWrapper<ProductOrder>()
                .eq(ProductOrder::getUserId, customer.getUserId())
        );
        
        statistics.put("totalAppointments", totalAppointments);
        statistics.put("totalOrders", totalOrders);
        statistics.put("totalConsumption", customer.getTotalConsumption());
        statistics.put("totalPoints", customer.getPoints());
        
        profile.put("statistics", statistics);

        long daysSinceLastConsumption = 0;
        if (customer.getLastConsumptionDate() != null) {
            daysSinceLastConsumption = ChronoUnit.DAYS.between(customer.getLastConsumptionDate(), LocalDate.now());
        }
        profile.put("daysSinceLastConsumption", daysSinceLastConsumption);

        return profile;
    }

    public Map<String, Object> getCustomerStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        long totalCustomers = crmCustomerMapper.selectCount(null);
        
        long activeCustomers = crmCustomerMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getStatus, "active")
        );
        
        long highValueCustomers = crmCustomerMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomer>()
                .ge(CrmCustomer::getTotalConsumption, new java.math.BigDecimal("1000"))
        );
        
        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(null);
        java.math.BigDecimal totalConsumption = allCustomers.stream()
                .map(CrmCustomer::getTotalConsumption)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        
        int totalPoints = allCustomers.stream()
                .mapToInt(CrmCustomer::getPoints)
                .sum();
        
        statistics.put("totalCustomers", totalCustomers);
        statistics.put("activeCustomers", activeCustomers);
        statistics.put("highValueCustomers", highValueCustomers);
        statistics.put("totalConsumption", totalConsumption);
        statistics.put("totalPoints", totalPoints);
        
        Map<String, Long> levelDistribution = allCustomers.stream()
                .collect(Collectors.groupingBy(CrmCustomer::getLevel, Collectors.counting()));
        statistics.put("levelDistribution", levelDistribution);
        
        return statistics;
    }

    @Override
    public List<CrmCustomer> getHighValueCustomers() {
        LambdaQueryWrapper<CrmCustomer> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(CrmCustomer::getTotalConsumption, new java.math.BigDecimal("1000"))
                .orderByDesc(CrmCustomer::getTotalConsumption);
        List<CrmCustomer> customers = crmCustomerMapper.selectList(wrapper);
        customers.forEach(this::loadRelatedData);
        return customers;
    }

    @Override
    public List<CrmCustomer> getInactiveCustomers(Integer days) {
        LocalDate thresholdDate = LocalDate.now().minusDays(days);
        
        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getStatus, "active")
        );
        
        return allCustomers.stream()
                .filter(c -> c.getLastConsumptionDate() == null || 
                       c.getLastConsumptionDate().isBefore(thresholdDate))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CrmCustomer assignCustomerToOwner(Integer customerId, Integer ownerId) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        customer.setOwnerId(ownerId);
        crmCustomerMapper.updateById(customer);
        
        return customer;
    }

    @Override
    @Transactional
    public CrmCustomer updateCustomerStatus(Integer customerId, String status) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        customer.setStatus(status);
        crmCustomerMapper.updateById(customer);
        
        return customer;
    }

    @Override
    @Transactional
    public CrmCustomer autoArchiveCustomer(Integer customerId) {
        CrmCustomer customer = getCustomerById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        String newLevel = calculateCustomerLevel(customer.getTotalConsumption(), customer.getPoints());
        
        if (!newLevel.equals(customer.getLevel())) {
            customer.setLevel(newLevel);
            crmCustomerMapper.updateById(customer);
        }

        if (customer.getLastConsumptionDate() != null) {
            long daysSinceLastConsumption = ChronoUnit.DAYS.between(customer.getLastConsumptionDate(), LocalDate.now());
            
            if (daysSinceLastConsumption > 180) {
                if (!"inactive".equals(customer.getStatus())) {
                    customer.setStatus("inactive");
                    crmCustomerMapper.updateById(customer);
                }
            } else if (daysSinceLastConsumption <= 30 && customer.getConsumptionCount() > 3) {
                addTagToCustomer(customerId, "活跃客户");
            }
        }
        
        return customer;
    }

    private void loadRelatedData(CrmCustomer customer) {
        if (customer.getUserId() != null) {
            customer.setUser(userMapper.selectById(customer.getUserId()));
        }
        if (customer.getOwnerId() != null) {
            customer.setOwner(adminMapper.selectById(customer.getOwnerId()));
        }
    }

    private String generateCustomerNo() {
        return "C" + System.currentTimeMillis() + new Random().nextInt(1000);
    }

    private void updateCustomerTags(Integer customerId) {
        List<CrmCustomerTag> tags = getCustomerTags(customerId);
        String tagsStr = tags.stream()
                .map(CrmCustomerTag::getTagName)
                .collect(Collectors.joining(","));
        
        CrmCustomer customer = new CrmCustomer();
        customer.setId(customerId);
        customer.setTags(tagsStr);
        crmCustomerMapper.updateById(customer);
    }

    private String calculateCustomerLevel(java.math.BigDecimal totalConsumption, Integer points) {
        if (totalConsumption.compareTo(new java.math.BigDecimal("10000")) >= 0 || points >= 10000) {
            return "diamond";
        } else if (totalConsumption.compareTo(new java.math.BigDecimal("5000")) >= 0 || points >= 5000) {
            return "gold";
        } else if (totalConsumption.compareTo(new java.math.BigDecimal("1000")) >= 0 || points >= 1000) {
            return "silver";
        } else {
            return "normal";
        }
    }
    
    private CustomerDTO convertToDTO(CrmCustomer customer) {
        if (customer == null) return null;
        CustomerDTO dto = new CustomerDTO();
        dto.setId(customer.getId());
        dto.setName(customer.getName());
        dto.setPhone(customer.getPhone());
        dto.setEmail(customer.getEmail());
        dto.setLevel(customer.getLevel());
        dto.setStatus(customer.getStatus());
        dto.setTotalConsumption(customer.getTotalConsumption() != null ? customer.getTotalConsumption().doubleValue() : null);
        dto.setPoints(customer.getPoints());
        dto.setCreatedAt(customer.getCreatedAt());
        return dto;
    }

    public CrmCustomer getCustomerById(Integer id) {
        CrmCustomer customer = crmCustomerMapper.selectById(id);
        if (customer != null) {
            loadRelatedData(customer);
        }
        return customer;
    }
    
    @EventListener(condition = "#event.status == 'completed'")
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleAppointmentCompleted(Appointment event) {
        logger.info("监听到预约完成事件，用户 ID: {}", event.getUserId());
        try {
            CrmCustomer customer = crmCustomerMapper.selectByUserId(event.getUserId());
            if (customer == null) {
                customer = createCustomerFromUser(event.getUserId());
            }
            updateCustomerConsumption(customer.getId(), event.getTotalPrice());
            logger.info("客户消费统计已更新，客户 ID: {}", customer.getId());
        } catch (Exception e) {
            logger.error("处理预约完成事件失败", e);
        }
    }

    @EventListener(condition = "#event.status == 'completed'")
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderCompleted(ProductOrder event) {
        logger.info("监听到订单完成事件，用户 ID: {}", event.getUserId());
        try {
            CrmCustomer customer = crmCustomerMapper.selectByUserId(event.getUserId());
            if (customer == null) {
                customer = createCustomerFromUser(event.getUserId());
            }
            updateCustomerConsumption(customer.getId(), event.getTotalPrice());
            logger.info("客户消费统计已更新，客户 ID: {}", customer.getId());
        } catch (Exception e) {
            logger.error("处理订单完成事件失败", e);
        }
    }

    private CrmCustomer createCustomerFromUser(Integer userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new RuntimeException("用户不存在");
        }

        CrmCustomer customer = new CrmCustomer();
        customer.setUserId(userId);
        customer.setName(user.getUsername());
        customer.setPhone(user.getPhone());
        customer.setEmail(user.getEmail());
        customer.setGender("male");
        customer.setBirthday(null);
        customer.setSource("auto");
        customer.setLevel("normal");
        customer.setStatus("active");
        customer.setJoinDate(LocalDate.now());
        customer.setTotalConsumption(java.math.BigDecimal.ZERO);
        customer.setConsumptionCount(0);
        customer.setPoints(0);
        customer.setOwnerId(null);
        
        crmCustomerMapper.insert(customer);
        logger.info("自动创建客户记录，客户 ID: {}", customer.getId());
        
        return customer;
    }

    @Override
    public CrmCustomer saveOrUpdateCustomer(CrmCustomer customer) {
        if (customer.getId() != null) {
            baseMapper.updateById(customer);
        } else {
            baseMapper.insert(customer);
        }
        return customer;
    }

    @Override
    public CrmCustomer createCrmCustomer(CrmCustomer customer) {
        baseMapper.insert(customer);
        return customer;
    }
}
