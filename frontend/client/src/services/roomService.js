
import axios from 'axios'

const API_URL = 'http://localhost:8081/api/rooms'

const roomService = {
  // Lấy danh sách phòng
  getAllRooms: async () => {
    const response = await axios.get(API_URL)
    return response.data
  },

  // Lấy thông tin phòng theo ID
  getRoomById: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`)
    return response.data
  },
}

export default roomService
