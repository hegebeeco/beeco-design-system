/* beeco design system – GENERÁLT FÁJL (tools/react-build.js), forrás: react/ */
import {
  usePrintFrame
} from "./chunk-ZEHS7Q2G.js";
import {
  SablonFrame,
  useTemplateTitle
} from "./chunk-IJ2DP3ZM.js";
import {
  PageHeader
} from "./chunk-VAZVRODO.js";
import {
  BeeMoment
} from "./chunk-UA4AGC45.js";
import {
  Stagger,
  useCountUp
} from "./chunk-5MR4IVAZ.js";
import {
  StatTile
} from "./chunk-VNBOQE22.js";
import {
  DataState
} from "./chunk-BHDC3RQE.js";

// react/src/sablon/Dashboard.tsx
import { useId, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function Dashboard(p) {
  const { title, description, breadcrumbs, renderLink, status = "ready", stats, charts } = p;
  useTemplateTitle(title, p.docTitle, p.docTitleSuffix);
  usePrintFrame(Boolean(p.printable));
  const id = useId();
  return /* @__PURE__ */ jsxs(SablonFrame, { kind: "iranyitopult", standalone: p.standalone, skipLabel: p.skipLabel, className: p.className, children: [
    /* @__PURE__ */ jsx(PageHeader, { title, description, breadcrumbs, renderLink, actions: p.actions }),
    (p.period || p.toolbar) && status === "ready" && /* @__PURE__ */ jsxs("div", { className: "bc-sablon-toolbar", children: [
      p.period,
      p.toolbar
    ] }),
    /* @__PURE__ */ jsxs(DataState, { status, what: p.what ?? "az ir\xE1ny\xEDt\xF3pultot", error: p.error, onRetry: p.onRetry, children: [
      p.moment && /* @__PURE__ */ jsx("div", { className: "bc-card is-bare bc-sablon-moment", children: /* @__PURE__ */ jsx(BeeMoment, { inline: true, ...p.moment }) }),
      stats && stats.length > 0 && /* @__PURE__ */ jsxs("section", { "aria-labelledby": `${id}-s`, children: [
        /* @__PURE__ */ jsx("h2", { id: `${id}-s`, className: "bc-sr", children: p.statsTitle ?? "F\u0151 sz\xE1mok" }),
        /* @__PURE__ */ jsx(Stagger, { className: "bc-stats is-flat bc-sablon-stats", children: stats.map(({ id: key, ...s }) => /* @__PURE__ */ jsx("div", { className: "bc-sablon-stat", children: /* @__PURE__ */ jsx(CountedStat, { ...s }) }, key)) })
      ] }),
      charts && /* @__PURE__ */ jsxs("section", { "aria-labelledby": `${id}-c`, children: [
        /* @__PURE__ */ jsx("h2", { id: `${id}-c`, className: "bc-sr", children: p.chartsTitle ?? "Grafikonok" }),
        /* @__PURE__ */ jsx("div", { className: "bc-sablon-charts", children: charts })
      ] }),
      p.children
    ] })
  ] });
}
function CountedStat(s) {
  const phase = useRef("wait");
  const ready = !s.loading && !s.error && typeof s.value === "number";
  if (phase.current === "wait" && ready) phase.current = "count";
  else if (phase.current === "count" && !ready) phase.current = "done";
  return phase.current === "count" ? /* @__PURE__ */ jsx(Counting, { ...s, value: s.value }) : /* @__PURE__ */ jsx(StatTile, { ...s });
}
function Counting(s) {
  const v = useCountUp(s.value);
  return /* @__PURE__ */ jsx(StatTile, { ...s, value: v });
}

export {
  Dashboard
};
