import React, { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserAvatar, { USER_STORAGE_KEY, getStoredUser } from "../components/UserAvatar";
import "../styles/Profile.css";

const API_URL = "http://localhost:8080/api/profile";

function Profile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function fetchProfile() {
      setLoading(true);
      setError("");

      try {
        const token = getStoredUser()?.token;
        if (!token) {
          throw new Error("Vui lòng đăng nhập để xem thông tin cá nhân.");
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          signal,
        });

        if (response.status === 401) {
          throw new Error("Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.");
        }

        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(
            body?.message ||
              body?.error ||
              `Không thể tải thông tin cá nhân (HTTP ${response.status}).`
          );
        }

        const data = await response.json();
        if (!signal.aborted) {
          setProfileData(data);
        }
      } catch (err) {
        if (!signal.aborted) {
          setError(err.message || "Đã xảy ra lỗi khi tải thông tin cá nhân.");
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();
    return () => controller.abort();
  }, [retryCount]);

  function logout() {
    localStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <main className="profile-page">
        <p className="profile-status" role="status">Đang tải thông tin...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="profile-page">
        <div className="profile-status">
          <p role="alert">{error}</p>
          <button
            className="profile-retry"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Thử lại
          </button>
        </div>
      </main>
    );
  }

  if (!profileData) {
    return (
      <main className="profile-page">
        <p className="profile-status">Không có dữ liệu người dùng.</p>
      </main>
    );
  }

  const name = profileData.name?.trim() || "";
  const email = profileData.email?.trim() || "";

  return (
    <main className="profile-page">
      <div className="profile-wrapper">
        <div className="profile-card">
          <div className="profile-header">
            <UserAvatar name={name} size={96} />

            <h1 className="profile-name">
              {name || "Chưa cập nhật tên"}
            </h1>

            <p className="profile-email">
              <span className="profile-email-label">Email</span>
              <span>{email || "Chưa cập nhật"}</span>
            </p>
          </div>

          <div className="profile-divider" />

          <div className="profile-info-list">
            <button className="profile-logout" type="button" onClick={logout}>
              <LogOut size={18} aria-hidden="true" />
              Đăng xuất
            </button>

            <div className="profile-faculty-box">
              <span className="profile-faculty-dot" />
              <span>
                Học viện Công nghệ Bưu chính Viễn thông - Khoa Công nghệ Thông tin
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Profile;
