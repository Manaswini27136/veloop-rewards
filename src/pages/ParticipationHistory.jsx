
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function ParticipationHistory() {
  const [participations, setParticipations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await apiRequest("/participations/my");
        setParticipations(data.participations || []);
      } catch (err) {
        setError(err.message || "Unable to load participation history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const getStatus = (participation) => {
    if (participation.status === "winner") return "Winner";
    if (participation.status === "not_selected") return "Not Selected";
    if (participation.status === "cancelled") return "Cancelled";

    const giveaway = participation.giveaway;

    if (!giveaway) return "Joined";

    const now = new Date();

    if (new Date(giveaway.startDate) > now) return "Upcoming";
    if (new Date(giveaway.endDate) <= now) return "Ended";

    return "Active";
  };

  const statusColor = (status) => {
    switch (status) {
      case "Winner":
        return "#16a34a";
      case "Active":
        return "#2563eb";
      case "Upcoming":
        return "#d97706";
      case "Not Selected":
      case "Ended":
      case "Cancelled":
        return "#64748b";
      default:
        return "#64748b";
    }
  };

  if (loading) {
    return <div style={styles.message}>Loading your participation history...</div>;
  }

  if (error) {
    return <div style={styles.message}>{error}</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <Link to="/" style={styles.backLink}>
          ← Back to Home
        </Link>

        <div style={styles.header}>
          <h1 style={styles.heading}>My Participation History</h1>
          <p style={styles.subtitle}>
            Track the giveaways you have joined on VELOOP.
          </p>
        </div>

        <div style={styles.summary}>
          <div>
            <p style={styles.summaryLabel}>Total Participations</p>
            <h2 style={styles.summaryNumber}>{participations.length}</h2>
          </div>
        </div>

        {participations.length === 0 ? (
          <div style={styles.empty}>
            <h2>No participations yet</h2>
            <p>Join a giveaway to see your participation history here.</p>
            <Link to="/" style={styles.exploreButton}>
              Explore Giveaways
            </Link>
          </div>
        ) : (
          <div style={styles.list}>
            {participations.map((item) => {
              const giveaway = item.giveaway;
              const status = getStatus(item);

              return (
                <div key={item._id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <div>
                      <h2 style={styles.cardTitle}>
                        {giveaway?.title || "Giveaway"}
                      </h2>
                      <p style={styles.description}>
                        {giveaway?.description || "No description available"}
                      </p>
                    </div>

                    <span
                      style={{
                        ...styles.status,
                        color: statusColor(status),
                        borderColor: statusColor(status),
                      }}
                    >
                      {status}
                    </span>
                  </div>

                  <div style={styles.details}>
                    <div>
                      <span style={styles.label}>Prize</span>
                      <strong>
                        {giveaway?.prize?.name || "Prize details unavailable"}
                      </strong>
                    </div>

                    <div>
                      <span style={styles.label}>Entry Fee Paid</span>
                      <strong>
                        {item.entryFee?.amount ?? 0}{" "}
                        {item.entryFee?.currency || ""}
                      </strong>
                    </div>

                    <div>
                      <span style={styles.label}>Date Joined</span>
                      <strong>
                        {item.joinedAt
                          ? new Date(item.joinedAt).toLocaleDateString()
                          : "Not available"}
                      </strong>
                    </div>
                  </div>

                  {giveaway?._id && (
                    <Link
                      to={`/giveaway/${giveaway._id}`}
                      style={styles.viewLink}
                    >
                      View Giveaway →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fc",
    padding: "40px 20px",
    color: "#172033",
  },
  container: {
    maxWidth: "1050px",
    margin: "0 auto",
  },
  backLink: {
    color: "#475569",
    textDecoration: "none",
    fontWeight: "600",
  },
  header: {
    marginTop: "30px",
    marginBottom: "25px",
  },
  heading: {
    fontSize: "clamp(26px, 4vw, 36px)",
    margin: "0 0 10px",
  },
  subtitle: {
    color: "#64748b",
    margin: 0,
  },
  summary: {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    marginBottom: "25px",
  },
  summaryLabel: {
    color: "#64748b",
    margin: "0 0 8px",
  },
  summaryNumber: {
    fontSize: "30px",
    margin: 0,
  },
  list: {
    display: "grid",
    gap: "18px",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "14px",
    padding: "24px",
    boxShadow: "0 3px 12px rgba(15, 23, 42, 0.04)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    flexWrap: "wrap",
  },
  cardTitle: {
    fontSize: "21px",
    margin: "0 0 8px",
  },
  description: {
    color: "#64748b",
    margin: 0,
    lineHeight: 1.5,
  },
  status: {
    border: "1px solid",
    borderRadius: "20px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
  details: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "20px",
    marginTop: "24px",
    paddingTop: "20px",
    borderTop: "1px solid #e2e8f0",
  },
  label: {
    display: "block",
    color: "#64748b",
    fontSize: "13px",
    marginBottom: "7px",
  },
  viewLink: {
    display: "inline-block",
    marginTop: "22px",
    color: "#2563eb",
    fontWeight: "700",
    textDecoration: "none",
  },
  empty: {
    background: "#ffffff",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    padding: "45px 20px",
    textAlign: "center",
  },
  exploreButton: {
    display: "inline-block",
    marginTop: "12px",
    padding: "12px 20px",
    background: "#172033",
    color: "#ffffff",
    borderRadius: "8px",
    textDecoration: "none",
  },
  message: {
    padding: "60px 20px",
    textAlign: "center",
    color: "#475569",
  },
};

export default ParticipationHistory;
