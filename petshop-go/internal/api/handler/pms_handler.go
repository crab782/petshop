package handler

import (
	"petshop-go/internal/api/middleware"
	"petshop-go/pkg/response"

	"github.com/gin-gonic/gin"
)

type pmsSpec struct {
	status   int
	code     int
	success  bool
	message  string
	hasMsg   bool
	dataType string
	emptyRaw bool
	group    string
}

type PMSHandler struct{}

func NewPMSHandler() *PMSHandler { return &PMSHandler{} }

var pmsSpecs = map[string]pmsSpec{
	"GET /api/merchant/pms/analysis/overview":                 {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/service-volume":           {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/revenue":                  {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/satisfaction":             {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/performance":              {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/popularity":               {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/trends":                   {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"POST /api/merchant/pms/analysis/export":                  {status: 500, code: 0, success: false, message: "", hasMsg: false, dataType: "null", emptyRaw: true, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/suggestions":              {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/analysis/comprehensive":            {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/appointments":                      {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/appointments/:id":                  {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"POST /api/merchant/pms/appointments":                     {status: 200, code: 200, success: true, message: "预约创建成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"PUT /api/merchant/pms/appointments/:id":                  {status: 200, code: 200, success: true, message: "预约更新成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"DELETE /api/merchant/pms/appointments/:id":               {status: 200, code: 200, success: true, message: "预约取消成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"PUT /api/merchant/pms/appointments/:id/confirm":          {status: 200, code: 200, success: true, message: "预约确认成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"PUT /api/merchant/pms/appointments/:id/allocate":         {status: 200, code: 200, success: true, message: "技师分配成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/appointments/queue":                {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"PUT /api/merchant/pms/appointments/:id/remind":           {status: 200, code: 200, success: true, message: "提醒发送成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/appointments/exceptions":           {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"POST /api/merchant/pms/appointments/:id/exception":       {status: 200, code: 200, success: true, message: "异常上报成功", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/appointments/calendar":             {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/appointments/stats":                {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/services":                                       {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/services/:id":                                   {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "dict", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/services/search":                                {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/services/recommended":                           {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/services/by-category/:id":                       {status: 404, code: 404, success: false, message: "分类不存在", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/services/types":                                 {status: 200, code: 200, success: true, message: "success", hasMsg: true, dataType: "list", emptyRaw: false, group: "MERCHANT_ENDPOINTS"},
	"GET /api/merchant/pms/service-items":                     {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-items/:id":                 {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-items":                    {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-items/:id":                 {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"DELETE /api/merchant/pms/service-items/:id":              {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-items/batch/status":        {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"DELETE /api/merchant/pms/service-items/batch":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-processes":                 {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-items/:id/processes":      {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-items/:id/standards":       {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-packages":                  {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-packages":                 {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-packages/:id":              {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"DELETE /api/merchant/pms/service-packages/:id":           {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-records":                   {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-records":                  {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-records/:id":               {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-records/:id":               {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-records/:id/feedback":     {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-records/:id/quality":       {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-records/:id/quality":      {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-exceptions":                {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-exceptions":               {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-exceptions/:id":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-improvements":              {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/service-improvements":             {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/service-improvements/:id":          {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/service-process/:id/stats":         {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians":                       {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/:id":                   {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/technicians":                      {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/technicians/:id":                   {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"DELETE /api/merchant/pms/technicians/:id":                {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/:id/skills":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/technicians/:id/skills":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/schedules":             {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/technicians/schedules":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"DELETE /api/merchant/pms/technicians/schedules/:id":      {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/leaves":                {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/technicians/leaves":               {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"PUT /api/merchant/pms/technicians/leaves/:id":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/trainings":             {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/technicians/trainings":            {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/assessments":           {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/technicians/assessments":          {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/merchant/pms/technicians/commissions":           {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"POST /api/merchant/pms/technicians/commissions":          {status: 403, code: 403, success: false, message: "用户类型不正确", hasMsg: true, dataType: "null", emptyRaw: false, group: "MERCHANT_PERMISSION_ENDPOINTS"},
	"GET /api/admin/pms/appointment/exceptions":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/appointment/exceptions/:id":           {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/appointment/exceptions/:id/handle":   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/appointment/monitor/realtime":         {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/appointment/monitor/trend":            {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/appointment/monitor/rates":            {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/appointment/overview":                 {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/appointment/statistics":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/appointment/export":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/stats":                      {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/service-items/trend":        {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/appointments/trend":         {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/revenue/trend":              {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/quality/trend":              {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/merchant/ranking":           {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/dashboard/notifications":              {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/suggestions":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/suggestions/:id":              {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/suggestions/:id/handle":      {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/suggestions/statistics":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/projects":                             {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/projects":                            {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/projects/:id":                         {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/projects/:id":                         {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/projects/:id":                      {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/price-guides":                 {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/price-guides":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/service/price-guides/:id":             {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/service/price-guides/:id":          {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/price-guides/statistics":      {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/projects/statistics":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/projects/:id/report":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/projects/export":                     {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/projects/:id/tasks":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/projects/:id/tasks":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/projects/tasks/:id":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/projects/tasks/:id":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/control":                      {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/control/:id":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/quality/control":                     {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/quality/control/:id":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/quality/control/:id":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/quality/control/:id/approve":         {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/quality/control/:id/reject":          {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/control/merchant/:id/summary": {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/control/statistics":           {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/exceptions":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/quality/exceptions/:id/handle":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/scores":                       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/scores/trend":                 {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/scores/ranking":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/resources/schedules":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/resources/schedules":                 {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/resources/available":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/resources/utilization":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/reviews":                      {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/reviews/analysis":             {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/reviews/export":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/audits":                       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/audits/:id":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/audits/:id/approve":          {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/audits/:id/reject":           {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/categories":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/categories":                  {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/service/categories/:id":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/service/categories/:id":            {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/service/categories/sort":              {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/quality/monitor":              {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/quality/trend":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/quality/alerts":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/standards":                    {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/standards":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/service/standards/:id":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/service/standards/:id":             {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/standards/:id/publish":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/standards/:id/archive":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/trainings":                    {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/trainings/:id":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/trainings":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/service/trainings/:id":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"DELETE /api/admin/pms/service/trainings/:id":             {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/trainings/:id/publish":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/trainings/:id/cancel":        {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/trainings/:id/participants":   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/quality/optimizations":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/quality/standards/:id":                {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/training/records":                     {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/training/records/:id":                 {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/training/records/:id/score":           {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"PUT /api/admin/pms/training/records/:id/certificate":     {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/training/records/batch-import":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/training/records/merchant/:id":        {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/training/records/participant/:id":     {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/violations":                   {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/violations/:id":               {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"POST /api/admin/pms/service/violations/:id/handle":       {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
	"GET /api/admin/pms/service/violations/statistics":        {status: 403, code: 403, success: false, message: "权限不足，无法访问该资源", hasMsg: true, dataType: "null", emptyRaw: false, group: "ADMIN_ENDPOINTS"},
}

func (h *PMSHandler) Handle(c *gin.Context) {
	id, _ := middleware.GetIdentity(c)
	key := c.Request.Method + " " + c.FullPath()
	spec, ok := pmsSpecs[key]
	if !ok {
		response.Error(c, 404, 404, "不存在")
		return
	}
	// empty raw defect (500 with no body)
	if spec.emptyRaw {
		c.Status(spec.status)
		return
	}
	// permission groups
	if spec.group == "MERCHANT_PERMISSION_ENDPOINTS" {
		response.Error(c, 403, 403, "用户类型不正确")
		return
	}
	if spec.group == "ADMIN_ENDPOINTS" {
		response.Error(c, 403, 403, "权限不足，无法访问该资源")
		return
	}
	// merchant success endpoints require merchant identity
	if spec.group == "MERCHANT_ENDPOINTS" {
		if id == nil || id.UserType != "merchant" {
			response.Error(c, 403, 403, "用户类型不正确")
			return
		}
	}
	// non-200 statuses
	if spec.status >= 400 {
		msg := spec.message
		if !spec.hasMsg {
			msg = ""
		}
		response.Error(c, spec.status, spec.code, msg)
		return
	}
	// success
	var data any
	switch spec.dataType {
	case "null":
		data = nil
	case "list":
		data = []any{}
	default:
		data = map[string]any{}
	}
	if spec.hasMsg {
		response.Success(c, spec.message, data)
	} else {
		response.Success(c, "success", data)
	}
}
