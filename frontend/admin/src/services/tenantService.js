
import axios from 'axios'

const API_URL = 'http://localhost:8082/api/tenants'

const tenantService = {
  // Lấy danh sách người thuê
  getAllTenants: async () => {
    const response = await axios.get(API_URL)
    return response.data
  },

  // Lấy thông tin người thuê theo ID
  getTenantById: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`)
    return response.data
  },

  // Thêm người thuê
  createTenant: async (tenantData) => {
    const response = await axios.post(API_URL, tenantData)
    return response.data
  },

  // Cập nhật người thuê
  updateTenant: async (id, tenantData) => {
    const response = await axios.put(`${API_URL}/${id}`, tenantData)
    return response.data
  },

  // Xóa người thuê
  deleteTenant: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`)
    return response.data
  },
}

export default tenantService
