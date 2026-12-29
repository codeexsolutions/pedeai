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
          <path d="M16 26.5 L7 11.5 Q16 5.5 25 11.5 Z" fill="#f6d089" />
          <path
            d="M7 11.5 Q16 5.5 25 11.5 L23.3 14 Q16 9.2 8.7 14 Z"
            fill="#dba043"
          />
          <circle cx="13.6" cy="16.2" r="1.5" fill="#a8311f" />
          <circle cx="18.6" cy="17.6" r="1.5" fill="#a8311f" />
          <circle cx="15.4" cy="20.6" r="1.3" fill="#a8311f" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
