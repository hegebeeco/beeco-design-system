/* beeco design system – GENERÁLT FÁJL (tools/react-build.js), forrás: react/ */
import {
  Breadcrumbs
} from "./chunk-RNODAAJI.js";
import {
  HelpButton
} from "./chunk-VID7HW6L.js";
import {
  cx
} from "./chunk-PFNFGQD5.js";

// react/src/reteg/PageHeader.tsx
import { useEffect } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function PageHeader({ title, description, breadcrumbs, actions, loading, renderLink, breadcrumbsLabel, phone = "default", helpLabel }) {
  const compact = phone === "compact";
  const help = compact && !loading && Boolean(description);
  const name = typeof title === "string" ? title : "Az oldalr\xF3l";
  return /* @__PURE__ */ jsxs("header", { className: cx("bc-page-header bc-page-head", compact && "is-phone-compact"), children: [
    /* @__PURE__ */ jsxs("div", { className: "bc-page-head-text", children: [
      breadcrumbs && breadcrumbs.length > 0 && /* @__PURE__ */ jsx(Breadcrumbs, { items: breadcrumbs, renderLink, label: breadcrumbsLabel }),
      loading ? /* @__PURE__ */ jsxs("h1", { "aria-busy": "true", children: [
        /* @__PURE__ */ jsx("span", { className: "bc-skeleton bc-title-skeleton" }),
        /* @__PURE__ */ jsx("span", { className: "bc-sr", children: "T\xF6lt\xF6m\u2026" })
      ] }) : help ? /* @__PURE__ */ jsxs("div", { className: "bc-page-title", children: [
        /* @__PURE__ */ jsx("h1", { children: title }),
        /* @__PURE__ */ jsx("span", { className: "bc-page-help", children: /* @__PURE__ */ jsx(HelpButton, { label: name, srLabel: helpLabel, children: description }) })
      ] }) : /* @__PURE__ */ jsx("h1", { children: title }),
      description && /* @__PURE__ */ jsx("p", { children: description })
    ] }),
    actions && /* @__PURE__ */ jsx("div", { className: "bc-row", children: actions })
  ] });
}
function usePageTitle(title, suffix = "beeco admin") {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} \u2013 ${suffix}` : suffix;
    return () => {
      document.title = prev;
    };
  }, [title, suffix]);
}

export {
  PageHeader,
  usePageTitle
};
