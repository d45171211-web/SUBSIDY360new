import { useMemo } from "react";
import { encodeQrMatrix } from "../utils/qrSvg.js";

export function QrCodeSvg({ value, size = 180, label = "QR code" }) {
  const pathData = useMemo(() => {
    try {
      const mat = encodeQrMatrix(value);
      const n = mat.length;
      const paths = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (mat[r][c]) paths.push(`M${c},${r}h1v1h-1z`);
        }
      }
      return { n, d: paths.join("") };
    } catch {
      return null;
    }
  }, [value]);

  if (!pathData) return null;
  const vb = `0 0 ${pathData.n + 8} ${pathData.n + 8}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox={vb}
      role="img"
      aria-label={label}
      style={{ display: "block", background: "#ffffff", borderRadius: 8, border: "1px solid var(--line2)" }}
    >
      <rect width={pathData.n + 8} height={pathData.n + 8} fill="#ffffff" />
      <g transform="translate(4,4)">
        <path d={pathData.d} fill="#111827" shapeRendering="crispEdges" />
      </g>
    </svg>
  );
}
