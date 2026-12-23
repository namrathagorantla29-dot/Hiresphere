import API_BASE_URL from "../config/api";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("token");

const fetchNotifications = useCallback(async () => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/notifications`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load notifications.");
        }

        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);

    } catch (err) {
        setError(err.message || "Something went wrong.");
    } finally {
        setLoading(false);
    }
}, [token]);

useEffect(() => {
    if (!token) {
        navigate("/job-seeker/login", { replace: true });
        return;
    }

    const loadNotifications = async () => {
        await fetchNotifications();
    };

    loadNotifications();
}, [token, navigate, fetchNotifications]);

  async function markAsRead(id) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/${id}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update notification.");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, is_read: true }
            : notification
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      setError(err.message);
    }
  }

  async function markAllAsRead() {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notifications/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update notifications.");
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function getNotificationIcon(type) {
    switch (type) {
      case "new_job":
        return "💼";
      case "job_match":
        return "🎯";
      case "job_closing":
        return "⏳";
      default:
        return "🔔";
    }
  }

  // Extract match percentage from smart notification message
  function getMatchPercentage(message) {
    const match = message?.match(/(\d{1,3})%\s+of the requirements/i);
    return match ? Number(match[1]) : null;
  }

  if (loading) {
    return (
      <div className="notifications-page">
        <div className="notifications-loading">
          Loading your notifications...
        </div>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-container">

        <button
          className="notifications-back"
          onClick={() => navigate("/job-seeker/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <header className="notifications-header">
          <div>
            <div className="notifications-eyebrow">
              YOUR CAREER UPDATES
            </div>

            <h1>Notifications</h1>

            <p>
              Stay updated with job opportunities and personalised career alerts.
            </p>
          </div>

          <div className="notifications-summary">
            <strong>{unreadCount}</strong>
            <span>Unread</span>
          </div>
        </header>

        {error && (
          <div className="notifications-error">
            {error}
          </div>
        )}

        <div className="notifications-toolbar">
          <span>
            {notifications.length} notification
            {notifications.length !== 1 ? "s" : ""}
          </span>

          {unreadCount > 0 && (
            <button
              className="mark-all-button"
              onClick={markAllAsRead}
            >
              Mark all as read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="notifications-empty">
            <div className="empty-notification-icon">🔔</div>

            <h2>You're all caught up!</h2>

            <p>
              You don't have any notifications right now.
              Check back for new career updates.
            </p>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => {
              const isUnread = !notification.is_read;
              const isJobMatch =
                notification.notification_type === "job_match";

              const matchPercentage = isJobMatch
                ? getMatchPercentage(notification.message)
                : null;

              return (
                <article
                  className={`notification-card ${
                    isUnread ? "unread" : "read"
                  } ${isJobMatch ? "smart-match-card" : ""}`}
                  key={notification.id}
                >
                  <div
                    className={`notification-icon ${
                      isJobMatch ? "smart-match-icon" : ""
                    }`}
                  >
                    {getNotificationIcon(notification.notification_type)}
                  </div>

                  <div className="notification-content">

                    <div className="notification-title-row">
                      <h3>{notification.title}</h3>

                      {isUnread && (
                        <span className="unread-indicator">
                          New
                        </span>
                      )}
                    </div>

                    {isJobMatch && (
                      <div className="smart-match-label">
                        <span>✦ SMART JOB MATCH</span>

                        {matchPercentage !== null && (
                          <span className="match-percentage-badge">
                            {matchPercentage}% Match
                          </span>
                        )}
                      </div>
                    )}

                    <p>{notification.message}</p>

                    <span className="notification-date">
                      {formatDate(notification.created_at)}
                    </span>

                    <div className="notification-actions">

                      {notification.job_id && (
                        <button
                          className={
                            isJobMatch
                              ? "notification-match-button"
                              : "notification-view-button"
                          }
                          onClick={() => navigate("/job-seeker/jobs")}
                        >
                          {isJobMatch
                            ? "Explore Matching Job →"
                            : "Explore Jobs →"}
                        </button>
                      )}

                      {isUnread && (
                        <button
                          className="notification-read-button"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark as read
                        </button>
                      )}

                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

export default Notifications;
