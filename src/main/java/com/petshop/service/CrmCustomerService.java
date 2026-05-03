package com.petshop.service;

import com.petshop.dto.CustomerDTO;
import com.petshop.dto.CustomerPortraitDTO;
import com.petshop.dto.CustomerStatsDTO;
import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmCustomerTag;
import com.petshop.entity.CrmCustomerFollowup;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface CrmCustomerService {

    CustomerDTO getCustomerById(Integer id, Integer merchantId);

    CrmCustomer getCustomerByUserId(Integer userId);

    CrmCustomer getCustomerByPhone(String phone);

    CrmCustomer getCustomerByEmail(String email);

    List<CrmCustomer> getAllCustomers();

    org.springframework.data.domain.Page<CustomerDTO> getCustomers(Integer merchantId, String keyword, String level, String status, LocalDate startDate, LocalDate endDate, Pageable pageable);

    org.springframework.data.domain.Page<CrmCustomer> searchCustomers(String keyword, String level, String status, Pageable pageable);

    CustomerDTO createCustomer(CustomerDTO customerDTO, Integer merchantId);

    CustomerDTO updateCustomer(Integer id, CustomerDTO customerDTO, Integer merchantId);

    boolean deleteCustomer(Integer id, Integer merchantId);

    void batchDeleteCustomers(List<Integer> ids);

    CustomerDTO addTag(Integer customerId, String tagName, Integer merchantId);

    CustomerDTO removeTag(Integer customerId, Integer tagId, Integer merchantId);

    List<CrmCustomerTag> getCustomerTags(Integer customerId);

    List<CrmCustomerFollowup> getFollowups(Integer customerId, Integer merchantId);

    CrmCustomerFollowup addFollowup(Integer customerId, String content, String followupType, java.time.LocalDateTime nextFollowupTime, Integer merchantId);

    List<CrmCustomerFollowup> getCustomerFollowups(Integer customerId);

    List<CrmCustomerFollowup> getUpcomingFollowups();

    CrmCustomer updateCustomerConsumption(Integer customerId, java.math.BigDecimal amount);

    CustomerPortraitDTO getCustomerPortrait(Integer customerId, Integer merchantId);

    Map<String, Object> getCustomerProfile(Integer customerId);

    CustomerStatsDTO getCustomerStats(Integer merchantId);

    List<CrmCustomer> getHighValueCustomers();

    List<CrmCustomer> getInactiveCustomers(Integer days);

    CrmCustomer assignCustomerToOwner(Integer customerId, Integer ownerId);

    CrmCustomer updateCustomerStatus(Integer customerId, String status);

    CrmCustomer autoArchiveCustomer(Integer customerId);

    byte[] exportCustomers(Integer merchantId, String keyword, String level, String status, LocalDate startDate, LocalDate endDate, String format);

    CrmCustomer saveOrUpdateCustomer(CrmCustomer customer);

    CrmCustomer createCrmCustomer(CrmCustomer customer);
}
