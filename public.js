const GALLERY_UPLOAD_KEY = "atelier-ledger-gallery-upload";
const OBJECT_UPLOAD_KEY = "atelier-ledger-object-upload";
const STARTER_OBJECT_IDS_BY_PAGE = {
  "page-home": new Set(["obj-home-1", "obj-home-2", "obj-home-3", "obj-home-4"]),
  "page-gallery": new Set(["obj-gallery-1"]),
  "page-diary": new Set(["obj-diary-1"]),
  "page-calendar": new Set(["obj-calendar-1"])
};
const routeHint = document.body.dataset.route || "";
const root = document.querySelector("[data-page-root]");
const objectUploadInput = document.createElement("input");
objectUploadInput.type = "file";
objectUploadInput.accept = "image/*";
objectUploadInput.hidden = true;
document.body.appendChild(objectUploadInput);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function loadGalleryUploads() {
  try {
    return JSON.parse(localStorage.getItem(GALLERY_UPLOAD_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveGalleryUploads(items) {
  localStorage.setItem(GALLERY_UPLOAD_KEY, JSON.stringify(items));
}

function loadObjectUploads() {
  try {
    return JSON.parse(localStorage.getItem(OBJECT_UPLOAD_KEY) || "[]");
  } catch {
    return [];
  }
}

function hydrateObjectUploadsIntoSite(site) {
  if (!site || !Array.isArray(site.objects)) return site;
  const uploadMap = new Map(loadObjectUploads().map((item) => [item.objectId, item]));
  if (!uploadMap.size) return site;
  return {
    ...site,
    objects: site.objects.map((object) => {
      const uploaded = uploadMap.get(object.id);
      if (!uploaded?.mediaUrl) return object;
      return {
        ...object,
        media: {
          ...(object.media || {}),
          url: uploaded.mediaUrl
        },
        content: {
          ...(object.content || {}),
          imageUrl: uploaded.mediaUrl
        }
      };
    })
  };
}

function saveObjectUploads(items) {
  localStorage.setItem(OBJECT_UPLOAD_KEY, JSON.stringify(items));
}

function routeSlug() {
  const params = new URLSearchParams(location.search);
  const querySlug = params.get("slug");
  return querySlug || routeHint || "home";
}

function isPreviewMode() {
  const params = new URLSearchParams(location.search);
  return params.get("preview") === "1";
}

function pageHref(slug) {
  if (slug === "home") return "./index.html";
  if (["gallery", "diary", "calendar"].includes(slug)) return `./${slug}.html`;
  return `./page.html?slug=${encodeURIComponent(slug)}`;
}

function headerConfig(site, page) {
  if (page.headerOverride?.enabled) {
    return {
      visible: page.headerOverride.visible !== false,
      sticky: page.headerOverride.sticky !== false,
      transparent: Boolean(page.headerOverride.transparent)
    };
  }
  return {
    visible: site.site.header.visible !== false,
    sticky: site.site.header.sticky !== false,
    transparent: Boolean(site.site.header.transparent)
  };
}

function footerConfig(site, page) {
  if (page.footerOverride?.enabled) {
    return {
      visible: page.footerOverride.visible !== false
    };
  }
  return {
    visible: site.site.footer.visible !== false
  };
}

function sectionsForPage(site, pageId) {
  const map = new Map(site.sections.map((section) => [section.id, section]));
  return (site.pages.find((page) => page.id === pageId)?.sectionOrder || [])
    .map((id) => map.get(id))
    .filter(Boolean);
}

function objectsForSection(site, sectionId) {
  const map = new Map(site.objects.map((object) => [object.id, object]));
  const section = site.sections.find((item) => item.id === sectionId);
  const pageId = section?.pageId || "";
  const starterIds = STARTER_OBJECT_IDS_BY_PAGE[pageId];
  const hasCustomObjects = Boolean(
    starterIds?.size
    && site.objects.some((object) => object.pageId === pageId && object.visible !== false && !starterIds.has(object.id))
  );
  return (section?.objectOrder || [])
    .map((id) => map.get(id))
    .filter((object) => object && object.visible !== false && (!hasCustomObjects || !starterIds?.has(object.id)))
    .sort((a, b) => (a.style?.zIndex || 0) - (b.style?.zIndex || 0));
}

function pageObjects(site, pageId) {
  const starterIds = STARTER_OBJECT_IDS_BY_PAGE[pageId];
  const hasCustomObjects = Boolean(
    starterIds?.size
    && site.objects.some((object) => object.pageId === pageId && object.visible !== false && !starterIds.has(object.id))
  );
  return site.objects
    .filter((object) => object.pageId === pageId && object.visible !== false && (!hasCustomObjects || !starterIds?.has(object.id)))
    .sort((a, b) => (a.style?.zIndex || 0) - (b.style?.zIndex || 0));
}

function pageRegions(site, pageId) {
  return (site.regions || []).filter((region) => region.pageId === pageId);
}

function gallerySlotsForSection(site, sectionId) {
  const uploads = new Map(loadGalleryUploads().map((item) => [item.slotId, item]));
  return (site.data.gallerySlots || [])
    .filter((slot) => slot.sectionId === sectionId)
    .sort((a, b) => a.order - b.order)
    .map((slot) => (uploads.has(slot.id) ? { ...slot, ...uploads.get(slot.id) } : slot));
}

function assetById(site, assetId) {
  return (site.assets || []).find((asset) => asset.id === assetId) || null;
}

function resolveObjectImageSource(site, object) {
  const uploaded = loadObjectUploads().find((item) => item.objectId === object?.id);
  if (uploaded?.mediaUrl) return uploaded.mediaUrl;
  const media = object?.media || {};
  if (media.assetId) return assetById(site, media.assetId)?.url || "";
  if (object?.content?.imageAssetId) return assetById(site, object.content.imageAssetId)?.url || "";
  if (media.url) return media.url;
  if (object?.content?.imageUrl) return object.content.imageUrl;
  return "";
}

function resolveGallerySlotSource(site, slot) {
  return slot.mediaUrl || (slot.assetId ? assetById(site, slot.assetId)?.url || "" : "");
}

function galleryMediaStyle(site, slot) {
  const source = resolveGallerySlotSource(site, slot);
  const scale = Math.max(100, Number(slot.cropScale) || 100);
  const positionX = Number(slot.cropX) || 50;
  const positionY = Number(slot.cropY) || 50;
  if (!source) return "";
  if (source.startsWith("linear-gradient")) {
    return `background:${source};`;
  }
  return `background-image:url(${source});background-size:${scale}%;background-position:${positionX}% ${positionY}%;`;
}

function currentBreakpoint() {
  if (window.innerWidth <= 767) return "mobile";
  if (window.innerWidth <= 1100) return "tablet";
  return "desktop";
}

function sectionRegionKind(section) {
  return ["header", "main", "footer"].includes(section?.regionKind) ? section.regionKind : "main";
}

function resolveObjectForViewport(object) {
  const breakpoint = currentBreakpoint();
  if (breakpoint === "desktop") return object;
  const overrides = object.responsive?.[breakpoint] || {};
  return {
    ...object,
    frame: { ...(object.frame || {}), ...(overrides.frame || {}) },
    style: { ...(object.style || {}), ...(overrides.style || {}) },
    content: { ...(object.content || {}), ...(overrides.content || {}) },
    visible: typeof overrides.visible === "boolean" ? overrides.visible : object.visible
  };
}

function motionClass(motion) {
  const preset = motion?.preset || "none";
  return preset === "none" ? "" : ` motion-${preset}`;
}

function motionStyle(motion) {
  return `--motion-duration:${Number(motion?.duration) || 400}ms;--motion-delay:${Number(motion?.delay) || 0}ms;--motion-easing:${motion?.easing || "ease-out"};--motion-distance:${Number(motion?.distance) || 24}px;--motion-scale:${Number(motion?.scale) || 0.94};--motion-rotate:${Number(motion?.rotate) || 8}deg;--motion-intensity:${Number(motion?.intensity) || 1};--motion-repeat:${Number(motion?.repeatCount) || 1};`;
}

function objectStyleClass(object) {
  return object?.styleClass || "";
}

function objectComponentKey(object) {
  return String(object?.componentKey || "").trim();
}

function scaleObjectStyleForViewport(style, scale = 1) {
  const safeScale = Math.max(0.42, Math.min(1, Number(scale) || 1));
  if (safeScale >= 0.999) return { ...(style || {}) };
  return {
    ...(style || {}),
    fontSize: Number.isFinite(Number(style?.fontSize)) ? Math.max(12, Math.round(Number(style.fontSize) * safeScale * 10) / 10) : style?.fontSize,
    padding: Number.isFinite(Number(style?.padding)) ? Math.max(0, Math.round(Number(style.padding) * safeScale * 10) / 10) : style?.padding,
    radius: Number.isFinite(Number(style?.radius)) ? Math.max(0, Math.round(Number(style.radius) * safeScale * 10) / 10) : style?.radius,
    shadow: Number.isFinite(Number(style?.shadow)) ? Math.max(0, Math.round(Number(style.shadow) * safeScale * 10) / 10) : style?.shadow,
    strokeWidth: Number.isFinite(Number(style?.strokeWidth)) ? Math.max(0, Math.round(Number(style.strokeWidth) * safeScale * 10) / 10) : style?.strokeWidth,
    letterSpacing: Number.isFinite(Number(style?.letterSpacing)) ? Math.round(Number(style.letterSpacing) * safeScale * 10) / 10 : style?.letterSpacing
  };
}

function viewportDesignWidth(canvasWidth) {
  const breakpoint = currentBreakpoint();
  if (breakpoint === "mobile") return Math.min(canvasWidth, 430);
  if (breakpoint === "tablet") return Math.min(canvasWidth, 1024);
  const measured = root?.getBoundingClientRect?.().width
    || root?.parentElement?.getBoundingClientRect?.().width
    || document.documentElement?.clientWidth
    || window.innerWidth
    || canvasWidth;
  return Math.max(1024, measured);
}

function backgroundLayerStyle(background, fallbackColor = "#f6f0e7") {
  const mode = background?.mode || "color";
  const color = background?.color || fallbackColor;
  const imageUrl = background?.imageUrl || "";
  const position = background?.position || "center center";
  const size = background?.size || "cover";
  const repeat = background?.repeat || "no-repeat";
  if (mode === "image" && imageUrl) {
    return `background-color:${color};background-image:url(${imageUrl});background-position:${position};background-size:${size};background-repeat:${repeat};`;
  }
  return `background:${color};`;
}

function buildPageStageLayout(site, page) {
  const canvas = {
    width: page.canvas?.width || 1440,
    minHeight: page.canvas?.minHeight || 1600,
    background: {
      mode: page.canvas?.background?.mode || page.background?.mode || "color",
      color: page.canvas?.background?.color || page.background?.color || site.site.theme?.bg || "#f6f0e7",
      imageUrl: page.canvas?.background?.imageUrl || page.background?.imageUrl || "",
      position: page.canvas?.background?.position || page.background?.position || "center center",
      size: page.canvas?.background?.size || page.background?.size || "cover",
      repeat: page.canvas?.background?.repeat || page.background?.repeat || "no-repeat"
    }
  };
  const sections = sectionsForPage(site, page.id).filter((section) => section.visible !== false);
  const storedRegions = pageRegions(site, page.id);
  const headerRegion = storedRegions.find((region) => region.kind === "header") || { id: `${page.id}-region-header`, pageId: page.id, kind: "header", name: "Header Region", frame: { x: 0, y: 0, w: canvas.width, h: 120 } };
  const mainRegion = storedRegions.find((region) => region.kind === "main") || { id: `${page.id}-region-main`, pageId: page.id, kind: "main", name: "Main Region", frame: { x: 0, y: 144, w: canvas.width, h: canvas.minHeight - 420 } };
  const footerRegion = storedRegions.find((region) => region.kind === "footer") || { id: `${page.id}-region-footer`, pageId: page.id, kind: "footer", name: "Footer Region", frame: { x: 0, y: canvas.minHeight - 240, w: canvas.width, h: 220 } };
  const createRegionLayouts = (kind) => {
    let cursorY = 24;
    return sections
      .filter((section) => sectionRegionKind(section) === kind)
      .map((section) => {
        const layout = {
          id: section.id,
          section,
          regionKind: kind,
          y: cursorY,
          h: Math.max(kind === "main" ? 220 : 140, section.minHeight || (kind === "main" ? 320 : 180))
        };
        cursorY += layout.h + 28;
        return layout;
      });
  };
  const headerSectionLayouts = createRegionLayouts("header");
  const mainSectionLayouts = createRegionLayouts("main");
  const footerSectionLayouts = createRegionLayouts("footer");
  const sectionLayouts = [...headerSectionLayouts, ...mainSectionLayouts, ...footerSectionLayouts];
  const headerHeight = Math.max(headerRegion.frame.h || 0, (headerSectionLayouts.at(-1)?.y || 0) + (headerSectionLayouts.at(-1)?.h || 0) + 24);
  const mainHeight = Math.max(mainRegion.frame.h || 0, (mainSectionLayouts.at(-1)?.y || 0) + (mainSectionLayouts.at(-1)?.h || 0) + 32);
  const footerHeight = Math.max(footerRegion.frame.h || 0, (footerSectionLayouts.at(-1)?.y || 0) + (footerSectionLayouts.at(-1)?.h || 0) + 24);
  headerRegion.frame = { ...headerRegion.frame, x: 0, y: 0, w: canvas.width, h: headerHeight };
  mainRegion.frame = { ...mainRegion.frame, x: 0, y: headerRegion.frame.h + 24, w: canvas.width, h: mainHeight };
  footerRegion.frame = { ...footerRegion.frame, x: 0, y: mainRegion.frame.y + mainRegion.frame.h + 32, w: canvas.width, h: footerHeight };
  const breakpoint = currentBreakpoint();
  const designWidth = viewportDesignWidth(canvas.width);
  const displayWidth = breakpoint === "desktop"
    ? designWidth
    : Math.max(320, Math.min(designWidth, window.innerWidth));
  const scale = displayWidth / canvas.width;
  return {
    canvas,
    headerRegion,
    mainRegion,
    footerRegion,
    sectionLayouts,
    totalHeight: Math.max(canvas.minHeight, footerRegion.frame.y + footerRegion.frame.h + 48),
    displayWidth,
    scale,
    displayHeight: Math.max(canvas.minHeight, footerRegion.frame.y + footerRegion.frame.h + 48) * scale
  };
}

function objectStageFrame(object, layout) {
  const frame = resolveObjectForViewport(object).frame || object.frame || {};
  const scale = layout.scale || 1;
  if (object.regionId === layout.headerRegion.id) {
    return { ...frame, x: (frame.x || 0) * scale, y: (layout.headerRegion.frame.y + (frame.y || 0)) * scale, w: (frame.w || 0) * scale, h: (frame.h || 0) * scale };
  }
  if (object.regionId === layout.footerRegion.id) {
    return { ...frame, x: (frame.x || 0) * scale, y: (layout.footerRegion.frame.y + (frame.y || 0)) * scale, w: (frame.w || 0) * scale, h: (frame.h || 0) * scale };
  }
  if (!object.sectionId) {
    const targetRegion = [layout.headerRegion, layout.mainRegion, layout.footerRegion].find((item) => item.id === object.regionId);
    const regionY = targetRegion?.kind === "main" || !targetRegion ? 0 : (targetRegion.frame?.y || 0);
    return {
      ...frame,
      x: (frame.x || 0) * scale,
      y: (regionY + (frame.y || 0)) * scale,
      w: (frame.w || 0) * scale,
      h: (frame.h || 0) * scale
    };
  }
  const sectionLayout = layout.sectionLayouts.find((entry) => entry.id === object.sectionId) || layout.sectionLayouts[0];
  const region =
    sectionLayout?.regionKind === "header"
      ? layout.headerRegion
      : sectionLayout?.regionKind === "footer"
        ? layout.footerRegion
        : layout.mainRegion;
  const sectionOffset = sectionLayout ? sectionLayout.y : 24;
  return {
    ...frame,
    x: (frame.x || 0) * scale,
    y: ((region?.frame?.y || layout.mainRegion.frame.y) + sectionOffset + (frame.y || 0)) * scale,
    w: (frame.w || 0) * scale,
    h: (frame.h || 0) * scale
  };
}

function renderObjectPreview(object, frameOverride = null) {
  const resolved = resolveObjectForViewport(object);
  if (resolved.visible === false) return "";
  const scaleFromFrame = frameOverride && resolved.frame?.w ? Number(frameOverride.w || 0) / Number(resolved.frame?.w || 1) : 1;
  const style = scaleObjectStyleForViewport(resolved.style || {}, scaleFromFrame);
  const frame = frameOverride || resolved.frame || {};
  const motion = resolved.motion || {};
  const interactions = resolved.interactions || {};
  const baseStyle = `left:${frame.x || 0}px;top:${frame.y || 0}px;width:${frame.w || 160}px;height:${frame.h || 60}px;opacity:${style.opacity ?? 1};transform:rotate(${frame.rotation || 0}deg);z-index:${style.zIndex || 1};${motionStyle(motion)}`;
  const shapeVariant = style.shapeVariant || "rectangle";
  const mediaUrl = resolveObjectImageSource(site, resolved);
  const hasRealMedia = Boolean(mediaUrl && !mediaUrl.startsWith("linear-gradient"));
  const borderRadius = shapeVariant === "line"
    ? "999px"
    : shapeVariant === "circle"
      ? "50%"
      : `${style.radius || 0}px`;
  const clipPath = shapeVariant === "triangle"
    ? "clip-path:polygon(50% 0%, 0% 100%, 100% 100%);"
    : shapeVariant === "star"
      ? "clip-path:polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);"
      : "";
  const boxShadowValue = (resolved.kind === "image" || resolved.kind === "icon") && hasRealMedia
    ? "none"
    : style.shadow > 0
      ? `0 12px ${style.shadow}px rgba(41,32,25,0.16)`
      : "none";
  const boxStyle = `border:${style.strokeWidth || 0}px solid ${style.stroke || "transparent"};border-radius:${borderRadius};${clipPath}box-shadow:${boxShadowValue};padding:${style.padding || 0}px;overflow:hidden;`;
  const styleClass = objectStyleClass(resolved);
  const wrapperClass = [
    "canvas-element",
    "preview",
    motionClass(motion).trim(),
    `object-kind-${resolved.kind || "frame"}`,
    styleClass ? `object-style-${styleClass}` : ""
  ].filter(Boolean).join(" ");
  const interactionAttrs = `data-motion-trigger="${escapeHtml(motion.trigger || "load")}" data-motion-threshold="${escapeHtml(motion.threshold ?? 0.2)}" data-motion-once="${motion.once === false ? "false" : "true"}" data-hover-effect="${escapeHtml(interactions.hoverEffect || "none")}" data-click-action="${escapeHtml(interactions.clickAction || "none")}" data-click-target="${escapeHtml(interactions.clickTarget || "")}" data-object-id="${escapeHtml(resolved.id || "")}"`;
  const mouseReactive = {
    enabled: false,
    mode: "follow-cursor",
    intensity: 0.55,
    lag: 0.14,
    rotate: 10,
    zoneTarget: "",
    ...(interactions.mouseReactive || {})
  };
  const mouseAttrs = `data-mouse-reactive-enabled="${mouseReactive.enabled ? "true" : "false"}" data-mouse-mode="${escapeHtml(mouseReactive.mode)}" data-mouse-intensity="${escapeHtml(mouseReactive.intensity)}" data-mouse-lag="${escapeHtml(mouseReactive.lag)}" data-mouse-rotate="${escapeHtml(mouseReactive.rotate)}" data-mouse-zone="${escapeHtml(mouseReactive.zoneTarget || "")}" data-base-rotate="${escapeHtml(frame.rotation || 0)}" data-base-opacity="${escapeHtml(style.opacity ?? 1)}"`;
  const linkTarget = interactions.clickAction === "link" ? (interactions.clickTarget || resolved.content?.link || "#") : "";

  if (resolved.kind === "image") {
    const imageMarkup = mediaUrl && !mediaUrl.startsWith("linear-gradient")
      ? `<img class="canvas-image-el" src="${mediaUrl}" alt="${escapeHtml(resolved.content?.caption || resolved.name || "uploaded image")}" style="object-fit:${style.fitMode || "cover"};" />`
      : "";
    const uploadButton = !imageMarkup ? `<button class="object-upload-add" type="button" data-object-upload-trigger="${resolved.id}">+</button>` : "";
    const overlayMarkup = Number(style.overlay || 0) > 0
      ? `<span class="overlay" style="background:linear-gradient(180deg, transparent, rgba(0,0,0,${style.overlay || 0}))"></span>`
      : "";
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} ${mouseAttrs} style="${baseStyle}"><div class="canvas-box">${linkTarget ? `<a class="canvas-link-cover" href="${escapeHtml(linkTarget)}" aria-label="${escapeHtml(resolved.name || "linked object")}"></a>` : ""}<div class="canvas-content image" style="${boxStyle}${mediaUrl && mediaUrl.startsWith("linear-gradient") ? `background:${mediaUrl};` : "background:transparent;"}">${imageMarkup}${uploadButton}${overlayMarkup}</div></div></div>`;
  }

  if (resolved.kind === "button") {
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} style="${baseStyle}"><div class="canvas-box"><a class="canvas-content button-layer" href="${escapeHtml(linkTarget || resolved.content?.link || "#")}" style="${boxStyle}background:${style.fill || "#211c18"};display:grid;place-items:center;color:${style.textColor || "#f8f2eb"};font-size:${style.fontSize || 16}px;font-weight:${style.fontWeight || 600};font-family:${style.fontFamily || "var(--sans)"};text-align:center;">${escapeHtml(resolved.content?.text || "Button")}</a></div></div>`;
  }

  if (resolved.kind === "menu") {
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} style="${baseStyle}"><div class="canvas-box"><nav class="canvas-content menu-layer" style="${boxStyle}display:flex;align-items:center;gap:18px;background:transparent;color:${style.textColor || "#201914"};font-size:${style.fontSize || 13}px;font-weight:${style.fontWeight || 500};font-family:${style.fontFamily || "var(--sans)"};letter-spacing:${style.letterSpacing || 1}px;text-transform:uppercase;">${navPages.map((page) => `<a href="${pageHref(page.slug)}" ${page.id === currentPage.id ? 'aria-current="page"' : ""}>${escapeHtml(page.title)}</a>`).join("")}</nav></div></div>`;
  }

  if (resolved.kind === "icon") {
    const imageMarkup = mediaUrl && !mediaUrl.startsWith("linear-gradient")
      ? `<img class="canvas-image-el" src="${mediaUrl}" alt="${escapeHtml(resolved.content?.caption || resolved.name || "icon image")}" style="object-fit:${style.fitMode || "cover"};" />`
      : "";
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} ${mouseAttrs} style="${baseStyle}"><div class="canvas-box">${linkTarget ? `<a class="canvas-link-cover" href="${escapeHtml(linkTarget)}" aria-label="${escapeHtml(resolved.name || "linked object")}"></a>` : ""}<div class="canvas-content icon-layer" style="${boxStyle}display:grid;place-items:center;background:${style.fill || "#6d4b36"};color:${style.textColor || "#f8f2eb"};font-size:${style.fontSize || 22}px;font-weight:${style.fontWeight || 700};font-family:${style.fontFamily || "var(--sans)"};text-align:center;">${imageMarkup || escapeHtml(resolved.content?.text || "AL")}</div></div></div>`;
  }

  if (resolved.kind === "card" || resolved.kind === "badge") {
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} style="${baseStyle}"><div class="canvas-box">${linkTarget ? `<a class="canvas-link-cover" href="${escapeHtml(linkTarget)}" aria-label="${escapeHtml(resolved.name || "linked object")}"></a>` : ""}<div class="canvas-content ${resolved.kind}" style="${boxStyle}background:${style.fill || "#fff"};color:${style.textColor || "#201914"};font-size:${style.fontSize || 16}px;font-weight:${style.fontWeight || 600};font-family:${style.fontFamily || "var(--sans)"};line-height:${style.lineHeight || 1.4};letter-spacing:${style.letterSpacing || 0}px;text-align:${style.textAlign || "left"};white-space:pre-line;">${escapeHtml(resolved.content?.text || "")}</div></div></div>`;
  }

  if (resolved.kind === "divider") {
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} style="${baseStyle}"><div class="canvas-box"><div class="canvas-content divider" style="${boxStyle}background:${style.fill || "#d8c6b5"};"></div></div></div>`;
  }

  if (resolved.kind === "heading" || resolved.kind === "text") {
    return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} style="${baseStyle}"><div class="canvas-box">${linkTarget ? `<a class="canvas-link-cover" href="${escapeHtml(linkTarget)}" aria-label="${escapeHtml(resolved.name || "linked object")}"></a>` : ""}<div class="canvas-content text" style="background:transparent;padding:${style.padding || 0}px;color:${style.textColor || "#201914"};font-size:${style.fontSize || 16}px;font-weight:${style.fontWeight || 400};font-family:${style.fontFamily || "var(--sans)"};line-height:${style.lineHeight || 1.4};letter-spacing:${style.letterSpacing || 0}px;text-align:${style.textAlign || "left"};white-space:pre-line;">${escapeHtml(resolved.content?.text || "")}</div></div></div>`;
  }

  return `<div class="${wrapperClass}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(resolved))}" ${interactionAttrs} style="${baseStyle}"><div class="canvas-box">${linkTarget ? `<a class="canvas-link-cover" href="${escapeHtml(linkTarget)}" aria-label="${escapeHtml(resolved.name || "linked object")}"></a>` : ""}<div class="canvas-content ${escapeHtml(resolved.kind || "frame")}" style="${boxStyle}background:${style.fill || "#fff"};"></div></div></div>`;
}

function renderRegionObjects(regionId, scale = 1) {
  return pageObjects(site, currentPage.id)
    .filter((object) => object.regionId === regionId)
    .map((object) =>
      renderObjectPreview(object, {
        ...(object.frame || {}),
        x: (object.frame?.x || 0) * scale,
        y: (object.frame?.y || 0) * scale,
        w: (object.frame?.w || 0) * scale,
        h: (object.frame?.h || 0) * scale
      })
    )
    .join("");
}

function renderCanvasSection(site, section, scale = 1) {
  return `
    <div class="public-canvas-preview public-free-canvas" style="min-height:${(section.minHeight || 360) * scale}px;background:${section.tone || "#fbf6ef"};">
      ${objectsForSection(site, section.id).map((object) => renderObjectPreview(object, {
        ...(object.frame || {}),
        x: (object.frame?.x || 0) * scale,
        y: (object.frame?.y || 0) * scale,
        w: (object.frame?.w || 0) * scale,
        h: (object.frame?.h || 0) * scale
      })).join("")}
    </div>
  `;
}

let activeGallerySlotId = "";
let activeObjectUploadId = "";

function renderGalleryGrid(site, section) {
  const slots = gallerySlotsForSection(site, section.id);
  const boardHeight = slots.reduce((max, slot) => Math.max(max, (slot.y || 0) + (slot.dateY || 0) + 80), 520);
  return `<div class="gallery-freeboard" style="min-height:${boardHeight}px;">
    ${slots
      .map((slot) => {
        const isEditing = activeGallerySlotId === slot.id;
        const slotSource = resolveGallerySlotSource(site, slot);
        const media = slotSource
          ? slot.mediaType === "video"
            ? `<video class="gallery-builder-video" src="${slotSource}" muted playsinline preload="metadata"></video><span class="gallery-play-badge">Play</span>`
            : `<div class="gallery-builder-media" style="${galleryMediaStyle(site, slot)}"></div>`
          : `<button class="gallery-slot-add" type="button" data-gallery-slot-trigger="${slot.id}">+</button>`;
        return `
          <article class="gallery-builder-card${slotSource ? " filled" : " empty"}${isEditing ? " editing" : ""}" style="left:${slot.x || 0}px;top:${slot.y || 0}px;width:${slot.width || 240}px;height:${(slot.height || 260) + 120}px;">
            <div class="gallery-builder-visual" style="height:${slot.height || 260}px;">
              ${media}
            </div>
            <button class="gallery-slot-edit" type="button" data-gallery-slot-trigger="${slot.id}">${slotSource ? "수정" : ""}</button>
            <div class="gallery-builder-copy">
              <h3 style="left:${slot.titleX || 0}px;top:${slot.titleY || 0}px;font-size:${slot.titleSize || 34}px;">${escapeHtml(slot.title || "사진제목")}</h3>
              <p class="gallery-builder-date" style="left:${slot.dateX || 0}px;top:${slot.dateY || 0}px;font-size:${slot.dateSize || 16}px;">${escapeHtml(slot.date || "날짜")}</p>
            </div>
            ${
              isEditing
                ? `
                  <form class="gallery-inline-form" data-gallery-upload-form>
                    <input type="hidden" name="slotId" value="${escapeHtml(slot.id)}" />
                    <input type="hidden" name="sectionId" value="${escapeHtml(section.id)}" />
                    <div class="gallery-inline-actions">
                      <strong>${slotSource ? "작품 수정" : "작품 추가"}</strong>
                      <button type="button" class="gallery-inline-close" data-gallery-inline-close="${slot.id}">닫기</button>
                    </div>
                    <input type="password" name="password" placeholder="업로드 비밀번호" required />
                    <input type="text" name="title" placeholder="작품 제목" value="${escapeHtml(slot.title || "")}" />
                    <input type="text" name="date" placeholder="날짜" value="${escapeHtml(slot.date || "")}" />
                    <textarea name="text" rows="3" placeholder="설명">${escapeHtml(slot.text || "")}</textarea>
                    <input type="file" name="image" accept="image/*,video/*" />
                    <button class="button button-primary" type="submit">저장</button>
                    <p class="gallery-upload-feedback" data-gallery-upload-feedback></p>
                  </form>
                `
                : ""
            }
          </article>
        `;
      })
      .join("")}
  </div>`;
}

function renderDiaryFeed(site) {
  return `<div class="diary-list">${(site.data.diaryItems || [])
    .map((item) => `<article><span>${escapeHtml(item.date)}</span><h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.text)}</p></article>`)
    .join("")}</div>`;
}

function renderCalendarGrid(site) {
  return `<div class="calendar-grid">${(site.data.calendarItems || [])
    .map((item) => `<article class="calendar-card${item.accent ? " accent" : ""}"><span>${escapeHtml(item.date)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`)
    .join("")}</div>`;
}

function renderFlowSection(site, page, section) {
  const flowObjects = objectsForSection(site, section.id);
  const flowObjectMarkup = flowObjects.length
    ? `<div class="flow-public-stack">${flowObjects
        .map((object) => {
          const resolved = resolveObjectForViewport(object);
          if (resolved.visible === false) return "";
          const style = resolved.style || {};
          const mediaUrl = resolveObjectImageSource(site, resolved);
          const motion = resolved.motion || {};
          const interactions = resolved.interactions || {};
          const motionValue = motionStyle(motion);
          const motionName = motionClass(motion);
          const hoverEffect = escapeHtml(interactions.hoverEffect || "none");
          const linkTarget = interactions.clickAction === "link" ? (interactions.clickTarget || resolved.content?.link || "#") : "";
          if (resolved.kind === "heading") {
            return `<article class="flow-public-block flow-heading-block${motionName}" data-motion-trigger="${escapeHtml(motion.trigger || "load")}" data-hover-effect="${hoverEffect}" style="${motionValue}color:${style.textColor || "#201914"};font-size:${style.fontSize || 32}px;font-weight:${style.fontWeight || 600};line-height:${style.lineHeight || 1.1};letter-spacing:${style.letterSpacing || 0}px;text-align:${style.textAlign || "left"};">${escapeHtml(resolved.content?.text || "")}</article>`;
          }
          if (resolved.kind === "text") {
            return `<article class="flow-public-block flow-text-block${motionName}" data-motion-trigger="${escapeHtml(motion.trigger || "load")}" data-hover-effect="${hoverEffect}" style="${motionValue}color:${style.textColor || "#4e433a"};font-size:${style.fontSize || 18}px;font-weight:${style.fontWeight || 400};line-height:${style.lineHeight || 1.6};letter-spacing:${style.letterSpacing || 0}px;text-align:${style.textAlign || "left"};">${escapeHtml(resolved.content?.text || "")}</article>`;
          }
          if (resolved.kind === "button") {
            return `<a class="button button-primary flow-public-button${motionName}" data-motion-trigger="${escapeHtml(motion.trigger || "load")}" data-hover-effect="${hoverEffect}" href="${escapeHtml(linkTarget || resolved.content?.link || "#")}" style="${motionValue}background:${style.fill || "#211c18"};color:${style.textColor || "#f8f2eb"};">${escapeHtml(resolved.content?.text || "Button")}</a>`;
          }
          if (resolved.kind === "image") {
            return `<article class="flow-public-media${motionName}" data-motion-trigger="${escapeHtml(motion.trigger || "load")}" data-hover-effect="${hoverEffect}" style="${motionValue}border-radius:${style.radius || 20}px;${mediaUrl && mediaUrl.startsWith("linear-gradient") ? `background:${mediaUrl};` : "background:transparent;"}">${mediaUrl && !mediaUrl.startsWith("linear-gradient") ? `<img class="flow-public-image-el" src="${mediaUrl}" alt="${escapeHtml(resolved.content?.caption || resolved.name || "uploaded image")}" style="object-fit:${style.fitMode || "cover"};" />` : ""}</article>`;
          }
          return `<article class="flow-public-block${motionName}" data-motion-trigger="${escapeHtml(motion.trigger || "load")}" data-hover-effect="${hoverEffect}" style="${motionValue}background:${style.fill || "#fffaf3"};color:${style.textColor || "#201914"};border:${style.strokeWidth || 0}px solid ${style.stroke || "transparent"};border-radius:${style.radius || 20}px;box-shadow:${style.shadow > 0 ? `0 12px ${style.shadow}px rgba(41,32,25,0.12)` : "none"};padding:${style.padding || 16}px;">${linkTarget ? `<a href="${escapeHtml(linkTarget)}" class="flow-inline-link">${escapeHtml(resolved.content?.text || resolved.name || "")}</a>` : escapeHtml(resolved.content?.text || resolved.name || "")}</article>`;
        })
        .join("")}</div>`
    : "";

  if (section.legacyType === "hero") {
    return `<div class="page-builder-section public-free-section">
      <div class="page-banner-copy">
        <p class="eyebrow">${escapeHtml(page.title)}</p>
        <h1 class="page-title">${escapeHtml(section.title)}</h1>
        <p class="hero-text">${escapeHtml(section.text)}</p>
      </div>
      ${renderCanvasSection(site, section)}
    </div>`;
  }

  if (section.legacyType === "gallery") {
    return `<div class="public-free-section"><div class="section-heading"><p class="eyebrow">${escapeHtml(section.name)}</p><h2>${escapeHtml(section.title)}</h2></div>${renderGalleryGrid(site, section)}</div>`;
  }

  if (section.legacyType === "diary") {
    return `<div class="public-free-section"><div class="section-heading"><p class="eyebrow">${escapeHtml(section.name)}</p><h2>${escapeHtml(section.title)}</h2></div>${renderDiaryFeed(site)}</div>`;
  }

  if (section.legacyType === "calendar") {
    return `<div class="public-free-section"><div class="section-heading"><p class="eyebrow">${escapeHtml(section.name)}</p><h2>${escapeHtml(section.title)}</h2></div>${renderCalendarGrid(site)}</div>`;
  }

  return `<div class="public-free-section">
    <div class="section-heading">
      <p class="eyebrow">${escapeHtml(section.name)}</p>
      <h2>${escapeHtml(section.title)}</h2>
    </div>
    ${flowObjectMarkup || `<div class="intro-grid"><p>${escapeHtml(section.text)}</p><p>${escapeHtml(section.text)}</p></div>`}
  </div>`;
}

function renderSection(site, page, section, scale = 1) {
  if (section.visible === false) return "";
  if (section.mode === "canvas") {
    return `<section class="composition-section public-free-section">${renderCanvasSection(site, section, scale)}</section>`;
  }
  return renderFlowSection(site, page, section);
}

const draftSite = hydrateObjectUploadsIntoSite(window.AtelierStore.loadSite());
const useDraftSite = isPreviewMode() || ["localhost", "127.0.0.1", ""].includes(location.hostname);
const site = !useDraftSite && draftSite.publishedSnapshot ? hydrateObjectUploadsIntoSite(window.AtelierStore.migrateSiteData(draftSite.publishedSnapshot)) : draftSite;
const currentPage = site.pages.find((page) => page.slug === routeSlug()) || site.pages[0];
const homePage = site.pages.find((page) => page.slug === "home") || site.pages[0];
const pageSections = sectionsForPage(site, currentPage.id);
const pageCanvasConfig = {
  width: currentPage.canvas?.width || 1440,
  minHeight: currentPage.canvas?.minHeight || 1600,
  background: {
    mode: currentPage.canvas?.background?.mode || currentPage.background?.mode || "color",
    color: currentPage.canvas?.background?.color || currentPage.background?.color || site.site.theme?.bg || "#f6f0e7"
  }
};
const headerState = headerConfig(site, currentPage);
const footerState = footerConfig(site, currentPage);

document.documentElement.style.setProperty("--bg", currentPage.background?.mode === "color" ? currentPage.background.color || site.site.theme.bg : site.site.theme.bg);
document.documentElement.style.setProperty("--bg-soft", site.site.theme.surface);
document.documentElement.style.setProperty("--ink", site.site.theme.ink);
document.documentElement.style.setProperty("--page-bg", pageCanvasConfig.background.color || site.site.theme.bg || "#f6f0e7");
document.body.style.backgroundColor = pageCanvasConfig.background.color || site.site.theme.bg || "#f6f0e7";
document.body.style.backgroundImage = pageCanvasConfig.background.mode === "image" && pageCanvasConfig.background.imageUrl ? `url(${pageCanvasConfig.background.imageUrl})` : "none";
document.body.style.backgroundPosition = pageCanvasConfig.background.position || "center center";
document.body.style.backgroundSize = pageCanvasConfig.background.size || "cover";
document.body.style.backgroundRepeat = pageCanvasConfig.background.repeat || "no-repeat";

const headerEl = document.querySelector(".site-header");
if (headerEl) {
  headerEl.hidden = true;
  headerEl.style.position = headerState.sticky ? "sticky" : "relative";
  headerEl.style.background = headerState.transparent ? "rgba(247, 243, 237, 0.45)" : "rgba(247, 243, 237, 0.82)";
  Array.from(headerEl.children).forEach((node) => {
    if (!node.classList.contains("site-header-canvas")) node.remove();
  });
}

const brandLink = document.querySelector(".brand");
if (brandLink) {
  brandLink.href = pageHref(homePage.slug);
  brandLink.hidden = true;
}
const brandTitle = document.querySelector(".brand-copy strong");
const brandTagline = document.querySelector(".brand-copy small");
if (brandTitle) brandTitle.textContent = site.site.brand;
if (brandTagline) brandTagline.textContent = site.site.tagline;

if (currentPage?.seo?.title) {
  document.title = currentPage.seo.title;
}
let metaDescription = document.querySelector('meta[name="description"]');
if (!metaDescription) {
  metaDescription = document.createElement("meta");
  metaDescription.name = "description";
  document.head.appendChild(metaDescription);
}
metaDescription.content = currentPage?.seo?.description || site.site.tagline || "";

const navPages = site.pages.filter((page) => page.showInNav && !page.parentId);
const childMap = new Map();
site.pages.forEach((page) => {
  if (!page.parentId) return;
  if (!childMap.has(page.parentId)) childMap.set(page.parentId, []);
  childMap.get(page.parentId).push(page);
});

const mainNav = document.querySelector(".main-nav");
if (mainNav) {
  mainNav.hidden = true;
  mainNav.innerHTML = navPages
  .map((page) => {
    const children = childMap.get(page.id) || [];
    const pageLink = `<a href="${pageHref(page.slug)}" ${page.id === currentPage.id ? 'aria-current="page"' : ""}>${escapeHtml(page.title)}</a>`;
    const childLinks = children
      .map((child) => `<a class="sub-link" href="${pageHref(child.slug)}" ${child.id === currentPage.id ? 'aria-current="page"' : ""}>${escapeHtml(child.title)}</a>`)
      .join("");
    return `${pageLink}${childLinks}`;
  })
  .join("");
}

const adminLink = document.querySelector('.site-header .mode-link');
if (adminLink) adminLink.hidden = true;

function renderHeaderChrome(layout) {
  if (!headerEl) return;
  const headerMarkup = renderRegionObjects(layout.headerRegion.id, layout.scale);
  const headerHasCustomObjects = Boolean(headerMarkup.trim());
  headerEl.classList.toggle("is-customized", true);
  headerEl.hidden = !headerState.visible || !headerHasCustomObjects;
  headerEl.style.minHeight = `${Math.max(88, layout.headerRegion.frame.h || 120)}px`;
  headerEl.querySelector(".site-header-canvas")?.remove();
  if (headerHasCustomObjects) {
    const layer = document.createElement("div");
    layer.className = "site-header-canvas editor-canvas";
    layer.style.width = `${layout.displayWidth}px`;
    layer.style.minHeight = `${Math.max(88, layout.headerRegion.frame.h || 120)}px`;
    layer.style.margin = "0 auto";
    layer.innerHTML = headerMarkup;
    headerEl.appendChild(layer);
  }
}

function activateMotion() {
  const nodes = Array.from(document.querySelectorAll("[data-motion-trigger]"));
  nodes.forEach((node) => {
    if (node.dataset.motionTrigger === "load") node.classList.add("is-visible");
  });
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }
  nodes.filter((node) => node.dataset.motionTrigger === "scroll").forEach((node) => {
    const threshold = Number(node.dataset.motionThreshold);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else if (entry.target.dataset.motionOnce === "false") {
          entry.target.classList.remove("is-visible");
        }
      });
    }, { threshold: Number.isFinite(threshold) ? threshold : 0.2 });
    observer.observe(node);
  });
}

let publicMouseReactiveCleanup = null;

function activateMouseReactive() {
  if (publicMouseReactiveCleanup) publicMouseReactiveCleanup();
  const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 820;
  const nodes = Array.from(document.querySelectorAll("[data-mouse-reactive-enabled='true']"));
  const canvasRoot = document.querySelector(".public-page-canvas") || root;
  if (!nodes.length || !canvasRoot) return;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const stateMap = new Map();
  const resetNode = (node) => {
    const baseRotate = Number(node.dataset.baseRotate || 0);
    const baseOpacity = Number(node.dataset.baseOpacity || 1);
    node.style.transform = `translate3d(0px, 0px, 0px) rotate(${baseRotate}deg)`;
    node.style.opacity = String(baseOpacity);
  };
  if (coarse) {
    nodes.forEach(resetNode);
    return;
  }
  nodes.forEach((node) => stateMap.set(node, { currentX: 0, currentY: 0, targetX: 0, targetY: 0, currentRotate: 0, targetRotate: 0, reveal: 0, targetReveal: 0 }));
  let canvasRect = canvasRoot.getBoundingClientRect();
  const onResize = () => {
    canvasRect = canvasRoot.getBoundingClientRect();
  };
  window.addEventListener("resize", onResize);
  const resolveZone = (node) => {
    const zoneTarget = node.dataset.mouseZone || "";
    if (!zoneTarget) return canvasRoot;
    return document.querySelector(`[data-component-key="${CSS.escape(zoneTarget)}"]`) || document.querySelector(`[data-style-class="${CSS.escape(zoneTarget)}"]`) || document.querySelector(`[data-object-id="${CSS.escape(zoneTarget)}"]`) || canvasRoot;
  };
  let rafId = 0;
  const tick = () => {
    nodes.forEach((node) => {
      const meta = stateMap.get(node);
      if (!meta) return;
      const lag = Number(node.dataset.mouseLag || 0.14);
      meta.currentX += (meta.targetX - meta.currentX) * lag;
      meta.currentY += (meta.targetY - meta.currentY) * lag;
      meta.currentRotate += (meta.targetRotate - meta.currentRotate) * lag;
      meta.reveal += (meta.targetReveal - meta.reveal) * Math.max(0.08, lag);
      const baseRotate = Number(node.dataset.baseRotate || 0);
      const baseOpacity = Number(node.dataset.baseOpacity || 1);
      const isReveal = node.dataset.mouseMode === "hover-reveal";
      const opacity = isReveal ? Math.max(0.14, baseOpacity * (0.18 + meta.reveal * 0.82)) : baseOpacity;
      const scale = isReveal ? 0.86 + meta.reveal * 0.14 : 1;
      node.style.opacity = String(opacity);
      node.style.transform = `translate3d(${meta.currentX.toFixed(2)}px, ${meta.currentY.toFixed(2)}px, 0) rotate(${(baseRotate + meta.currentRotate).toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    });
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  const onMove = (event) => {
    nodes.forEach((node) => {
      const meta = stateMap.get(node);
      if (!meta) return;
      const zone = resolveZone(node);
      const zoneRect = zone.getBoundingClientRect();
      const withinZone = event.clientX >= zoneRect.left && event.clientX <= zoneRect.right && event.clientY >= zoneRect.top && event.clientY <= zoneRect.bottom;
      const mode = node.dataset.mouseMode || "follow-cursor";
      if (mode === "zone-reactive" && !withinZone) {
        meta.targetX = 0;
        meta.targetY = 0;
        meta.targetRotate = 0;
        meta.targetReveal = 0;
        return;
      }
      const nodeRect = node.getBoundingClientRect();
      const centerX = nodeRect.left + nodeRect.width / 2;
      const centerY = nodeRect.top + nodeRect.height / 2;
      const sourceRect = mode === "zone-reactive" ? zoneRect : canvasRect;
      const intensity = Number(node.dataset.mouseIntensity || 0.55);
      const rotate = Number(node.dataset.mouseRotate || 10);
      const dx = clamp((event.clientX - centerX) / Math.max(240, sourceRect.width || 1), -1, 1);
      const dy = clamp((event.clientY - centerY) / Math.max(240, sourceRect.height || 1), -1, 1);
      if (mode === "hover-reveal") {
        const hovering = event.target.closest(`[data-object-id="${CSS.escape(node.dataset.objectId || "")}"]`);
        meta.targetReveal = hovering ? 1 : 0;
        meta.targetX = dx * intensity * 18;
        meta.targetY = dy * intensity * 18;
        meta.targetRotate = dx * rotate * 0.35;
        return;
      }
      meta.targetReveal = 1;
      meta.targetX = dx * intensity * 72;
      meta.targetY = dy * intensity * 54;
      meta.targetRotate = dx * rotate;
    });
  };
  const onLeave = () => {
    nodes.forEach((node) => {
      const meta = stateMap.get(node);
      if (!meta) return;
      meta.targetX = 0;
      meta.targetY = 0;
      meta.targetRotate = 0;
      meta.targetReveal = node.dataset.mouseMode === "hover-reveal" ? 0 : 1;
    });
  };
  document.addEventListener("pointermove", onMove);
  document.addEventListener("pointerleave", onLeave);
  publicMouseReactiveCleanup = () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
    nodes.forEach(resetNode);
  };
}

function renderPageContent() {
  const visibleSections = pageSections.filter((section) => section.visible !== false);
  const layout = buildPageStageLayout(site, currentPage);
  const pageLevelObjects = pageObjects(site, currentPage.id);
  const pageObjectMarkup = pageLevelObjects
    .map((object) => renderObjectPreview(object, objectStageFrame(object, layout)))
    .join("");
  const useCanvasOnlyView = pageLevelObjects.length > 0;
  if (headerEl) {
    headerEl.hidden = true;
    headerEl.style.display = "none";
    headerEl.querySelector(".site-header-canvas")?.remove();
  }
  root.innerHTML = `
    <section class="public-region public-region-main" style="min-height:${layout.totalHeight * layout.scale}px;">
      ${useCanvasOnlyView ? "" : `
        <div class="public-page-sections" style="width:${layout.displayWidth}px;margin:0 auto;">
          ${visibleSections.filter((section) => section.mode !== "canvas").map((section) => renderSection(site, currentPage, section, layout.scale)).join("")}
        </div>
      `}
      <div class="editor-canvas page-canvas-objects public-page-canvas" style="width:${layout.displayWidth}px;min-height:${layout.totalHeight * layout.scale}px;">
        ${pageObjectMarkup}
      </div>
    </section>
    ${activeObjectUploadId ? `
      <div class="gallery-upload-modal" data-object-upload-modal>
        <div class="gallery-upload-dialog">
          <button type="button" class="gallery-upload-close" data-object-upload-close>닫기</button>
          <div class="gallery-upload-panel">
            <p class="eyebrow">Image Upload</p>
            <h3>업로드 비밀번호를 입력하세요</h3>
            <p>비밀번호가 맞으면 이미지 선택 창이 열립니다.</p>
            <form class="gallery-upload-form" data-object-upload-auth>
              <input type="password" name="password" placeholder="업로드 비밀번호" required />
              <button class="button button-primary" type="submit">확인 후 업로드</button>
              <p class="gallery-upload-feedback" data-object-upload-feedback></p>
            </form>
          </div>
        </div>
      </div>
    ` : ""}
  `;
  activateMotion();
  activateMouseReactive();
}

renderPageContent();
window.addEventListener("resize", () => {
  renderPageContent();
});

document.addEventListener("click", (event) => {
  const clickActionNode = event.target.closest("[data-click-action]");
  if (clickActionNode && !event.target.closest("[data-object-upload-trigger]") && !event.target.closest(".canvas-link-cover")) {
    const clickAction = clickActionNode.dataset.clickAction || "none";
    const clickTarget = clickActionNode.dataset.clickTarget || "";
    if (clickAction === "upload-image") {
      activeObjectUploadId = clickActionNode.dataset.objectId || "";
      renderPageContent();
      return;
    }
    if (clickAction === "scroll-top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (clickAction === "link" && clickTarget) {
      location.href = clickTarget;
      return;
    }
  }

  const objectUploadTrigger = event.target.closest("[data-object-upload-trigger]");
  if (objectUploadTrigger) {
    activeObjectUploadId = objectUploadTrigger.dataset.objectUploadTrigger || "";
    renderPageContent();
    return;
  }

  const objectUploadClose = event.target.closest("[data-object-upload-close]");
  if (objectUploadClose) {
    activeObjectUploadId = "";
    renderPageContent();
    return;
  }

  const trigger = event.target.closest("[data-gallery-slot-trigger]");
  if (trigger) {
    activeGallerySlotId = trigger.dataset.gallerySlotTrigger;
    renderPageContent();
    return;
  }

  const inlineClose = event.target.closest("[data-gallery-inline-close]");
  if (inlineClose) {
    activeGallerySlotId = "";
    renderPageContent();
  }
});

document.addEventListener("submit", (event) => {
  const objectUploadAuth = event.target.closest("[data-object-upload-auth]");
  if (objectUploadAuth) {
    event.preventDefault();
    const formData = new FormData(objectUploadAuth);
    const password = String(formData.get("password") || "");
    const feedback = objectUploadAuth.querySelector("[data-object-upload-feedback]");
    if (password !== (site.site.security.uploadPassword || "archive2026")) {
      feedback.textContent = "비밀번호가 맞지 않습니다.";
      return;
    }
    feedback.textContent = "";
    objectUploadInput.click();
    return;
  }

  const galleryUploadForm = event.target.closest("[data-gallery-upload-form]");
  if (!galleryUploadForm) return;

  event.preventDefault();
  const formData = new FormData(galleryUploadForm);
  const password = String(formData.get("password") || "");
  const file = formData.get("image");
  const feedback = galleryUploadForm.querySelector("[data-gallery-upload-feedback]");
  const slotId = String(formData.get("slotId") || "");
  const currentSlot = (site.data.gallerySlots || []).find((item) => item.id === slotId);
  const currentSlotSource = currentSlot ? resolveGallerySlotSource(site, currentSlot) : "";
  if (password !== (site.site.security.uploadPassword || "archive2026")) {
    feedback.textContent = "비밀번호가 맞지 않습니다.";
    return;
  }

  const persistUpload = (payload) => {
    const uploads = loadGalleryUploads();
    const nextItem = {
      slotId,
      sectionId: String(formData.get("sectionId") || ""),
      title: String(formData.get("title") || (file instanceof File && file.size ? file.name.replace(/\.[^.]+$/, "") : currentSlot?.title || "Untitled")),
      date: String(formData.get("date") || ""),
      text: String(formData.get("text") || "Authorized contributor upload."),
      mediaUrl: payload.mediaUrl,
      mediaType: payload.mediaType
    };
    const nextUploads = uploads.filter((item) => item.slotId !== slotId);
    nextUploads.unshift(nextItem);
    saveGalleryUploads(nextUploads);
    activeGallerySlotId = "";
    feedback.textContent = "업로드 완료. 페이지를 새로고침해 반영했습니다.";
    location.reload();
  };

  if (!(file instanceof File) || !file.size) {
    if (!currentSlotSource) {
      feedback.textContent = "업로드할 이미지 또는 영상을 선택해주세요.";
      return;
    }
    persistUpload({ mediaUrl: currentSlotSource, mediaType: currentSlot?.mediaType || "image" });
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    persistUpload({
      mediaUrl: String(reader.result),
      mediaType: file.type.startsWith("video/") ? "video" : "image"
    });
  };
  reader.readAsDataURL(file);
});

objectUploadInput.addEventListener("change", () => {
  const [file] = objectUploadInput.files || [];
  if (!file || !activeObjectUploadId) return;
  const reader = new FileReader();
  reader.onload = () => {
    const uploads = loadObjectUploads().filter((item) => item.objectId !== activeObjectUploadId);
    uploads.unshift({
      objectId: activeObjectUploadId,
      mediaUrl: String(reader.result),
      mediaType: file.type.startsWith("video/") ? "video" : "image",
      updatedAt: new Date().toISOString()
    });
    saveObjectUploads(uploads);
    activeObjectUploadId = "";
    objectUploadInput.value = "";
    renderPageContent();
  };
  reader.readAsDataURL(file);
});
