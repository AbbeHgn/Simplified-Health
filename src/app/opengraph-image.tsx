import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview picture shown when a link to the site is shared. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#112b24",
          padding: 72,
          color: "#f5f5ef",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 38, fontWeight: 700 }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 14,
              background: "#1a3a31",
              marginRight: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
              <path
                d="M5 17h5l3-7 5 13 3-6h6"
                stroke="#c6f0b5"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span>{site.name}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2, maxWidth: 1000 }}>
            Better health starts with better information.
          </div>
          <div style={{ fontSize: 34, color: "#b9c7bf", marginTop: 28, maxWidth: 940 }}>
            Health and fitness research in plain English, with the evidence rating and the original study on every
            page.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#112b24" }}>
          {["Evidence first", "Original sources", "Limits in the open"].map((t) => (
            <div
              key={t}
              style={{ background: "#c6f0b5", borderRadius: 10, padding: "10px 22px", marginRight: 16, fontWeight: 600 }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
