import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/admin-users.css";
import { useI18n } from "../i18n/I18nContext";
import { useAuth } from "../auth/AuthContext";
import { useLots } from "../context/LotContext";
import usePageTitle from "../hooks/usePageTitle";

export default function AdminUsers() {
  const { t } = useI18n();
  usePageTitle("title_admin_users");
  const { getAllUsers, setFlash } = useAuth();
  const { lots } = useLots();

  const [roleFilter, setRoleFilter] = useState("all"); // "all" | "user" | "admin"
  const [search, setSearch] = useState("");
  const [statusOverrides, setStatusOverrides] = useState({});

  const allUsers = getAllUsers ? getAllUsers() : [];

  const enrichedUsers = useMemo(() => {
    return allUsers.map((u) => {
      const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim().toLowerCase();
      const userLotsCount = lots.filter(
        (l) =>
          String(l.seller?.id) === String(u.id) ||
          (fullName && l.seller?.name?.trim().toLowerCase() === fullName)
      ).length;
      const effectiveStatus = statusOverrides[u.id] || u.status || "active";
      return {
        ...u,
        lotsCount: userLotsCount,
        effectiveStatus,
      };
    });
  }, [allUsers, lots, statusOverrides]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedUsers.filter((u) => {
      if (roleFilter === "user" && u.role !== "user") return false;
      if (roleFilter === "admin" && u.role !== "admin") return false;
      if (q) {
        const fullName = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
        const email = (u.email || "").toLowerCase();
        if (!fullName.includes(q) && !email.includes(q) && !String(u.id).includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [enrichedUsers, roleFilter, search]);

  const handleToggleBlock = async (u) => {
    const nextStatus = u.effectiveStatus === "blocked" ? "active" : "blocked";
    setStatusOverrides((prev) => ({ ...prev, [u.id]: nextStatus }));
    try {
      await fetch(`/api/users/${encodeURIComponent(u.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // local state already updated
    }
    setFlash(
      nextStatus === "blocked"
        ? `${u.firstName} ${u.lastName} արգելափակվեց:`
        : `${u.firstName} ${u.lastName} ակտիվացվեց:`
    );
  };

  return (
    <main>
      <div className="w">
        <div className="breadcrumb">
          <Link to="/">{t("nav_home")}</Link>
          <span>›</span>
          <Link to="/admin-dashboard">{t("adm_bc")}</Link>
          <span>›</span>
          <span>{t("adm_nav_users")}</span>
        </div>

        <div className="page-title-row">
          <div>
            <h1>{t("adm_nav_users")}</h1>
            <p>{t("adm_users_desc")}</p>
          </div>
          <Link to="/register" className="btn pri sm">
            {t("adm_users_add")}
          </Link>
        </div>

        <div className="admin-subnav">
          <Link to="/admin-dashboard">{t("adm_nav_dash")}</Link>
          <Link to="/admin-auctions">{t("adm_nav_auctions")}</Link>
          <Link to="/admin-users" className="active">
            {t("adm_nav_users")}
          </Link>
          <Link to="/admin-reports">{t("footer_reports")}</Link>
        </div>

        <div className="admin-users-filter-bar">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="search-box"
          >
            <input
              type="search"
              className="form-input admin-users-search-inp"
              placeholder={t("adm_users_search_ph")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <div className="admin-users-btn-group">
            <button
              type="button"
              className={`btn sm ${roleFilter === "all" ? "pri" : ""}`}
              onClick={() => setRoleFilter("all")}
            >
              {t("flt_all")} ({enrichedUsers.length})
            </button>
            <button
              type="button"
              className={`btn sm ${roleFilter === "user" ? "pri" : ""}`}
              onClick={() => setRoleFilter("user")}
            >
              {t("adm_tab_users")} ({enrichedUsers.filter((u) => u.role === "user").length})
            </button>
            <button
              type="button"
              className={`btn sm ${roleFilter === "admin" ? "pri" : ""}`}
              onClick={() => setRoleFilter("admin")}
            >
              {t("adm_tab_admins")} ({enrichedUsers.filter((u) => u.role === "admin").length})
            </button>
          </div>
        </div>

        <div className="table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t("tbl_fullname")}</th>
                <th>{t("lbl_email")}</th>
                <th>{t("tbl_role")}</th>
                <th>{t("tbl_activity")}</th>
                <th>{t("flt_status")}</th>
                <th>{t("tbl_action")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7}>Համապատասխան օգտատերեր չեն գտնվել:</td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isBlocked = u.effectiveStatus === "blocked";
                  const isAdmin = u.role === "admin";
                  return (
                    <tr key={u.id}>
                      <td>#{String(u.id).slice(-4)}</td>
                      <td>
                        <Link to={`/profile/${encodeURIComponent(u.id)}`}>
                          <b>
                            {u.firstName} {u.lastName}
                          </b>
                        </Link>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span
                          className={`chip user-role-badge ${
                            isAdmin ? "role-admin-badge" : "role-user-badge"
                          }`}
                        >
                          {isAdmin ? t("nav_admin") : t("prof_role_user")}
                        </span>
                      </td>
                      <td>
                        {isAdmin
                          ? t("adm_super_admin")
                          : `${u.lotsCount} ${t("flt_lots_word")}`}
                      </td>
                      <td>
                        <span className={`chip ${isBlocked ? "bad" : "ok"}`}>
                          {isBlocked ? t("chip_blocked") : t("chip_active")}
                        </span>
                      </td>
                      <td>
                        <div className="table-btn-flex">
                          <Link
                            to={`/profile/${encodeURIComponent(u.id)}`}
                            className="btn sm"
                          >
                            {t("btn_view")}
                          </Link>
                          {!isAdmin && (
                            <button
                              type="button"
                              className={`btn sm ${isBlocked ? "ok" : "bad"}`}
                              onClick={() => handleToggleBlock(u)}
                            >
                              {isBlocked ? t("adm_btn_activate") : t("adm_btn_block")}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
