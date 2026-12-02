
import { useEffect, useMemo, useState } from 'react'
import roomService from './services/roomService'
import './App.css'

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN').format(price || 0) + ' đ/tháng'
}

function App() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [maxPrice, setMaxPrice] = useState('all')
  const [selectedRoom, setSelectedRoom] = useState(null)

  useEffect(() => {
    loadRooms()
  }, [])

  async function loadRooms() {
    try {
      setLoading(true)
      setError('')
      const data = await roomService.getAllRooms()
      setRooms(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Lỗi tải danh sách phòng:', err)
      setError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra Room Service.')
    } finally {
      setLoading(false)
    }
  }

  const availableRooms = useMemo(() => {
    return rooms.filter((room) => {
      const isAvailable = room.status === 'AVAILABLE'
      const searchText = `${room.roomCode || ''} ${room.roomName || ''} ${room.description || ''}`.toLowerCase()
      const matchesKeyword = searchText.includes(keyword.toLowerCase().trim())
      const matchesPrice =
        maxPrice === 'all' || Number(room.monthlyPrice) <= Number(maxPrice)

      return isAvailable && matchesKeyword && matchesPrice
    })
  }, [rooms, keyword, maxPrice])

  const totalAvailable = rooms.filter((room) => room.status === 'AVAILABLE').length

  return (
    <div className="client-page">
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#home">
            <span className="brand-icon">⌂</span>
            <span>Home<span className="brand-highlight">Stay</span></span>
          </a>

          <nav className="main-nav">
            <a href="#home">Trang chủ</a>
            <a href="#rooms">Tìm phòng</a>
            <a href="#about">Giới thiệu</a>
            <a href="#contact">Liên hệ</a>
          </nav>

          <a className="header-button" href="#rooms">Tìm phòng ngay</a>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">CHÀO MỪNG BẠN ĐẾN VỚI HOMESTAY</span>
            <h1>Tìm không gian sống<br />phù hợp với bạn</h1>
            <p>
              Khám phá những phòng trọ tiện nghi, sạch sẽ và phù hợp
              với nhu cầu của bạn.
            </p>
            <a className="primary-button" href="#rooms">Khám phá phòng trọ <span>→</span></a>
          </div>
          <div className="hero-decoration">
            <div className="hero-card">
              <span className="hero-card-icon">⌂</span>
              <div>
                <strong>Không gian lý tưởng</strong>
                <small>Tìm nơi ở phù hợp mỗi ngày</small>
              </div>
            </div>
          </div>
        </section>

        <section className="search-section" id="rooms">
          <div className="section-heading">
            <span className="eyebrow">DANH SÁCH PHÒNG</span>
            <h2>Khám phá phòng trọ</h2>
            <p>Tìm kiếm căn phòng phù hợp với ngân sách và nhu cầu của bạn.</p>
          </div>

          <div className="search-panel">
            <div className="search-field">
              <label htmlFor="keyword">Từ khóa tìm kiếm</label>
              <input
                id="keyword"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Nhập mã phòng hoặc tên phòng..."
              />
            </div>

            <div className="search-field">
              <label htmlFor="maxPrice">Mức giá tối đa</label>
              <select
                id="maxPrice"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
              >
                <option value="all">Tất cả mức giá</option>
                <option value="2000000">Dưới 2 triệu</option>
                <option value="3000000">Dưới 3 triệu</option>
                <option value="5000000">Dưới 5 triệu</option>
                <option value="7000000">Dưới 7 triệu</option>
              </select>
            </div>

            <button className="search-button" onClick={loadRooms}>
              Làm mới danh sách
            </button>
          </div>

          <div className="room-summary">
            <span>Phòng còn trống</span>
            <strong>{totalAvailable}</strong>
          </div>

          {loading && (
            <div className="notice">Đang tải danh sách phòng trọ...</div>
          )}

          {!loading && error && (
            <div className="notice error-notice">
              <p>{error}</p>
              <button className="retry-button" onClick={loadRooms}>Thử lại</button>
            </div>
          )}

          {!loading && !error && availableRooms.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">⌂</div>
              <h3>Chưa có phòng trống phù hợp</h3>
              <p>
                Hiện chưa có phòng nào ở trạng thái còn trống hoặc phù hợp
                với điều kiện tìm kiếm của bạn.
              </p>
              <button
                className="retry-button"
                onClick={() => {
                  setKeyword('')
                  setMaxPrice('all')
                  loadRooms()
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          )}

          {!loading && !error && availableRooms.length > 0 && (
            <div className="room-grid">
              {availableRooms.map((room) => (
                <article className="room-card" key={room.id}>
                  <div className="room-image">
                    <span className="room-image-icon">⌂</span>
                    <span className="available-badge">Còn trống</span>
                  </div>
                  <div className="room-card-content">
                    <div className="room-code">{room.roomCode}</div>
                    <h3>{room.roomName}</h3>
                    <div className="room-info">
                      <span>▱ {room.area} m²</span>
                      <span>✓ Có sẵn</span>
                    </div>
                    <div className="room-card-bottom">
                      <strong>{formatPrice(room.monthlyPrice)}</strong>
                      <button onClick={() => setSelectedRoom(room)}>
                        Chi tiết
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="about-section" id="about">
          <div>
            <span className="eyebrow">VỀ CHÚNG TÔI</span>
            <h2>Giúp bạn tìm được nơi ở phù hợp</h2>
          </div>
          <p>
            HomeStay là giao diện tìm kiếm phòng trọ trực tuyến, giúp người
            thuê dễ dàng xem thông tin phòng, diện tích, giá thuê và tình
            trạng phòng được cập nhật từ hệ thống.
          </p>
        </section>

        <section className="contact-section" id="contact">
          <h2>Bạn đang tìm phòng trọ?</h2>
          <p>Khám phá danh sách phòng và lựa chọn nơi ở phù hợp với bạn.</p>
          <a className="primary-button" href="#rooms">Xem danh sách phòng</a>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon">⌂</span>
          <span>Home<span className="brand-highlight">Stay</span></span>
        </a>
        <p>© 2026 HomeStay - Hệ thống quản lý phòng trọ</p>
      </footer>

      {selectedRoom && (
        <div className="modal-overlay" onClick={() => setSelectedRoom(null)}>
          <div className="room-modal" onClick={(event) => event.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedRoom(null)}
              aria-label="Đóng"
            >
              ×
            </button>
            <span className="eyebrow">THÔNG TIN PHÒNG</span>
            <h2>{selectedRoom.roomName}</h2>
            <p><strong>Mã phòng:</strong> {selectedRoom.roomCode}</p>
            <p><strong>Diện tích:</strong> {selectedRoom.area} m²</p>
            <p><strong>Giá thuê:</strong> {formatPrice(selectedRoom.monthlyPrice)}</p>
            <p><strong>Trạng thái:</strong> Còn trống</p>
            <p><strong>Mô tả:</strong> {selectedRoom.description || 'Chưa có mô tả.'}</p>
            <button className="search-button modal-action" onClick={() => setSelectedRoom(null)}>
              Đóng thông tin
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
