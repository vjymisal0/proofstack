import React from "react";
// One column per merge day. The diagonal grid runs in calendar order.
export default function Field({ rows, onDay }) {
  const days = new Map();
  rows.forEach((d) => {
    const key = d.merged.slice(0, 10);
    days.set(key, [...(days.get(key) || []), d]);
  });
  const ordered = [...days].sort(([a], [b]) => a.localeCompare(b));
  const blocks = [];
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 17; i++) {
      const x = 250 + (i - j) * 23,
        y = -29 + (i + j) * 11.6;
      const r = Math.hypot(i - 9, j - 5);
      const h = Math.max(
        1,
        Math.round(
          8 +
            Math.cos(i * 0.72 + j * 0.38) * 7 +
            Math.sin(j * 1.3 - i * 0.25) * 6 +
            36 * Math.exp((-r * r) / 12),
        ),
      );
      const n = [
        40, 58, 75, 77, 93, 95, 110, 113, 128, 130, 146, 61, 63, 99, 81, 116,
        144, 42, 112, 90, 97, 115, 59, 126, 79, 132, 78, 94, 60, 62,
      ].indexOf(j * 17 + i);
      const day = ordered[n];
      const high = day
        ? 18 +
          Math.min(
            52,
            day[1].reduce((a, b) => a + b.count * 4, 0),
          )
        : 0;
      const shade = h > 23 ? "#498c68" : h > 12 ? "#32674e" : "#22513f";
      const H = h + high;
      blocks.push(
        <g
          key={i + "-" + j}
          transform={"translate(" + x + " " + y + ")"}
          className={day ? "peak" : ""}
          onClick={day ? () => onDay(day[1][0]) : undefined}
        >
          {day && (
            <title>
              {day[0] + " · " + day[1].map((d) => d.repo).join(", ")}
            </title>
          )}
          <g transform={"translate(0 " + -H + ")"}>
            <path
              d={"M-21 0 0 10.5V" + (H + 10.5) + "L-21 " + H + "Z"}
              fill={day ? "#7bbb52" : "#1b4638"}
            />
            <path
              d={"M21 0 0 10.5V" + (H + 10.5) + "L21 " + H + "Z"}
              fill={day ? "#478947" : "#102f28"}
            />
            <path
              d="M-21 0 0-10.5 21 0 0 10.5Z"
              fill={day ? "#d1ff80" : shade}
              stroke={day ? "#e2ffb5" : "#599773"}
              strokeWidth=".6"
            />
          </g>
        </g>,
      );
    }
  return (
    <svg className="field" viewBox="0 0 660 285" aria-hidden="true">
      <defs>
        <pattern
          id="dots"
          width="23"
          height="11.6"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".8" fill="#91bca1" />
        </pattern>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".42" stopColor="white" />
          <stop offset=".9" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity=".1" />
        </linearGradient>
        <mask id="m">
          <rect width="700" height="300" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#m)">
        <rect width="660" height="285" fill="url(#dots)" opacity=".45" />
        {blocks}
      </g>
    </svg>
  );
}
