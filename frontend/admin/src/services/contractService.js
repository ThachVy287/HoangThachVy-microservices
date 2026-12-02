
import axios from 'axios'

const API_URL = 'http://localhost:8083/api/contracts'

const contractService = {
  // Lấy danh sách hợp đồng
  getAllContracts: async () => {
    const response = await axios.get(API_URL)
    return response.data
  },

  // Lấy hợp đồng theo ID
  getContractById: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`)
    return response.data
  },

  // Thêm hợp đồng
  createContract: async (contractData) => {
    const response = await axios.post(API_URL, contractData)
    return response.data
  },

  // Xóa hợp đồng
  deleteContract: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`)
    return response.data
  },
}

export default contractService
