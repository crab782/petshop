package com.petshop;

import org.junit.platform.suite.api.IncludeTags;
import org.junit.platform.suite.api.SelectPackages;
import org.junit.platform.suite.api.Suite;
import org.junit.platform.suite.api.SuiteDisplayName;

@Suite
@SuiteDisplayName("PetShop 集成测试套件")
@SelectPackages({
    "com.petshop.integration"
})
@IncludeTags({"integration"})
public class IntegrationTestSuite {
}
