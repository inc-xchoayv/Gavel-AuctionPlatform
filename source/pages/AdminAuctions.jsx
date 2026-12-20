import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/admin-auctions.css";
import { useI18n } from "../i18n/I18nContext";
import { useAuth } from "../auth/AuthContext";
import { useLots } from "../context/LotContext";
import usePageTitle from "../hooks/usePageTitle";

export default function AdminAuctions() {
  const { t } = useI18n();
  usePageTitle("title_admin_auctions");
  const { setFlash } = useAuth();
  const { lots, updateLot, deleteLot } = useLots();

  const [tab, setTab] = useState("all"); // "all" | "upcoming" | "live" | "ended"
  const [query, setQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: lots.length,
      upcoming: lots.filter((l) => l.status === "upcoming").length,
      live: lots.filter((l) => l.status === "active").length,
      ended: lots.filter((l) => l.status === "ended").length,
    }),
    [lots]
  );

  const filteredLots = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lots.filter((l) => {
      if (tab === "upcoming" && l.status !== "upcoming") return false;
      if (tab === "live" && l.status !== "active") return false;
      if (tab === "ended" && l.status !== "ended") return false;
      if (q) {
        const matchTitle = l.title?.toLowerCase().includes(q);
        const matchId = String(l.id).includes(q);
        const matchSeller = l.seller?.name?.toLowerCase().includes(q);
        if (!matchTitle && !matchId && !matchSeller) return false;
      }
      return true;
    });
  }, [lots, tab, query]);

  const handleEndAuction = async (lot) => {
    await updateLot(lot.id, {
      status: "ended",
      badge: "ended",
      endsIn: "00:00",
      isHot: false,
    });
    setFlash(`Լոտ #${lot.id}-ի աճուրդը ավարտվեց:`);
  };

  const handleActivateAuction = async (lot) => {
    const isLive = lot.categoryId === "cars" || lot.auctionFormat === "live";
    await updateLot(lot.id, {
      status: "active",
      badge: isLive ? "copart-live" : "live",
      endsIn: lot.endsIn && lot.endsIn !== "00:00" ? lot.endsIn : "3d 00h",
    });
    setFlash(`Լոտ #${lot.id}-ը ակտիվացվեց:`);
  };

  const handleDeleteLot = async (lot) => {
    if (!window.confirm(`Իսկապե՞ս ցանկանում եք ընդմիշտ ջնջել «${lot.title}» (#${lot.id}) լոտը:`)) {
      return;
    }
    await deleteLot(lot.id);
    setFlash(`Լոտ #${lot.id}-ը հաջողությամբ ջնջվեց:`);
  };

  return (
    <main>
      <div className="w">
        <div className="breadcrumb">
          <Link to="/">{t("nav_home")}</Link>
          <span>›</span>
          <Link to="/admin-dashboard">{t("adm_bc")}</Link>
          <span>›</span>
          <span>{t("adm_nav_auctions")}</span>
        </div>

        <div className="page-title-row">
          <div>
            <h1>{t("adm_auc_title")}</h1>
            <p>{t("adm_auc_desc")}</p>
          </div>
          <Link to="/add-lot" className="btn pri sm">
            {t("ml_add_btn")}
          </Link>
        </div>

        <div className="admin-subnav">
          <Link to="/admin-dashboard">{t("adm_nav_dash")}</Link>
          <Link to="/admin-auctions" className="active">
            {t("adm_nav_auctions")}
          </Link>
          <Link to="/admin-users">{t("adm_nav_users")}</Link>
          <Link to="/admin-reports">{t("footer_reports")}</Link>
        </div>

        <div className="admin-auctions-tabs-bar">
          <button
            type="button"
            className={`btn sm ${tab === "all" ? "pri" : ""}`}
            onClick={() => setTab("all")}
          >
            {t("flt_all")} ({counts.all})
          </button>
          <button
            type="button"
            className={`btn sm ${tab === "upcoming" ? "pri" : ""}`}
            onClick={() => setTab("upcoming")}
          >
            {t("adm_tab_pending")} ({counts.upcoming})
          </button>
          <button
            type="button"
            className={`btn sm ${tab === "live" ? "pri" : ""}`}
            onClick={() => setTab("live")}
          >
            {t("chip_live_air")} ({counts.live})
          </button>
          <button
            type="button"
            className={`btn sm ${tab === "ended" ? "pri" : ""}`}
            onClick={() => setTab("ended")}
          >
            {t("chip_ended")} ({counts.ended})
          </button>
          <input
            type="search"
            className="form-input admin-search-input"
            placeholder={t("flt_search_name_ph")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="table-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t("det_lot_word")}</th>
                <th>{t("tbl_seller")}</th>
                <th>{t("tbl_price_step")}</th>
                <th>{t("tbl_bids")}</th>
                <th>{t("flt_status")}</th>
                <th>{t("lot_time_left")}</th>
                <th>{t("tbl_mod_action")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredLots.length === 0 ? (
                <tr>
                  <td colSpan={7}>Համապատասխան լոտեր չեն գտնվել:</td>
                </tr>
              ) : (
                filteredLots.map((lot) => {
                  const sellerId = lot.seller?.id || lot.seller?.name || "seller-1";
                  return (
                    <tr key={lot.id}>
                      <td>
                        <Link to={`/auction-detail?id=${lot.id}`}>
                          <b>{lot.title}</b>
                        </Link>
                        <small className="table-lot-sub">
                          #{lot.id} · {lot.categoryId}
                        </small>
                      </td>
                      <td>
                        <Link to={`/profile/${encodeURIComponent(sellerId)}`}>
                          {lot.seller?.name || "Վաճառող"}
                        </Link>
                      </td>
                      <td>
                        <b>${(lot.currentBid || lot.startingPrice || 0).toLocaleString()}</b>
                        <small className="table-lot-sub">
                          +${(lot.minIncrement || 50).toLocaleString()}
                        </small>
                      </td>
                      <td>{lot.bidsCount || 0}</td>
                      <td>
                        {lot.status === "active" ? (
                          <span className="chip live">{t("chip_live")}</span>
                        ) : lot.status === "upcoming" ? (
                          <span className="chip rv">{t("mode_upcoming") || "Շուտով"}</span>
                        ) : (
                          <span className="chip end">{t("chip_finished")}</span>
                        )}
                      </td>
                      <td>
                        <span className={`tm ${lot.isHot ? "hot" : ""}`}>
                          {lot.endsIn || "—"}
                        </span>
                      </td>
                      <td>
                        <div className="table-btn-flex">
                          {lot.status === "active" ? (
                            <button
                              type="button"
                              className="btn sm table-sm-action-btn"
                              onClick={() => handleEndAuction(lot)}
                            >
                              {t("prof_end_session") || "Ավարտել"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn sm ok table-sm-action-btn"
                              onClick={() => handleActivateAuction(lot)}
                            >
                              <svg className="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M20 6 9 17l-5-5" />
                              </svg>{" "}
                              <span>{t("adm_btn_approve") || "Ակտիվացնել"}</span>
                            </button>
                          )}
                          <Link
                            to={`/auction-detail?id=${lot.id}`}
                            className="btn sm table-sm-action-btn"
                          >
                            {t("btn_view")}
                          </Link>
                          <button
                            type="button"
                            className="btn sm bad table-sm-action-btn"
                            onClick={() => handleDeleteLot(lot)}
                            title={t("btn_remove") || "Ջնջել"}
                          >
                            <svg className="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M3 6h18" />
                              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            </svg>{" "}
                            <span>{t("btn_remove") || "Ջնջել"}</span>
                          </button>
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
