package com.petshop;

import com.petshop.dto.RuleEngineExecuteRequest;
import com.petshop.dto.RuleEngineResult;
import com.petshop.entity.RiskRuleConfig;
import com.petshop.service.RiskRuleConfigService;
import com.petshop.service.RuleEngineService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class RuleEngineTest {

    @Autowired
    private RuleEngineService ruleEngineService;

    @Autowired
    private RiskRuleConfigService riskRuleConfigService;

    @Test
    public void testSensitiveWordRule() {
        Map<String, Object> context = new HashMap<>();
        context.put("content", "出售宠物猫");

        RuleEngineExecuteRequest request = new RuleEngineExecuteRequest();
        request.setRuleType("sensitive_word");
        request.setEntityType("content");
        request.setEntityId(1);
        request.setUserId(1);
        request.setContext(context);

        List<RuleEngineResult> results = ruleEngineService.executeAll(request);
        
        assertNotNull(results);
        assertTrue(results.size() > 0, "应该触发敏感词规则");
        
        RuleEngineResult result = results.get(0);
        assertTrue(result.isTriggered());
        assertEquals("block", result.getActionType());
    }

    @Test
    public void testPriceMonitorRule() {
        Map<String, Object> context = new HashMap<>();
        context.put("price", 100.0);
        context.put("baseline_price", 1500.0);

        RuleEngineExecuteRequest request = new RuleEngineExecuteRequest();
        request.setRuleType("price_monitor");
        request.setEntityType("product");
        request.setEntityId(1);
        request.setMerchantId(1);
        request.setContext(context);

        List<RuleEngineResult> results = ruleEngineService.executeAll(request);
        
        assertNotNull(results);
        
        boolean priceRuleTriggered = results.stream()
                .anyMatch(r -> r.getRuleCode().startsWith("PM_"));
        assertTrue(priceRuleTriggered, "应该触发价格监控规则");
    }

    @Test
    public void testGetEnabledRules() {
        List<RiskRuleConfigDTO> rules = riskRuleConfigService.getEnabledRules();
        
        assertNotNull(rules);
        assertTrue(rules.size() > 0, "应该有启用的规则");
        
        rules.forEach(rule -> {
            assertNotNull(rule.getRuleCode());
            assertNotNull(rule.getRuleName());
            assertTrue(rule.getEnabled());
        });
    }

    @Test
    public void testRulePriority() {
        List<RiskRuleConfigDTO> rules = riskRuleConfigService.getAllRules();
        
        assertNotNull(rules);
        
        for (int i = 0; i < rules.size() - 1; i++) {
            RiskRuleConfigDTO current = rules.get(i);
            RiskRuleConfigDTO next = rules.get(i + 1);
            
            assertTrue(current.getPriority() >= next.getPriority(),
                    "规则应该按优先级降序排列");
        }
    }
}
