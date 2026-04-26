package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmCustomerTag;
import com.petshop.entity.CrmCustomerFollowup;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface CrmCustomerService {

    CrmCustomer getCustomerById(Integer id);

    CrmCustomer getCustomerByUserId(Integer userId);

    CrmCustomer getCustomerByPhone(String phone);

    CrmCustomer getCustomerByEmail(String email);

    List<CrmCustomer> getAllCustomers();

    org.springframework.data.domain.Page<CrmCustomer> getCustomers(Pageable pageable);

    org.springframework.data.domain.Page<CrmCustomer> searchCustomers(String keyword, String level, String status, Pageable pageable);

    CrmCustomer createCustomer(CrmCustomer customer);

    CrmCustomer updateCustomer(CrmCustomer customer);

    void deleteCustomer(Integer id);

    void batchDeleteCustomers(List<Integer> ids);

    CrmCustomer addTagToCustomer(Integer customerId, String tagName);

    CrmCustomer removeTagFromCustomer(Integer customerId, String tagName);

    List<CrmCustomerTag> getCustomerTags(Integer customerId);

    CrmCustomerFollowup createFollowup(CrmCustomerFollowup followup);

    List<CrmCustomerFollowup> getCustomerFollowups(Integer customerId);

    List<CrmCustomerFollowup> getUpcomingFollowups();

    CrmCustomer updateCustomerConsumption(Integer customerId, java.math.BigDecimal amount);

    Map<String, Object> getCustomerProfile(Integer customerId);

    Map<String, Object> getCustomerStatistics();

    List<CrmCustomer> getHighValueCustomers();

    List<CrmCustomer> getInactiveCustomers(Integer days);

    CrmCustomer assignCustomerToOwner(Integer customerId, Integer ownerId);

    CrmCustomer updateCustomerStatus(Integer customerId, String status);

    CrmCustomer autoArchiveCustomer(Integer customerId);
}
