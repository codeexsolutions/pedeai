import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#c0392b",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 32 32">
          <path
            d="M11.2 12.8c0-3.1 2.1-5.6 4.8-5.6s4.8 2.5 4.8 5.6"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M8.6 12.8h14.8l-1.5 11.6c-.14 1.1-1.1 1.9-2.2 1.9h-7.4c-1.1 0-2.06-.8-2.2-1.9z"
            fill="#ffffff"
          />
          <rect x="8.9" y="12.8" width="14.2" height="1.6" fill="#c0392b" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
