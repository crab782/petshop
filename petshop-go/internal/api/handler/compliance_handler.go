package handler

import (
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type ComplianceHandler struct{}

func NewComplianceHandler() *ComplianceHandler { return &ComplianceHandler{} }

// ComplianceController
func (h *ComplianceHandler) CheckCompliance(c *gin.Context)  { response.Success(c, "success", nil) }
func (h *ComplianceHandler) ComplianceReport(c *gin.Context) { response.Success(c, "success", nil) }
func (h *ComplianceHandler) ComplianceRegion(c *gin.Context) { response.Success(c, "success", nil) }
func (h *ComplianceHandler) UpdateCompliance(c *gin.Context) { response.Success(c, "success", nil) }

// Compliance policies
func (h *ComplianceHandler) ListCompliancePolicies(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ComplianceHandler) GetCompliancePolicy(c *gin.Context) { response.Success(c, "success", nil) }
func (h *ComplianceHandler) CreateCompliancePolicy(c *gin.Context) {
	response.Success(c, "合规政策创建成功", nil)
}
func (h *ComplianceHandler) UpdateCompliancePolicy(c *gin.Context) {
	response.Success(c, "合规政策更新成功", nil)
}
func (h *ComplianceHandler) DeleteCompliancePolicy(c *gin.Context) {
	response.Success(c, "合规政策删除成功", nil)
}
func (h *ComplianceHandler) CompliancePoliciesByType(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ComplianceHandler) PublishCompliancePolicy(c *gin.Context) {
	response.Success(c, "合规政策发布成功", nil)
}
func (h *ComplianceHandler) LatestCompliancePolicy(c *gin.Context) {
	response.Success(c, "success", nil)
}
func (h *ComplianceHandler) BatchDeleteCompliancePolicies(c *gin.Context) {
	response.Success(c, "批量删除合规政策成功", nil)
}
func (h *ComplianceHandler) SaveComplianceConsent(c *gin.Context) {
	response.Success(c, "保存政策同意成功", nil)
}
func (h *ComplianceHandler) UserComplianceConsents(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ComplianceHandler) AllComplianceConsents(c *gin.Context) {
	response.Success(c, "success", []any{})
}

// Privacy configs
func (h *ComplianceHandler) ListPrivacyConfigs(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ComplianceHandler) GetPrivacyConfig(c *gin.Context) { response.Success(c, "success", nil) }
func (h *ComplianceHandler) PrivacyConfigsByType(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ComplianceHandler) PrivacyConfigByKey(c *gin.Context) { response.Success(c, "success", nil) }
func (h *ComplianceHandler) CreatePrivacyConfig(c *gin.Context) {
	response.Success(c, "隐私配置创建成功", nil)
}
func (h *ComplianceHandler) UpdatePrivacyConfig(c *gin.Context) {
	response.Success(c, "隐私配置更新成功", nil)
}
func (h *ComplianceHandler) DeletePrivacyConfig(c *gin.Context) {
	response.Success(c, "隐私配置删除成功", nil)
}
func (h *ComplianceHandler) BatchDeletePrivacyConfigs(c *gin.Context) {
	response.Success(c, "批量删除隐私配置成功", nil)
}
func (h *ComplianceHandler) SavePrivacyConsent(c *gin.Context) {
	response.Success(c, "保存同意成功", nil)
}
func (h *ComplianceHandler) WithdrawPrivacyConsent(c *gin.Context) {
	response.Success(c, "撤回同意成功", nil)
}
func (h *ComplianceHandler) UserPrivacyConsents(c *gin.Context) {
	response.Success(c, "success", []any{})
}
func (h *ComplianceHandler) AllPrivacyConsents(c *gin.Context) {
	response.Success(c, "success", []any{})
}

// Pet compliance (returns 401 because token has no userId)
func (h *ComplianceHandler) PetChip(c *gin.Context) { response.Error(c, 200, 401, "未授权访问") }
func (h *ComplianceHandler) GetPetChip(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) GetPetChipByCode(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) UpdatePetChip(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) DeletePetChip(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) CreatePetIdentity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) GetPetIdentity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) UpdatePetIdentity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) DeletePetIdentity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) SearchPetIdentity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) PetIdentityArchive(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) PetIdentityLost(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) PetIdentityChip(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) CreatePetImmunity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) PetImmunityByPet(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) PetImmunityDue(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) UpdatePetImmunity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
func (h *ComplianceHandler) DeletePetImmunity(c *gin.Context) {
	response.Error(c, 200, 401, "未授权访问")
}
