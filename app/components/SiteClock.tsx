"use client";

import { useEffect, useState } from "react";

const LAUNCHED_AT = Date.parse("2026-07-20T08:43:33Z");

const uptimeCss = `
.site-uptime {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 12px 16px;
  margin: 22px 0 0;
  padding-top: 16px;
  border-top: 1px solid color-mix(in srgb, var(--accent) 22%, transparent);
  color: color-mix(in srgb, var(--accent) 72%, var(--muted));
  font: 600 10px/1.45 ui-monospace, SFMono-Regular, Consolas, monospace;
  letter-spacing: .14em;
}
.site-uptime strong {
  color: var(--text);
  font-size: 13px;
  font-weight: 560;
  letter-spacing: .04em;
  font-variant-numeric: tabular-nums;
}
.site-uptime small {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: .12em;
}
@media (max-width: 720px) {
  .site-uptime { grid-template-columns: 1fr; gap: 8px; }
}
`;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function uptimeLabel(now: number) {
  const totalSeconds = Math.max(0, Math.floor((now - LAUNCHED_AT) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${days} 天 ${pad(hours)} 时 ${pad(minutes)} 分 ${pad(seconds)} 秒`;
}

function FlipUnit({ value, unit, modulo, accent = false }: { value: string; unit: string; modulo: number; accent?: boolean }) {
  const numericValue = Number(value);
  const previous = Number.isFinite(numericValue)
    ? String((numericValue - 1 + modulo) % modulo).padStart(2, "0")
    : value;

  return <span className={`flip-unit${accent ? " clock-seconds" : ""}`} aria-hidden="true">
    <span className="flip-static flip-static-top"><span>{previous}</span></span>
    <span className="flip-static flip-static-bottom"><span>{value}</span></span>
    {value !== "--" && <span className="flip-moving" key={value}>
      <span className="flip-face flip-face-front"><span>{previous}</span></span>
      <span className="flip-face flip-face-back"><span>{value}</span></span>
    </span>}
    <small>{unit}</small>
  </span>;
}

const formatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  hour12: false,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});

export default function SiteClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = now ? formatter.format(now) : "--:--:--";
  const [hours = "--", minutes = "--", seconds = "--"] = time.split(":");
  const running = now ? uptimeLabel(now.getTime()) : "正在同步";

  return <div className="site-clock glass" aria-live="off">
    <style>{uptimeCss}</style>
    <div className="clock-status"><i /> 北京时间 / 实时</div>
    <div className="clock-digits" aria-label={time}>
      <FlipUnit value={hours} unit="时" modulo={24} />
      <b>:</b>
      <FlipUnit value={minutes} unit="分" modulo={60} />
      <b>:</b>
      <FlipUnit value={seconds} unit="秒" modulo={60} accent />
    </div>
    <div className="clock-meta">
      <span>{now ? dateFormatter.format(now) : "正在同步时间"}</span>
      <span>UTC +08:00</span>
    </div>
    <p className="site-uptime">
      <span>本站已运行</span>
      <strong>{running}</strong>
      <small>自 2026.07.20</small>
    </p>
  </div>;
}
