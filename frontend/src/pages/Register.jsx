import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import "../styles/Auth.css";

const API = "http://localhost:8080/api/auth";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [registered, setRegistered] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!registered) return;

    const timer = setTimeout(() => navigate("/login", { replace: true }), 900);
    return () => clearTimeout(timer);
  }, [navigate, registered]);

  function change(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading || registered) return;
    setError("");

    const name = form.name.trim();
    const email = form.email.trim();
    const { password, confirmPassword } = form;

    if (!name || !email || !password.trim() || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ thông tin.");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.message || `Đăng ký thất bại (HTTP ${response.status}).`
        );
      }

      setRegistered(true);
    } catch (err) {
      setError(err.message || "Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <aside className="auth-brand auth-brand-register">
          <div className="auth-logo">
            <span className="auth-logo-icon" aria-hidden="true">◇</span> SensorIoT
          </div>
          <div className="auth-brand-copy register-copy">
            <h1>Tham gia hệ thống.<br />Quản trị Trạm Cảm Biến.</h1>
          </div>
        </aside>

        <section className="auth-form-panel">
          <form className="auth-form register-form" onSubmit={handleSubmit}>
            <h2>Tạo tài khoản mới</h2>
            <p className="auth-subtitle">Dùng email để đăng ký tài khoản SensorIoT.</p>

            <label htmlFor="name">HỌ VÀ TÊN</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={change}
              placeholder="Nhập họ và tên"
              autoComplete="name"
              maxLength={255}
              required
            />

            <label htmlFor="email">EMAIL</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="name@example.com"
              autoComplete="email"
              maxLength={255}
              required
            />

            <label htmlFor="password">MẬT KHẨU</label>
            <div className="auth-input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={change}
                placeholder="Tối thiểu 6 ký tự"
                autoComplete="new-password"
                minLength={6}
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

            <label htmlFor="confirmPassword">XÁC NHẬN MẬT KHẨU</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={form.confirmPassword}
              onChange={change}
              placeholder="Nhập lại mật khẩu"
              autoComplete="new-password"
              required
            />

            {error && <p className="auth-error" role="alert">{error}</p>}
            {registered && (
              <p className="auth-success" role="status">
                Đăng ký thành công! Đang chuyển đến trang đăng nhập...
              </p>
            )}

            <button
              className="auth-submit register-submit"
              type="submit"
              disabled={loading || registered}
            >
              {loading ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
            </button>

            <p className="auth-switch">
              Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
            </p>
          </form>
        </section>
      </section>
    </main>
  );
}
