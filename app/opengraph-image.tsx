import { ImageResponse } from "next/og";

export const alt = "Nihit Nigam — product-minded developer and Computer Science student";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          color: "#f3efe8",
          background: "#080808",
          fontFamily: "Arial, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-110px",
            top: "-210px",
            width: "620px",
            height: "620px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,135,74,.24) 0%, rgba(255,187,93,.1) 36%, transparent 70%)",
          }}
        />
        <div style={{ display: "flex", fontSize: 17, letterSpacing: "0.16em", color: "#a6a6a6" }}>
          PERSONAL PORTFOLIO&nbsp;&nbsp; / &nbsp;&nbsp;BHOPAL, INDIA
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, position: "relative" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 70, lineHeight: 1.08, letterSpacing: "-0.04em", maxWidth: "850px" }}>
            I think in products,
            <br />
            design for people,
            <br />
            and build for the web.
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#a6a6a6" }}>
            Nihit Nigam&nbsp;&nbsp; · &nbsp;&nbsp;B.Tech Computer Science student
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#ff874a", fontSize: 18 }}>
          <span>FROM SIGNAL TO SHAPE</span>
          <span>2026</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

