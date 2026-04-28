package com.petshop;

import org.junit.platform.suite.api.ExcludeTags;
import org.junit.platform.suite.api.IncludeTags;
import org.junit.platform.suite.api.SelectPackages;
import org.junit.platform.suite.api.Suite;
import org.junit.platform.suite.api.SuiteDisplayName;

@Suite
@SuiteDisplayName("PetShop 单元测试套件")
@SelectPackages({
    "com.petshop.service",
    "com.petshop.controller",
    "com.petshop.util"
})
@ExcludeTags({"integration", "performance"})
public class UnitTestSuite {
}
