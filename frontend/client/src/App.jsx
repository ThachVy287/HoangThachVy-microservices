
import { useEffect, useMemo, useState } from 'react'
import roomService from './services/roomService'
import { getCurrentUser } from './services/authService'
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

          <a className="header-button" href="#rooms">Tìm phòng ngay <span>→</span></a>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-inner">
            <div className="hero-content">
              <div className="hero-label">
                <span className="hero-label-dot"></span>
                NỀN TẢNG TÌM KIẾM PHÒNG TRỌ
              </div>

              <h1>
                Tìm nơi ở lý tưởng
                <br />
                <span>dễ dàng hơn</span> mỗi ngày
              </h1>

              <p>
                Khám phá những căn phòng trọ phù hợp với ngân sách,
                nhu cầu và phong cách sống của bạn.
              </p>

              <div className="hero-actions">
                <a className="primary-button" href="#rooms">
                  Khám phá phòng trọ <span>→</span>
                </a>
                <a className="hero-secondary-link" href="#about">
                  Tìm hiểu thêm <span>↗</span>
                </a>
              </div>

              <div className="hero-trust">
                <div className="trust-icon">✓</div>
                <span>Thông tin phòng được cập nhật từ hệ thống</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-image-frame">
                <img src="/src/assets/hero.png" alt="Không gian phòng trọ" />
                <div className="hero-image-overlay"></div>
                <div className="hero-floating-card">
                  <div className="floating-icon">⌂</div>
                  <div>
                    <strong>Không gian của bạn</strong>
                    <span>Bắt đầu từ một lựa chọn tốt</span>
                  </div>
                </div>
                <div className="hero-image-tag">
                  <span>✦</span> Tìm nơi phù hợp
                </div>
              </div>
              <div className="hero-circle-decoration"></div>
              <div className="hero-small-decoration">+</div>
            </div>
          </div>
        </section>

        <section className="search-section" id="rooms">
          <div className="section-heading">
            <div className="section-eyebrow">KHÔNG GIAN DÀNH CHO BẠN</div>
            <h2>Khám phá phòng trọ</h2>
            <p>
              Tìm kiếm và lựa chọn căn phòng phù hợp với nhu cầu của bạn.
            </p>
          </div>

          <div className="search-panel">
            <div className="search-field keyword-field">
              <label htmlFor="keyword">Bạn đang tìm kiếm?</label>
              <div className="input-wrapper">
                <span className="input-icon">⌕</span>
                <input
                  id="keyword"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Nhập mã phòng hoặc tên phòng..."
                />
              </div>
            </div>

            <div className="search-field price-field">
              <label htmlFor="maxPrice">Ngân sách mỗi tháng</label>
              <div className="input-wrapper">
                <span className="input-icon">₫</span>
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
            </div>

            <button className="search-button" onClick={loadRooms}>
              <span>↻</span> Làm mới
            </button>
          </div>

          <div className="room-toolbar">
            <div>
              <h3>Phòng trọ đang có</h3>
              <p>Danh sách những căn phòng hiện đang còn trống</p>
            </div>
            <div className="room-count">
              <span className="count-dot"></span>
              <strong>{totalAvailable}</strong> phòng còn trống
            </div>
          </div>

          {loading && (
            <div className="notice loading-notice">
              <div className="loading-spinner"></div>
              <span>Đang tải danh sách phòng trọ...</span>
            </div>
          )}

          {!loading && error && (
            <div className="notice error-notice">
              <div className="notice-icon">!</div>
              <div>
                <strong>Không thể tải dữ liệu</strong>
                <p>{error}</p>
                <button className="retry-button" onClick={loadRooms}>
                  Thử kết nối lại
                </button>
              </div>
            </div>
          )}

          {!loading && !error && availableRooms.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">⌂</div>
              <h3>Chưa tìm thấy phòng phù hợp</h3>
              <p>
                Hiện chưa có phòng nào còn trống hoặc phù hợp với
                điều kiện tìm kiếm của bạn.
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
                    <div className="room-image-placeholder">
                      <span>⌂</span>
                      <small>HOMESTAY</small>
                    </div>
                    <span className="available-badge">
                      <span></span> Còn trống
                    </span>
                    <span className="room-image-code">{room.roomCode}</span>
                  </div>

                  <div className="room-card-content">
                    <div className="room-card-top">
                      <span className="room-type-label">PHÒNG CHO THUÊ</span>
                    </div>

                    <h3>{room.roomName}</h3>

                    <div className="room-info">
                      <span><b>▱</b> {room.area} m²</span>
                      <span><b>✓</b> Sẵn sàng thuê</span>
                    </div>

                    {room.description && (
                      <p className="room-description">{room.description}</p>
                    )}

                    <div className="room-card-divider"></div>

                    <div className="room-card-bottom">
                      <div className="room-price">
                        <strong>{formatPrice(room.monthlyPrice)}</strong>
                        <span>Giá thuê hàng tháng</span>
                      </div>
                      <button
                        className="detail-button"
                        onClick={() => setSelectedRoom(room)}
                      >
                        Chi tiết <span>→</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="about-section" id="about">
          <div className="about-visual">
            <div className="about-visual-main">
              <span className="about-home-icon">⌂</span>
              <strong>HomeStay</strong>
              <span>Tìm nơi ở phù hợp với bạn</span>
            </div>
            <div className="about-decoration-circle"></div>
          </div>

          <div className="about-content">
            <div className="section-eyebrow">VỀ HOMESTAY</div>
            <h2>Một nơi ở phù hợp tạo nên khởi đầu tốt đẹp</h2>
            <p>
              HomeStay là giao diện tìm kiếm phòng trọ trực tuyến,
              giúp người thuê dễ dàng xem thông tin phòng, diện tích,
              giá thuê và tình trạng phòng được cập nhật từ hệ thống.
            </p>

            <div className="about-points">
              <div className="about-point">
                <span>✓</span>
                <div>
                  <strong>Thông tin rõ ràng</strong>
                  <p>Xem mã phòng, diện tích và giá thuê.</p>
                </div>
              </div>
              <div className="about-point">
                <span>✓</span>
                <div>
                  <strong>Tìm kiếm thuận tiện</strong>
                  <p>Lọc phòng theo từ khóa và ngân sách.</p>
                </div>
              </div>
              <div className="about-point">
                <span>✓</span>
                <div>
                  <strong>Dữ liệu cập nhật</strong>
                  <p>Thông tin được lấy trực tiếp từ hệ thống.</p>
                </div>
              </div>
            </div>

            <a className="primary-button about-button" href="#rooms">
              Tìm phòng ngay <span>→</span>
            </a>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-decoration">⌂</div>
          <div className="contact-content">
            <span className="contact-eyebrow">HOMESTAY - YOUR NEW BEGINNING</span>
            <h2>Hành trình tìm nơi ở mới bắt đầu từ đây</h2>
            <p>
              Khám phá danh sách phòng và lựa chọn không gian sống
              phù hợp với bạn.
            </p>
            <a className="contact-button" href="#rooms">
              Xem danh sách phòng <span>→</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <a className="brand footer-brand" href="#home">
            <span className="brand-icon">⌂</span>
            <span>Home<span className="brand-highlight">Stay</span></span>
          </a>
          <p>© 2026 HomeStay - Hệ thống quản lý phòng trọ</p>
          <a className="back-to-top" href="#home">Lên đầu trang ↑</a>
        </div>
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

            <div className="modal-image">
              <span>⌂</span>
              <small>HOMESTAY</small>
              <span className="available-badge">
                <span></span> Còn trống
              </span>
            </div>

            <div className="modal-content">
              <span className="section-eyebrow">THÔNG TIN PHÒNG</span>
              <div className="modal-room-code">{selectedRoom.roomCode}</div>
              <h2>{selectedRoom.roomName}</h2>

              <div className="modal-price">
                <strong>{formatPrice(selectedRoom.monthlyPrice)}</strong>
                <span>Giá thuê hàng tháng</span>
              </div>

              <div className="modal-details">
                <div>
                  <span>Diện tích</span>
                  <strong>{selectedRoom.area} m²</strong>
                </div>
                <div>
                  <span>Trạng thái</span>
                  <strong className="modal-available">Còn trống</strong>
                </div>
              </div>

              <div className="modal-description">
                <strong>Mô tả phòng</strong>
                <p>{selectedRoom.description || 'Chưa có mô tả cho phòng này.'}</p>
              </div>

              <button
                className="search-button modal-action"
                onClick={() => setSelectedRoom(null)}
              >
                Đóng thông tin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
