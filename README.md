# SensorIoT – Hệ thống giám sát môi trường và điều khiển thiết bị qua mạng

Dự án học phần **Lập trình mạng** – Học viện Công nghệ Bưu chính Viễn thông (PTIT).

Hệ thống thu thập nhiệt độ, độ ẩm và ánh sáng từ ESP8266, truyền dữ liệu qua MQTT, lưu vào MySQL và hiển thị trên Dashboard React. Người dùng có thể đăng ký, đăng nhập, điều khiển ba LED mô phỏng thiết bị và tra cứu lịch sử.

## 1. Kiến trúc hệ thống

```mermaid
flowchart LR
    FE[React / Vite] <-->|HTTP REST - 8080| BE[Java Spring Boot]
    BE <-->|JDBC - 3306| DB[(MySQL)]
    BE <-->|MQTT - 1883| MQ[Mosquitto]
    MQ <-->|MQTT qua Wi-Fi| ESP[ESP8266]
    ESP --- HW[DHT11 / LDR / 3 LED]
```

Frontend gọi REST API định kỳ mỗi 2 giây (HTTP Polling). Backend trao đổi MQTT theo mô hình Publish/Subscribe, chờ phản hồi điều khiển tối đa 10 giây.

## 2. Yêu cầu môi trường

- Java JDK 17, Maven 3.9.x.
- Node.js 20 hoặc 22 LTS và npm (kiểm tra tương thích với `package.json`).
- MySQL Server, MySQL Workbench (tùy chọn).
- Eclipse Mosquitto MQTT Broker.
- Arduino IDE, ESP8266 board package, thư viện PubSubClient, DHT sensor library và các phụ thuộc theo firmware.
- NodeMCU ESP8266, DHT11, LDR, ba LED, điện trở hạn dòng và breadboard. Cài driver USB CH340 nếu máy chưa nhận cổng COM.

## 3. Tải mã nguồn

```powershell
git clone https://github.com/dieulinh-max/IoT.git
cd IoT
```

Cấu trúc theo báo cáo Lập trình mạng:

```text
IoT/
├── backend/
├── frontend/
├── database/SensorIoT.sql
├── hardware/ESP8266/SensorIoT.ino
└── mqtt/
```

## 4. Khởi tạo MySQL

1. Khởi động MySQL Server (cổng 3306).
2. Mở MySQL Workbench, kết nối MySQL và chạy toàn bộ script `database/SensorIoT.sql`.
3. Kiểm tra tên database và các bảng User, Sensor, SensorData, Devices, ActionHistory.
4. Nếu database mới chưa có danh mục, chạy SQL sau (theo DDL của bản Lập trình mạng; không chạy lại nếu đã có dữ liệu):

```sql
USE SensorIoT_LTM;
INSERT INTO Sensor (Name, Unit)
VALUES ('Temperature', '°C'), ('Humidity', '%RH'), ('Light', 'ADC');

INSERT INTO Devices (Name, Description, Status, sensorId)
SELECT 'Fan', 'Quat lam mat', 'OFF', Id FROM Sensor WHERE Name = 'Temperature';
INSERT INTO Devices (Name, Description, Status, sensorId)
SELECT 'Humidifier', 'May phun suong', 'OFF', Id FROM Sensor WHERE Name = 'Humidity';
INSERT INTO Devices (Name, Description, Status, sensorId)
SELECT 'Light', 'Den chieu sang', 'OFF', Id FROM Sensor WHERE Name = 'Light';
```

Nếu script thực tế dùng tên `SensorIoT` hoặc cấu trúc cột khác, sử dụng đúng DDL thực tế thay vì chạy nguyên mẫu trên.

## 5. Khởi động MQTT Broker

Ví dụ cấu hình Mosquitto 2.x trên Windows. Tạo thư mục `C:\mqtt` và file `iot.conf` trong thư mục này:

```conf
listener 1883 0.0.0.0
allow_anonymous false
password_file C:/mqtt/passwd
```

Tạo tài khoản MQTT và chạy broker từ PowerShell:

```powershell
cd 'C:\Program Files\mosquitto'
.\mosquitto_passwd.exe -c C:\mqtt\passwd sensoriot
.\mosquitto.exe -c C:\mqtt\iot.conf -v
```

Nhập mật khẩu khi được hỏi. Chỉ dùng `-c` khi tạo file mật khẩu mới. Nếu Mosquitto đã chạy dưới dạng Windows Service, dùng cấu hình của service hoặc dừng service trước khi chạy thủ công để tránh trùng cổng.

Kiểm tra IP máy chạy broker:

```powershell
ipconfig
Test-NetConnection localhost -Port 1883
```

Ghi lại IPv4 của card Wi-Fi đang sử dụng. ESP8266 và máy chủ phải có khả năng kết nối với nhau trong LAN. Nếu cần, cho phép TCP 1883 qua Windows Firewall trên mạng Private, giới hạn phạm vi mạng nội bộ. Không mở cổng ra Internet.

## 6. Cấu hình và nạp firmware ESP8266

Mở `hardware/ESP8266/SensorIoT.ino` trong Arduino IDE.

- Chọn board **NodeMCU 1.0 (ESP-12E Module)** và cổng COM tương ứng.
- Sửa SSID, mật khẩu Wi-Fi, IP broker, cổng 1883 và tài khoản MQTT theo các biến có sẵn trong firmware. Nếu firmware chưa hỗ trợ xác thực broker, cần bổ sung thông tin xác thực vào lời gọi MQTT connect.
- ESP8266 phải dùng IPv4 LAN của máy chạy broker, không dùng `localhost`.
- Nạp firmware và mở Serial Monitor theo baud rate được khai báo trong chương trình.

| Linh kiện | Chân NodeMCU |
|---|---|
| DHT11 DATA | D5 |
| LDR (đầu ra mạch chia áp) | A0 |
| LED máy phun sương | D1 |
| LED đèn chiếu sáng | D2 |
| LED quạt làm mát | D6 |

Kiểm tra dải điện áp A0 của đúng board, nối GND chung và sử dụng điện trở hạn dòng cho LED. Ngắt nguồn khi thay đổi dây nối. Không kết nối trực tiếp thiết bị điện lưới; nguyên mẫu chỉ sử dụng LED.

## 7. Chạy Backend Spring Boot

Mở `backend/src/main/resources/application.properties` và điều chỉnh các cấu hình hiện có. Ví dụ:

```properties
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/SensorIoT_LTM
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
mqtt.broker-url=tcp://localhost:1883
mqtt.client-id=SensorIoTBackend
mqtt.username=sensoriot
mqtt.password=YOUR_MQTT_PASSWORD
```

Thay các giá trị mẫu bằng cấu hình thật. Giữ các thiết lập JPA, JWT và CORS của dự án; cấu hình khóa JWT riêng theo tên thuộc tính trong mã nguồn. Không commit mật khẩu hoặc khóa bí mật lên GitHub.

Mở terminal tại thư mục gốc dự án:

```powershell
cd backend
mvn spring-boot:run
```

Backend: `http://localhost:8080`. Kiểm tra log kết nối MySQL và MQTT. Giữ terminal này hoạt động.

## 8. Chạy Frontend React

Mở terminal khác tại thư mục gốc:

```powershell
cd frontend
npm install
npm run dev -- --port 5173
```

Truy cập **http://localhost:5173**. Đăng ký tài khoản, đăng nhập rồi mở Dashboard. Nếu đổi địa chỉ hoặc cổng backend, cập nhật URL API trong frontend và origin tương ứng trong cấu hình CORS.

## 9. Kiểm tra hoạt động

- Dashboard hiển thị nhiệt độ, độ ẩm, ánh sáng và biểu đồ cập nhật định kỳ.
- Bật/tắt từng thiết bị trên Dashboard và quan sát LED tương ứng.
- Kiểm tra lịch sử cảm biến và lịch sử điều khiển.
- Có thể dùng Postman để kiểm tra API; API nghiệp vụ cần header `Authorization: Bearer <JWT>` lấy từ phản hồi đăng nhập.

### REST API chính

| Method | Endpoint |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| GET | `/api/dashboard/summary` |
| GET | `/api/dashboard/chart?limit=20` |
| GET | `/api/devices` |
| POST | `/api/devices/{deviceId}/control` |
| GET | `/api/sensor-data` |
| GET | `/api/action-history` |
| GET | `/api/profile` |

Ví dụ body điều khiển (ID minh họa):

```json
{"userId": 1, "action": "ON"}
```

### MQTT Topic

Tiền tố: `iot/device/ESP8266_001/`

| Topic suffix | Hướng | Payload minh họa | QoS phát |
|---|---|---|---|
| telemetry | ESP → Backend | `{"deviceId":"ESP8266_001","temperature":28.4,"humidity":52.1,"light":235}` | 0 |
| control | Backend → ESP | `FAN:ON` | 1 |
| response | ESP → Backend | `FAN:ON` | 0 |

Các lệnh theo báo cáo: `FAN:ON/OFF`, `LIGHT:ON/OFF`, `HUMIDITY:ON/OFF` (mỗi lệnh chọn ON hoặc OFF). Backend lưu PENDING, sau đó SUCCESS nếu nhận phản hồi phù hợp hoặc FAIL nếu thất bại/timeout. FAIL không nhất thiết chứng minh LED chưa đổi trạng thái.

## 10. Xử lý lỗi thường gặp

| Lỗi | Cách kiểm tra |
|---|---|
| MySQL Access denied | Username, password và quyền truy cập database |
| MQTT rc=-4 / timeout | IP broker, port, Wi-Fi, firewall, xác thực MQTT |
| Address already in use | Kiểm tra tiến trình đang chiếm cổng 1883, 8080 hoặc 5173 |
| HTTP 401/403 | Đăng nhập lại, kiểm tra JWT và header Authorization |
| CORS error | Kiểm tra origin frontend trong SecurityConfig |
| Dashboard không có dữ liệu | Kiểm tra Serial Monitor, topic telemetry, log backend và danh mục Sensor |
| Điều khiển FAIL/503 | Kiểm tra topic control/response, cú pháp lệnh và kết nối ESP |
| Không thấy COM | Kiểm tra cáp USB dữ liệu và driver CH340 |

## 11. Thứ tự chạy đề xuất

MySQL → Mosquitto → Backend → ESP8266 → Frontend.

Khi kết thúc, nhấn `Ctrl+C` tại các terminal chạy frontend, backend và broker thủ công. Ngắt nguồn mạch nếu không tiếp tục sử dụng.

## 12. Thành viên

- Đỗ Thị Diệu Linh – B23DCCN481
- Hoàng Trung Kiên – B23DCCN458

## Lưu ý phiên bản

README được xây dựng theo báo cáo Lập trình mạng SensorIoT bản đầy đủ (ESP8266, MQTT/TCP 1883, HTTP Polling). Các đường dẫn, tên database, thuộc tính cấu hình và payload cần đối chiếu với mã nguồn đang checkout. Hướng dẫn chưa được chạy kiểm chứng trên repository hiện tại. Cấu hình broker có xác thực là cấu hình đề xuất cho demo LAN; MQTT/HTTP không TLS không phù hợp triển khai công khai.
