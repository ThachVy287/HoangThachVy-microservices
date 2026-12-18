# \# ROOM RENTAL MANAGEMENT – MICROSERVICES

# 

# \## 1. Thông tin dự án

# 

# \- \*\*Sinh viên thực hiện:\*\* Hoang Thach Vy

# \- \*\*MSSV:\*\* 2122110153

# \- \*\*Sinh viên kiểm tra chéo:\*\* Nguyen Hoang Anh Tuan

# \- \*\*Đề tài:\*\* Quản lý phòng trọ

# \- \*\*Môn học:\*\* Lập trình Web 3 – Lab 02 / Lab 5

# 

# \## 2. Giới thiệu

# 

# Dự án xây dựng hệ thống quản lý phòng trọ theo kiến trúc Microservices.

# 

# Hệ thống hỗ trợ quản lý phòng trọ, người thuê, hợp đồng và thông báo. Các dịch vụ được triển khai độc lập, giao tiếp với nhau thông qua REST API và RabbitMQ.

# 

# Dự án bao gồm giao diện quản trị Admin và giao diện người dùng Client.

# 

# \## 3. Công nghệ sử dụng

# 

# \### Backend

# \- Java 21

# \- Spring Boot

# \- Spring Data JPA / Hibernate

# \- Maven

# \- REST API

# \- RestClient

# \- RabbitMQ

# \- JSON

# 

# \### Frontend

# \- ReactJS

# \- Vite

# \- JavaScript

# \- Axios

# \- HTML

# \- CSS

# 

# \### Database và Message Broker

# \- MySQL / MariaDB

# \- Microsoft SQL Server

# \- RabbitMQ

# \- RabbitMQ Management

# 

# \## 4. Kiến trúc Microservices

# 

# Hệ thống gồm 4 Microservices:

# 

# | STT | Microservice | Chức năng | Port | Database |

# |---|---|---|---|---|

# | 1 | Room Service | Quản lý phòng trọ | 8081 | MySQL – room\_service\_db |

# | 2 | Tenant Service | Quản lý người thuê | 8082 | SQL Server – tenant\_service\_db |

# | 3 | Contract Service | Quản lý hợp đồng | 8083 | MySQL – contract\_service\_db |

# | 4 | Notification Service | Tiếp nhận và xử lý thông báo | 8084 | Không sử dụng database |

# 

# \### 4.1. Room Service

# \- Thêm phòng trọ.

# \- Xem danh sách và chi tiết phòng.

# \- Cập nhật thông tin phòng.

# \- Xóa phòng.

# \- Cập nhật trạng thái phòng.

# \- Tìm kiếm và quản lý thông tin phòng.

# 

# \### 4.2. Tenant Service

# \- Thêm người thuê.

# \- Xem danh sách và chi tiết người thuê.

# \- Cập nhật thông tin người thuê.

# \- Xóa người thuê.

# \- Kiểm tra dữ liệu người thuê.

# 

# \### 4.3. Contract Service

# \- Tạo hợp đồng thuê phòng.

# \- Xem danh sách và chi tiết hợp đồng.

# \- Xóa hợp đồng.

# \- Kiểm tra thông tin phòng và người thuê thông qua REST API.

# \- Cập nhật trạng thái phòng khi tạo hoặc xóa hợp đồng.

# \- Phát sự kiện thông qua RabbitMQ.

# 

# \### 4.4. Notification Service

# \- Tiếp nhận sự kiện từ RabbitMQ.

# \- Xử lý sự kiện tạo hợp đồng.

# \- Xử lý sự kiện xóa hợp đồng.

# \- Lưu trữ danh sách thông báo trong bộ nhớ khi service đang chạy.

# \- Kiểm tra và hạn chế xử lý sự kiện trùng lặp.

# 

# \## 5. Giao tiếp giữa các Microservices

# 

# \### 5.1. Giao tiếp đồng bộ – RestClient

# 

# Contract Service sử dụng RestClient để giao tiếp với:

# 

# \- Room Service: lấy thông tin phòng và cập nhật trạng thái phòng.

# \- Tenant Service: lấy thông tin người thuê.

# 

# \### 5.2. Giao tiếp bất đồng bộ – RabbitMQ

# 

# Contract Service gửi sự kiện đến RabbitMQ thông qua exchange:

# 

# \- Exchange: `contract.exchange`

# \- Queue của Contract Service: `contract.queue`

# \- Queue của Notification Service: `notification.queue`

# 

# Các routing key:

# 

# \- `contract.created`

# \- `contract.deleted`

# 

# Notification Service nhận và xử lý các sự kiện thông qua RabbitMQ Consumer.

# 

# \## 6. Quy trình nghiệp vụ

# 

# \### 6.1. Quy trình tạo hợp đồng

# 

# 1\. Người quản trị chọn phòng và người thuê.

# 2\. Contract Service kiểm tra thông tin phòng thông qua Room Service.

# 3\. Kiểm tra trạng thái phòng có sẵn sàng cho thuê hay không.

# 4\. Kiểm tra thông tin người thuê thông qua Tenant Service.

# 5\. Tạo hợp đồng và lưu vào Contract Database.

# 6\. Cập nhật trạng thái phòng thành RENTED thông qua Room Service.

# 7\. Gửi sự kiện `contract.created` đến RabbitMQ.

# 8\. Notification Service nhận sự kiện và xử lý thông báo.

# 

# \### 6.2. Quy trình xóa hợp đồng

# 

# 1\. Người quản trị thực hiện xóa hợp đồng.

# 2\. Contract Service kiểm tra các hợp đồng còn hiệu lực của phòng.

# 3\. Nếu không còn hợp đồng ACTIVE khác, cập nhật trạng thái phòng thành AVAILABLE.

# 4\. Gửi sự kiện `contract.deleted` đến RabbitMQ.

# 5\. Notification Service nhận và xử lý thông báo.

# 

# \## 7. Cấu trúc dự án

# 

# ```text

# lab02-microservices/

# │

# ├── backend/

# │   ├── room-service/

# │   ├── tenant-service/

# │   ├── contract-service/

# │   └── notification-service/

# │

# ├── frontend/

# │   ├── admin/

# │   └── client/

# │

# ├── .env.example

# ├── .gitignore

# └── README.md

# ```

# 

# \## 8. Các cổng kết nối

# 

# | Thành phần | Port |

# |---|---:|

# | Admin Frontend | 5173 |

# | Client Frontend | 5174 |

# | Room Service | 8081 |

# | Tenant Service | 8082 |

# | Contract Service | 8083 |

# | Notification Service | 8084 |

# | MySQL / MariaDB | 3306 |

# | SQL Server | 49675 |

# | RabbitMQ | 5672 |

# | RabbitMQ Management | 15672 |

# 

# RabbitMQ Management có thể truy cập tại:

# 

# `http://localhost:15672`

# 

# \## 9. Cơ sở dữ liệu

# 

# Mỗi Microservice quản lý dữ liệu riêng:

# 

# \- Room Service: `room\_service\_db` – MySQL / MariaDB.

# \- Tenant Service: `tenant\_service\_db` – SQL Server.

# \- Contract Service: `contract\_service\_db` – MySQL / MariaDB.

# \- Notification Service: Không sử dụng database riêng.

# 

# Các Microservices trao đổi dữ liệu thông qua API và message broker, không truy cập trực tiếp database của nhau.

# 

# \## 10. Cài đặt và chạy dự án

# 

# \### Yêu cầu môi trường

# 

# \- JDK 21

# \- Maven

# \- Node.js và npm

# \- MySQL / MariaDB

# \- Microsoft SQL Server

# \- RabbitMQ

# 

# \### Cấu hình môi trường

# 

# 1\. Tạo file `.env` tại thư mục gốc dự án dựa trên `.env.example`.

# 2\. Cấu hình thông tin kết nối database.

# 3\. Cấu hình RabbitMQ.

# 4\. Kiểm tra các service URL và thông tin kết nối trước khi chạy.

# 

# Không đưa file `.env` chứa thông tin cấu hình cá nhân lên GitHub.

# 

# \### Chạy Backend

# 

# Mỗi Microservice được chạy trong một terminal riêng.

# 

# Ví dụ:

# 

# ```powershell

# cd backend/room-service

# mvn spring-boot:run

# ```

# 

# Thực hiện tương tự với:

# 

# \- `backend/tenant-service`

# \- `backend/contract-service`

# \- `backend/notification-service`

# 

# \### Chạy Frontend Admin

# 

# ```powershell

# cd frontend/admin

# npm install

# npm run dev

# ```

# 

# \### Chạy Frontend Client

# 

# ```powershell

# cd frontend/client

# npm install

# npm run dev

# ```

# 

# \## 11. Kiểm thử

# 

# Các nội dung đã được kiểm tra trong quá trình phát triển:

# 

# \- Kiểm tra hoạt động của 4 Microservices.

# \- Kiểm tra các API GET.

# \- Kiểm tra kết nối MySQL và SQL Server.

# \- Kiểm tra kết nối RabbitMQ.

# \- Kiểm tra Consumer và Queue.

# \- Kiểm thử tạo và xóa hợp đồng.

# \- Kiểm tra cập nhật trạng thái phòng.

# \- Kiểm tra gửi và nhận sự kiện thông báo.

# \- Kiểm tra xử lý sự kiện trùng lặp.

# \- Build production cho Admin và Client.

# 

# \## 12. Repository

# 

# GitHub: https://github.com/ThachVy287/HoangThachVy-microservices

# 



