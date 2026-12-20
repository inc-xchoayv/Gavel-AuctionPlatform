import { useMemo } from "react";
import { Link } from "react-router-dom";
import "../styles/admin-reports.css";
import { useI18n } from "../i18n/I18nContext";
import { useAuth } from "../auth/AuthContext";
import { useLots } from "../context/LotContext";
import usePageTitle from "../hooks/usePageTitle";
import categoriesData from "../data/categories.json";

export default function AdminReports() {
  const { t, lang } = useI18n();
  usePageTitle("title_admin_reports");
  const { getAllUsers, setFlash } = useAuth();
  const { lots } = useLots();

  const users = getAllUsers ? getAllUsers() : [];

  const report = useMemo(() => {
    const totalVolume = lots.reduce(
      (sum, l) => sum + (Number(l.currentBid) || Number(l.startingPrice) || 0),
      0
    );
    const totalBids = lots.reduce((sum, l) => sum + (Number(l.bidsCount) || 0), 0);
    const avgBids = lots.length > 0 ? (totalBids / lots.length).toFixed(1) : "0";
    const commission = Math.round(totalVolume * 0.05);

    const byCat = {};
    lots.forEach((l) => {
      const cid = l.categoryId === "classic-cars" ? "cars" : l.categoryId || "other";
      byCat[cid] = (byCat[cid] || 0) + (Number(l.currentBid) || Number(l.startingPrice) || 0);
    });

    const catEntries = Object.entries(byCat)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cid, amount]) => {
        const catObj = categoriesData.find((c) => c.id === cid);
        const label = catObj?.name?.[lang] || catObj?.name?.en || cid;
        const pct = totalVolume > 0 ? Math.round((amount / totalVolume) * 100) : 0;
        return { cid, label, amount, pct };
      });

    const topLots = [...lots]
      .sort((a, b) => (Number(b.currentBid) || 0) - (Number(a.currentBid) || 0))
      .slice(0, 6);

    return {
      totalVolume,
      avgBids,
      commission,
      usersCount: users.length,
      catEntries,
      topLots,
    };
  }, [lots, users, lang]);

  const handleExportCsv = () => {
    const headers = ["ID", "Title", "Category", "Seller", "StartPrice", "CurrentBid", "BidsCount", "Status"];
    const rows = lots.map((l) => [
      l.id,
      `"${String(l.title || "").replace(/"/g, '""')}"`,
      l.categoryId,
      `"${String(l.seller?.name || "").replace(/"/g, '""')}"`,
      l.startingPrice || 0,
      l.currentBid || 0,
      l.bidsCount || 0,
      l.status || "active",
    ]);
    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gavel-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFlash("CSV հաշվետվությունը հաջողությամբ ներբեռնվեց:");
  };

  const fillClasses = ["fill-art", "fill-watch", "fill-jewel", "fill-rug", "fill-other"];

  return (
    <main>
      <div className="w">
        <div className="breadcrumb">
          <Link to="/">{t("nav_home")}</Link>
          <span>›</span>
          <Link to="/admin-dashboard">{t("adm_bc")}</Link>
          <span>›</span>
          <span>{t("footer_reports")}</span>
        </div>

        <div className="page-title-row">
          <div>
            <h1>{t("adm_rep_title")}</h1>
            <p>{t("adm_rep_desc")}</p>
          </div>
          <button type="button" onClick={handleExportCsv} className="btn pri sm">
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>{" "}
            <span>{t("adm_export_csv")}</span>
          </button>
        </div>

        <div className="admin-subnav">
          <Link to="/admin-dashboard">{t("adm_nav_dash")}</Link>
          <Link to="/admin-auctions">{t("adm_nav_auctions")}</Link>
          <Link to="/admin-users">{t("adm_nav_users")}</Link>
          <Link to="/admin-reports" className="active">
            {t("footer_reports")}
          </Link>
        </div>

        <div className="grid grid-2">
          <div className="report-card">
            <h3 className="report-card-title">{t("adm_sales_by_cat")}</h3>
            <p className="report-card-desc">{t("adm_sales_by_cat_desc")}</p>

            {report.catEntries.map((item, idx) => (
              <div key={item.cid} className="cat-bar-row">
                <div className="cat-bar-header">
                  <span>
                    <b>{item.label}</b>
                  </span>
                  <span>
                    ${item.amount.toLocaleString()} ({item.pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${fillClasses[idx] || "fill-other"}`}></div>
                </div>
              </div>
            ))}
          </div>

          <div className="report-card">
            <h3 className="report-card-title">{t("adm_monthly_summary")}</h3>
            <p className="report-card-desc">{t("adm_monthly_desc")}</p>

            <div className="monthly-stats-grid">
              <div className="monthly-stat-box">
                <small className="kpi-stat-lbl">{t("adm_succ_auctions")}</small>
                <div className="monthly-stat-num ok">94.2%</div>
              </div>
              <div className="monthly-stat-box">
                <small className="kpi-stat-lbl">{t("adm_avg_bids")}</small>
                <div className="monthly-stat-num ink">
                  {report.avgBids} <span>{t("unit_bids")}</span>
                </div>
              </div>
              <div className="monthly-stat-box">
                <small className="kpi-stat-lbl">{t("adm_comm_5")}</small>
                <div className="monthly-stat-num b">
                  ${report.commission.toLocaleString()}
                </div>
              </div>
              <div className="monthly-stat-box">
                <small className="kpi-stat-lbl">{t("adm_new_users")}</small>
                <div className="monthly-stat-num ink">{report.usersCount}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="table-card">
          <div className="table-card-head">
            <h3>{t("adm_top_lots")}</h3>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t("tbl_lot_name")}</th>
                <th>{t("det_category")}</th>
                <th>{t("tbl_start_price")}</th>
                <th>{t("tbl_final_price")}</th>
                <th>{t("tbl_growth")}</th>
                <th>{t("tbl_winner")}</th>
              </tr>
            </thead>
            <tbody>
              {report.topLots.map((lot) => {
                const start = Number(lot.startingPrice) || 1;
                const curr = Number(lot.currentBid) || start;
                const growth = Math.max(0, Math.round(((curr - start) / start) * 100));
                const catObj = categoriesData.find((c) => c.id === lot.categoryId);
                const catName = catObj?.name?.[lang] || catObj?.name?.en || lot.categoryId;
                return (
                  <tr key={lot.id}>
                    <td>
                      <Link to={`/auction-detail?id=${lot.id}`}>
                        <b>{lot.title}</b>
                      </Link>
                    </td>
                    <td>{catName}</td>
                    <td>${start.toLocaleString()}</td>
                    <td>
                      <b>${curr.toLocaleString()}</b>
                    </td>
                    <td>
                      <span className="chip ok">+{growth}%</span>
                    </td>
                    <td>{lot.lastBidder || lot.seller?.name || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
