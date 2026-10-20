function ProfileCompletionBar({ percentage }) {
  return (
    <div>
      <div className="completion-bar-track">
        <div className="completion-bar-fill" style={{ width: `${percentage}%` }} />
      </div>
      <p className="completion-bar-value">{percentage}% complete</p>
    </div>
  );
}

export default ProfileCompletionBar;