/**
 * 宠物身份备案 API 模块
 * 提供宠物身份信息的增删改查、芯片管理、电子档案等功能
 */

import request from '@/api/request'

/**
 * 获取宠物身份列表
 * @param {Object} params - 查询参数
 * @param {string} params.name - 宠物名称（模糊搜索）
 * @param {string} params.type - 宠物类型（猫/狗/其他）
 * @param {string} params.gender - 性别（male/female）
 * @param {string} params.healthStatus - 健康状态（healthy/sick/recovering）
 * @param {number} params.page - 页码，默认 1
 * @param {number} params.pageSize - 每页数量，默认 10
 * @returns {Promise} 宠物列表数据
 */
export function getPetIdentityList(params) {
  return request({
    url: '/api/compliance/pet-identity/list',
    method: 'get',
    params
  })
}

/**
 * 获取宠物身份详情
 * @param {number|string} id - 宠物 ID
 * @returns {Promise} 宠物详情数据
 */
export function getPetIdentityDetail(id) {
  return request({
    url: `/api/compliance/pet-identity/${id}`,
    method: 'get'
  })
}

/**
 * 创建宠物身份
 * @param {Object} data - 宠物信息
 * @param {string} data.name - 宠物名称
 * @param {string} data.type - 宠物类型
 * @param {string} data.breed - 品种
 * @param {number} data.age - 年龄
 * @param {string} data.gender - 性别
 * @param {string} data.color - 颜色
 * @param {number} data.weight - 体重（kg）
 * @param {string} data.healthStatus - 健康状态
 * @param {boolean} data.neutered - 是否绝育
 * @param {string} data.description - 描述
 * @param {string} data.avatar - 头像 URL
 * @returns {Promise} 创建结果
 */
export function createPetIdentity(data) {
  return request({
    url: '/api/compliance/pet-identity',
    method: 'post',
    data
  })
}

/**
 * 更新宠物身份
 * @param {number|string} id - 宠物 ID
 * @param {Object} data - 宠物信息
 * @returns {Promise} 更新结果
 */
export function updatePetIdentity(id, data) {
  return request({
    url: `/api/compliance/pet-identity/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除宠物身份
 * @param {number|string} id - 宠物 ID
 * @returns {Promise} 删除结果
 */
export function deletePetIdentity(id) {
  return request({
    url: `/api/compliance/pet-identity/${id}`,
    method: 'delete'
  })
}

/**
 * 搜索宠物身份
 * @param {Object} params - 搜索参数
 * @param {string} params.keyword - 搜索关键词（名称、芯片编码等）
 * @param {string} params.chipCode - 芯片编码
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @returns {Promise} 搜索结果
 */
export function searchPetIdentities(params) {
  return request({
    url: '/api/compliance/pet-identity/search',
    method: 'get',
    params
  })
}

/**
 * 生成宠物电子档案
 * @param {number|string} id - 宠物 ID
 * @returns {Promise} 档案数据（包含二维码/条形码信息）
 */
export function generateArchive(id) {
  return request({
    url: `/api/compliance/pet-identity/${id}/archive`,
    method: 'post'
  })
}

/**
 * 宠物丢失登记
 * @param {number|string} id - 宠物 ID
 * @param {Object} data - 丢失信息
 * @param {string} data.lostTime - 丢失时间
 * @param {string} data.lostLocation - 丢失地点
 * @param {string} data.contactPhone - 联系电话
 * @param {string} data.description - 丢失描述
 * @returns {Promise} 登记结果
 */
export function registerLost(id, data) {
  return request({
    url: `/api/compliance/pet-identity/${id}/lost`,
    method: 'post',
    data
  })
}

/**
 * 获取芯片信息
 * @param {number|string} petId - 宠物 ID
 * @returns {Promise} 芯片信息
 */
export function getChipInfo(petId) {
  return request({
    url: `/api/compliance/pet-identity/${petId}/chip`,
    method: 'get'
  })
}

/**
 * 录入或更新芯片信息
 * @param {number|string} petId - 宠物 ID
 * @param {Object} data - 芯片信息
 * @param {string} data.chipCode - 芯片编码（15 位数字）
 * @param {string} data.implantTime - 植入时间
 * @param {string} data.implantLocation - 植入位置
 * @param {string} data.brand - 芯片品牌
 * @returns {Promise} 芯片信息保存结果
 */
export function saveChipInfo(petId, data) {
  return request({
    url: `/api/compliance/pet-identity/${petId}/chip`,
    method: 'post',
    data
  })
}

/**
 * 获取免疫记录
 * @param {number|string} petId - 宠物 ID
 * @returns {Promise} 免疫记录列表
 */
export function getVaccinationRecords(petId) {
  return request({
    url: `/api/compliance/pet-identity/${petId}/vaccinations`,
    method: 'get'
  })
}

/**
 * 添加免疫记录
 * @param {number|string} petId - 宠物 ID
 * @param {Object} data - 免疫记录信息
 * @param {string} data.vaccineName - 疫苗名称
 * @param {string} data.vaccinationTime - 接种时间
 * @param {string} data.hospital - 接种医院
 * @param {string} data.nextVaccinationTime - 下次接种时间
 * @param {string} data.remark - 备注
 * @returns {Promise} 免疫记录添加结果
 */
export function addVaccinationRecord(petId, data) {
  return request({
    url: `/api/compliance/pet-identity/${petId}/vaccinations`,
    method: 'post',
    data
  })
}

/**
 * 下载宠物电子档案（PDF）
 * @param {number|string} id - 宠物 ID
 * @returns {Promise} Blob 数据
 */
export function downloadArchive(id) {
  return request({
    url: `/api/compliance/pet-identity/${id}/archive/download`,
    method: 'get',
    responseType: 'blob'
  })
}
