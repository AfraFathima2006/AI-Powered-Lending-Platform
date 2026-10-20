import { LockIcon } from "./icons";

function InfoField({ label, value, editable = false, onChange, type = "text", locked = false, format }) {
  const displayValue = format ? format(value) : value;

  return (
    <div className={`info-field ${locked ? "is-locked" : ""}`}>
      <span className="info-field-label">
        {label}
        {locked && <LockIcon />}
      </span>

      {editable && !locked ? (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
          className="info-field-input"
        />
      ) : (
        <span className="info-field-value">{displayValue}</span>
      )}
    </div>
  );
}

export default InfoField;