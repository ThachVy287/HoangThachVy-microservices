
import axios from 'axios'

const API_URL = 'http://localhost:8081/api/rooms'

const roomService = {
  // 1. Lấy danh sách tất cả phòng
  getAllRooms: async () => {
    const response = await axios.get(API_URL)
    return response.data
  },

  // 2. Lấy thông tin phòng theo ID
  getRoomById: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`)
    return response.data
  },

  // 3. Thêm phòng mới
  createRoom: async (roomData) => {
    const response = await axios.post(API_URL, roomData)
    return response.data
  },

  // 4. Cập nhật thông tin phòng
  updateRoom: async (id, roomData) => {
    const response = await axios.put(`${API_URL}/${id}`, roomData)
    return response.data
  },

  // 5. Xóa phòng
  deleteRoom: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`)
    return response.data
  },
}

export default roomService
