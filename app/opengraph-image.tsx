import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_IMAGE } from "@/lib/siteUrl";

export const alt = OG_IMAGE.alt;
export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const icon = await readFile(join(process.cwd(), "public/icon.png"), "base64");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          paddingRight: 40,
          // Same background as the icon, so it blends in.
          background: "#292929",
          color: "white",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not work in ImageResponse */}
        <img src={`data:image/png;base64,${icon}`} width={480} height={480} alt="" />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 92 }}>JsonInspect</div>
          <div style={{ fontSize: 42, marginTop: 12, color: "#34b5b8" }}>Inspect, diff, explore.</div>
          <div style={{ fontSize: 28, marginTop: 32, color: "#cbd5e1" }}>
            Free JSON viewer, diff and TypeScript generator
          </div>
        </div>
      </div>
    ),
    size,
  );
}
