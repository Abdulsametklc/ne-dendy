import { useState } from "react";

interface InfoIconProps {
  title: string;
  description: string;
}

export function InfoIcon({ title, description }: InfoIconProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div
      style={{
        display: "inline-block",
        position: "relative",
        marginLeft: "0.5rem",
        cursor: "help",
      }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "18px",
          height: "18px",
          borderRadius: "50%",
          background: "var(--primary)",
          color: "white",
          fontSize: "12px",
          fontWeight: 700,
          userSelect: "none",
        }}
      >
        i
      </span>
      {showTooltip && (
        <div
          style={{
            position: "absolute",
            bottom: "100%",
            left: "50%",
            transform: "translateX(-50%)",
            minWidth: "220px",
            background: "var(--text)",
            color: "white",
            padding: "0.6rem 0.75rem",
            borderRadius: "4px",
            fontSize: "0.8rem",
            lineHeight: "1.4",
            whiteSpace: "normal",
            zIndex: 1000,
            marginBottom: "0.5rem",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          <strong>{title}</strong>
          <div style={{ marginTop: "0.4rem" }}>{description}</div>
          <div
            style={{
              position: "absolute",
              bottom: "-4px",
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "4px solid transparent",
              borderRight: "4px solid transparent",
              borderTop: "4px solid var(--text)",
            }}
          />
        </div>
      )}
    </div>
  );
}
