import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: health and fitness science, without the long words`;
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
          background: "#faf6ef",
          padding: 72,
          color: "#2b2620",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 700 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#a2502f",
              marginRight: 20,
              display: "flex",
            }}
          />
          <span>Simplified</span>
          <span style={{ color: "#c2643f", marginLeft: 12 }}>Health</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2, maxWidth: 980 }}>
            Health and fitness science, without the long words.
          </div>
          <div style={{ fontSize: 34, color: "#5c544a", marginTop: 28, maxWidth: 940 }}>
            New research on training, food, sleep and living longer in plain language, plus workout plans built
            on the studies.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#756c61" }}>
          <div style={{ background: "#f5e3dc", borderRadius: 999, padding: "8px 24px", marginRight: 16 }}>Muscle growth</div>
          <div style={{ background: "#efe6f0", borderRadius: 999, padding: "8px 24px", marginRight: 16 }}>Heart health</div>
          <div style={{ background: "#e3ebf2", borderRadius: 999, padding: "8px 24px", marginRight: 16 }}>Brain foods</div>
          <div style={{ background: "#e6eee2", borderRadius: 999, padding: "8px 24px", marginRight: 16 }}>Sleep</div>
          <div style={{ background: "#f6ecd5", borderRadius: 999, padding: "8px 24px" }}>Workouts</div>
        </div>
      </div>
    ),
    size,
  );
}
