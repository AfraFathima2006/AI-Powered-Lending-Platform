function StatCard({ label, value, sublabel }) {
  return (
    <div className="stat-card">
      <p className="stat-card-label">{label}</p>
      <p className="stat-card-value">{value}</p>
      {sublabel && <p className="stat-card-sublabel">{sublabel}</p>}
    </div>
  );
}

export default StatCard;