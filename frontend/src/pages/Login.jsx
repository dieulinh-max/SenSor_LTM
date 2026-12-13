import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import "../styles/Auth.css";

const API = "http://localhost:8080/api/auth";
const USER_STORAGE_KEY = "sensorIoTUser";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function change(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setError("");

    const email = form.email.trim();
    if (!email || !form.password.trim()) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: form.password }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || `Đăng nhập thất bại (HTTP ${response.status}).`
        );
      }
      if (typeof data?.token !== "string" || !data.token.trim()) {
        throw new Error("Máy chủ không trả về token đăng nhập.");
      }

      const storage = remember ? localStorage : sessionStorage;
      const otherStorage = remember ? sessionStorage : localStorage;
      storage.setItem(USER_STORAGE_KEY, JSON.stringify(data));
      otherStorage.removeItem(USER_STORAGE_KEY);

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <aside className="auth-brand auth-brand-login">
          <div className="auth-logo">
            <span className="auth-logo-icon" aria-hidden="true">◇</span> SensorIoT
          </div>

          <div className="auth-brand-copy">
            <h1>
              Giám sát môi trường
              <br />
              Thông minh &amp; Tức thì.
            </h1>

            <p>
              Hệ thống thu thập dữ liệu nhiệt độ, độ ẩm và ánh sáng
              theo thời gian thực.
            </p>

            <div className="brand-stat">
              <span>🌡️</span>
              <div>
                <small>NHIỆT ĐỘ PHÒNG</small>
                <b>28.4 °C <em>● Bình thường</em></b>
              </div>
            </div>

            <div className="brand-stat">
              <span>💧</span>
              <div>
                <small>ĐỘ ẨM KHÔNG KHÍ</small>
                <b>52.1 % <em>● Ổn định</em></b>
              </div>
            </div>
          </div>
        </aside>

        <section className="auth-form-panel">
          <form className="auth-form login-form" onSubmit={handleSubmit}>
            <h2>Đăng nhập tài khoản</h2>
            <p className="auth-subtitle">Nhập email và mật khẩu để truy cập SensorIoT.</p>

            <label htmlFor="email">EMAIL</label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                placeholder="name@example.com"
                autoComplete="username"
                maxLength={255}
                required
              />
            </div>

            <label htmlFor="password">MẬT KHẨU</label>
            <div className="auth-input-wrap">
              <LockKeyhole size={16} className="auth-input-icon" aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={change}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="auth-options">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                />
                Ghi nhớ đăng nhập
              </label>
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>

            <p className="auth-switch">
              Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
            </p>
          </form>
        </section>
      </section>
    </main>
  );
}
