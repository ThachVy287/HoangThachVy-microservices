import { useEffect, useMemo, useState } from 'react'
import roomService from './services/roomService'
import tenantService from './services/tenantService'
import contractService from './services/contractService'
import { getCurrentUser } from './services/authService'
import './App.css'

const menuItems = [
  { id: 'dashboard', icon: '▦', label: 'Tổng quan' },
  { id: 'rooms', icon: '⌂', label: 'Quản lý phòng' },
  { id: 'tenants', icon: '♙', label: 'Quản lý người thuê' },
  { id: 'contracts', icon: '▤', label: 'Quản lý hợp đồng' },
]

const emptyRoom = {
  roomCode: '',
  roomName: '',
  area: '',
  monthlyPrice: '',
  status: 'AVAILABLE',
  description: '',
}

const emptyTenant = {
  fullName: '',
  phone: '',
  identityNumber: '',
  email: '',
  address: '',
  dateOfBirth: '',
}

const emptyContract = {
  roomId: '',
  tenantId: '',
  startDate: '',
  endDate: '',
  deposit: '',
}

function getErrorMessage(err, fallback) {
  if (err.response) {
    const data = err.response.data
    return data?.message || data?.error || `Backend trả về lỗi HTTP ${err.response.status}`
  }

  if (err.request) {
    return `Không nhận được phản hồi từ máy chủ. ${err.message}`
  }

  return err.message || fallback
}

function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard')

  // MOCK AUTHENTICATION
  const currentUser = getCurrentUser()

  useEffect(() => {
    console.log('Thông tin tài khoản giả lập:', {
      id: currentUser.id,
      username: currentUser.username,
      fullName: currentUser.fullName,
      role: currentUser.role,
    })
  }, [])

  // ROOM
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [showModal, setShowModal] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [formData, setFormData] = useState({ ...emptyRoom })
  const [saving, setSaving] = useState(false)

  // TENANT
  const [tenants, setTenants] = useState([])
  const [tenantLoading, setTenantLoading] = useState(false)
  const [tenantError, setTenantError] = useState('')
  const [tenantSearch, setTenantSearch] = useState('')
  const [showTenantModal, setShowTenantModal] = useState(false)
  const [editingTenant, setEditingTenant] = useState(null)
  const [tenantForm, setTenantForm] = useState({ ...emptyTenant })
  const [tenantSaving, setTenantSaving] = useState(false)

  // CONTRACT
  const [contracts, setContracts] = useState([])
  const [contractLoading, setContractLoading] = useState(false)
  const [contractError, setContractError] = useState('')
  const [contractSearch, setContractSearch] = useState('')
  const [contractStatusFilter, setContractStatusFilter] = useState('ALL')
  const [showContractModal, setShowContractModal] = useState(false)
  const [contractSaving, setContractSaving] = useState(false)
  const [contractForm, setContractForm] = useState({ ...emptyContract })

  // NOTIFICATION
  const [notification, setNotification] = useState({
    type: '',
    message: '',
  })

  const showNotification = (type, message) => {
    setNotification({ type, message })
  }

  // =========================================
  // FETCH DATA
  // =========================================

  const fetchRooms = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await roomService.getAllRooms()
      setRooms(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Lỗi lấy danh sách phòng:', err)
      setError(
        getErrorMessage(
          err,
          'Không thể tải danh sách phòng. Vui lòng kiểm tra Room Service.',
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  const fetchTenants = async () => {
    try {
      setTenantLoading(true)
      setTenantError('')

      const data = await tenantService.getAllTenants()
      setTenants(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Lỗi lấy danh sách người thuê:', err)
      setTenantError(
        getErrorMessage(
          err,
          'Không thể tải danh sách người thuê. Vui lòng kiểm tra Tenant Service.',
        ),
      )
    } finally {
      setTenantLoading(false)
    }
  }

  const fetchContracts = async () => {
    try {
      setContractLoading(true)
      setContractError('')

      const data = await contractService.getAllContracts()

      console.log('Dữ liệu hợp đồng nhận được:', data)

      if (!Array.isArray(data)) {
        throw new Error('API không trả về danh sách hợp đồng hợp lệ.')
      }

      setContracts(data)
    } catch (err) {
      console.error('Chi tiết lỗi lấy danh sách hợp đồng:', {
        message: err.message,
        code: err.code,
        status: err.response?.status,
        response: err.response?.data,
        request: err.request,
      })

      setContractError(
        getErrorMessage(err, 'Có lỗi khi gửi yêu cầu lấy hợp đồng.'),
      )
    } finally {
      setContractLoading(false)
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  useEffect(() => {
    if (activeMenu === 'tenants') {
      fetchTenants()
    }
  }, [activeMenu])

  useEffect(() => {
    if (activeMenu === 'contracts') {
      fetchContracts()
      fetchRooms()
      fetchTenants()
    }
  }, [activeMenu])

  // =========================================
  // COMMON HELPERS
  // =========================================

  const activeLabel =
    menuItems.find((item) => item.id === activeMenu)?.label || 'Tổng quan'

  const rentedRooms = rooms.filter(
    (room) => room.status === 'RENTED',
  ).length

  const availableRooms = rooms.filter(
    (room) => room.status === 'AVAILABLE',
  ).length

  const otherRooms = rooms.length - rentedRooms - availableRooms

  const occupancyRate =
    rooms.length > 0
      ? Math.round((rentedRooms / rooms.length) * 100)
      : 0

  const availableRate =
    rooms.length > 0
      ? Math.round((availableRooms / rooms.length) * 100)
      : 0

  const stats = [
    {
      label: 'Tổng số phòng',
      value: rooms.length,
      note: 'Tổng phòng trong hệ thống',
      icon: '⌂',
      color: 'blue',
    },
    {
      label: 'Phòng đang thuê',
      value: rentedRooms,
      note: 'Phòng có trạng thái RENTED',
      icon: '✓',
      color: 'green',
    },
    {
      label: 'Phòng còn trống',
      value: availableRooms,
      note: 'Phòng có trạng thái AVAILABLE',
      icon: '＋',
      color: 'orange',
    },
    {
      label: 'Tổng hợp đồng',
      value: contracts.length,
      note: 'Tổng hợp đồng đã tải',
      icon: '▤',
      color: 'purple',
    },
  ]

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('vi-VN') + ' đ'

  const formatStatus = (status) =>
    ({
      RENTED: 'Đang thuê',
      AVAILABLE: 'Còn trống',
      ACTIVE: 'Đang hiệu lực',
      EXPIRED: 'Đã hết hạn',
      TERMINATED: 'Đã chấm dứt',
    })[status] || status || '—'

  const formatDate = (date) => {
    if (!date) return '—'

    const parts = String(date).slice(0, 10).split('-')

    return parts.length === 3
      ? `${parts[2]}/${parts[1]}/${parts[0]}`
      : String(date)
  }

  const getContractStatusClass = (status) => {
    if (status === 'ACTIVE') return 'active'
    if (status === 'EXPIRED') return 'expired'
    return 'neutral'
  }

  // =========================================
  // FILTER DATA
  // =========================================

  const filteredRooms = useMemo(
    () =>
      rooms.filter((room) => {
        const keyword = searchTerm.trim().toLowerCase()

        return (
          (String(room.roomCode || '').toLowerCase().includes(keyword) ||
            String(room.roomName || '').toLowerCase().includes(keyword)) &&
          (statusFilter === 'ALL' || room.status === statusFilter)
        )
      }),
    [rooms, searchTerm, statusFilter],
  )

  const filteredTenants = useMemo(() => {
    const keyword = tenantSearch.trim().toLowerCase()

    return tenants.filter((tenant) =>
      [
        tenant.fullName,
        tenant.phone,
        tenant.identityNumber,
        tenant.email,
      ].some((value) =>
        String(value || '').toLowerCase().includes(keyword),
      ),
    )
  }, [tenants, tenantSearch])

  const filteredContracts = useMemo(() => {
    const keyword = contractSearch.trim().toLowerCase()

    return contracts.filter((contract) => {
      const matchesSearch = [
        contract.contractCode,
        contract.roomCode,
        contract.roomName,
        contract.tenantName,
        contract.tenantPhone,
      ].some((value) =>
        String(value || '').toLowerCase().includes(keyword),
      )

      return (
        matchesSearch &&
        (contractStatusFilter === 'ALL' ||
          contract.status === contractStatusFilter)
      )
    })
  }, [contracts, contractSearch, contractStatusFilter])

  // =========================================
  // ROOM CRUD
  // =========================================

  const handleOpenCreate = () => {
    setEditingRoom(null)
    setFormData({ ...emptyRoom })
    setShowModal(true)
  }

  const handleOpenEdit = (room) => {
    setEditingRoom(room)

    setFormData({
      roomCode: room.roomCode || '',
      roomName: room.roomName || '',
      area: room.area ?? '',
      monthlyPrice: String(room.monthlyPrice ?? ''),
      status: room.status || 'AVAILABLE',
      description: room.description || '',
    })

    setShowModal(true)
  }

  const handleCloseModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingRoom(null)
    setFormData({ ...emptyRoom })
  }

  const handleInputChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === 'monthlyPrice' ? value.replace(/\D/g, '') : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const roomData = {
      roomCode: formData.roomCode.trim(),
      roomName: formData.roomName.trim(),
      area: Number(formData.area),
      monthlyPrice: Number(formData.monthlyPrice),
      status: formData.status,
      description: formData.description.trim(),
    }

    if (!roomData.roomCode || !roomData.roomName) {
      return showNotification(
        'error',
        'Vui lòng nhập mã phòng và tên phòng.',
      )
    }

    if (!Number.isFinite(roomData.area) || roomData.area <= 0) {
      return showNotification(
        'error',
        'Diện tích phải lớn hơn 0.',
      )
    }

    if (
      !Number.isSafeInteger(roomData.monthlyPrice) ||
      roomData.monthlyPrice <= 0
    ) {
      return showNotification(
        'error',
        'Giá thuê phải là số nguyên lớn hơn 0.',
      )
    }

    try {
      setSaving(true)

      if (editingRoom) {
        await roomService.updateRoom(editingRoom.id, roomData)
        showNotification('success', 'Cập nhật phòng thành công!')
      } else {
        await roomService.createRoom(roomData)
        showNotification('success', 'Thêm phòng mới thành công!')
      }

      setShowModal(false)
      setEditingRoom(null)
      setFormData({ ...emptyRoom })

      await fetchRooms()
    } catch (err) {
      console.error('Lỗi lưu phòng:', err)

      showNotification(
        'error',
        getErrorMessage(
          err,
          'Không thể lưu phòng. Vui lòng kiểm tra dữ liệu.',
        ),
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (room) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa phòng ${room.roomCode} không?`,
      )
    ) {
      return
    }

    try {
      await roomService.deleteRoom(room.id)

      showNotification('success', 'Xóa phòng thành công!')

      await fetchRooms()
    } catch (err) {
      console.error('Lỗi xóa phòng:', err)

      showNotification(
        'error',
        getErrorMessage(
          err,
          'Không thể xóa phòng. Vui lòng thử lại.',
        ),
      )
    }
  }

  // =========================================
  // TENANT CRUD
  // =========================================

  const handleOpenCreateTenant = () => {
    setEditingTenant(null)
    setTenantForm({ ...emptyTenant })
    setShowTenantModal(true)
  }

  const handleOpenEditTenant = (tenant) => {
    setEditingTenant(tenant)

    setTenantForm({
      fullName: tenant.fullName || '',
      phone: tenant.phone || '',
      identityNumber: tenant.identityNumber || '',
      email: tenant.email || '',
      address: tenant.address || '',
      dateOfBirth: tenant.dateOfBirth
        ? String(tenant.dateOfBirth).slice(0, 10)
        : '',
    })

    setShowTenantModal(true)
  }

  const handleCloseTenantModal = () => {
    if (tenantSaving) return

    setShowTenantModal(false)
    setEditingTenant(null)
    setTenantForm({ ...emptyTenant })
  }

  const handleTenantInputChange = (event) => {
    const { name, value } = event.target

    setTenantForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleTenantSubmit = async (event) => {
    event.preventDefault()

    const tenantData = {
      fullName: tenantForm.fullName.trim(),
      phone: tenantForm.phone.trim(),
      identityNumber: tenantForm.identityNumber.trim(),
      email: tenantForm.email.trim(),
      address: tenantForm.address.trim(),
      dateOfBirth: tenantForm.dateOfBirth,
    }

    if (!tenantData.fullName) {
      return showNotification(
        'error',
        'Vui lòng nhập họ và tên người thuê.',
      )
    }

    if (!tenantData.phone) {
      return showNotification(
        'error',
        'Vui lòng nhập số điện thoại.',
      )
    }

    if (!tenantData.identityNumber) {
      return showNotification(
        'error',
        'Vui lòng nhập số CCCD.',
      )
    }

    if (!tenantData.dateOfBirth) {
      return showNotification(
        'error',
        'Vui lòng chọn ngày sinh.',
      )
    }

    try {
      setTenantSaving(true)

      if (editingTenant) {
        await tenantService.updateTenant(
          editingTenant.id,
          tenantData,
        )

        showNotification(
          'success',
          'Cập nhật thông tin người thuê thành công!',
        )
      } else {
        await tenantService.createTenant(tenantData)

        showNotification(
          'success',
          'Thêm người thuê mới thành công!',
        )
      }

      setShowTenantModal(false)
      setEditingTenant(null)
      setTenantForm({ ...emptyTenant })

      await fetchTenants()
    } catch (err) {
      console.error('Lỗi lưu người thuê:', err)

      showNotification(
        'error',
        getErrorMessage(
          err,
          'Không thể lưu thông tin người thuê. Vui lòng kiểm tra dữ liệu.',
        ),
      )
    } finally {
      setTenantSaving(false)
    }
  }

  const handleDeleteTenant = async (tenant) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa người thuê "${tenant.fullName}" không?`,
      )
    ) {
      return
    }

    try {
      await tenantService.deleteTenant(tenant.id)

      showNotification(
        'success',
        'Xóa người thuê thành công!',
      )

      await fetchTenants()
    } catch (err) {
      console.error('Lỗi xóa người thuê:', err)

      showNotification(
        'error',
        getErrorMessage(
          err,
          'Không thể xóa người thuê. Có thể người thuê đang có hợp đồng.',
        ),
      )
    }
  }

  // =========================================
  // CONTRACT CRUD
  // =========================================

  const handleOpenCreateContract = async () => {
    setContractForm({ ...emptyContract })

    try {
      const [roomData, tenantData] = await Promise.all([
        roomService.getAllRooms(),
        tenantService.getAllTenants(),
      ])

      setRooms(Array.isArray(roomData) ? roomData : [])
      setTenants(Array.isArray(tenantData) ? tenantData : [])

      setShowContractModal(true)
    } catch (err) {
      console.error('Lỗi tải dữ liệu tạo hợp đồng:', err)

      showNotification(
        'error',
        'Không thể tải danh sách phòng hoặc người thuê. Vui lòng kiểm tra các Service.',
      )
    }
  }

  const handleCloseContractModal = () => {
    if (contractSaving) return

    setShowContractModal(false)
    setContractForm({ ...emptyContract })
  }

  const handleContractInputChange = (event) => {
    const { name, value } = event.target

    setContractForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleContractSubmit = async (event) => {
    event.preventDefault()

    const contractData = {
      roomId: Number(contractForm.roomId),
      tenantId: Number(contractForm.tenantId),
      startDate: contractForm.startDate,
      endDate: contractForm.endDate,
      deposit: Number(contractForm.deposit),
    }

    if (!contractData.roomId || !contractData.tenantId) {
      return showNotification(
        'error',
        'Vui lòng chọn phòng và người thuê.',
      )
    }

    if (!contractData.startDate || !contractData.endDate) {
      return showNotification(
        'error',
        'Vui lòng chọn ngày bắt đầu và ngày kết thúc.',
      )
    }

    if (contractData.endDate <= contractData.startDate) {
      return showNotification(
        'error',
        'Ngày kết thúc phải sau ngày bắt đầu.',
      )
    }

    if (
      !Number.isFinite(contractData.deposit) ||
      contractData.deposit < 0
    ) {
      return showNotification(
        'error',
        'Tiền cọc phải là số hợp lệ và không được âm.',
      )
    }

    const today = new Date()

    const localToday = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-')

    if (contractData.startDate < localToday) {
      return showNotification(
        'error',
        'Ngày bắt đầu hợp đồng phải từ hôm nay trở đi.',
      )
    }

    try {
      setContractSaving(true)

      await contractService.createContract(contractData)

      showNotification(
        'success',
        'Tạo hợp đồng mới thành công!',
      )

      setShowContractModal(false)
      setContractForm({ ...emptyContract })

      await Promise.all([
        fetchContracts(),
        fetchRooms(),
      ])
    } catch (err) {
      console.error('Lỗi tạo hợp đồng:', err)

      showNotification(
        'error',
        getErrorMessage(
          err,
          'Không thể tạo hợp đồng. Phòng có thể đã được thuê hoặc dữ liệu không hợp lệ.',
        ),
      )
    } finally {
      setContractSaving(false)
    }
  }

  const handleDeleteContract = async (contract) => {
    if (
      !window.confirm(
        `Bạn có chắc chắn muốn xóa hợp đồng "${contract.contractCode}" không?\n\nSau khi xóa, trạng thái phòng sẽ được cập nhật về Còn trống theo nghiệp vụ Backend.`,
      )
    ) {
      return
    }

    try {
      await contractService.deleteContract(contract.id)

      showNotification(
        'success',
        'Xóa hợp đồng thành công!',
      )

      await Promise.all([
        fetchContracts(),
        fetchRooms(),
      ])
    } catch (err) {
      console.error('Lỗi xóa hợp đồng:', err)

      showNotification(
        'error',
        getErrorMessage(
          err,
          'Không thể xóa hợp đồng. Vui lòng thử lại.',
        ),
      )
    }
  }

  // =========================================
  // ROOM TABLE
  // =========================================

  const renderRoomTable = (data) => (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Mã phòng</th>
            <th>Tên phòng</th>
            <th>Diện tích</th>
            <th>Giá thuê / tháng</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {data.map((room) => (
            <tr key={room.id}>
              <td>{room.id}</td>

              <td>
                <strong className="room-code">
                  {room.roomCode}
                </strong>
              </td>

              <td>{room.roomName}</td>

              <td>{room.area} m²</td>

              <td className="room-price">
                {formatPrice(room.monthlyPrice)}
              </td>

              <td>
                <span
                  className={`status ${
                    room.status === 'RENTED'
                      ? 'rented'
                      : 'available'
                  }`}
                >
                  {formatStatus(room.status)}
                </span>
              </td>

              <td>
                <div className="room-actions">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleOpenEdit(room)}
                  >
                    Sửa
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(room)}
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <p className="empty-message">
          Không tìm thấy phòng phù hợp.
        </p>
      )}
    </div>
  )

  // =========================================
  // TENANT TABLE
  // =========================================

  const renderTenantTable = (data) => (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Họ và tên</th>
            <th>Số điện thoại</th>
            <th>Số CCCD</th>
            <th>Email</th>
            <th>Ngày sinh</th>
            <th>Địa chỉ</th>
            <th>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {data.map((tenant) => (
            <tr key={tenant.id}>
              <td>{tenant.id}</td>

              <td>
                <strong className="room-code">
                  {tenant.fullName}
                </strong>
              </td>

              <td>{tenant.phone}</td>
              <td>{tenant.identityNumber}</td>
              <td>{tenant.email || '—'}</td>
              <td>{formatDate(tenant.dateOfBirth)}</td>
              <td>{tenant.address || '—'}</td>

              <td>
                <div className="room-actions">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleOpenEditTenant(tenant)}
                  >
                    Sửa
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDeleteTenant(tenant)}
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <p className="empty-message">
          Không tìm thấy người thuê phù hợp.
        </p>
      )}
    </div>
  )

  // =========================================
  // CONTRACT TABLE
  // =========================================

  const renderContractTable = (data) => (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Mã hợp đồng</th>
            <th>Phòng</th>
            <th>Người thuê</th>
            <th>Ngày bắt đầu</th>
            <th>Ngày kết thúc</th>
            <th>Tiền thuê / tháng</th>
            <th>Tiền cọc</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {data.map((contract) => (
            <tr key={contract.id}>
              <td>{contract.id}</td>

              <td>
                <strong className="room-code">
                  {contract.contractCode}
                </strong>
              </td>

              <td>
                <strong>{contract.roomCode || '—'}</strong>
                <br />
                <small>{contract.roomName || ''}</small>
              </td>

              <td>
                <strong>{contract.tenantName || '—'}</strong>
                <br />
                <small>{contract.tenantPhone || ''}</small>
              </td>

              <td>{formatDate(contract.startDate)}</td>
              <td>{formatDate(contract.endDate)}</td>

              <td className="room-price">
                {formatPrice(contract.monthlyRent)}
              </td>

              <td>{formatPrice(contract.deposit)}</td>

              <td>
                <span
                  className={`status ${getContractStatusClass(
                    contract.status,
                  )}`}
                >
                  {formatStatus(contract.status)}
                </span>
              </td>

              <td>
                <div className="room-actions">
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDeleteContract(contract)}
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <p className="empty-message">
          Không tìm thấy hợp đồng phù hợp.
        </p>
      )}
    </div>
  )

  // =========================================
  // DASHBOARD
  // =========================================

  const renderDashboard = () => (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <span className="welcome-eyebrow">
            ROOM MANAGEMENT SYSTEM
          </span>

          <h2>Xin chào, {currentUser.fullName}! 👋</h2>

          <p>
            Chào mừng bạn quay trở lại hệ thống quản lý phòng trọ.
          </p>
        </div>

        <div className="welcome-icon">⌂</div>
      </section>

      {loading ? (
        <div className="content-card loading-message">
          Đang tải dữ liệu phòng trọ...
        </div>
      ) : error ? (
        <div className="content-card error-message">
          <p>{error}</p>

          <button
            className="primary-button"
            onClick={fetchRooms}
          >
            Thử tải lại
          </button>
        </div>
      ) : (
        <>
          <section className="stats-grid">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.color}`}>
                  {stat.icon}
                </div>

                <div className="stat-content">
                  <p>{stat.label}</p>
                  <h3>{stat.value}</h3>
                  <span>{stat.note}</span>
                </div>
              </article>
            ))}
          </section>

          <section className="dashboard-overview-grid">
            <article className="content-card occupancy-card">
              <div className="section-heading">
                <div>
                  <h2>Tình trạng phòng trọ</h2>
                  <p>Thống kê tình trạng sử dụng phòng</p>
                </div>
              </div>

              <div className="occupancy-main">
                <div className="occupancy-number">
                  <strong>{occupancyRate}%</strong>
                  <span>Tỷ lệ lấp đầy</span>
                </div>

                <div className="occupancy-details">
                  <p>
                    <span className="legend-dot rented-dot" />
                    <span>Đang thuê</span>
                    <strong>{rentedRooms}</strong>
                  </p>

                  <p>
                    <span className="legend-dot available-dot" />
                    <span>Còn trống</span>
                    <strong>{availableRooms}</strong>
                  </p>

                  {otherRooms > 0 && (
                    <p>
                      <span className="legend-dot other-dot" />
                      <span>Trạng thái khác</span>
                      <strong>{otherRooms}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="occupancy-track">
                <div
                  className="occupancy-rented"
                  style={{
                    width: `${occupancyRate}%`,
                  }}
                />

                <div
                  className="occupancy-available"
                  style={{
                    width: `${availableRate}%`,
                  }}
                />

                {otherRooms > 0 && (
                  <div
                    className="occupancy-other"
                    style={{
                      width: `${
                        (otherRooms / rooms.length) * 100
                      }%`,
                    }}
                  />
                )}
              </div>

              <div className="occupancy-footer">
                <span>Tổng số phòng</span>
                <strong>{rooms.length} phòng</strong>
              </div>
            </article>

            <article className="content-card quick-summary-card">
              <div className="section-heading">
                <div>
                  <h2>Tổng quan hệ thống</h2>
                  <p>Các thông tin quản lý chính</p>
                </div>
              </div>

              <div className="quick-summary-list">
                <button
                  type="button"
                  className="quick-summary-item"
                  onClick={() => setActiveMenu('rooms')}
                >
                  <span className="quick-summary-icon blue">
                    ⌂
                  </span>

                  <span>
                    <strong>Quản lý phòng</strong>
                    <small>Thêm và quản lý phòng trọ</small>
                  </span>

                  <b>{rooms.length}</b>
                  <span className="quick-summary-arrow">›</span>
                </button>

                <button
                  type="button"
                  className="quick-summary-item"
                  onClick={() => setActiveMenu('tenants')}
                >
                  <span className="quick-summary-icon green">
                    ♙
                  </span>

                  <span>
                    <strong>Quản lý người thuê</strong>
                    <small>Thông tin người thuê phòng</small>
                  </span>

                  <b>{tenants.length}</b>
                  <span className="quick-summary-arrow">›</span>
                </button>

                <button
                  type="button"
                  className="quick-summary-item"
                  onClick={() => setActiveMenu('contracts')}
                >
                  <span className="quick-summary-icon purple">
                    ▤
                  </span>

                  <span>
                    <strong>Quản lý hợp đồng</strong>
                    <small>Theo dõi hợp đồng thuê phòng</small>
                  </span>

                  <b>{contracts.length}</b>
                  <span className="quick-summary-arrow">›</span>
                </button>
              </div>
            </article>
          </section>

          <section className="content-card recent-rooms-card">
            <div className="section-heading">
              <div>
                <h2>Danh sách phòng trọ</h2>
                <p>Dữ liệu được lấy trực tiếp từ Room Service</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActiveMenu('rooms')}
              >
                Xem tất cả →
              </button>
            </div>

            {rooms.length === 0 ? (
              <p className="empty-message">
                Chưa có phòng trọ nào trong hệ thống.
              </p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Mã phòng</th>
                      <th>Tên phòng</th>
                      <th>Diện tích</th>
                      <th>Giá thuê / tháng</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rooms.slice(0, 5).map((room) => (
                      <tr key={room.id}>
                        <td>
                          <strong className="room-code">
                            {room.roomCode}
                          </strong>
                        </td>

                        <td>{room.roomName}</td>
                        <td>{room.area} m²</td>

                        <td className="room-price">
                          {formatPrice(room.monthlyPrice)}
                        </td>

                        <td>
                          <span
                            className={`status ${
                              room.status === 'RENTED'
                                ? 'rented'
                                : 'available'
                            }`}
                          >
                            {formatStatus(room.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="demo-note">
              API: localhost:8081/api/rooms
            </p>
          </section>
        </>
      )}
    </div>
  )

  // =========================================
  // ROOMS PAGE
  // =========================================

  const renderRoomsPage = () => (
    <div className="dashboard">
      <section className="stats-grid">
        {stats.slice(0, 3).map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}>
              {stat.icon}
            </div>

            <div className="stat-content">
              <p>{stat.label}</p>
              <h3>{stat.value}</h3>
              <span>{stat.note}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Quản lý phòng trọ</h2>
            <p>
              Thêm, sửa, xóa và tìm kiếm thông tin phòng trọ
            </p>
          </div>

          <button
            className="primary-button"
            onClick={handleOpenCreate}
          >
            + Thêm phòng
          </button>
        </div>

        <div className="room-toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Tìm theo mã phòng hoặc tên phòng..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="AVAILABLE">Còn trống</option>
            <option value="RENTED">Đang thuê</option>
          </select>

          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setSearchTerm('')
              setStatusFilter('ALL')
              fetchRooms()
            }}
          >
            ↻ Làm mới
          </button>
        </div>

        {loading ? (
          <p className="loading-message">
            Đang tải dữ liệu phòng...
          </p>
        ) : error ? (
          <div className="error-message">
            <p>{error}</p>

            <button
              className="primary-button"
              onClick={fetchRooms}
            >
              Thử lại
            </button>
          </div>
        ) : (
          <>
            <div className="table-summary">
              Tìm thấy <strong>{filteredRooms.length}</strong> phòng
            </div>

            {renderRoomTable(filteredRooms)}
          </>
        )}
      </section>
    </div>
  )

  // =========================================
  // TENANTS PAGE
  // =========================================

  const renderTenantsPage = () => (
    <div className="dashboard">
      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon blue">♙</div>

          <div className="stat-content">
            <p>Tổng người thuê</p>
            <h3>{tenants.length}</h3>
            <span>Tổng người thuê trong hệ thống</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon green">✓</div>

          <div className="stat-content">
            <p>Kết quả tìm kiếm</p>
            <h3>{filteredTenants.length}</h3>
            <span>Số người thuê phù hợp</span>
          </div>
        </article>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Quản lý người thuê</h2>
            <p>
              Thêm, sửa, xóa và tìm kiếm thông tin người thuê
            </p>
          </div>

          <button
            className="primary-button"
            onClick={handleOpenCreateTenant}
          >
            + Thêm người thuê
          </button>
        </div>

        <div className="room-toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Tìm theo tên, số điện thoại, CCCD hoặc email..."
            value={tenantSearch}
            onChange={(event) =>
              setTenantSearch(event.target.value)
            }
          />

          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setTenantSearch('')
              fetchTenants()
            }}
          >
            ↻ Làm mới
          </button>
        </div>

        {tenantLoading ? (
          <p className="loading-message">
            Đang tải danh sách người thuê...
          </p>
        ) : tenantError ? (
          <div className="error-message">
            <p>{tenantError}</p>

            <button
              className="primary-button"
              onClick={fetchTenants}
            >
              Thử tải lại
            </button>
          </div>
        ) : (
          <>
            <div className="table-summary">
              Tìm thấy{' '}
              <strong>{filteredTenants.length}</strong> người thuê
            </div>

            {renderTenantTable(filteredTenants)}
          </>
        )}

        <p className="demo-note">
          API: localhost:8082/api/tenants
        </p>
      </section>
    </div>
  )

  // =========================================
  // CONTRACTS PAGE
  // =========================================

  const renderContractsPage = () => (
    <div className="dashboard">
      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon purple">▤</div>

          <div className="stat-content">
            <p>Tổng hợp đồng</p>
            <h3>{contracts.length}</h3>
            <span>Tổng hợp đồng trong hệ thống</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon green">✓</div>

          <div className="stat-content">
            <p>Hợp đồng đang hiệu lực</p>

            <h3>
              {
                contracts.filter(
                  (contract) => contract.status === 'ACTIVE',
                ).length
              }
            </h3>

            <span>Hợp đồng có trạng thái ACTIVE</span>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon blue">⌕</div>

          <div className="stat-content">
            <p>Kết quả tìm kiếm</p>
            <h3>{filteredContracts.length}</h3>
            <span>Số hợp đồng phù hợp</span>
          </div>
        </article>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Quản lý hợp đồng</h2>
            <p>
              Xem, tìm kiếm, lọc và tạo hợp đồng thuê phòng
            </p>
          </div>

          <button
            className="primary-button"
            onClick={handleOpenCreateContract}
          >
            + Thêm hợp đồng
          </button>
        </div>

        <div className="room-toolbar">
          <input
            type="text"
            className="search-input"
            placeholder="Tìm theo mã hợp đồng, phòng hoặc người thuê..."
            value={contractSearch}
            onChange={(event) =>
              setContractSearch(event.target.value)
            }
          />

          <select
            className="filter-select"
            value={contractStatusFilter}
            onChange={(event) =>
              setContractStatusFilter(event.target.value)
            }
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hiệu lực</option>
            <option value="EXPIRED">Đã hết hạn</option>
            <option value="TERMINATED">Đã chấm dứt</option>
          </select>

          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setContractSearch('')
              setContractStatusFilter('ALL')
              fetchContracts()
            }}
          >
            ↻ Làm mới
          </button>
        </div>

        {contractLoading ? (
          <p className="loading-message">
            Đang tải danh sách hợp đồng...
          </p>
        ) : contractError ? (
          <div className="error-message">
            <p>{contractError}</p>

            <button
              className="primary-button"
              onClick={fetchContracts}
            >
              Thử tải lại
            </button>
          </div>
        ) : (
          <>
            <div className="table-summary">
              Tìm thấy{' '}
              <strong>{filteredContracts.length}</strong> hợp đồng
            </div>

            {renderContractTable(filteredContracts)}
          </>
        )}

        <p className="demo-note">
          API: localhost:8083/api/contracts
        </p>
      </section>
    </div>
  )

  // =========================================
  // MAIN RENDER
  // =========================================

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⌂</div>

          <div>
            <h2>
              Room<span>Manager</span>
            </h2>

            <p>HỆ THỐNG QUẢN LÝ</p>
          </div>
        </div>

        <div className="sidebar-section">
          MENU CHÍNH
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${
                activeMenu === item.id ? 'active' : ''
              }`}
              onClick={() => setActiveMenu(item.id)}
              aria-current={
                activeMenu === item.id ? 'page' : undefined
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-avatar">AD</div>

          <div className="user-info">
            <strong>{currentUser.fullName}</strong>
            <span>{currentUser.username} - {currentUser.role}</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              Trang chủ / {activeLabel}
            </p>

            <h1>{activeLabel}</h1>
          </div>

          <div className="topbar-right">
            <span className="today-label">
              Quản lý phòng trọ
            </span>

            <div className="top-avatar">AD</div>
          </div>
        </header>

        {notification.message && (
          <div
            className={`notification ${
              notification.type === 'success'
                ? 'success'
                : 'error'
            }`}
            role="alert"
          >
            <span>{notification.message}</span>

            <button
              type="button"
              onClick={() =>
                setNotification({
                  type: '',
                  message: '',
                })
              }
            >
              ×
            </button>
          </div>
        )}

        {activeMenu === 'dashboard' && renderDashboard()}
        {activeMenu === 'rooms' && renderRoomsPage()}
        {activeMenu === 'tenants' && renderTenantsPage()}
        {activeMenu === 'contracts' && renderContractsPage()}
      </main>

      {/* =====================================
          ROOM MODAL
      ===================================== */}

      {showModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseModal()
            }
          }}
        >
          <div className="room-modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingRoom
                    ? 'Cập nhật phòng'
                    : 'Thêm phòng mới'}
                </h2>

                <p>
                  Nhập thông tin chi tiết của phòng trọ
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseModal}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="roomCode">
                    Mã phòng *
                  </label>

                  <input
                    id="roomCode"
                    name="roomCode"
                    type="text"
                    placeholder="Ví dụ: P101"
                    value={formData.roomCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="roomName">
                    Tên phòng *
                  </label>

                  <input
                    id="roomName"
                    name="roomName"
                    type="text"
                    placeholder="Ví dụ: Phòng trọ 101"
                    value={formData.roomName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="area">
                    Diện tích (m²) *
                  </label>

                  <input
                    id="area"
                    name="area"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="Ví dụ: 25"
                    value={formData.area}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="monthlyPrice">
                    Giá thuê / tháng (VNĐ) *
                  </label>

                  <input
                    id="monthlyPrice"
                    name="monthlyPrice"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]+"
                    placeholder="Ví dụ: 2500000"
                    value={formData.monthlyPrice}
                    onChange={handleInputChange}
                    required
                  />

                  <small>
                    Chỉ nhập chữ số, ví dụ: 2500000
                  </small>
                </div>

                <div className="form-group full-width">
                  <label htmlFor="status">
                    Trạng thái phòng *
                  </label>

                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    disabled={editingRoom?.status === 'RENTED'}
                  >
                    <option value="AVAILABLE">
                      Còn trống
                    </option>

                    <option value="RENTED">
                      Đang thuê
                    </option>
                  </select>

                  {editingRoom?.status === 'RENTED' && (
                    <small>
                      Phòng đang có hợp đồng thuê. Trạng thái
                      được quản lý bởi Contract Service.
                    </small>
                  )}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="description">
                    Mô tả
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    rows="3"
                    placeholder="Nhập mô tả phòng trọ..."
                    value={formData.description}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Đang lưu...'
                    : editingRoom
                      ? 'Cập nhật phòng'
                      : 'Thêm phòng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          TENANT MODAL
      ===================================== */}

      {showTenantModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseTenantModal()
            }
          }}
        >
          <div className="room-modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingTenant
                    ? 'Cập nhật người thuê'
                    : 'Thêm người thuê mới'}
                </h2>

                <p>
                  Nhập đầy đủ thông tin người thuê
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseTenantModal}
                disabled={tenantSaving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleTenantSubmit}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="tenantFullName">
                    Họ và tên *
                  </label>

                  <input
                    id="tenantFullName"
                    name="fullName"
                    type="text"
                    placeholder="Ví dụ: Nguyen Van An"
                    value={tenantForm.fullName}
                    onChange={handleTenantInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tenantPhone">
                    Số điện thoại *
                  </label>

                  <input
                    id="tenantPhone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="Ví dụ: 0901234567"
                    value={tenantForm.phone}
                    onChange={handleTenantInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tenantIdentityNumber">
                    Số CCCD *
                  </label>

                  <input
                    id="tenantIdentityNumber"
                    name="identityNumber"
                    type="text"
                    inputMode="numeric"
                    placeholder="Nhập số CCCD"
                    value={tenantForm.identityNumber}
                    onChange={handleTenantInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tenantEmail">
                    Email
                  </label>

                  <input
                    id="tenantEmail"
                    name="email"
                    type="email"
                    placeholder="example@gmail.com"
                    value={tenantForm.email}
                    onChange={handleTenantInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tenantDateOfBirth">
                    Ngày sinh *
                  </label>

                  <input
                    id="tenantDateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={tenantForm.dateOfBirth}
                    onChange={handleTenantInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="tenantAddress">
                    Địa chỉ
                  </label>

                  <textarea
                    id="tenantAddress"
                    name="address"
                    rows="3"
                    placeholder="Nhập địa chỉ người thuê..."
                    value={tenantForm.address}
                    onChange={handleTenantInputChange}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCloseTenantModal}
                  disabled={tenantSaving}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={tenantSaving}
                >
                  {tenantSaving
                    ? 'Đang lưu...'
                    : editingTenant
                      ? 'Cập nhật người thuê'
                      : 'Thêm người thuê'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          CONTRACT MODAL
      ===================================== */}

      {showContractModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseContractModal()
            }
          }}
        >
          <div className="room-modal">
            <div className="modal-header">
              <div>
                <h2>Thêm hợp đồng mới</h2>

                <p>
                  Chọn phòng, người thuê và thời hạn hợp đồng
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={handleCloseContractModal}
                disabled={contractSaving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleContractSubmit}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label htmlFor="contractRoomId">
                    Phòng cho thuê *
                  </label>

                  <select
                    id="contractRoomId"
                    name="roomId"
                    value={contractForm.roomId}
                    onChange={handleContractInputChange}
                    required
                  >
                    <option value="">
                      -- Chọn phòng còn trống --
                    </option>

                    {rooms
                      .filter(
                        (room) => room.status === 'AVAILABLE',
                      )
                      .map((room) => (
                        <option
                          key={room.id}
                          value={room.id}
                        >
                          {room.roomCode} - {room.roomName} (
                          {formatPrice(room.monthlyPrice)}/tháng)
                        </option>
                      ))}
                  </select>

                  {rooms.filter(
                    (room) => room.status === 'AVAILABLE',
                  ).length === 0 && (
                    <small>
                      Hiện không có phòng trống để tạo hợp đồng.
                    </small>
                  )}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="contractTenantId">
                    Người thuê *
                  </label>

                  <select
                    id="contractTenantId"
                    name="tenantId"
                    value={contractForm.tenantId}
                    onChange={handleContractInputChange}
                    required
                  >
                    <option value="">
                      -- Chọn người thuê --
                    </option>

                    {tenants.map((tenant) => (
                      <option
                        key={tenant.id}
                        value={tenant.id}
                      >
                        {tenant.fullName} - {tenant.phone}
                      </option>
                    ))}
                  </select>

                  {tenants.length === 0 && (
                    <small>
                      Chưa có người thuê. Vui lòng thêm người thuê
                      trước.
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="contractStartDate">
                    Ngày bắt đầu *
                  </label>

                  <input
                    id="contractStartDate"
                    name="startDate"
                    type="date"
                    min={new Date().toLocaleDateString('en-CA')}
                    value={contractForm.startDate}
                    onChange={handleContractInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contractEndDate">
                    Ngày kết thúc *
                  </label>

                  <input
                    id="contractEndDate"
                    name="endDate"
                    type="date"
                    min={
                      contractForm.startDate ||
                      new Date().toLocaleDateString('en-CA')
                    }
                    value={contractForm.endDate}
                    onChange={handleContractInputChange}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="contractDeposit">
                    Tiền đặt cọc (VNĐ) *
                  </label>

                  <input
                    id="contractDeposit"
                    name="deposit"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Ví dụ: 3000000"
                    value={contractForm.deposit}
                    onChange={handleContractInputChange}
                    required
                  />

                  <small>
                    Tiền cọc không được nhỏ hơn 0.
                  </small>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCloseContractModal}
                  disabled={contractSaving}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    contractSaving ||
                    rooms.filter(
                      (room) => room.status === 'AVAILABLE',
                    ).length === 0 ||
                    tenants.length === 0
                  }
                >
                  {contractSaving
                    ? 'Đang tạo...'
                    : 'Tạo hợp đồng'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App