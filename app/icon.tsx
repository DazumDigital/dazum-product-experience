import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{
      display: "flex",
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
      background: "#101410",
      color: "#f3f2ed",
      borderRadius: 13,
      fontSize: 43,
      fontWeight: 700,
      letterSpacing: "-0.1em",
    }}>
      <span>d</span><span style={{ color: "#a8b098" }}>.</span>
    </div>,
    size,
  );
}
