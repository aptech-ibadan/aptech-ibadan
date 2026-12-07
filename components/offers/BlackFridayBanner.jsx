"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  blackFriday,
  fridayWindows,
  formatFriday,
  getBlackFridayState,
} from "@/data/blackFriday";

const pad = (n) => String(n).padStart(2, "0");

const Countdown = ({ to }) => {
  const [left, setLeft] = useState(() => Math.max(0, to - Date.now()));
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, to - Date.now())), 1000);
    return () => clearInterval(id);
  }, [to]);

  const s = Math.floor(left / 1000);
  const units = [
    ["Days", Math.floor(s / 86400)],
    ["Hours", Math.floor((s % 86400) / 3600)],
    ["Mins", Math.floor((s % 3600) / 60)],
    ["Secs", s % 60],
  ].filter(([label, v], i) => i > 0 || v > 0); // hide "Days" when zero

  return (
    <div className="flex gap-2" role="timer">
      {units.map(([label, value]) => (
        <div key={label} className="w-16 rounded-lg border border-white/15 bg-white/5 py-2 text-center">
          <div className="text-2xl font-extrabold tabular-nums">{pad(value)}</div>
          <div className="text-[10px] uppercase tracking-widest text-gray-400">{label}</div>
        </div>
      ))}
    </div>
  );
};

// Featured offer card for the home and /offers pages. Hidden once the last Friday ends.
const BlackFridayBanner = () => {
  const [now, setNow] = useState(null); // set after mount: avoids a server/client time mismatch

  useEffect(() => {
    setNow(Date.now());
    // Re-check each minute so the card flips between "live" and "next" on its own.
    const id = setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const state = now ? getBlackFridayState(now) : null;
  if (state?.phase === "over") return null;
  const live = state?.phase === "live";

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-6 pb-10">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black text-white">
        <div className="pointer-events-none absolute -right-10 -top-16 select-none text-[14rem] font-black leading-none text-[#FFC107]/10">
          10%
        </div>

        <div className="relative grid items-center gap-8 p-8 md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                live ? "bg-[#FFC107] text-black" : "border border-white/20 text-gray-200"
              }`}
            >
              {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-black" />}
              {live ? "Live today" : "Every Friday in December"}
            </span>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight md:text-5xl">
              Black Friday <span className="text-[#FFC107]">Every Friday</span>
            </h2>
            <p className="mt-3 max-w-xl text-gray-200">
              Get <strong className="text-white">{blackFriday.discount}% off</strong> any course
              when you apply on a Friday this December. One day only, every week. Don’t
              start the new year where you ended this one.
            </p>

            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Black Friday dates">
              {fridayWindows.map((w) => {
                const past = now && now >= w.end;
                const today = state?.window?.date === w.date && live;
                return (
                  <li
                    key={w.date}
                    className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
                      today
                        ? "border-[#FFC107] bg-[#FFC107] text-black"
                        : past
                          ? "border-white/10 text-gray-500 line-through"
                          : "border-white/25 text-white"
                    }`}
                  >
                    {formatFriday(w.date)}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex flex-col items-center gap-4 md:items-end">
            {state ? (
              <>
                <p className="text-sm font-semibold text-gray-300">
                  {live
                    ? "Ends at midnight"
                    : `Next Black Friday: ${formatFriday(state.window.date)}`}
                </p>
                <Countdown to={live ? state.window.end : state.window.start} />
              </>
            ) : (
              <div className="h-[92px]" />
            )}
            <Link
              href="/apply"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFC107] px-7 py-3 font-bold text-black transition hover:bg-yellow-300"
            >
              {live ? "Apply now, lock in 10%" : "Start your application"} <ArrowRight size={16} />
            </Link>
            <p className="text-[11px] text-gray-500">Agodi · Ring Road · Bodija · Terms apply</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlackFridayBanner;
