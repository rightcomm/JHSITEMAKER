const AUTH_KEY = "atelier-ledger-admin-auth";
const CLOUD_PROJECT_KEY = "default";
const CLOUD_TABLE = "site_projects";
const supabaseClient = window.supabase && window.SUPABASE_URL && window.SUPABASE_ANON_KEY
  ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY)
  : null;

const authScreen = document.querySelector("[data-auth-screen]");
const adminApp = document.querySelector("[data-admin-app]");
const loginForm = document.querySelector("[data-login-form]");
const loginError = document.querySelector("[data-login-error]");
const pageList = document.querySelector("[data-page-list]");
const sectionList = document.querySelector("[data-section-list]");
const sectionLibrary = document.querySelector("[data-section-library]");
const workspacePreview = document.querySelector("[data-workspace-preview]");
const globalForm = document.querySelector("[data-global-form]");
const layerList = document.querySelector("[data-layer-list]");
const inspector = document.querySelector("[data-inspector]");
const emptyState = document.querySelector("[data-empty-state]");
const pageStage = document.querySelector("[data-page-stage]");
const languageSwitch = document.querySelector("[data-language-switch]");
const contextBar = document.querySelector("[data-current-context]");
const modePills = document.querySelector("[data-mode-pills]");
const saveIndicator = document.querySelector("[data-save-indicator]");
const quickActions = document.querySelector("[data-quick-actions]");
const uploadInput = document.getElementById("image-upload");
const sidebarTabs = Array.from(document.querySelectorAll("[data-sidebar-tab]"));
const sidebarViews = Array.from(document.querySelectorAll("[data-sidebar-view]"));

const i18n = {
  ko: {
    adminTitle: "관리자 사이트 빌더",
    adminSubtitle: "사이트 구조와 페이지 시스템을 직접 설계하는 관리자 모드",
    languageLabel: "언어",
    preview: "미리보기",
    logout: "로그아웃",
    structurePanel: "구조 패널",
    pageManagement: "페이지 관리",
    addPage: "페이지 추가",
    sectionPanel: "섹션 구조",
    sectionManagement: "섹션 관리",
    sectionLibrary: "섹션 라이브러리",
    addSectionBlock: "섹션 추가",
    workspaceLabel: "페이지 빌더",
    workspaceTitle: "빌더 워크스페이스",
    globalSettings: "전역 설정",
    siteSettings: "사이트 설정",
    layersLabel: "레이어",
    layerManager: "레이어 관리자",
    duplicate: "복제",
    delete: "삭제",
    inspectorLabel: "속성 편집",
    selectedItem: "선택 항목",
    emptyInspector: "사이트, 페이지, 섹션, 오브젝트 중 하나를 선택하면 해당 설정이 표시됩니다.",
    modeSite: "사이트",
    modePage: "페이지",
    modeSection: "섹션",
    modeObject: "오브젝트",
    autosaved: "자동 저장됨"
  },
  en: {
    adminTitle: "Admin Site Builder",
    adminSubtitle: "Build the full site structure and page system",
    languageLabel: "Language",
    preview: "Preview",
    logout: "Logout",
    structurePanel: "Structure",
    pageManagement: "Page Management",
    addPage: "Add Page",
    sectionPanel: "Sections",
    sectionManagement: "Section Management",
    sectionLibrary: "Section Library",
    addSectionBlock: "Add Section",
    workspaceLabel: "Page Builder",
    workspaceTitle: "Builder Workspace",
    globalSettings: "Global Settings",
    siteSettings: "Site Settings",
    layersLabel: "Layers",
    layerManager: "Layer Manager",
    duplicate: "Duplicate",
    delete: "Delete",
    inspectorLabel: "Inspector",
    selectedItem: "Selected Item",
    emptyInspector: "Select the site, page, section, or object to edit its settings.",
    modeSite: "Site",
    modePage: "Page",
    modeSection: "Section",
    modeObject: "Object",
    autosaved: "Autosaved"
  }
};

const OBJECT_UPLOAD_KEY = "atelier-ledger-object-upload";
const STARTER_OBJECT_IDS_BY_PAGE = {
  "page-home": new Set(["obj-home-1", "obj-home-2", "obj-home-3", "obj-home-4"]),
  "page-gallery": new Set(["obj-gallery-1"]),
  "page-diary": new Set(["obj-diary-1"]),
  "page-calendar": new Set(["obj-calendar-1"])
};
const DEVICE_VIEWPORTS = {
  desktop: { width: 3840, minHeight: 2160 },
  tablet: { width: 1024, minHeight: 1366 },
  mobile: { width: 430, minHeight: 932 }
};

const INLINE_TEXT_KINDS = new Set(["heading", "text", "button", "card", "badge", "icon"]);
const MULTILINE_TEXT_KINDS = new Set(["text", "card"]);
const FONT_FAMILY_OPTIONS = [
  { value: "var(--sans)", label: "Sans" },
  { value: "var(--serif)", label: "Serif" },
  { value: "ui-monospace, SFMono-Regular, Menlo, monospace", label: "Mono" },
  { value: "\"Pretendard Variable\", Pretendard, var(--sans)", label: "Pretendard" },
  { value: "\"SUIT Variable\", SUIT, var(--sans)", label: "SUIT" },
  { value: "\"Noto Sans KR\", \"Apple SD Gothic Neo\", sans-serif", label: "Noto Sans KR" },
  { value: "\"Apple SD Gothic Neo\", \"Noto Sans KR\", sans-serif", label: "Apple Gothic" },
  { value: "\"Malgun Gothic\", \"Noto Sans KR\", sans-serif", label: "Malgun Gothic" },
  { value: "\"Nanum Gothic\", \"Malgun Gothic\", sans-serif", label: "Nanum Gothic" },
  { value: "\"Noto Serif KR\", Georgia, serif", label: "Noto Serif KR" },
  { value: "\"Nanum Myeongjo\", Georgia, serif", label: "Nanum Myeongjo" },
  { value: "\"SF Pro Display\", \"Helvetica Neue\", Arial, sans-serif", label: "SF Pro Display" },
  { value: "\"Avenir Next\", \"Helvetica Neue\", Arial, sans-serif", label: "Avenir Next" },
  { value: "Inter, \"Helvetica Neue\", Arial, sans-serif", label: "Inter" },
  { value: "\"IBM Plex Sans\", Arial, sans-serif", label: "IBM Plex Sans" },
  { value: "Futura, \"Avenir Next\", sans-serif", label: "Futura" },
  { value: "\"Gill Sans\", \"Trebuchet MS\", sans-serif", label: "Gill Sans" },
  { value: "\"Trebuchet MS\", Arial, sans-serif", label: "Trebuchet" },
  { value: "Verdana, Geneva, sans-serif", label: "Verdana" },
  { value: "\"Arial Black\", Gadget, sans-serif", label: "Arial Black" },
  { value: "Baskerville, Georgia, serif", label: "Baskerville" },
  { value: "Didot, \"Times New Roman\", serif", label: "Didot" },
  { value: "\"Bodoni 72\", Didot, serif", label: "Bodoni 72" },
  { value: "Georgia, \"Times New Roman\", serif", label: "Georgia" },
  { value: "\"Palatino Linotype\", Palatino, serif", label: "Palatino" },
  { value: "\"Times New Roman\", Times, serif", label: "Times New Roman" },
  { value: "\"Iowan Old Style\", Georgia, serif", label: "Iowan Old Style" },
  { value: "\"Courier New\", Courier, monospace", label: "Courier New" },
  { value: "Menlo, Monaco, monospace", label: "Menlo" },
  { value: "Monaco, Menlo, monospace", label: "Monaco" },
  { value: "Copperplate, \"Arial Black\", sans-serif", label: "Copperplate" }
];
const FONT_WEIGHT_OPTIONS = [
  { value: "100", label: "100 Thin" },
  { value: "200", label: "200 Extra Light" },
  { value: "300", label: "300 Light" },
  { value: "400", label: "400 Regular" },
  { value: "500", label: "500 Medium" },
  { value: "600", label: "600 Semi Bold" },
  { value: "700", label: "700 Bold" },
  { value: "800", label: "800 Extra Bold" },
  { value: "900", label: "900 Black" }
];
const MOTION_PRESET_OPTIONS = [
  { value: "none", label: "none - 없음" },
  { value: "fade-up", label: "fade-up - 아래에서 서서히 등장" },
  { value: "fade-down", label: "fade-down - 위에서 서서히 등장" },
  { value: "fade-left", label: "fade-left - 오른쪽에서 옅게 등장" },
  { value: "fade-right", label: "fade-right - 왼쪽에서 옅게 등장" },
  { value: "fade-in", label: "fade-in - 부드럽게 나타남" },
  { value: "zoom-in", label: "zoom-in - 작게 시작해 확대" },
  { value: "zoom-out", label: "zoom-out - 크게 시작해 정착" },
  { value: "pop-in", label: "pop-in - 톡 튀듯 등장" },
  { value: "blur-in", label: "blur-in - 흐림에서 선명하게" },
  { value: "slide-up", label: "slide-up - 아래에서 미끄러짐" },
  { value: "slide-down", label: "slide-down - 위에서 미끄러짐" },
  { value: "slide-left", label: "slide-left - 오른쪽에서 슬라이드" },
  { value: "slide-right", label: "slide-right - 왼쪽에서 슬라이드" },
  { value: "rotate-in", label: "rotate-in - 회전하며 등장" },
  { value: "flip-in", label: "flip-in - 뒤집히며 등장" },
  { value: "tilt-in", label: "tilt-in - 기울어지며 등장" },
  { value: "bounce-in", label: "bounce-in - 통통 튀며 등장" },
  { value: "float", label: "float - 위아래로 둥둥" },
  { value: "pulse", label: "pulse - 맥박처럼 크기 변화" },
  { value: "swing", label: "swing - 좌우로 흔들림" },
  { value: "shimmer", label: "shimmer - 밝기 반짝임" },
  { value: "drift", label: "drift - 천천히 떠다님" },
  { value: "glow-pulse", label: "glow-pulse - 빛 번짐 반복" },
  { value: "wobble", label: "wobble - 빠른 흔들림" },
  { value: "heartbeat", label: "heartbeat - 두근거림" },
  { value: "rubber-band", label: "rubber-band - 고무줄 탄성" },
  { value: "jello", label: "jello - 젤리처럼 출렁임" }
];

const MOUSE_REACTIVE_MODE_OPTIONS = [
  { value: "follow-cursor", label: "follow-cursor / 커서를 따라 움직임" },
  { value: "hover-reveal", label: "hover-reveal / 호버 시 자연스럽게 등장" },
  { value: "zone-reactive", label: "zone-reactive / 특정 zone 안에서만 반응" }
];

let adminMouseReactiveController = null;

const objectPresets = {
  heading: {
    kind: "heading",
    name: "Heading",
    frame: { x: 80, y: 80, w: 420, h: 100, rotation: 0 },
    style: { opacity: 1, fill: "transparent", stroke: "transparent", strokeWidth: 0, radius: 0, shadow: 0, padding: 6, textColor: "#201914", fontSize: 54, fontWeight: 620, fontFamily: "var(--serif)", lineHeight: 1, letterSpacing: -1.2, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "New editorial headline", caption: "", link: "" }
  },
  text: {
    kind: "text",
    name: "Paragraph",
    frame: { x: 80, y: 80, w: 360, h: 120, rotation: 0 },
    style: { opacity: 1, fill: "transparent", stroke: "transparent", strokeWidth: 0, radius: 0, shadow: 0, padding: 6, textColor: "#4e433a", fontSize: 18, fontWeight: 400, fontFamily: "var(--sans)", lineHeight: 1.6, letterSpacing: 0, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "Write supporting copy here.", caption: "", link: "" }
  },
  button: {
    kind: "button",
    name: "Button",
    frame: { x: 80, y: 80, w: 180, h: 54, rotation: 0 },
    style: { opacity: 1, fill: "#211c18", stroke: "transparent", strokeWidth: 0, radius: 999, shadow: 14, padding: 0, textColor: "#f8f2eb", fontSize: 16, fontWeight: 600, fontFamily: "var(--sans)", lineHeight: 1, letterSpacing: 0, textAlign: "center", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "Primary Action", caption: "", link: "./page.html?slug=new-page" }
  },
  menu: {
    kind: "menu",
    name: "Menu",
    frame: { x: 80, y: 80, w: 520, h: 42, rotation: 0 },
    style: { opacity: 1, fill: "transparent", stroke: "transparent", strokeWidth: 0, radius: 0, shadow: 0, padding: 0, textColor: "#201914", fontSize: 13, fontWeight: 500, fontFamily: "var(--sans)", lineHeight: 1, letterSpacing: 1.1, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "", caption: "", link: "" }
  },
  icon: {
    kind: "icon",
    name: "Icon",
    frame: { x: 80, y: 80, w: 54, h: 54, rotation: 0 },
    style: { opacity: 1, fill: "#6d4b36", stroke: "transparent", strokeWidth: 0, radius: 999, shadow: 10, padding: 0, textColor: "#f8f2eb", fontSize: 22, fontWeight: 700, fontFamily: "var(--sans)", lineHeight: 1, letterSpacing: 0, textAlign: "center", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "AL", caption: "", link: "" }
  },
  card: {
    kind: "card",
    name: "Card",
    frame: { x: 80, y: 80, w: 280, h: 190, rotation: 0 },
    style: { opacity: 1, fill: "#fffaf3", stroke: "#e6d7c6", strokeWidth: 1, radius: 24, shadow: 18, padding: 20, textColor: "#201914", fontSize: 24, fontWeight: 600, fontFamily: "var(--sans)", lineHeight: 1.3, letterSpacing: -0.3, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "Card title\nShort supporting copy", caption: "", link: "" }
  },
  badge: {
    kind: "badge",
    name: "Badge",
    frame: { x: 80, y: 80, w: 120, h: 36, rotation: 0 },
    style: { opacity: 1, fill: "#efe2d4", stroke: "#d8c2ac", strokeWidth: 1, radius: 999, shadow: 0, padding: 10, textColor: "#8d6448", fontSize: 12, fontWeight: 700, fontFamily: "var(--sans)", lineHeight: 1, letterSpacing: 1.2, textAlign: "center", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "Featured", caption: "", link: "" }
  },
  divider: {
    kind: "divider",
    name: "Divider",
    frame: { x: 80, y: 80, w: 220, h: 2, rotation: 0 },
    style: { opacity: 1, fill: "#d8c6b5", stroke: "transparent", strokeWidth: 0, radius: 999, shadow: 0, padding: 0, textColor: "#201914", fontSize: 16, fontWeight: 400, fontFamily: "var(--sans)", lineHeight: 1, letterSpacing: 0, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "line", zIndex: 1 },
    content: { text: "", caption: "", link: "" }
  },
  frame: {
    kind: "frame",
    name: "Container",
    frame: { x: 80, y: 80, w: 260, h: 180, rotation: 0 },
    style: { opacity: 1, fill: "#f5ecdf", stroke: "#dfcbb7", strokeWidth: 1, radius: 24, shadow: 18, padding: 0, textColor: "#201914", fontSize: 16, fontWeight: 400, fontFamily: "var(--sans)", lineHeight: 1.4, letterSpacing: 0, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "", caption: "", link: "" }
  },
  image: {
    kind: "image",
    name: "Image",
    frame: { x: 80, y: 80, w: 280, h: 220, rotation: 0 },
    style: { opacity: 1, fill: "transparent", stroke: "transparent", strokeWidth: 0, radius: 20, shadow: 0, padding: 0, textColor: "#201914", fontSize: 16, fontWeight: 400, fontFamily: "var(--sans)", lineHeight: 1.4, letterSpacing: 0, textAlign: "left", fitMode: "cover", overlay: 0, shapeVariant: "rectangle", zIndex: 1 },
    content: { text: "", caption: "", link: "" },
    media: { assetId: "", url: "linear-gradient(145deg, #cab29f, #8b6d58)" }
  }
};

let language = "ko";
let state = window.AtelierStore.loadSite();
state = hydrateObjectUploadsIntoState(state);
let dragState = null;
let uploadTargetObjectId = "";
let autosaveTimer = null;
let cloudSaveTimer = null;
let currentUser = null;
let previewDevice = "desktop";
let compositionLock = false;
let pendingRender = false;
const AUTOSAVE_DELAY = 800;
const CORE_PAGE_SLUGS = new Set(["home", "gallery", "diary", "calendar"]);

function initialSelectionFromState() {
  const pageId = state.pages.some((page) => page.id === state.meta?.currentPageId) ? state.meta.currentPageId : state.pages[0]?.id || "";
  const page = state.pages.find((item) => item.id === pageId);
  const sectionId = state.sections.some((section) => section.id === state.meta?.currentSectionId && section.pageId === pageId)
    ? state.meta.currentSectionId
    : page?.sectionOrder?.[0] || "";
  const regionId = `${pageId}-region-main`;
  return {
    level: "page",
    pageId,
    regionId,
    sectionId,
    objectId: ""
  };
}

let selection = initialSelectionFromState();
let selectedObjectIds = selection.objectId ? [selection.objectId] : [];

function syncPageObjectOrders() {
  state.pages = state.pages.map((page) => ({
    ...page,
    objectOrder: state.objects
      .filter((object) => object.pageId === page.id)
      .sort((a, b) => (a.style?.zIndex || 0) - (b.style?.zIndex || 0))
      .map((object) => object.id)
  }));
}

async function loadCloudStateForUser(user) {
  if (!supabaseClient || !user?.id) return;
  const { data, error } = await supabaseClient
    .from(CLOUD_TABLE)
    .select("site_data")
    .eq("user_id", user.id)
    .eq("project_key", CLOUD_PROJECT_KEY)
    .maybeSingle();
  if (error) {
    console.warn("cloud load failed", error.message);
    return;
  }
  if (data?.site_data) {
    state = hydrateObjectUploadsIntoState(window.AtelierStore.migrateSiteData(data.site_data));
  }
}

function queueCloudSave() {
  if (!supabaseClient || !currentUser?.id) return;
  window.clearTimeout(cloudSaveTimer);
  cloudSaveTimer = window.setTimeout(async () => {
    const payload = {
      user_id: currentUser.id,
      project_key: CLOUD_PROJECT_KEY,
      site_data: state,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabaseClient.from(CLOUD_TABLE).upsert(payload, { onConflict: "user_id,project_key" });
    if (error) {
      console.warn("cloud save failed", error.message);
      if (saveIndicator) saveIndicator.textContent = `클라우드 저장 실패: ${error.message}`;
      return;
    }
    if (saveIndicator) saveIndicator.textContent = `${i18n[language].autosaved} (cloud)`;
  }, 1000);
}

function saveState() {
  syncPageObjectOrders();
  state.meta = {
    ...(state.meta || {}),
    lastSavedAt: new Date().toISOString(),
    currentPageId: selection.pageId || "",
    currentSectionId: selection.sectionId || ""
  };
  if (saveIndicator) saveIndicator.textContent = "저장 중...";
  window.clearTimeout(autosaveTimer);
  autosaveTimer = window.setTimeout(() => {
    state = hydrateObjectUploadsIntoState(window.AtelierStore.saveSite(state));
    queueCloudSave();
    if (saveIndicator) saveIndicator.textContent = i18n[language].autosaved;
  }, AUTOSAVE_DELAY);
}

function forceSaveState() {
  window.clearTimeout(autosaveTimer);
  syncPageObjectOrders();
  state.meta = {
    ...(state.meta || {}),
    lastSavedAt: new Date().toISOString(),
    currentPageId: selection.pageId || "",
    currentSectionId: selection.sectionId || ""
  };
  state = hydrateObjectUploadsIntoState(window.AtelierStore.saveSite(state));
  queueCloudSave();
  if (saveIndicator) saveIndicator.textContent = i18n[language].autosaved;
}

function publishSite() {
  forceSaveState();
  pushRevision("Published site", "publish");
  const snapshot = JSON.parse(JSON.stringify(state));
  snapshot.publishedSnapshot = null;
  state.publishedSnapshot = snapshot;
  state.meta = {
    ...(state.meta || {}),
    lastPublishedAt: new Date().toISOString()
  };
  state.pages = state.pages.map((page) => ({
    ...page,
    status: page.status === "draft" ? "published" : page.status
  }));
  forceSaveState();
}

function assetUsageCount(assetId) {
  if (!assetId) return 0;
  return (state.assets || []).find((asset) => asset.id === assetId)?.usedBy?.length || 0;
}

function createAssetFromFile(file, dataUrl, usedBy = [], metadata = {}) {
  const asset = window.AtelierStore.normalizeAsset({
    id: createUniqueAssetId(),
    type: file.type?.startsWith("video/") ? "video" : "image",
    mimeType: metadata.mimeType || file.type || "",
    originalName: file.name || "",
    url: dataUrl,
    alt: file.name?.replace(/\.[^.]+$/, "") || "",
    focalPoint: { x: 50, y: 50 },
    width: metadata.width || 0,
    height: metadata.height || 0,
    usedBy
  });
  state.assets = [...(state.assets || []), asset];
  return asset;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function prepareAssetPayload(file) {
  const originalDataUrl = await readFileAsDataUrl(file);
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return {
      dataUrl: originalDataUrl,
      width: 0,
      height: 0,
      mimeType: file.type || ""
    };
  }
  const image = await loadImageElement(originalDataUrl);
  const maxDimension = 1600;
  const ratio = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const targetWidth = Math.max(1, Math.round(image.width * ratio));
  const targetHeight = Math.max(1, Math.round(image.height * ratio));
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) {
    return {
      dataUrl: originalDataUrl,
      width: image.width,
      height: image.height,
      mimeType: file.type || ""
    };
  }
  context.drawImage(image, 0, 0, targetWidth, targetHeight);
  const mimeType = file.type === "image/png" ? "image/png" : "image/jpeg";
  const quality = mimeType === "image/png" ? undefined : 0.82;
  const compressedDataUrl = canvas.toDataURL(mimeType, quality);
  return {
    dataUrl: compressedDataUrl.length < originalDataUrl.length ? compressedDataUrl : originalDataUrl,
    width: targetWidth,
    height: targetHeight,
    mimeType
  };
}

function galleryMediaStyle(slot) {
  const source = slot.mediaUrl || (slot.assetId ? assetById(slot.assetId)?.url || "" : "");
  const scale = Math.max(100, Number(slot.cropScale) || 100);
  const positionX = Number(slot.cropX) || 50;
  const positionY = Number(slot.cropY) || 50;
  if (!source) return "";
  if (source.startsWith("linear-gradient")) return `background:${source};`;
  return `background-image:url(${source});background-size:${scale}%;background-position:${positionX}% ${positionY}%;`;
}

function setNestedValue(source, path, value) {
  const keys = path.split(".");
  const next = { ...(source || {}) };
  let cursor = next;
  for (let index = 0; index < keys.length - 1; index += 1) {
    const key = keys[index];
    cursor[key] = { ...(cursor[key] || {}) };
    cursor = cursor[key];
  }
  cursor[keys[keys.length - 1]] = value;
  return next;
}

function resolveObjectForDevice(object, device = previewDevice) {
  if (!object || device === "desktop") return object;
  const overrides = object.responsive?.[device] || {};
  return {
    ...object,
    frame: { ...(object.frame || {}), ...(overrides.frame || {}) },
    style: { ...(object.style || {}), ...(overrides.style || {}) },
    content: { ...(object.content || {}), ...(overrides.content || {}) },
    visible: typeof overrides.visible === "boolean" ? overrides.visible : object.visible
  };
}

function objectVisibleForDevice(object, device = previewDevice) {
  return resolveObjectForDevice(object, device)?.visible !== false;
}

function setObjectVisibilityForDevice(objectId, device, visible) {
  state.objects = state.objects.map((object) => {
    if (object.id !== objectId) return object;
    if (device === "desktop") {
      return { ...object, visible };
    }
    return {
      ...object,
      responsive: {
        ...(object.responsive || {}),
        [device]: {
          ...(object.responsive?.[device] || {}),
          visible
        }
      }
    };
  });
  saveState();
  renderApp();
}

function toggleObjectVisibilityForDevice(objectId, device = previewDevice) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  setObjectVisibilityForDevice(objectId, device, !objectVisibleForDevice(object, device));
}

function renderDeviceVisibilityControls(object, variant = "inspector") {
  if (!object) return "";
  const devices = [
    { key: "desktop", label: "PC" },
    { key: "tablet", label: "Tablet" },
    { key: "mobile", label: "Mobile" }
  ];
  return `
    <div class="device-visibility-group device-visibility-group-${variant}">
      ${devices.map((device) => {
        const isVisible = objectVisibleForDevice(object, device.key);
        return `
          <button
            type="button"
            class="device-visibility-chip${isVisible ? " is-on" : " is-off"}${previewDevice === device.key ? " is-current" : ""}"
            data-object-visibility-toggle="${object.id}"
            data-device="${device.key}"
            aria-pressed="${isVisible ? "true" : "false"}"
          >
            <span>${device.label}</span>
            <strong>${isVisible ? "ON" : "OFF"}</strong>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function objectFrameForDevice(object, device = previewDevice) {
  if (!object) return {};
  return { ...(resolveObjectForDevice(object, device)?.frame || object.frame || {}) };
}

function pushRevision(label, kind = "manual") {
  const snapshot = JSON.parse(JSON.stringify(state));
  snapshot.publishedSnapshot = null;
  snapshot.revisions = [];
  const entry = {
    id: createUniqueRevisionId(),
    label,
    kind,
    createdAt: new Date().toISOString(),
    snapshot
  };
  state.revisions = [entry, ...(state.revisions || [])].slice(0, 12);
}

function saveCurrentObjectAsReusable() {
  const object = currentObject();
  if (!object) return;
  const block = {
    id: createUniqueBlockId(),
    name: object.name || `${objectLabel(object.kind)} Block`,
    kind: object.kind,
    object: JSON.parse(JSON.stringify(object)),
    createdAt: new Date().toISOString()
  };
  state.reusableBlocks = [block, ...(state.reusableBlocks || [])].slice(0, 16);
  saveState();
  renderApp();
}

function insertReusableBlock(blockId) {
  const block = (state.reusableBlocks || []).find((item) => item.id === blockId);
  const page = currentPage();
  const section = currentSection() || sectionsForPage(page?.id || "")[0];
  const region = currentRegion();
  if (!block || !page || !section) return;
  const nextObject = JSON.parse(JSON.stringify(block.object));
  nextObject.id = createUniqueObjectId();
  nextObject.pageId = page.id;
  nextObject.sectionId = region?.kind === "main" ? section.id : "";
  nextObject.regionId = region?.id || `${page.id}-region-main`;
  nextObject.name = `${block.name}`;
  nextObject.frame = {
    ...(nextObject.frame || {}),
    x: Number(nextObject.frame?.x || 80) + 24,
    y: Number(nextObject.frame?.y || 80) + 24
  };
  nextObject.style = {
    ...(nextObject.style || {}),
    zIndex: Math.max(0, ...objectsForSection(section.id).map((item) => item.style?.zIndex || 0)) + 1
  };
  section.objectOrder.push(nextObject.id);
  state.objects.push(nextObject);
  saveState();
  setSelection("object", { objectId: nextObject.id });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function nextId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function nextUniqueId(prefix, existingIds) {
  let candidate = "";
  do {
    candidate = `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  } while (existingIds.has(candidate));
  return candidate;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "page";
}

function pageHrefForBuilder(slug) {
  if (slug === "home") return "./index.html";
  if (["gallery", "diary", "calendar"].includes(slug)) return `./${slug}.html`;
  return `./page.html?slug=${encodeURIComponent(slug)}`;
}

function absolutePageUrl(slug) {
  return new URL(pageHrefForBuilder(slug), location.href).href;
}

async function copyTextValue(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const temp = document.createElement("textarea");
  temp.value = value;
  temp.setAttribute("readonly", "");
  temp.style.position = "absolute";
  temp.style.left = "-9999px";
  document.body.appendChild(temp);
  temp.select();
  document.execCommand("copy");
  temp.remove();
}

function createUniquePageId() {
  return nextUniqueId("page", new Set(state.pages.map((page) => page.id)));
}

function createUniqueSectionId() {
  return nextUniqueId("section", new Set(state.sections.map((section) => section.id)));
}

function createUniqueObjectId() {
  return nextUniqueId("obj", new Set(state.objects.map((object) => object.id)));
}

function createUniqueRevisionId() {
  return nextUniqueId("rev", new Set((state.revisions || []).map((item) => item.id)));
}

function createUniqueBlockId() {
  return nextUniqueId("block", new Set((state.reusableBlocks || []).map((item) => item.id)));
}

function createUniqueAssetId() {
  return nextUniqueId("asset", new Set((state.assets || []).map((item) => item.id)));
}

function uniquePageSlug(baseSlug, excludePageId = "") {
  const root = slugify(baseSlug);
  const used = new Set(
    state.pages
      .filter((page) => page.id !== excludePageId)
      .map((page) => page.slug)
  );
  if (!used.has(root)) return root;
  let index = 2;
  while (used.has(`${root}-${index}`)) index += 1;
  return `${root}-${index}`;
}

function currentPage() {
  return state.pages.find((page) => page.id === selection.pageId) || state.pages[0] || null;
}

function currentRegion() {
  return (state.regions || []).find((region) => region.id === selection.regionId && region.pageId === selection.pageId) || null;
}

function currentSection() {
  return state.sections.find((section) => section.id === selection.sectionId && section.pageId === selection.pageId) || null;
}

function currentObject() {
  return state.objects.find((object) => object.id === selection.objectId && object.pageId === selection.pageId) || null;
}

function normalizeSelectedObjectIds(ids = [], pageId = selection.pageId) {
  const validIds = new Set(
    state.objects
      .filter((object) => object.pageId === pageId)
      .map((object) => object.id)
  );
  return [...new Set((ids || []).filter((id) => validIds.has(id)))];
}

function currentSelectedObjects() {
  const selectedIds = normalizeSelectedObjectIds(selectedObjectIds);
  return state.objects.filter((object) => object.pageId === selection.pageId && selectedIds.includes(object.id));
}

function isObjectSelected(objectId) {
  return normalizeSelectedObjectIds(selectedObjectIds).includes(objectId);
}

function sectionsForPage(pageId) {
  const map = new Map(state.sections.map((section) => [section.id, section]));
  return (state.pages.find((page) => page.id === pageId)?.sectionOrder || []).map((id) => map.get(id)).filter(Boolean);
}

function objectsForSection(sectionId) {
  const map = new Map(state.objects.map((object) => [object.id, object]));
  const section = state.sections.find((item) => item.id === sectionId);
  const pageId = section?.pageId || "";
  const starterIds = STARTER_OBJECT_IDS_BY_PAGE[pageId];
  const hasCustomObjects = Boolean(
    starterIds?.size
    && state.objects.some((object) => object.pageId === pageId && object.visible !== false && !starterIds.has(object.id))
  );
  return (section?.objectOrder || [])
    .map((id) => map.get(id))
    .filter((object) => object && (!hasCustomObjects || !starterIds?.has(object.id)))
    .sort((a, b) => (a.style?.zIndex || 0) - (b.style?.zIndex || 0));
}

function gallerySlotsForSection(sectionId) {
  return (state.data.gallerySlots || []).filter((slot) => slot.sectionId === sectionId).sort((a, b) => a.order - b.order);
}

function firstSectionForPage(pageId) {
  return sectionsForPage(pageId)[0] || null;
}

function regionIdForSection(pageId, section) {
  return `${pageId}-region-${sectionRegionKind(section)}`;
}

function pageCanvas(page) {
  return {
    width: Number(page?.canvas?.width) || 1440,
    minHeight: Number(page?.canvas?.minHeight) || 1600,
    background: {
      mode: page?.canvas?.background?.mode || page?.background?.mode || "color",
      color: page?.canvas?.background?.color || page?.background?.color || state.site.theme?.bg || "#f6f0e7",
      imageUrl: page?.canvas?.background?.imageUrl || page?.background?.imageUrl || "",
      position: page?.canvas?.background?.position || page?.background?.position || "center center",
      size: page?.canvas?.background?.size || page?.background?.size || "cover",
      repeat: page?.canvas?.background?.repeat || page?.background?.repeat || "no-repeat"
    }
  };
}

function pageRegions(pageId) {
  return (state.regions || []).filter((region) => region.pageId === pageId);
}

function pageObjects(pageId) {
  const starterIds = STARTER_OBJECT_IDS_BY_PAGE[pageId];
  const hasCustomObjects = Boolean(
    starterIds?.size
    && state.objects.some((object) => object.pageId === pageId && object.visible !== false && !starterIds.has(object.id))
  );
  return state.objects
    .filter((object) => object.pageId === pageId && object.visible !== false && (!hasCustomObjects || !starterIds?.has(object.id)))
    .sort((a, b) => (a.style?.zIndex || 0) - (b.style?.zIndex || 0));
}

function editorStageAvailableWidth() {
  const stageHost = pageStage?.closest(".builder-center") || pageStage?.parentElement || pageStage;
  const measured = stageHost?.getBoundingClientRect?.().width || pageStage?.getBoundingClientRect?.().width || window.innerWidth || 1440;
  return Math.max(420, measured - 48);
}

function previewViewportWidth(canvasWidth) {
  if (previewDevice === "mobile") return Math.min(canvasWidth, DEVICE_VIEWPORTS.mobile.width);
  if (previewDevice === "tablet") return Math.min(canvasWidth, DEVICE_VIEWPORTS.tablet.width);
  return editorStageAvailableWidth();
}

function layoutBoundsForObject(layout, object) {
  const region = object?.regionId
    ? layout?.regions?.find((item) => item.id === object.regionId)
    : null;
  const boundsWidth = Number(region?.frame?.w || layout?.canvas?.width || 1440);
  const boundsHeight = Number(
    region?.kind && region.kind !== "main"
      ? region?.frame?.h || layout?.viewportHeight || 900
      : layout?.totalHeight || layout?.canvas?.minHeight || 1600
  );
  return {
    width: Math.max(40, boundsWidth),
    height: Math.max(24, boundsHeight)
  };
}

function clampObjectFrameToLayout(frame, object, layout) {
  if (!layout) return { ...(frame || {}) };
  const bounds = layoutBoundsForObject(layout, object);
  const nextWidth = Math.max(40, Math.min(bounds.width, Number(frame?.w || object?.frame?.w || 160)));
  const nextHeight = Math.max(24, Math.min(bounds.height, Number(frame?.h || object?.frame?.h || 60)));
  const nextX = Math.min(Math.max(0, Number(frame?.x || object?.frame?.x || 0)), Math.max(0, bounds.width - nextWidth));
  const nextY = Math.min(Math.max(0, Number(frame?.y || object?.frame?.y || 0)), Math.max(0, bounds.height - nextHeight));
  return {
    ...(frame || {}),
    x: Math.round(nextX * 100) / 100,
    y: Math.round(nextY * 100) / 100,
    w: Math.round(nextWidth * 100) / 100,
    h: Math.round(nextHeight * 100) / 100
  };
}

function buildPageStageLayout(page) {
  const canvas = pageCanvas(page);
  const sections = sectionsForPage(page.id).filter((section) => section.visible !== false);
  const storedRegions = pageRegions(page.id);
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
  const totalHeight = Math.max(canvas.minHeight, footerRegion.frame.y + footerRegion.frame.h + 48);
  const siteViewportWidth = previewViewportWidth(canvas.width);
  const viewportWidth = Math.round(siteViewportWidth * 100) / 100;
  const scale = viewportWidth / canvas.width;
  const desktopReferenceHeight = Math.round((viewportWidth / DEVICE_VIEWPORTS.desktop.width) * DEVICE_VIEWPORTS.desktop.minHeight);
  const minViewportHeight = previewDevice === "mobile"
    ? DEVICE_VIEWPORTS.mobile.minHeight
    : previewDevice === "tablet"
      ? DEVICE_VIEWPORTS.tablet.minHeight
      : desktopReferenceHeight;
  return {
    canvas,
    regions: [headerRegion, mainRegion, footerRegion],
    mainRegion,
    footerRegion,
    headerRegion,
    sectionLayouts,
    totalHeight,
    siteViewportWidth,
    viewportWidth,
    viewportHeight: Math.max(totalHeight * scale, minViewportHeight),
    scale
  };
}

function rulerTicks(length, scale, majorStep = 100, minorStep = 20) {
  const ticks = [];
  for (let value = 0; value <= length; value += minorStep) {
    ticks.push({
      value,
      offset: value * scale,
      major: value % majorStep === 0
    });
  }
  return ticks;
}

function alignCurrentObject(direction) {
  const page = currentPage();
  const object = currentObject();
  if (!page || !object) return;
  const layout = buildPageStageLayout(page);
  const boundsWidth = layoutBoundsForObject(layout, object).width;
  const frame = objectFrameForDevice(object);
  const objectWidth = Number(frame.w || 160);
  let nextX = Number(frame.x || 0);
  if (direction === "left") nextX = 0;
  if (direction === "center") nextX = Math.max(0, (boundsWidth - objectWidth) / 2);
  if (direction === "right") nextX = Math.max(0, boundsWidth - objectWidth);
  updateObjectFrame(object.id, { x: Math.round(nextX * 10) / 10 });
}

function objectStageFrame(object, layout) {
  const frame = objectFrameForDevice(object);
  const scale = layout.scale || 1;
  if (object.regionId === layout.headerRegion.id) {
    return { ...frame, x: (frame.x || 0) * scale, y: (layout.headerRegion.frame.y + (frame.y || 0)) * scale, w: (frame.w || 0) * scale, h: (frame.h || 0) * scale };
  }
  if (object.regionId === layout.footerRegion.id) {
    return { ...frame, x: (frame.x || 0) * scale, y: (layout.footerRegion.frame.y + (frame.y || 0)) * scale, w: (frame.w || 0) * scale, h: (frame.h || 0) * scale };
  }
  if (!object.sectionId) {
    const targetRegion = layout.regions.find((item) => item.id === object.regionId);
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

function nearestSectionForY(pageId, globalY, layout) {
  const scaledY = globalY / (layout.scale || 1);
  const localY = scaledY - layout.mainRegion.frame.y;
  const section = layout.sectionLayouts.find((entry) => localY >= entry.y && localY <= entry.y + entry.h);
  if (section) return section;
  return layout.sectionLayouts.reduce((nearest, entry) => {
    if (!nearest) return entry;
    const nearestDistance = Math.abs(localY - nearest.y);
    const nextDistance = Math.abs(localY - entry.y);
    return nextDistance < nearestDistance ? entry : nearest;
  }, null);
}

function assetById(assetId) {
  return (state.assets || []).find((asset) => asset.id === assetId) || null;
}

function loadObjectUploads() {
  try {
    return JSON.parse(localStorage.getItem(OBJECT_UPLOAD_KEY) || "[]");
  } catch {
    return [];
  }
}

function hydrateObjectUploadsIntoState(site) {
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

function objectUploadOverride(objectId) {
  return loadObjectUploads().find((item) => item.objectId === objectId) || null;
}

function removeObjectUploadOverrides(objectIds = []) {
  if (!objectIds.length) return;
  const targetIds = new Set(objectIds.filter(Boolean));
  saveObjectUploads(loadObjectUploads().filter((item) => !targetIds.has(item.objectId)));
}

function resolveObjectImageSource(object) {
  const uploaded = objectUploadOverride(object?.id);
  const media = object?.media || {};
  if (uploaded?.mediaUrl) return uploaded.mediaUrl;
  if (media.assetId) return assetById(media.assetId)?.url || "";
  if (object?.content?.imageAssetId) return assetById(object.content.imageAssetId)?.url || "";
  if (media.url) return media.url;
  if (object?.content?.imageUrl) return object.content.imageUrl;
  return "";
}

function escapeSelectorValue(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function formatEditorNumber(value, fallback = 0) {
  const normalized = value === "" || value === null || value === undefined ? fallback : value;
  const numeric = Number(normalized);
  if (!Number.isFinite(numeric)) return String(fallback);
  return numeric.toFixed(2).replace(/\.?0+$/, "");
}

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
}

function objectStyleClass(object) {
  return object?.styleClass || "";
}

function objectComponentKey(object) {
  return String(object?.componentKey || "").trim();
}

function renderFontFamilyOptions(selected) {
  return FONT_FAMILY_OPTIONS.map((option) => `<option value="${escapeHtml(option.value)}" ${selected === option.value ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("");
}

function renderFontWeightOptions(selected) {
  const normalized = String(selected ?? 400);
  return FONT_WEIGHT_OPTIONS.map((option) => `<option value="${option.value}" ${normalized === option.value ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("");
}

function renderMotionPresetOptions(selected) {
  const normalized = selected || "none";
  return MOTION_PRESET_OPTIONS.map((option) => `<option value="${option.value}" ${normalized === option.value ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("");
}

function renderMouseReactiveModeOptions(selected = "follow-cursor") {
  return MOUSE_REACTIVE_MODE_OPTIONS.map((option) => `<option value="${option.value}" ${selected === option.value ? "selected" : ""}>${escapeHtml(option.label)}</option>`).join("");
}

function renderMouseReactiveControls(object, compact = false) {
  if (!object || !["image", "icon"].includes(object.kind)) return "";
  const config = {
    enabled: false,
    mode: "follow-cursor",
    intensity: 0.55,
    lag: 0.14,
    rotate: 10,
    zoneTarget: "",
    ...(object.interactions?.mouseReactive || {})
  };
  return `
    <div class="inspector-subsection${compact ? " compact-subsection" : ""}">
      <strong>마우스 반응 오브젝트</strong>
      <label><span>사용</span><input type="checkbox" name="object.interactions.mouseReactive.enabled" ${config.enabled ? "checked" : ""} /></label>
      <label><span>모드</span><select name="object.interactions.mouseReactive.mode">${renderMouseReactiveModeOptions(config.mode)}</select></label>
      <div class="field-row">
        <label><span>강도</span><input type="number" step="0.05" min="0" max="2" name="object.interactions.mouseReactive.intensity" value="${formatEditorNumber(config.intensity, 0.55)}" /></label>
        <label><span>속도</span><input type="number" step="0.01" min="0.02" max="1" name="object.interactions.mouseReactive.lag" value="${formatEditorNumber(config.lag, 0.14)}" /></label>
      </div>
      <div class="field-row">
        <label><span>회전량</span><input type="number" min="0" max="45" name="object.interactions.mouseReactive.rotate" value="${formatEditorNumber(config.rotate, 10)}" /></label>
        <label><span>zone 키</span><input type="text" name="object.interactions.mouseReactive.zoneTarget" value="${escapeHtml(config.zoneTarget || "")}" placeholder="hero-zone / componentKey" /></label>
      </div>
      <p class="field-help">모바일에서는 자동으로 비활성화됩니다. zone 키를 비우면 현재 캔버스 전체 기준으로 반응합니다.</p>
    </div>
  `;
}

function normalizeInlineTextValue(object, value) {
  const text = String(value || "").replace(/\r/g, "");
  if (MULTILINE_TEXT_KINDS.has(object.kind)) return text;
  return text.replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function objectStyleClassLabel(value) {
  const labels = {
    "": "기본",
    "text-display": "Display Text",
    "text-body": "Body Text",
    "button-solid": "Solid Button",
    "menu-clean": "Clean Menu",
    "icon-badge": "Icon Badge",
    "card-soft": "Soft Card",
    "container-soft": "Soft Container",
    "image-plain": "Plain Image"
  };
  return labels[value] || value || "기본";
}

function styleClassOptions(kind) {
  const common = [{ value: "", label: "기본" }];
  if (kind === "heading") return [...common, { value: "text-display", label: "Display Text" }];
  if (kind === "text") return [...common, { value: "text-body", label: "Body Text" }];
  if (kind === "button") return [...common, { value: "button-solid", label: "Solid Button" }];
  if (kind === "menu") return [...common, { value: "menu-clean", label: "Clean Menu" }];
  if (kind === "icon") return [...common, { value: "icon-badge", label: "Icon Badge" }, { value: "image-plain", label: "Plain Image" }];
  if (kind === "card" || kind === "badge") return [...common, { value: "card-soft", label: "Soft Card" }];
  if (kind === "frame") return [...common, { value: "container-soft", label: "Soft Container" }];
  if (kind === "image") return [...common, { value: "image-plain", label: "Plain Image" }];
  return common;
}

function defaultStyleClassForKind(kind) {
  if (kind === "heading") return "text-display";
  if (kind === "text") return "text-body";
  if (kind === "button") return "button-solid";
  if (kind === "menu") return "menu-clean";
  if (kind === "icon") return "icon-badge";
  if (kind === "card" || kind === "badge") return "card-soft";
  if (kind === "frame") return "container-soft";
  if (kind === "image") return "image-plain";
  return "";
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

function captureRenderFocus() {
  const active = document.activeElement;
  if (!active) return null;
  const scope = active.closest("[data-object-popover]") ? "popover" : active.closest("[data-inspector]") ? "inspector" : active.closest("[data-global-form]") ? "global" : "";
  if (!scope) return null;
  let selector = "";
  if (active.name) {
    selector = `[name="${escapeSelectorValue(active.name)}"]`;
  } else if (active.dataset.gallerySlotId && active.dataset.gallerySlotField) {
    selector = `[data-gallery-slot-id="${escapeSelectorValue(active.dataset.gallerySlotId)}"][data-gallery-slot-field="${escapeSelectorValue(active.dataset.gallerySlotField)}"]`;
  } else if (active.dataset.gallerySlotUpload) {
    selector = `[data-gallery-slot-upload="${escapeSelectorValue(active.dataset.gallerySlotUpload)}"]`;
  } else if (active.dataset.assetId) {
    selector = `[data-asset-id="${escapeSelectorValue(active.dataset.assetId)}"]`;
  }
  if (!selector) return null;
  return {
    scope,
    selector,
    value: typeof active.value === "string" ? active.value : null,
    inputType: active.type || active.tagName?.toLowerCase() || "",
    start: typeof active.selectionStart === "number" ? active.selectionStart : null,
    end: typeof active.selectionEnd === "number" ? active.selectionEnd : null,
    scrollTop: typeof active.scrollTop === "number" ? active.scrollTop : null
  };
}

function restoreRenderFocus(snapshot) {
  if (!snapshot) return;
  const host = snapshot.scope === "inspector" ? inspector : snapshot.scope === "popover" ? pageStage : globalForm;
  const target = host?.querySelector(snapshot.selector);
  if (!target) return;
  if (snapshot.value !== null && snapshot.inputType !== "file" && typeof target.value === "string") {
    target.value = snapshot.value;
  }
  target.focus({ preventScroll: true });
  if (!compositionLock && snapshot.start !== null && typeof target.setSelectionRange === "function") {
    const length = String(target.value || "").length;
    target.setSelectionRange(Math.min(snapshot.start, length), Math.min(snapshot.end ?? snapshot.start, length));
  }
  if (snapshot.scrollTop !== null) {
    target.scrollTop = snapshot.scrollTop;
  }
}

function commitSelection(next, objectIds = null) {
  const page = state.pages.find((item) => item.id === next.pageId) || state.pages[0] || null;
  next.pageId = page?.id || "";
  const regions = pageRegions(next.pageId);
  if (!regions.some((region) => region.id === next.regionId)) {
    next.regionId = `${next.pageId}-region-main`;
  }
  if (!state.sections.some((section) => section.id === next.sectionId && section.pageId === next.pageId)) {
    next.sectionId = page?.sectionOrder?.[0] || "";
  }
  if (!state.objects.some((object) => object.id === next.objectId && object.pageId === next.pageId)) {
    next.objectId = "";
  }
  selection = next;
  selectedObjectIds = normalizeSelectedObjectIds(
    objectIds === null ? (selection.objectId ? [selection.objectId] : []) : objectIds,
    selection.pageId
  );
  if (!selectedObjectIds.includes(selection.objectId)) {
    selection.objectId = selectedObjectIds[0] || "";
    if (!selection.objectId && selection.level === "object") {
      selection.level = "page";
    }
  }
  state.meta = {
    ...(state.meta || {}),
    currentPageId: selection.pageId || "",
    currentSectionId: selection.sectionId || ""
  };
  state = window.AtelierStore.saveSite(state);
  renderApp();
}

function setSelection(level, overrides = {}) {
  commitSelection({ ...selection, level, ...overrides });
}

function setObjectSelection(ids, primaryId = "", overrides = {}) {
  const pageId = overrides.pageId || selection.pageId;
  const normalizedIds = normalizeSelectedObjectIds(ids, pageId);
  const nextPrimary = normalizedIds.includes(primaryId) ? primaryId : normalizedIds[0] || "";
  commitSelection(
    {
      ...selection,
      level: normalizedIds.length ? "object" : (overrides.level || "page"),
      ...overrides,
      pageId,
      objectId: nextPrimary
    },
    normalizedIds
  );
}

function sectionModeLabel(mode) {
  return mode === "canvas" ? "자유 캔버스" : "플로우";
}

function sectionRegionKind(section) {
  return ["header", "main", "footer"].includes(section?.regionKind) ? section.regionKind : "main";
}

function sectionRegionLabel(kind) {
  if (kind === "header") return "헤더";
  if (kind === "footer") return "푸터";
  return "메인";
}

function objectLabel(kind) {
  const labels = {
    heading: "헤딩",
    text: "텍스트",
    image: "이미지",
    menu: "메뉴",
    icon: "아이콘",
    frame: "컨테이너",
    divider: "디바이더",
    button: "버튼",
    card: "카드",
    badge: "배지"
  };
  return labels[kind] || kind;
}

function checkAuth(ok) {
  const isOk = Boolean(ok);
  authScreen.hidden = isOk;
  adminApp.hidden = !isOk;
}

async function initAuthSession() {
  if (!supabaseClient) {
    checkAuth(false);
    if (loginError) {
      loginError.hidden = false;
      loginError.textContent = "Supabase 설정이 없어 로그인할 수 없습니다.";
    }
    return;
  }
  const { data } = await supabaseClient.auth.getSession();
  currentUser = data?.session?.user || null;
  checkAuth(Boolean(currentUser));
  if (currentUser) {
    await loadCloudStateForUser(currentUser);
    renderApp();
  }
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (i18n[next][key]) node.textContent = i18n[next][key];
  });
  renderApp();
}

function updatePage(pageId, patch) {
  state.pages = state.pages.map((page) => (page.id === pageId ? { ...page, ...patch } : page));
  saveState();
  renderApp();
}

function updatePageDeep(pageId, key, patch) {
  state.pages = state.pages.map((page) => (page.id === pageId ? { ...page, [key]: { ...(page[key] || {}), ...patch } } : page));
  saveState();
  renderApp();
}

function updateSection(sectionId, patch) {
  state.sections = state.sections.map((section) => (section.id === sectionId ? { ...section, ...patch } : section));
  saveState();
  renderApp();
}

function cloneDeep(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function propagateLinkedComponent(sourceObjectId, mapper) {
  const source = state.objects.find((object) => object.id === sourceObjectId);
  const componentKey = objectComponentKey(source);
  if (!source || !componentKey) return;
  state.objects = state.objects.map((object) => {
    if (object.id === sourceObjectId || objectComponentKey(object) !== componentKey) return object;
    return mapper(object, source);
  });
}

function updateObject(objectId, patch) {
  state.objects = state.objects.map((object) => (object.id === objectId ? { ...object, ...patch } : object));
  if (Object.prototype.hasOwnProperty.call(patch, "styleClass")) {
    propagateLinkedComponent(objectId, (object, source) => ({
      ...object,
      styleClass: source.styleClass || ""
    }));
  }
  if (Object.prototype.hasOwnProperty.call(patch, "motion")) {
    propagateLinkedComponent(objectId, (object, source) => ({
      ...object,
      motion: cloneDeep(source.motion || {})
    }));
  }
  if (Object.prototype.hasOwnProperty.call(patch, "interactions")) {
    propagateLinkedComponent(objectId, (object, source) => ({
      ...object,
      interactions: cloneDeep(source.interactions || {})
    }));
  }
  if (Object.prototype.hasOwnProperty.call(patch, "responsive")) {
    propagateLinkedComponent(objectId, (object, source) => ({
      ...object,
      responsive: cloneDeep(source.responsive || {})
    }));
  }
  saveState();
  renderApp();
}

function updateObjectFrame(objectId, patch) {
  state.objects = state.objects.map((object) => {
    if (object.id !== objectId) return object;
    if (previewDevice === "desktop") {
      return { ...object, frame: { ...(object.frame || {}), ...patch } };
    }
    return {
      ...object,
      responsive: {
        ...(object.responsive || {}),
        [previewDevice]: {
          ...(object.responsive?.[previewDevice] || {}),
          frame: { ...(object.responsive?.[previewDevice]?.frame || {}), ...patch }
        }
      }
    };
  });
  saveState();
  renderApp();
}

function updateObjectStyle(objectId, patch) {
  state.objects = state.objects.map((object) => (object.id === objectId ? { ...object, style: { ...(object.style || {}), ...patch } } : object));
  propagateLinkedComponent(objectId, (object, source) => ({
    ...object,
    style: cloneDeep(source.style || {})
  }));
  saveState();
  renderApp();
}

function updateObjectContent(objectId, patch) {
  state.objects = state.objects.map((object) => (object.id === objectId ? { ...object, content: { ...(object.content || {}), ...patch } } : object));
  propagateLinkedComponent(objectId, (object, source) => ({
    ...object,
    content: cloneDeep(source.content || {})
  }));
  saveState();
  renderApp();
}

function updateObjectMedia(objectId, patch) {
  state.objects = state.objects.map((object) => (object.id === objectId ? { ...object, media: { ...(object.media || {}), ...patch } } : object));
  propagateLinkedComponent(objectId, (object, source) => ({
    ...object,
    media: cloneDeep(source.media || {})
  }));
  saveState();
  renderApp();
}

function applyObjectUpload(objectId, asset, caption) {
  state.objects = state.objects.map((object) => (object.id === objectId
    ? {
        ...object,
        style: object.kind === "image" || object.kind === "icon"
          ? { ...(object.style || {}), fill: "transparent", shadow: 0, strokeWidth: 0, stroke: "transparent", overlay: 0 }
          : object.style,
        media: { ...(object.media || {}), assetId: asset.id, url: asset.url },
        content: { ...(object.content || {}), caption: caption || "", imageUrl: asset.url, imageAssetId: asset.id }
      }
    : object));
  const nextUploads = loadObjectUploads().filter((item) => item.objectId !== objectId);
  nextUploads.unshift({
    objectId,
    assetId: asset.id,
    mediaUrl: asset.url,
    mediaType: asset.type || "image",
    updatedAt: new Date().toISOString()
  });
  saveObjectUploads(nextUploads);
  forceSaveState();
  renderApp();
}

function alignObjectById(objectId, direction) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  setSelection("object", { objectId, sectionId: object.sectionId || "", regionId: object.regionId || `${object.pageId}-region-main` });
  alignCurrentObject(direction);
}

function updateGallerySlot(slotId, patch) {
  state.data.gallerySlots = (state.data.gallerySlots || []).map((slot) => (slot.id === slotId ? { ...slot, ...patch } : slot));
  saveState();
  renderApp();
}

function canDeletePage(pageId) {
  const page = state.pages.find((item) => item.id === pageId);
  return Boolean(page) && !CORE_PAGE_SLUGS.has(page.slug) && state.pages.length > 1;
}

function addPage() {
  const pageId = createUniquePageId();
  const sectionId = createUniqueSectionId();
  const title = `New Page ${state.pages.filter((page) => page.slug.startsWith("page")).length + 1}`;
  const page = {
    id: pageId,
    title,
    slug: uniquePageSlug(title),
    status: "draft",
    showInNav: true,
    parentId: "",
    background: { mode: "inherit", color: state.site.theme?.bg || "#f6f0e7" },
    canvas: {
      width: 3840,
      minHeight: 2160,
      background: { mode: "color", color: state.site.theme?.bg || "#f6f0e7" },
      guides: true,
      snap: true
    },
    headerOverride: { enabled: false, visible: true, sticky: true, transparent: false },
    footerOverride: { enabled: false, visible: true, layout: "inherit" },
    sectionOrder: [sectionId],
    objectOrder: []
  };
  const section = {
    id: sectionId,
    pageId,
    name: "메인 섹션",
    mode: "canvas",
    legacyType: "canvas",
    regionKind: "main",
    visible: true,
    minHeight: 480,
    tone: "#fbf6ef",
    title: "New section",
    text: "",
    objectOrder: []
  };
  state.pages.push(page);
  state.sections.push(section);
  state.regions.push(
    { id: `${pageId}-region-header`, pageId, kind: "header", name: "Header Region", frame: { x: 0, y: 0, w: 3840, h: 120 }, visible: true, locked: false },
    { id: `${pageId}-region-main`, pageId, kind: "main", name: "Main Region", frame: { x: 0, y: 144, w: 3840, h: 1600 }, visible: true, locked: false },
    { id: `${pageId}-region-footer`, pageId, kind: "footer", name: "Footer Region", frame: { x: 0, y: 1776, w: 3840, h: 220 }, visible: true, locked: false }
  );
  saveState();
  setSelection("page", { pageId, regionId: `${pageId}-region-main`, sectionId, objectId: "" });
}

function duplicatePage(pageId) {
  const sourcePage = state.pages.find((page) => page.id === pageId);
  if (!sourcePage) return;
  const sourceSections = sectionsForPage(pageId);
  const sourceObjects = state.objects.filter((object) => object.pageId === pageId);
  const pageClone = JSON.parse(JSON.stringify(sourcePage));
  const newPageId = createUniquePageId();
  const sectionIdMap = new Map();
  const objectIdMap = new Map();
  pageClone.id = newPageId;
  pageClone.title = `${sourcePage.title} Copy`;
  pageClone.slug = uniquePageSlug(`${sourcePage.slug}-copy`);
  pageClone.sectionOrder = [];
  pageClone.objectOrder = [];
  pageClone.canvas = JSON.parse(JSON.stringify(sourcePage.canvas || pageCanvas(sourcePage)));

  const duplicatedSections = sourceSections.map((section) => {
    const nextSectionId = createUniqueSectionId();
    sectionIdMap.set(section.id, nextSectionId);
    const nextSection = JSON.parse(JSON.stringify(section));
    nextSection.id = nextSectionId;
    nextSection.pageId = newPageId;
    nextSection.objectOrder = [];
    pageClone.sectionOrder.push(nextSectionId);
    return nextSection;
  });

  const duplicatedObjects = sourceObjects.map((object) => {
    const nextObjectId = createUniqueObjectId();
    objectIdMap.set(object.id, nextObjectId);
    const nextObject = JSON.parse(JSON.stringify(object));
    nextObject.id = nextObjectId;
    nextObject.pageId = newPageId;
    nextObject.sectionId = object.sectionId ? sectionIdMap.get(object.sectionId) || "" : "";
    nextObject.regionId = object.regionId ? object.regionId.replace(sourcePage.id, newPageId) : `${newPageId}-region-main`;
    return nextObject;
  });

  duplicatedSections.forEach((section) => {
    const sourceSectionId = Array.from(sectionIdMap.entries()).find(([, value]) => value === section.id)?.[0];
    section.objectOrder = (state.sections.find((item) => item.id === sourceSectionId)?.objectOrder || []).map((objectId) => objectIdMap.get(objectId)).filter(Boolean);
  });

  const duplicatedSlots = sourceSections.flatMap((section) =>
    gallerySlotsForSection(section.id).map((slot) => ({
      ...JSON.parse(JSON.stringify(slot)),
      id: `${sectionIdMap.get(section.id)}-slot-${slot.order + 1}`,
      sectionId: sectionIdMap.get(section.id)
    }))
  );

  const duplicatedRegions = pageRegions(sourcePage.id).map((region) => ({
    ...JSON.parse(JSON.stringify(region)),
    id: region.id.replace(sourcePage.id, newPageId),
    pageId: newPageId
  }));

  state.pages.push(pageClone);
  state.regions.push(...duplicatedRegions);
  state.sections.push(...duplicatedSections);
  state.objects.push(...duplicatedObjects);
  state.data.gallerySlots = [...(state.data.gallerySlots || []), ...duplicatedSlots];
  saveState();
  setSelection("page", { pageId: newPageId, regionId: `${newPageId}-region-main`, sectionId: pageClone.sectionOrder[0] || "", objectId: "" });
}

function deletePage(pageId) {
  if (!canDeletePage(pageId)) return;
  const pageIndex = state.pages.findIndex((page) => page.id === pageId);
  if (pageIndex < 0) return;
  const targetPage = state.pages[pageIndex];
  const targetSectionIds = new Set(sectionsForPage(pageId).map((section) => section.id));
  const targetObjectIds = state.objects.filter((object) => object.pageId === pageId).map((object) => object.id);
  const nextPage = state.pages[pageIndex + 1] || state.pages[pageIndex - 1] || state.pages.find((page) => page.id !== pageId);
  const nextSection = nextPage ? firstSectionForPage(nextPage.id) : null;
  state.pages = state.pages
    .filter((page) => page.id !== pageId)
    .map((page) => (page.parentId === pageId ? { ...page, parentId: "" } : page));
  state.sections = state.sections.filter((section) => section.pageId !== pageId);
  state.regions = (state.regions || []).filter((region) => region.pageId !== pageId);
  state.objects = state.objects.filter((object) => object.pageId !== pageId);
  state.data.gallerySlots = (state.data.gallerySlots || []).filter((slot) => !targetSectionIds.has(slot.sectionId));
  removeObjectUploadOverrides(targetObjectIds);
  if (selection.pageId === pageId) {
    selection = {
      ...selection,
      pageId: nextPage?.id || "",
      regionId: nextPage ? (nextSection ? regionIdForSection(nextPage.id, nextSection) : `${nextPage.id}-region-main`) : "",
      sectionId: nextSection?.id || "",
      objectId: "",
      level: "page"
    };
  }
  state.meta = {
    ...(state.meta || {}),
    currentPageId: nextPage?.id || "",
    currentSectionId: nextSection?.id || "",
    deletedPageId: targetPage.id
  };
  forceSaveState();
  renderApp();
}

function addSection(mode) {
  const page = currentPage();
  if (!page) return;
  const sectionId = createUniqueSectionId();
  const regionKind = ["header", "main", "footer"].includes(mode) ? mode : "main";
  const section = {
    id: sectionId,
    pageId: page.id,
    name: `${sectionRegionLabel(regionKind)} 섹션`,
    mode: "canvas",
    legacyType: "canvas",
    regionKind,
    visible: true,
    minHeight: regionKind === "header" ? 180 : regionKind === "footer" ? 220 : 520,
    tone: "#fbf6ef",
    title: "",
    text: "",
    objectOrder: []
  };
  page.sectionOrder.push(sectionId);
  state.sections.push(section);
  saveState();
  setSelection("section", { sectionId, regionId: `${page.id}-region-${regionKind}`, objectId: "" });
}

function moveSection(sectionId, direction) {
  const page = currentPage();
  if (!page) return;
  const index = page.sectionOrder.indexOf(sectionId);
  const nextIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || nextIndex < 0 || nextIndex >= page.sectionOrder.length) return;
  [page.sectionOrder[index], page.sectionOrder[nextIndex]] = [page.sectionOrder[nextIndex], page.sectionOrder[index]];
  saveState();
  renderApp();
}

function deleteSection(sectionId) {
  const page = currentPage();
  if (!page || page.sectionOrder.length === 1) return;
  const deletedObjectIds = state.objects.filter((object) => object.sectionId === sectionId).map((object) => object.id);
  page.sectionOrder = page.sectionOrder.filter((id) => id !== sectionId);
  state.sections = state.sections.filter((section) => section.id !== sectionId);
  state.objects = state.objects.filter((object) => object.sectionId !== sectionId);
  state.data.gallerySlots = (state.data.gallerySlots || []).filter((slot) => slot.sectionId !== sectionId);
  removeObjectUploadOverrides(deletedObjectIds);
  const nextSection = firstSectionForPage(page.id);
  saveState();
  setSelection("section", { sectionId: nextSection?.id || "", regionId: nextSection ? regionIdForSection(page.id, nextSection) : `${page.id}-region-main`, objectId: "" });
}

function duplicateSection(sectionId) {
  const page = currentPage();
  const section = state.sections.find((item) => item.id === sectionId);
  if (!page || !section) return;
  const newSectionId = createUniqueSectionId();
  const nextSection = { ...JSON.parse(JSON.stringify(section)), id: newSectionId, name: `${section.name} Copy`, objectOrder: [] };
  const objectMap = new Map();
  const copiedObjects = objectsForSection(sectionId).map((object) => {
    const nextObjectId = createUniqueObjectId();
    objectMap.set(object.id, nextObjectId);
    return { ...JSON.parse(JSON.stringify(object)), id: nextObjectId, sectionId: newSectionId, frame: { ...object.frame, x: (object.frame?.x || 0) + 24, y: (object.frame?.y || 0) + 24 } };
  });
  nextSection.objectOrder = copiedObjects.map((object) => object.id);
  const index = page.sectionOrder.indexOf(sectionId);
  page.sectionOrder.splice(index + 1, 0, newSectionId);
  state.sections.push(nextSection);
  state.objects.push(...copiedObjects);
  const slotCopies = gallerySlotsForSection(sectionId).map((slot, indexSlot) => ({ ...JSON.parse(JSON.stringify(slot)), id: `${newSectionId}-slot-${indexSlot + 1}`, sectionId: newSectionId }));
  state.data.gallerySlots.push(...slotCopies);
  saveState();
  setSelection("section", { sectionId: newSectionId, regionId: regionIdForSection(page.id, nextSection), objectId: copiedObjects[0]?.id || "" });
}

function createObject(kind) {
  const page = currentPage();
  const region = currentRegion();
  const section = currentSection();
  if (!page) return;
  const presetKey = kind === "paragraph" ? "text" : kind === "container" ? "frame" : kind;
  const preset = objectPresets[presetKey];
  if (!preset) return;
  const objectId = createUniqueObjectId();
  const maxZ = Math.max(0, ...pageObjects(page.id).map((object) => object.style?.zIndex || 0));
  const activeSection = selection.level === "section" ? section : null;
  const activeRegionKind = activeSection ? sectionRegionKind(activeSection) : "main";
  const activeRegionId = `${page.id}-region-${activeRegionKind}`;
  const nextObject = {
    id: objectId,
    pageId: page.id,
    sectionId: activeSection?.id || "",
    regionId: activeRegionId,
    kind: preset.kind,
    name: preset.name,
    styleClass: defaultStyleClassForKind(preset.kind),
    componentKey: "",
    frame: { ...preset.frame, x: (preset.frame.x || 80) + maxZ * 8, y: (preset.frame.y || 80) + maxZ * 8 },
    style: { ...preset.style, zIndex: maxZ + 1 },
    content: { ...preset.content },
    media: preset.media ? { ...preset.media } : undefined,
    motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false, intensity: 1, repeatCount: 1, distance: 24, rotate: 8, scale: 0.94, threshold: 0.2, once: true },
    interactions: { clickAction: "none", clickTarget: "", hoverEffect: "none", mouseReactive: { enabled: false, mode: "follow-cursor", intensity: 0.55, lag: 0.14, rotate: 10, zoneTarget: "" } },
    responsive: { tablet: {}, mobile: {} },
    visible: true,
    locked: false
  };
  if (nextObject.sectionId) {
    const owningSection = state.sections.find((item) => item.id === nextObject.sectionId);
    if (owningSection) owningSection.objectOrder.push(objectId);
  }
  state.objects.push(nextObject);
  saveState();
  setSelection("object", { objectId });
}

function duplicateObject() {
  const object = currentObject();
  const section = object?.sectionId ? state.sections.find((item) => item.id === object.sectionId) : null;
  if (!object) return;
  const nextObject = JSON.parse(JSON.stringify(object));
  nextObject.id = createUniqueObjectId();
  nextObject.name = `${object.name} Copy`;
  nextObject.frame.x = (object.frame?.x || 0) + 24;
  nextObject.frame.y = (object.frame?.y || 0) + 24;
  nextObject.style.zIndex = Math.max(0, ...pageObjects(object.pageId).map((item) => item.style?.zIndex || 0)) + 1;
  if (section) section.objectOrder.push(nextObject.id);
  state.objects.push(nextObject);
  saveState();
  setSelection("object", { objectId: nextObject.id });
}

function duplicateObjectById(objectId) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  setSelection("object", { objectId });
  duplicateObject();
}

function applyCurrentComponentToLinkedObjects() {
  const object = currentObject();
  const componentKey = objectComponentKey(object);
  if (!object || !componentKey) return;
  propagateLinkedComponent(object.id, (item, source) => ({
    ...item,
    style: cloneDeep(source.style || {}),
    content: cloneDeep(source.content || {}),
    media: source.media ? cloneDeep(source.media) : item.media,
    motion: cloneDeep(source.motion || {}),
    interactions: cloneDeep(source.interactions || {}),
    responsive: cloneDeep(source.responsive || {}),
    styleClass: source.styleClass || "",
    componentKey
  }));
  saveState();
  renderApp();
}

function deleteObject() {
  const objects = currentSelectedObjects();
  const object = currentObject();
  const targetIds = objects.length ? objects.map((item) => item.id) : object ? [object.id] : [];
  if (!targetIds.length) return;
  const targetSet = new Set(targetIds);
  state.sections = state.sections.map((section) => ({
    ...section,
    objectOrder: (section.objectOrder || []).filter((id) => !targetSet.has(id))
  }));
  state.objects = state.objects.filter((item) => !targetSet.has(item.id));
  removeObjectUploadOverrides(targetIds);
  saveState();
  setObjectSelection([], "", {
    level: "page",
    regionId: object?.regionId || `${selection.pageId}-region-main`,
    objectId: ""
  });
}

function deleteObjectById(objectId) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  setSelection("object", { objectId });
  deleteObject();
}

function moveObjectInFlow(objectId, direction) {
  const section = currentSection();
  if (!section || section.mode !== "flow") return;
  const index = section.objectOrder.indexOf(objectId);
  const nextIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || nextIndex < 0 || nextIndex >= section.objectOrder.length) return;
  [section.objectOrder[index], section.objectOrder[nextIndex]] = [section.objectOrder[nextIndex], section.objectOrder[index]];
  saveState();
  renderApp();
}

function shiftObjectZ(objectId, direction) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  const current = object.style?.zIndex || 1;
  updateObjectStyle(objectId, { zIndex: direction === "up" ? current + 1 : Math.max(1, current - 1) });
}

function setPageObjectOrder(pageId, orderedObjects) {
  state.objects = state.objects.map((object) => {
    const nextIndex = orderedObjects.findIndex((item) => item.id === object.id);
    return nextIndex >= 0
      ? { ...object, style: { ...(object.style || {}), zIndex: nextIndex + 1 } }
      : object;
  });
  saveState();
  renderApp();
}

function moveObjectLayer(objectId, direction) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  const ordered = pageObjects(object.pageId);
  const index = ordered.findIndex((item) => item.id === objectId);
  if (index < 0) return;
  if (direction === "front" && index < ordered.length - 1) {
    [ordered[index], ordered[index + 1]] = [ordered[index + 1], ordered[index]];
  }
  if (direction === "back" && index > 0) {
    [ordered[index], ordered[index - 1]] = [ordered[index - 1], ordered[index]];
  }
  if (direction === "to-front" && index < ordered.length - 1) {
    const [target] = ordered.splice(index, 1);
    ordered.push(target);
  }
  if (direction === "to-back" && index > 0) {
    const [target] = ordered.splice(index, 1);
    ordered.unshift(target);
  }
  setPageObjectOrder(object.pageId, ordered);
}

function reorderLayerObjects(draggedId, targetId) {
  if (!draggedId || !targetId || draggedId === targetId) return;
  const page = currentPage();
  if (!page) return;
  const ordered = pageObjects(page.id);
  const draggedIndex = ordered.findIndex((object) => object.id === draggedId);
  const targetIndex = ordered.findIndex((object) => object.id === targetId);
  if (draggedIndex < 0 || targetIndex < 0) return;
  const [dragged] = ordered.splice(draggedIndex, 1);
  ordered.splice(targetIndex, 0, dragged);
  setPageObjectOrder(page.id, ordered);
}

function ensureSelectionSection() {
  if (!currentSection()) {
    const page = currentPage();
    selection.sectionId = page?.sectionOrder?.[0] || "";
  }
}

function renderPageList() {
  pageList.innerHTML = state.pages
    .map((page) => {
      const isActive = page.id === selection.pageId;
      const pageUrl = absolutePageUrl(page.slug);
      return `
        <div class="builder-row builder-row-stack page-tree-row${isActive ? " active" : ""}">
          <button type="button" class="builder-main" data-page-select="${page.id}">
            <strong>${escapeHtml(page.title)}</strong>
            <span>/${escapeHtml(page.slug)}</span>
            <div class="tree-meta">
              <span class="meta-pill">${page.showInNav ? "메뉴 노출" : "메뉴 숨김"}</span>
              <span class="meta-pill">${page.status || "draft"}</span>
            </div>
          </button>
          <div class="page-url-box">
            <span class="page-url-label">페이지 URL</span>
            <input type="text" readonly value="${escapeHtml(pageUrl)}" data-page-url-input="${page.id}" />
            <button type="button" data-page-action="copy-url" data-page-id="${page.id}" data-page-url="${escapeHtml(pageUrl)}">복사</button>
          </div>
          <div class="builder-row-actions">
            <button type="button" data-page-action="select" data-page-id="${page.id}">열기</button>
            <button type="button" data-page-action="duplicate" data-page-id="${page.id}">복제</button>
            <button type="button" data-page-action="delete" data-page-id="${page.id}" ${canDeletePage(page.id) ? "" : "disabled"}>삭제</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderSectionList() {
  if (!sectionList) return;
  const page = currentPage();
  if (!page) {
    sectionList.innerHTML = "";
    return;
  }
  sectionList.innerHTML = sectionsForPage(page.id)
    .map((section, index) => `
      <div class="builder-row builder-row-stack section-tree-row${section.id === selection.sectionId ? " active" : ""}">
        <button type="button" class="builder-main" data-section-select="${section.id}">
          <strong>${escapeHtml(section.name)}</strong>
          <span>${sectionRegionLabel(sectionRegionKind(section))} / ${section.visible === false ? "비공개" : "공개"}</span>
          <div class="tree-meta">
            <span class="meta-pill">${sectionRegionLabel(sectionRegionKind(section))}</span>
            <span class="meta-pill">${section.minHeight || 320}px</span>
          </div>
        </button>
        <div class="section-tone-row">
          <span>섹션 색상</span>
          <input type="color" value="${section.tone || "#fbf6ef"}" data-section-color-input="${section.id}" />
        </div>
        <div class="builder-row-actions">
          <button type="button" data-section-action="up" data-section-id="${section.id}" ${index === 0 ? "disabled" : ""}>위</button>
          <button type="button" data-section-action="down" data-section-id="${section.id}" ${index === page.sectionOrder.length - 1 ? "disabled" : ""}>아래</button>
          <button type="button" data-section-action="duplicate" data-section-id="${section.id}">복제</button>
          <button type="button" data-section-action="delete" data-section-id="${section.id}" ${page.sectionOrder.length === 1 ? "disabled" : ""}>삭제</button>
        </div>
      </div>
    `)
    .join("");
}

function renderSectionLibrary() {
  if (!sectionLibrary) return;
  sectionLibrary.innerHTML = `
    <button type="button" class="builder-add" data-add-section="header">헤더 섹션</button>
    <button type="button" class="builder-add" data-add-section="main">메인 섹션</button>
    <button type="button" class="builder-add" data-add-section="footer">푸터 섹션</button>
  `;
}

function renderWorkspacePreview() {
  if (!workspacePreview) return;
  workspacePreview.innerHTML = "";
}

function renderGlobalForm() {
  globalForm.innerHTML = `
    <div class="form-group">
      <h4>사이트 기본</h4>
      <label><span>브랜드</span><input type="text" name="brand" value="${escapeHtml(state.site.brand)}" /></label>
      <label><span>태그라인</span><input type="text" name="tagline" value="${escapeHtml(state.site.tagline)}" /></label>
      <label><span>배경 기본색</span><input type="color" name="themeBg" value="${state.site.theme?.bg || "#f6f0e7"}" /></label>
      <label><span>표면색</span><input type="color" name="themeSurface" value="${state.site.theme?.surface || "#fffaf4"}" /></label>
      <label><span>텍스트색</span><input type="color" name="themeInk" value="${state.site.theme?.ink || "#201914"}" /></label>
    </div>
    <div class="form-group">
      <h4>글로벌 헤더</h4>
      <label><span>헤더 표시</span><input type="checkbox" name="headerVisible" ${state.site.header.visible !== false ? "checked" : ""} /></label>
      <label><span>헤더 고정</span><input type="checkbox" name="headerSticky" ${state.site.header.sticky ? "checked" : ""} /></label>
      <label><span>헤더 투명</span><input type="checkbox" name="headerTransparent" ${state.site.header.transparent ? "checked" : ""} /></label>
      <label><span>헤더 레이아웃</span><input type="text" name="headerLayout" value="${escapeHtml(state.site.header.layout || "center-nav")}" /></label>
    </div>
    <div class="form-group">
      <h4>글로벌 푸터</h4>
      <label><span>푸터 표시</span><input type="checkbox" name="footerVisible" ${state.site.footer.visible !== false ? "checked" : ""} /></label>
      <label><span>푸터 레이아웃</span><input type="text" name="footerLayout" value="${escapeHtml(state.site.footer.layout || "editorial")}" /></label>
      <label><span>푸터 제목</span><input type="text" name="footerTitle" value="${escapeHtml(state.site.footer.title || "")}" /></label>
      <label><span>푸터 설명</span><textarea name="footerText" rows="3">${escapeHtml(state.site.footer.text || "")}</textarea></label>
    </div>
    <div class="form-group">
      <h4>보안</h4>
      <label><span>관리자 비밀번호</span><input type="text" name="adminPassword" value="${escapeHtml(state.site.security.adminPassword || "")}" /></label>
      <label><span>업로드 비밀번호</span><input type="text" name="uploadPassword" value="${escapeHtml(state.site.security.uploadPassword || "")}" /></label>
      <p class="field-help"><strong>바로 적용</strong> 여기서 입력한 값이 저장되며, 관리자 로그인 비밀번호와 공개 이미지/갤러리 업로드 비밀번호에 즉시 반영됩니다.</p>
    </div>
    <div class="form-group">
      <h4>재사용 블록</h4>
      <div class="asset-library-list">
        ${(state.reusableBlocks || []).length
          ? state.reusableBlocks.map((block) => `
              <article class="asset-library-card compact">
                <div class="asset-library-copy">
                  <strong>${escapeHtml(block.name)}</strong>
                  <span>${escapeHtml(objectLabel(block.kind))} / ${new Date(block.createdAt).toLocaleString("ko-KR")}</span>
                  <div class="quick-action-buttons">
                    <button type="button" data-reusable-insert="${block.id}" ${currentSection() ? "" : "disabled"}>현재 섹션에 추가</button>
                    <button type="button" class="danger" data-reusable-delete="${block.id}">삭제</button>
                  </div>
                </div>
              </article>
            `).join("")
          : '<div class="layer-empty light">선택한 오브젝트를 저장해두면 여기서 다시 쓸 수 있습니다.</div>'}
      </div>
    </div>
    <div class="form-group">
      <h4>리비전 히스토리</h4>
      <div class="asset-library-list">
        ${(state.revisions || []).length
          ? state.revisions.map((revision) => `
              <article class="asset-library-card compact">
                <div class="asset-library-copy">
                  <strong>${escapeHtml(revision.label)}</strong>
                  <span>${escapeHtml(revision.kind)} / ${new Date(revision.createdAt).toLocaleString("ko-KR")}</span>
                  <div class="quick-action-buttons">
                    <button type="button" data-revision-restore="${revision.id}">복원</button>
                  </div>
                </div>
              </article>
            `).join("")
          : '<div class="layer-empty light">아직 저장된 리비전이 없습니다. Publish 또는 수동 스냅샷을 사용해보세요.</div>'}
      </div>
    </div>
  `;
}

function renderLayers() {
  const page = currentPage();
  const section = currentSection();
  const objects = page ? pageObjects(page.id) : [];
  const slotRows = section?.legacyType === "gallery" ? gallerySlotsForSection(section.id) : [];
  layerList.innerHTML = `
    ${slotRows.length ? `
      <div class="layer-panel-group">
        <div class="layer-panel-head"><strong>갤러리 슬롯</strong></div>
        ${slotRows.map((slot) => `
          <div class="layer-card${selection.objectId === slot.id ? " selected" : ""}">
            <button type="button" class="layer-card-main" data-gallery-slot-select="${slot.id}">
              <strong>슬롯 ${slot.order + 1}</strong>
              <span>${escapeHtml(slot.title || "비어 있음")} / ${slot.width || 240}x${slot.height || 260}</span>
            </button>
          </div>`).join("")}
      </div>` : ""}
      <div class="layer-panel-group">
      <div class="layer-panel-head"><strong>오브젝트</strong></div>
      ${objects.length
        ? objects.map((object) => `
          <div class="layer-card${isObjectSelected(object.id) ? " selected" : ""}${!objectVisibleForDevice(object) ? " dimmed" : ""}" draggable="true" data-layer-drag="${object.id}">
            <div class="layer-card-main">
              <input type="text" class="layer-name-input" value="${escapeHtml(object.name)}" data-layer-name-input="${object.id}" />
              <span>${objectLabel(object.kind)} / ${escapeHtml(object.regionId ? object.regionId.split("-").slice(-1)[0] : object.sectionId || "main")} / z-${object.style?.zIndex || 1}</span>
              <button type="button" class="layer-card-select" data-object-select="${object.id}">선택</button>
            </div>
            <div class="layer-card-actions">
              <button type="button" data-object-action="to-front" data-object-id="${object.id}">맨앞</button>
              <button type="button" data-object-action="front" data-object-id="${object.id}">앞</button>
              <button type="button" data-object-action="back" data-object-id="${object.id}">뒤</button>
              <button type="button" data-object-action="to-back" data-object-id="${object.id}">맨뒤</button>
              <button type="button" data-object-action="duplicate" data-object-id="${object.id}">복제</button>
              <button type="button" data-object-action="delete" data-object-id="${object.id}">삭제</button>
            </div>
            ${renderDeviceVisibilityControls(object, "layer")}
          </div>
        `).join("")
        : '<div class="layer-empty">선택한 섹션에 오브젝트가 없습니다.</div>'}
    </div>
  `;
}

function objectBoxStyle(object) {
  const style = object.style || {};
  const mediaUrl = resolveObjectImageSource(object);
  const hasRealMedia = Boolean(mediaUrl && !mediaUrl.startsWith("linear-gradient"));
  const shapeVariant = style.shapeVariant || "rectangle";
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
  const backgroundValue = (object.kind === "image" || object.kind === "icon")
    ? (hasRealMedia ? "transparent" : mediaUrl.startsWith("linear-gradient") ? mediaUrl : style.fill || "transparent")
    : style.fill || "#fff";
  const boxShadowValue = (object.kind === "image" || object.kind === "icon") && hasRealMedia
    ? "none"
    : style.shadow > 0
      ? `0 12px ${style.shadow}px rgba(41,32,25,0.16)`
      : "none";
  const common = `background:${backgroundValue};border:${style.strokeWidth || 0}px solid ${style.stroke || "transparent"};border-radius:${borderRadius};${clipPath}box-shadow:${boxShadowValue};padding:${style.padding || 0}px;overflow:hidden;`;
  return { style, mediaUrl, common };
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

function renderCanvasObject(object, frameOverride = null) {
  const previewObject = resolveObjectForDevice(object);
  if (previewObject?.visible === false) return "";
  const frameScale = frameOverride && previewObject.frame?.w ? Number(frameOverride.w || 0) / Number(previewObject.frame?.w || 1) : 1;
  const scaledPreviewObject = {
    ...previewObject,
    style: scaleObjectStyleForViewport(previewObject.style || {}, frameScale)
  };
  const { style, common } = objectBoxStyle(scaledPreviewObject);
  const mediaUrl = resolveObjectImageSource(previewObject);
  const stageFrame = frameOverride || previewObject.frame || {};
  const styleClass = objectStyleClass(previewObject);
  const mouseReactive = {
    enabled: false,
    mode: "follow-cursor",
    intensity: 0.55,
    lag: 0.14,
    rotate: 10,
    zoneTarget: "",
    ...(previewObject.interactions?.mouseReactive || {})
  };
  const classTokens = [
    "canvas-element",
    isObjectSelected(object.id) ? "selected" : "",
    `object-kind-${previewObject.kind || "frame"}`,
    styleClass ? `object-style-${styleClass}` : ""
  ].filter(Boolean).join(" ");
  let inner = "";
  if (previewObject.kind === "image") {
    const imageMarkup = mediaUrl && !mediaUrl.startsWith("linear-gradient")
      ? `<img class="canvas-image-el" src="${mediaUrl}" alt="${escapeHtml(previewObject.content?.caption || previewObject.name || "uploaded image")}" style="object-fit:${style.fitMode || "cover"};" />`
      : "";
    const overlayMarkup = Number(style.overlay || 0) > 0
      ? `<span class="overlay" style="background:linear-gradient(180deg, transparent, rgba(0,0,0,${style.overlay || 0}))"></span>`
      : "";
    inner = `<div class="canvas-content image" style="${common}${mediaUrl && mediaUrl.startsWith("linear-gradient") ? `background:${mediaUrl};` : "background:transparent;"}">${imageMarkup}${overlayMarkup}</div>`;
  } else if (previewObject.kind === "button") {
    inner = `<div class="canvas-content" style="${common}display:grid;place-items:center;color:${style.textColor || "#f8f2eb"};font-size:${style.fontSize || 16}px;font-weight:${style.fontWeight || 600};font-family:${style.fontFamily || "var(--sans)"};text-align:center;">${escapeHtml(previewObject.content?.text || "Button")}</div>`;
  } else if (previewObject.kind === "menu") {
    inner = `<div class="canvas-content menu" style="${common}display:flex;align-items:center;gap:18px;background:transparent;color:${style.textColor || "#201914"};font-size:${style.fontSize || 13}px;font-weight:${style.fontWeight || 500};font-family:${style.fontFamily || "var(--sans)"};letter-spacing:${style.letterSpacing || 1}px;text-transform:uppercase;">${["New Page", "Gallery", "Diary", "Calendar"].map((label) => `<span>${escapeHtml(label)}</span>`).join("")}</div>`;
  } else if (previewObject.kind === "icon") {
    const imageMarkup = mediaUrl && !mediaUrl.startsWith("linear-gradient")
      ? `<img class="canvas-image-el" src="${mediaUrl}" alt="${escapeHtml(previewObject.content?.caption || previewObject.name || "icon image")}" style="object-fit:${style.fitMode || "cover"};" />`
      : "";
    inner = `<div class="canvas-content icon" style="${common}display:grid;place-items:center;color:${style.textColor || "#f8f2eb"};font-size:${style.fontSize || 22}px;font-weight:${style.fontWeight || 700};font-family:${style.fontFamily || "var(--sans)"};text-align:center;">${imageMarkup || escapeHtml(previewObject.content?.text || "AL")}</div>`;
  } else if (previewObject.kind === "card" || previewObject.kind === "badge" || previewObject.kind === "heading" || previewObject.kind === "text") {
    inner = `<div class="canvas-content ${previewObject.kind === "heading" || previewObject.kind === "text" ? "text" : ""}" style="${common}${previewObject.kind === "heading" || previewObject.kind === "text" ? "background:transparent;" : ""}color:${style.textColor || "#201914"};font-size:${style.fontSize || 16}px;font-weight:${style.fontWeight || 400};font-family:${style.fontFamily || "var(--sans)"};line-height:${style.lineHeight || 1.4};letter-spacing:${style.letterSpacing || 0}px;text-align:${style.textAlign || "left"};white-space:pre-line;">${escapeHtml(previewObject.content?.text || "")}</div>`;
  } else {
    inner = `<div class="canvas-content" style="${common}"></div>`;
  }
  return `
    <div class="${classTokens}" data-object-id="${object.id}" data-style-class="${escapeHtml(styleClass)}" data-component-key="${escapeHtml(objectComponentKey(previewObject))}" data-mouse-reactive-enabled="${mouseReactive.enabled ? "true" : "false"}" data-mouse-mode="${escapeHtml(mouseReactive.mode)}" data-mouse-intensity="${escapeHtml(mouseReactive.intensity)}" data-mouse-lag="${escapeHtml(mouseReactive.lag)}" data-mouse-rotate="${escapeHtml(mouseReactive.rotate)}" data-mouse-zone="${escapeHtml(mouseReactive.zoneTarget || "")}" data-base-rotate="${escapeHtml(stageFrame?.rotation || 0)}" data-base-opacity="${escapeHtml(scaledPreviewObject.style?.opacity ?? 1)}" style="left:${stageFrame?.x || 0}px;top:${stageFrame?.y || 0}px;width:${stageFrame?.w || 160}px;height:${stageFrame?.h || 60}px;transform:rotate(${stageFrame?.rotation || 0}deg);opacity:${scaledPreviewObject.style?.opacity ?? 1};z-index:${scaledPreviewObject.style?.zIndex || 1};">
      <div class="canvas-box">${inner}</div>
      <span class="rotate-handle" data-object-handle="rotate"></span>
      <span class="resize-handle br" data-object-handle="resize"></span>
    </div>
  `;
}

function renderObjectPopover(layout) {
  const object = currentObject();
  if (!object || normalizeSelectedObjectIds(selectedObjectIds).length !== 1) return "";
  const frame = objectStageFrame(object, layout);
  const preview = resolveObjectForDevice(object);
  const objectFrame = objectFrameForDevice(object);
  const style = preview.style || object.style || {};
  const styleClass = objectStyleClass(object);
  const componentKey = objectComponentKey(object);
  const popoverWidth = 304;
  const gap = 78;
  const compactPopover = previewDevice === "mobile" || window.innerWidth <= 1100;
  const preferredRight = (frame.x || 0) + (frame.w || 160) + gap;
  const preferredLeft = (frame.x || 0) - popoverWidth - gap;
  const maxLeft = (layout.viewportWidth || layout.canvas.width || 1440) - popoverWidth - 12;
  const left = preferredRight <= maxLeft
    ? preferredRight
    : Math.max(12, preferredLeft);
  const top = Math.max(12, frame.y || 0);
  return `
    <form class="object-popover${compactPopover ? " is-compact" : ""}" data-object-popover style="${compactPopover ? "" : `left:${left}px;top:${top}px;`}">
      <div class="object-popover-head">
        <div class="object-popover-copy">
          <strong>${escapeHtml(object.name)}</strong>
          <span>${objectLabel(object.kind)}</span>
        </div>
        <div class="object-popover-actions">
          <button type="button" data-popover-object-action="to-front" data-object-id="${object.id}">맨앞</button>
          <button type="button" data-popover-object-action="front" data-object-id="${object.id}">앞</button>
          <button type="button" data-popover-object-action="back" data-object-id="${object.id}">뒤</button>
          <button type="button" data-popover-object-action="to-back" data-object-id="${object.id}">맨뒤</button>
          <button type="button" data-popover-object-align="left" data-object-id="${object.id}">좌측</button>
          <button type="button" data-popover-object-align="center" data-object-id="${object.id}">가운데</button>
          <button type="button" data-popover-object-align="right" data-object-id="${object.id}">우측</button>
          <button type="button" data-popover-object-action="duplicate" data-object-id="${object.id}">복제</button>
          <button type="button" class="danger" data-popover-object-action="delete" data-object-id="${object.id}">삭제</button>
        </div>
      </div>
      <div class="object-popover-visibility">
        <span>기기별 존재 여부</span>
        ${renderDeviceVisibilityControls(object, "popover")}
      </div>
      ${(object.kind === "image" || object.kind === "icon") ? `<label><span>${object.kind === "icon" ? "아이콘 이미지" : "이미지 업로드"}</span><input type="file" accept="image/*" data-object-upload="${object.id}" /></label>` : ""}
      <label><span>라벨</span><input type="text" name="object.content.text" value="${escapeHtml(object.content?.text || "")}" /></label>
      <div class="field-row compact">
        <label><span>폰트 크기</span><input type="number" name="object.style.fontSize" value="${formatEditorNumber(style.fontSize, 16)}" /></label>
        <label><span>투명도</span><input type="number" step="0.1" min="0" max="1" name="object.style.opacity" value="${formatEditorNumber(style.opacity ?? 1, 1)}" /></label>
      </div>
      <div class="field-row compact">
        <label><span>채우기</span><div class="color-field-control"><input type="color" name="object.style.fill" value="${style.fill && style.fill.startsWith("#") ? style.fill : "#f5ecdf"}" /><button type="button" data-clear-object-style="fill" data-object-id="${object.id}">없음</button></div></label>
        <label><span>텍스트</span><div class="color-field-control"><input type="color" name="object.style.textColor" value="${style.textColor && style.textColor.startsWith("#") ? style.textColor : "#201914"}" /><button type="button" data-clear-object-style="textColor" data-object-id="${object.id}">없음</button></div></label>
      </div>
      <label><span>모양</span><select name="object.style.shapeVariant"><option value="rectangle" ${(style.shapeVariant || "rectangle") === "rectangle" ? "selected" : ""}>사각형</option><option value="circle" ${style.shapeVariant === "circle" ? "selected" : ""}>원형</option><option value="triangle" ${style.shapeVariant === "triangle" ? "selected" : ""}>삼각형</option><option value="star" ${style.shapeVariant === "star" ? "selected" : ""}>별</option><option value="line" ${style.shapeVariant === "line" ? "selected" : ""}>라인</option></select></label>
      <label><span>스타일 클래스</span><select name="object.styleClass">${styleClassOptions(object.kind).map((option) => `<option value="${option.value}" ${styleClass === option.value ? "selected" : ""}>${option.label}</option>`).join("")}</select></label>
      <label><span>컴포넌트 키</span><input type="text" name="object.componentKey" value="${escapeHtml(componentKey)}" placeholder="hero-card / nav-link" /></label>
      <button type="button" class="popover-wide-action" data-apply-component-key="${object.id}" ${componentKey ? "" : "disabled"}>같은 컴포넌트 전체 적용</button>
      <label><span>폰트 패밀리</span><select name="object.style.fontFamily">${renderFontFamilyOptions(style.fontFamily || "var(--sans)")}</select></label>
      <label><span>폰트 두께</span><select name="object.style.fontWeight">${renderFontWeightOptions(style.fontWeight ?? 400)}</select></label>
      ${renderMouseReactiveControls(object, true)}
      <div class="field-row compact">
        <label><span>라운드</span><input type="number" name="object.style.radius" value="${formatEditorNumber(style.radius, 0)}" /></label>
        <label><span>쉐도우</span><input type="number" name="object.style.shadow" value="${formatEditorNumber(style.shadow, 0)}" /></label>
      </div>
      <div class="field-row compact">
        <label><span>X</span><input type="number" name="object.frame.x" value="${formatEditorNumber(objectFrame.x, 0)}" /></label>
        <label><span>Y</span><input type="number" name="object.frame.y" value="${formatEditorNumber(objectFrame.y, 0)}" /></label>
      </div>
      <div class="field-row compact">
        <label><span>회전</span><input type="number" name="object.frame.rotation" value="${formatEditorNumber(objectFrame.rotation, 0)}" /></label>
        <label><span>Z</span><input type="number" name="object.style.zIndex" value="${formatEditorNumber(style.zIndex, 1)}" /></label>
      </div>
      <div class="field-row compact">
        <label><span>X</span><input type="number" step="0.01" name="object.frame.x" value="${formatEditorNumber(objectFrame.x, 0)}" /></label>
        <label><span>Y</span><input type="number" step="0.01" name="object.frame.y" value="${formatEditorNumber(objectFrame.y, 0)}" /></label>
      </div>
      <div class="field-row compact">
        <label><span>W</span><input type="number" step="0.01" name="object.frame.w" value="${formatEditorNumber(objectFrame.w, 160)}" /></label>
        <label><span>H</span><input type="number" step="0.01" name="object.frame.h" value="${formatEditorNumber(objectFrame.h, 60)}" /></label>
      </div>
    </form>
  `;
}

function renderFlowObjectRow(object, index, total) {
  return `
    <div class="flow-object-row${object.id === selection.objectId ? " active" : ""}" data-object-select="${object.id}">
      <div class="flow-object-copy">
        <strong>${escapeHtml(object.name)}</strong>
        <span>${objectLabel(object.kind)}</span>
      </div>
      <div class="flow-object-actions">
        <button type="button" data-flow-object-action="up" data-object-id="${object.id}" ${index === 0 ? "disabled" : ""}>위</button>
        <button type="button" data-flow-object-action="down" data-object-id="${object.id}" ${index === total - 1 ? "disabled" : ""}>아래</button>
      </div>
    </div>
  `;
}

function renderGalleryEditor(section) {
  return `
    <div class="gallery-slot-editor">
      ${gallerySlotsForSection(section.id)
        .map((slot) => {
          const slotSource = slot.mediaUrl || (slot.assetId ? assetById(slot.assetId)?.url || "" : "");
          return `
          <div class="gallery-slot-card">
            <strong>슬롯 ${slot.order + 1}</strong>
            <div class="gallery-slot-live" style="height:${slot.height || 260}px;">
              ${slotSource
                ? `<div class="gallery-builder-media" style="${galleryMediaStyle(slot)}"></div>`
                : '<div class="gallery-slot-placeholder">미리보기 없음</div>'}
            </div>
            <div class="field-row">
              <label><span>X</span><input type="number" value="${slot.x || 0}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="x" /></label>
              <label><span>Y</span><input type="number" value="${slot.y || 0}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="y" /></label>
            </div>
            <div class="field-row">
              <label><span>너비</span><input type="number" value="${slot.width || 240}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="width" /></label>
              <label><span>높이</span><input type="number" value="${slot.height || 260}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="height" /></label>
            </div>
            <label><span>제목</span><input type="text" value="${escapeHtml(slot.title || "")}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="title" /></label>
            <label><span>날짜</span><input type="text" value="${escapeHtml(slot.date || "")}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="date" /></label>
            <label><span>이미지 교체</span><input type="file" accept="image/*" data-gallery-slot-upload="${slot.id}" /></label>
            <div class="field-row">
              <label><span>크롭 X</span><input type="range" min="0" max="100" value="${slot.cropX || 50}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="cropX" /></label>
              <label><span>크롭 Y</span><input type="range" min="0" max="100" value="${slot.cropY || 50}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="cropY" /></label>
            </div>
            <label><span>확대</span><input type="range" min="100" max="220" value="${slot.cropScale || 100}" data-gallery-slot-id="${slot.id}" data-gallery-slot-field="cropScale" /></label>
          </div>
        `;
        })
        .join("")}
    </div>
  `;
}

function renderInspector() {
  const page = currentPage();
  const section = currentSection();
  const object = currentObject();

  if (selection.level === "site") {
    emptyState.hidden = true;
    inspector.hidden = false;
    inspector.innerHTML = `
      <div class="inspector-title-card"><strong>사이트 스타일</strong><span>전역 헤더 / 푸터 / 배경</span></div>
      <label><span>브랜드</span><input type="text" name="site.brand" value="${escapeHtml(state.site.brand)}" /></label>
      <label><span>태그라인</span><input type="text" name="site.tagline" value="${escapeHtml(state.site.tagline)}" /></label>
      <label><span>배경색</span><input type="color" name="site.theme.bg" value="${state.site.theme?.bg || "#f6f0e7"}" /></label>
      <label><span>표면색</span><input type="color" name="site.theme.surface" value="${state.site.theme?.surface || "#fffaf4"}" /></label>
      <label><span>텍스트색</span><input type="color" name="site.theme.ink" value="${state.site.theme?.ink || "#201914"}" /></label>
    `;
    return;
  }

  if (selection.level === "page" && page) {
    emptyState.hidden = true;
    inspector.hidden = false;
    inspector.innerHTML = `
      <div class="inspector-title-card"><strong>페이지 설정</strong><span>${escapeHtml(page.title)}</span></div>
      <label><span>페이지 이름</span><input type="text" name="page.title" value="${escapeHtml(page.title)}" /></label>
      <label><span>슬러그</span><input type="text" name="page.slug" value="${escapeHtml(page.slug)}" /></label>
      <label><span>상태</span><select name="page.status"><option value="draft" ${page.status === "draft" ? "selected" : ""}>draft</option><option value="published" ${page.status === "published" ? "selected" : ""}>published</option></select></label>
      <label><span>메뉴 노출</span><input type="checkbox" name="page.showInNav" ${page.showInNav ? "checked" : ""} /></label>
      <label><span>배경 모드</span><select name="page.background.mode"><option value="inherit" ${page.background?.mode === "inherit" ? "selected" : ""}>inherit</option><option value="color" ${page.background?.mode === "color" ? "selected" : ""}>color</option><option value="image" ${page.background?.mode === "image" ? "selected" : ""}>image</option></select></label>
      <label><span>배경색</span><input type="color" name="page.background.color" value="${page.background?.color || state.site.theme?.bg || "#f6f0e7"}" /></label>
      <label><span>배경 이미지</span><input type="file" accept="image/*" data-page-background-upload="${page.id}" /></label>
      <div class="field-row">
        <label><span>배경 크기</span><select name="page.background.size"><option value="cover" ${(page.background?.size || page.canvas?.background?.size || "cover") === "cover" ? "selected" : ""}>cover</option><option value="contain" ${(page.background?.size || page.canvas?.background?.size || "cover") === "contain" ? "selected" : ""}>contain</option><option value="auto" ${(page.background?.size || page.canvas?.background?.size || "cover") === "auto" ? "selected" : ""}>auto</option><option value="100% 100%" ${(page.background?.size || page.canvas?.background?.size || "cover") === "100% 100%" ? "selected" : ""}>stretch</option></select></label>
        <label><span>배경 위치</span><select name="page.background.position"><option value="center center" ${(page.background?.position || page.canvas?.background?.position || "center center") === "center center" ? "selected" : ""}>center</option><option value="top center" ${(page.background?.position || page.canvas?.background?.position || "center center") === "top center" ? "selected" : ""}>top</option><option value="bottom center" ${(page.background?.position || page.canvas?.background?.position || "center center") === "bottom center" ? "selected" : ""}>bottom</option><option value="center left" ${(page.background?.position || page.canvas?.background?.position || "center center") === "center left" ? "selected" : ""}>left</option><option value="center right" ${(page.background?.position || page.canvas?.background?.position || "center center") === "center right" ? "selected" : ""}>right</option></select></label>
      </div>
      <label><span>배경 반복</span><select name="page.background.repeat"><option value="no-repeat" ${(page.background?.repeat || page.canvas?.background?.repeat || "no-repeat") === "no-repeat" ? "selected" : ""}>no-repeat</option><option value="repeat" ${(page.background?.repeat || page.canvas?.background?.repeat || "no-repeat") === "repeat" ? "selected" : ""}>repeat</option><option value="repeat-x" ${(page.background?.repeat || page.canvas?.background?.repeat || "no-repeat") === "repeat-x" ? "selected" : ""}>repeat-x</option><option value="repeat-y" ${(page.background?.repeat || page.canvas?.background?.repeat || "no-repeat") === "repeat-y" ? "selected" : ""}>repeat-y</option></select></label>
      <div class="field-row">
        <label><span>Canvas Width</span><input type="number" name="page.canvas.width" value="${page.canvas?.width || 1440}" /></label>
        <label><span>Canvas Height</span><input type="number" name="page.canvas.minHeight" value="${page.canvas?.minHeight || 1600}" /></label>
      </div>
      <label><span>SEO 제목</span><input type="text" name="page.seo.title" value="${escapeHtml(page.seo?.title || "")}" /></label>
      <label><span>SEO 설명</span><textarea name="page.seo.description" rows="3">${escapeHtml(page.seo?.description || "")}</textarea></label>
      <label><span>헤더 오버라이드</span><input type="checkbox" name="page.headerOverride.enabled" ${page.headerOverride?.enabled ? "checked" : ""} /></label>
      <label><span>페이지 헤더 표시</span><input type="checkbox" name="page.headerOverride.visible" ${page.headerOverride?.visible !== false ? "checked" : ""} /></label>
      <label><span>페이지 헤더 투명</span><input type="checkbox" name="page.headerOverride.transparent" ${page.headerOverride?.transparent ? "checked" : ""} /></label>
      <label><span>푸터 오버라이드</span><input type="checkbox" name="page.footerOverride.enabled" ${page.footerOverride?.enabled ? "checked" : ""} /></label>
      <label><span>페이지 푸터 표시</span><input type="checkbox" name="page.footerOverride.visible" ${page.footerOverride?.visible !== false ? "checked" : ""} /></label>
    `;
    return;
  }

  if (selection.level === "section" && section) {
    emptyState.hidden = true;
    inspector.hidden = false;
    inspector.innerHTML = `
      <div class="inspector-title-card"><strong>섹션 설정</strong><span>${escapeHtml(section.name)}</span></div>
      <label><span>섹션 이름</span><input type="text" name="section.name" value="${escapeHtml(section.name)}" /></label>
      <label><span>섹션 구분</span><select name="section.regionKind"><option value="header" ${sectionRegionKind(section) === "header" ? "selected" : ""}>header</option><option value="main" ${sectionRegionKind(section) === "main" ? "selected" : ""}>main</option><option value="footer" ${sectionRegionKind(section) === "footer" ? "selected" : ""}>footer</option></select></label>
      <label><span>공개 여부</span><input type="checkbox" name="section.visible" ${section.visible !== false ? "checked" : ""} /></label>
      <label><span>최소 높이</span><input type="number" name="section.minHeight" value="${section.minHeight || 320}" /></label>
      <label><span>배경색</span><input type="color" name="section.tone" value="${section.tone || "#fbf6ef"}" /></label>
      <label><span>제목</span><input type="text" name="section.title" value="${escapeHtml(section.title || "")}" /></label>
      <label><span>설명</span><textarea name="section.text" rows="4">${escapeHtml(section.text || "")}</textarea></label>
      <div class="quick-action-buttons">
        <button type="button" class="danger" data-delete-current-section="${section.id}" ${page?.sectionOrder?.length === 1 ? "disabled" : ""}>섹션 삭제</button>
      </div>
      ${section.legacyType === "gallery" ? renderGalleryEditor(section) : ""}
    `;
    return;
  }

  if (selection.level === "object" && object) {
    const objectFrame = objectFrameForDevice(object);
    const tablet = object.responsive?.tablet || {};
    const mobile = object.responsive?.mobile || {};
    const uploadedOverride = objectUploadOverride(object.id);
    const styleClass = objectStyleClass(object);
    const componentKey = objectComponentKey(object);
    emptyState.hidden = true;
    inspector.hidden = false;
    inspector.innerHTML = `
      <div class="inspector-title-card"><strong>스타일 패널</strong><span>${escapeHtml(object.name)}</span></div>
      <label><span>이름</span><input type="text" name="object.name" value="${escapeHtml(object.name)}" /></label>
      <label><span>스타일 클래스</span><select name="object.styleClass">${styleClassOptions(object.kind).map((option) => `<option value="${option.value}" ${styleClass === option.value ? "selected" : ""}>${option.label}</option>`).join("")}</select></label>
      <label><span>컴포넌트 키</span><input type="text" name="object.componentKey" value="${escapeHtml(componentKey)}" placeholder="hero-card / nav-link" /></label>
      <div class="quick-action-buttons">
        <button type="button" data-apply-component-key="${object.id}" ${componentKey ? "" : "disabled"}>같은 컴포넌트 전체 적용</button>
      </div>
      <div class="inspector-subsection">
        <strong>기기별 존재 여부</strong>
        ${renderDeviceVisibilityControls(object, "inspector")}
      </div>
      <div class="field-row">
        <label><span>X</span><input type="number" name="object.frame.x" value="${formatEditorNumber(objectFrame.x, 0)}" /></label>
        <label><span>Y</span><input type="number" name="object.frame.y" value="${formatEditorNumber(objectFrame.y, 0)}" /></label>
      </div>
      <div class="field-row">
        <label><span>너비</span><input type="number" name="object.frame.w" value="${formatEditorNumber(objectFrame.w, 160)}" /></label>
        <label><span>높이</span><input type="number" name="object.frame.h" value="${formatEditorNumber(objectFrame.h, 60)}" /></label>
      </div>
      <div class="field-row">
        <label><span>회전</span><input type="number" name="object.frame.rotation" value="${formatEditorNumber(objectFrame.rotation, 0)}" /></label>
        <label><span>Z</span><input type="number" name="object.style.zIndex" value="${formatEditorNumber(object.style?.zIndex, 1)}" /></label>
      </div>
      <div class="field-row">
        <label><span>채우기</span><div class="color-field-control"><input type="color" name="object.style.fill" value="${object.style?.fill && object.style.fill.startsWith("#") ? object.style.fill : "#f5ecdf"}" /><button type="button" data-clear-object-style="fill" data-object-id="${object.id}">없음</button></div></label>
        <label><span>텍스트색</span><div class="color-field-control"><input type="color" name="object.style.textColor" value="${object.style?.textColor && object.style.textColor.startsWith("#") ? object.style.textColor : "#201914"}" /><button type="button" data-clear-object-style="textColor" data-object-id="${object.id}">없음</button></div></label>
      </div>
      <label><span>모양</span><select name="object.style.shapeVariant"><option value="rectangle" ${(object.style?.shapeVariant || "rectangle") === "rectangle" ? "selected" : ""}>사각형</option><option value="circle" ${object.style?.shapeVariant === "circle" ? "selected" : ""}>원형</option><option value="triangle" ${object.style?.shapeVariant === "triangle" ? "selected" : ""}>삼각형</option><option value="star" ${object.style?.shapeVariant === "star" ? "selected" : ""}>별</option><option value="line" ${object.style?.shapeVariant === "line" ? "selected" : ""}>라인</option></select></label>
      <label><span>폰트 패밀리</span><select name="object.style.fontFamily">${renderFontFamilyOptions(object.style?.fontFamily || "var(--sans)")}</select></label>
      <label><span>폰트 두께</span><select name="object.style.fontWeight">${renderFontWeightOptions(object.style?.fontWeight ?? 400)}</select></label>
      <div class="field-row">
        <label><span>선색</span><input type="color" name="object.style.stroke" value="${object.style?.stroke && object.style.stroke.startsWith("#") ? object.style.stroke : "#d8c2ac"}" /></label>
        <label><span>선두께</span><input type="number" name="object.style.strokeWidth" value="${formatEditorNumber(object.style?.strokeWidth, 0)}" /></label>
      </div>
      <div class="field-row">
        <label><span>라운드</span><input type="number" name="object.style.radius" value="${formatEditorNumber(object.style?.radius, 0)}" /></label>
        <label><span>그림자</span><input type="number" name="object.style.shadow" value="${formatEditorNumber(object.style?.shadow, 0)}" /></label>
      </div>
      <div class="field-row">
        <label><span>폰트 크기</span><input type="number" name="object.style.fontSize" value="${formatEditorNumber(object.style?.fontSize, 16)}" /></label>
        <label><span>투명도</span><input type="number" step="0.1" min="0" max="1" name="object.style.opacity" value="${formatEditorNumber(object.style?.opacity ?? 1, 1)}" /></label>
      </div>
      <label><span>정렬</span><select name="object.style.textAlign"><option value="left" ${object.style?.textAlign === "left" ? "selected" : ""}>left</option><option value="center" ${object.style?.textAlign === "center" ? "selected" : ""}>center</option><option value="right" ${object.style?.textAlign === "right" ? "selected" : ""}>right</option></select></label>
      <label><span>텍스트/레이블</span><textarea name="object.content.text" rows="4">${escapeHtml(object.content?.text || "")}</textarea></label>
      <label><span>캡션</span><input type="text" name="object.content.caption" value="${escapeHtml(object.content?.caption || "")}" /></label>
      <label><span>링크</span><input type="text" name="object.content.link" value="${escapeHtml(object.content?.link || "")}" /></label>
      ${object.kind === "image" || object.kind === "icon" ? `<label><span>이미지 맞춤</span><select name="object.style.fitMode"><option value="cover" ${object.style?.fitMode === "cover" ? "selected" : ""}>cover</option><option value="contain" ${object.style?.fitMode === "contain" ? "selected" : ""}>contain</option></select></label><label><span>${object.kind === "icon" ? "아이콘 이미지" : "이미지 교체"}</span><input type="file" accept="image/*" data-object-upload="${object.id}" /></label>` : ""}
      ${(object.kind === "image" || object.kind === "icon") ? `
        <div class="inspector-subsection">
          <strong>사용자 업로드 상태</strong>
          ${uploadedOverride
            ? `<div class="asset-library-card compact">
                <div class="asset-library-thumb" style="background-image:url(${uploadedOverride.mediaUrl});background-size:cover;background-position:center;"></div>
                <div class="asset-library-copy">
                  <span>사용자 업로드 이미지가 현재 표시되고 있습니다.</span>
                  <div class="quick-action-buttons">
                    <button type="button" class="danger" data-object-upload-clear="${object.id}">사용자 업로드 제거</button>
                  </div>
                </div>
              </div>`
            : '<div class="layer-empty light">아직 사용자 업로드 오버라이드는 없습니다.</div>'}
        </div>
      ` : ""}
      <div class="inspector-subsection">
        <strong>효과</strong>
        <label><span>모션 프리셋</span><select name="object.motion.preset">${renderMotionPresetOptions(object.motion?.preset)}</select></label>
        <div class="field-row">
          <label><span>트리거</span><select name="object.motion.trigger"><option value="load" ${object.motion?.trigger === "load" ? "selected" : ""}>load</option><option value="scroll" ${object.motion?.trigger === "scroll" ? "selected" : ""}>scroll</option><option value="hover" ${object.motion?.trigger === "hover" ? "selected" : ""}>hover</option></select></label>
          <label><span>Loop</span><input type="checkbox" name="object.motion.loop" ${object.motion?.loop ? "checked" : ""} /></label>
        </div>
        <div class="field-row">
          <label><span>Duration</span><input type="number" name="object.motion.duration" value="${object.motion?.duration || 400}" /></label>
          <label><span>Delay</span><input type="number" name="object.motion.delay" value="${object.motion?.delay || 0}" /></label>
        </div>
        <label><span>Easing</span><input type="text" name="object.motion.easing" value="${escapeHtml(object.motion?.easing || "ease-out")}" /></label>
        <div class="field-row">
          <label><span>강도</span><input type="number" step="0.1" min="0.2" max="3" name="object.motion.intensity" value="${formatEditorNumber(object.motion?.intensity, 1)}" /></label>
          <label><span>반복</span><input type="number" min="1" name="object.motion.repeatCount" value="${formatEditorNumber(object.motion?.repeatCount, 1)}" /></label>
        </div>
        <div class="field-row">
          <label><span>거리</span><input type="number" name="object.motion.distance" value="${formatEditorNumber(object.motion?.distance, 24)}" /></label>
          <label><span>회전량</span><input type="number" name="object.motion.rotate" value="${formatEditorNumber(object.motion?.rotate, 8)}" /></label>
        </div>
        <div class="field-row">
          <label><span>스케일</span><input type="number" step="0.01" min="0.5" max="2" name="object.motion.scale" value="${formatEditorNumber(object.motion?.scale, 0.94)}" /></label>
          <label><span>스크롤 임계치</span><input type="number" step="0.05" min="0" max="1" name="object.motion.threshold" value="${formatEditorNumber(object.motion?.threshold ?? 0.2, 0.2)}" /></label>
        </div>
        <label><span>한 번만 실행</span><input type="checkbox" name="object.motion.once" ${object.motion?.once !== false ? "checked" : ""} /></label>
      </div>
      <div class="inspector-subsection">
        <strong>인터랙션</strong>
        <label><span>클릭 동작</span><select name="object.interactions.clickAction"><option value="none" ${object.interactions?.clickAction === "none" ? "selected" : ""}>none</option><option value="link" ${object.interactions?.clickAction === "link" ? "selected" : ""}>link</option><option value="upload-image" ${object.interactions?.clickAction === "upload-image" ? "selected" : ""}>upload-image</option><option value="scroll-top" ${object.interactions?.clickAction === "scroll-top" ? "selected" : ""}>scroll-top</option></select></label>
        <label><span>클릭 대상</span><input type="text" name="object.interactions.clickTarget" value="${escapeHtml(object.interactions?.clickTarget || "")}" placeholder="./page.html?slug=..." /></label>
        <label><span>호버 효과</span><select name="object.interactions.hoverEffect"><option value="none" ${object.interactions?.hoverEffect === "none" ? "selected" : ""}>none</option><option value="lift" ${object.interactions?.hoverEffect === "lift" ? "selected" : ""}>lift</option><option value="zoom" ${object.interactions?.hoverEffect === "zoom" ? "selected" : ""}>zoom</option><option value="glow" ${object.interactions?.hoverEffect === "glow" ? "selected" : ""}>glow</option><option value="rotate" ${object.interactions?.hoverEffect === "rotate" ? "selected" : ""}>rotate</option><option value="tilt" ${object.interactions?.hoverEffect === "tilt" ? "selected" : ""}>tilt</option><option value="grayscale" ${object.interactions?.hoverEffect === "grayscale" ? "selected" : ""}>grayscale</option></select></label>
      </div>
      ${renderMouseReactiveControls(object)}
      <div class="inspector-subsection">
        <strong>반응형 오버라이드</strong>
        <div class="responsive-grid">
          <div class="responsive-card">
            <span>Tablet</span>
            <div class="field-row">
              <label><span>X</span><input type="number" name="object.responsive.tablet.frame.x" value="${tablet.frame?.x ?? ""}" /></label>
              <label><span>Y</span><input type="number" name="object.responsive.tablet.frame.y" value="${tablet.frame?.y ?? ""}" /></label>
            </div>
            <div class="field-row">
              <label><span>W</span><input type="number" name="object.responsive.tablet.frame.w" value="${tablet.frame?.w ?? ""}" /></label>
              <label><span>H</span><input type="number" name="object.responsive.tablet.frame.h" value="${tablet.frame?.h ?? ""}" /></label>
            </div>
          </div>
          <div class="responsive-card">
            <span>Mobile</span>
            <div class="field-row">
              <label><span>X</span><input type="number" name="object.responsive.mobile.frame.x" value="${mobile.frame?.x ?? ""}" /></label>
              <label><span>Y</span><input type="number" name="object.responsive.mobile.frame.y" value="${mobile.frame?.y ?? ""}" /></label>
            </div>
            <div class="field-row">
              <label><span>W</span><input type="number" name="object.responsive.mobile.frame.w" value="${mobile.frame?.w ?? ""}" /></label>
              <label><span>H</span><input type="number" name="object.responsive.mobile.frame.h" value="${mobile.frame?.h ?? ""}" /></label>
            </div>
          </div>
        </div>
      </div>
    `;
    return;
  }

  emptyState.hidden = false;
  inspector.hidden = true;
}

function renderCanvasEditor(section) {
  return `
    <div class="stage-edit-surface canvas-wrap admin-canvas-wrap" style="min-height:${section.minHeight || 320}px;background:${section.tone || "#fbf6ef"};">
      <div class="canvas-grid visible"></div>
      <div class="editor-canvas" data-canvas="${section.id}">
        ${objectsForSection(section.id).map(renderCanvasObject).join("")}
      </div>
    </div>
  `;
}

function renderPageStage() {
  const page = currentPage();
  if (!page) {
    pageStage.innerHTML = "";
    return;
  }
  const layout = buildPageStageLayout(page);
  const activeSection = currentSection();
  const activeRegionKind = activeSection ? sectionRegionKind(activeSection) : "main";
  const activeRegion =
    activeRegionKind === "header"
      ? layout.headerRegion
      : activeRegionKind === "footer"
        ? layout.footerRegion
        : layout.mainRegion;
  const pageObjectMarkup = pageObjects(page.id)
    .map((object) => renderCanvasObject(object, objectStageFrame(object, layout)))
    .join("");
  const objectPopoverMarkup = renderObjectPopover(layout);
  const topRulerTicks = rulerTicks(layout.canvas.width, layout.scale);
  const leftRulerTicks = rulerTicks(layout.totalHeight, layout.scale);

  pageStage.innerHTML = `
    <div class="page-stage-shell device-${previewDevice}">
      <div class="page-stage-header">
        <div>
          <span class="panel-label">Phase A Canvas</span>
          <h3>${escapeHtml(page.title)}</h3>
        </div>
        <div class="page-stage-meta">
          <span>${page.status || "draft"}</span>
          <span>canvas: ${layout.canvas.width} x ${layout.totalHeight}</span>
          <span>regions: ${layout.regions.length}</span>
          <span>published: ${state.meta?.lastPublishedAt ? "yes" : "no"}</span>
          <span>device: ${previewDevice}</span>
        </div>
      </div>
      <div class="page-stage-body">
        <div class="page-canvas-toolbar">
          <button type="button" data-stage-object-add="heading" data-region-id="${activeRegion.id}">헤딩</button>
          <button type="button" data-stage-object-add="text" data-region-id="${activeRegion.id}">본문</button>
          <button type="button" data-stage-object-add="button" data-region-id="${activeRegion.id}">버튼</button>
          <button type="button" data-stage-object-add="menu" data-region-id="${activeRegion.id}">메뉴</button>
          <button type="button" data-stage-object-add="icon" data-region-id="${activeRegion.id}">아이콘</button>
          <button type="button" data-stage-object-add="card" data-region-id="${activeRegion.id}">카드</button>
          <button type="button" data-stage-object-add="container" data-region-id="${activeRegion.id}">컨테이너</button>
          <button type="button" data-stage-object-add="image" data-region-id="${activeRegion.id}">이미지</button>
          <span class="stage-device-badge">${previewDevice} / ${Math.round(layout.siteViewportWidth)}px</span>
        </div>
        <div class="page-canvas-stage" style="width:${layout.viewportWidth + 28}px;min-width:${layout.viewportWidth + 28}px;min-height:${layout.viewportHeight + 28}px;${backgroundLayerStyle(layout.canvas.background || page.background, state.site.theme?.bg || "#f6f0e7")}">
          <div class="canvas-ruler-corner" aria-hidden="true"></div>
          <div class="canvas-ruler top" aria-hidden="true">
            ${topRulerTicks.map((tick) => `<span class="ruler-tick${tick.major ? " major" : ""}" style="left:${tick.offset}px;"><i></i>${tick.major ? `<b>${tick.value}</b>` : ""}</span>`).join("")}
          </div>
          <div class="canvas-ruler left" aria-hidden="true">
            ${leftRulerTicks.map((tick) => `<span class="ruler-tick${tick.major ? " major" : ""}" style="top:${tick.offset}px;"><i></i>${tick.major ? `<b>${tick.value}</b>` : ""}</span>`).join("")}
          </div>
          <div class="canvas-grid visible"></div>
          ${layout.regions.map((region) => `
            <button type="button" class="page-region-block${activeRegion.id === region.id ? " active" : ""}" data-region-select="${region.id}" aria-label="${escapeHtml(region.kind)} 영역 선택" style="left:${28 + (region.frame.x * layout.scale)}px;top:${28 + (region.frame.y * layout.scale)}px;width:${region.frame.w * layout.scale}px;height:${region.frame.h * layout.scale}px;"></button>
          `).join("")}
          <div class="editor-canvas page-canvas-objects" data-page-canvas="${page.id}">
            ${pageObjectMarkup}
            <div class="page-selection-marquee" data-selection-marquee hidden></div>
          </div>
          ${objectPopoverMarkup}
        </div>
      </div>
    </div>
  `;
  activateAdminMouseReactive(layout);
}

function activateAdminMouseReactive(layout) {
  if (adminMouseReactiveController) adminMouseReactiveController.abort();
  const canvasRoot = pageStage.querySelector(".page-canvas-stage");
  if (!canvasRoot) return;
  const nodes = Array.from(pageStage.querySelectorAll("[data-mouse-reactive-enabled='true']"));
  const prefersCoarse = window.matchMedia("(pointer: coarse)").matches || previewDevice === "mobile";
  if (!nodes.length) return;
  const controller = new AbortController();
  const signal = controller.signal;
  adminMouseReactiveController = controller;
  const stateMap = new Map();
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const resetNode = (node) => {
    const baseRotate = Number(node.dataset.baseRotate || 0);
    const baseOpacity = Number(node.dataset.baseOpacity || 1);
    node.style.transform = `translate3d(0px, 0px, 0px) rotate(${baseRotate}deg)`;
    node.style.opacity = String(baseOpacity);
  };
  nodes.forEach((node) => {
    stateMap.set(node, { currentX: 0, currentY: 0, targetX: 0, targetY: 0, currentRotate: 0, targetRotate: 0, reveal: 0, targetReveal: 0 });
    if (prefersCoarse) resetNode(node);
  });
  if (prefersCoarse) return;
  let rootRect = canvasRoot.getBoundingClientRect();
  const refreshRect = () => {
    rootRect = canvasRoot.getBoundingClientRect();
  };
  window.addEventListener("resize", refreshRect, { signal });
  const resolveZone = (node) => {
    const zoneTarget = node.dataset.mouseZone || "";
    if (!zoneTarget) return canvasRoot;
    return pageStage.querySelector(`[data-component-key="${escapeSelectorValue(zoneTarget)}"]`) || pageStage.querySelector(`[data-style-class="${escapeSelectorValue(zoneTarget)}"]`) || pageStage.querySelector(`[data-object-id="${escapeSelectorValue(zoneTarget)}"]`) || canvasRoot;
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
  signal.addEventListener("abort", () => cancelAnimationFrame(rafId));
  pageStage.addEventListener("pointermove", (event) => {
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
      const sourceRect = mode === "zone-reactive" ? zoneRect : rootRect;
      const intensity = Number(node.dataset.mouseIntensity || 0.55);
      const rotate = Number(node.dataset.mouseRotate || 10);
      const dx = clamp((event.clientX - centerX) / Math.max(240, sourceRect.width || 1), -1, 1);
      const dy = clamp((event.clientY - centerY) / Math.max(240, sourceRect.height || 1), -1, 1);
      if (mode === "hover-reveal") {
        const hovering = event.target.closest(`[data-object-id="${escapeSelectorValue(node.dataset.objectId || "")}"]`);
        meta.targetReveal = hovering ? 1 : 0;
        meta.targetX = dx * intensity * 18;
        meta.targetY = dy * intensity * 18;
        meta.targetRotate = dx * rotate * 0.35;
        return;
      }
      meta.targetReveal = 1;
      meta.targetX = dx * intensity * 68;
      meta.targetY = dy * intensity * 52;
      meta.targetRotate = dx * rotate;
    });
  }, { signal });
  pageStage.addEventListener("pointerleave", () => {
    nodes.forEach((node) => {
      const meta = stateMap.get(node);
      if (!meta) return;
      meta.targetX = 0;
      meta.targetY = 0;
      meta.targetRotate = 0;
      meta.targetReveal = node.dataset.mouseMode === "hover-reveal" ? 0 : 1;
    });
  }, { signal });
}

function renderContext() {
  const page = currentPage();
  const region = currentRegion();
  const section = currentSection();
  const object = currentObject();
  const parts = [
    `모드: ${selection.level}`,
    page ? `페이지: ${page.title}` : "",
    region ? `리전: ${region.kind}` : "",
    section ? `섹션: ${section.name}` : "",
    object ? `오브젝트: ${object.name}` : ""
  ].filter(Boolean);
  contextBar.textContent = parts.join(" / ");
}

function renderModePills() {
  modePills.innerHTML = [
    { key: "site", label: i18n[language].modeSite },
    { key: "page", label: i18n[language].modePage },
    { key: "section", label: i18n[language].modeSection },
    { key: "object", label: i18n[language].modeObject }
  ]
    .map((item) => `<button type="button" class="mode-pill${selection.level === item.key ? " active" : ""}" data-mode-select="${item.key}">${item.label}</button>`)
    .join("");
}

function renderQuickActions() {
  quickActions.innerHTML = `
    <div class="quick-action-header">
      <div>
        <span class="panel-label">빠른 작업</span>
        <strong>캔버스에서 자주 쓰는 기능만 남긴 툴바</strong>
      </div>
      <span class="quick-action-hint">오브젝트 추가, 디바이스 전환, 정렬, 복제/삭제를 가장 가까운 곳에서 처리합니다.</span>
    </div>
    <div class="quick-action-groups">
      <div class="quick-action-group">
        <span>페이지</span>
        <div class="quick-action-buttons">
          <button type="button" data-quick-action="add-page">페이지 추가</button>
          <button type="button" data-quick-action="publish-site">Publish</button>
          <button type="button" data-quick-action="snapshot-revision">스냅샷 저장</button>
        </div>
      </div>
      <div class="quick-action-group">
        <span>반응형 미리보기</span>
        <div class="quick-action-buttons">
          <button type="button" data-quick-action="device-desktop" ${previewDevice === "desktop" ? "disabled" : ""}>Desktop</button>
          <button type="button" data-quick-action="device-tablet" ${previewDevice === "tablet" ? "disabled" : ""}>Tablet</button>
          <button type="button" data-quick-action="device-mobile" ${previewDevice === "mobile" ? "disabled" : ""}>Mobile</button>
        </div>
      </div>
      <div class="quick-action-group">
        <span>오브젝트</span>
        <div class="quick-action-buttons">
          <button type="button" data-quick-action="add-heading">헤딩</button>
          <button type="button" data-quick-action="add-text">본문</button>
          <button type="button" data-quick-action="add-button">버튼</button>
          <button type="button" data-quick-action="add-menu">메뉴</button>
          <button type="button" data-quick-action="add-icon">아이콘</button>
          <button type="button" data-quick-action="add-card">카드</button>
          <button type="button" data-quick-action="add-container">컨테이너</button>
          <button type="button" data-quick-action="add-image">이미지</button>
          <button type="button" data-quick-action="add-divider">디바이더</button>
        </div>
      </div>
      <div class="quick-action-group">
        <span>선택 항목</span>
        <div class="quick-action-buttons">
          <button type="button" data-quick-action="align-left" ${currentObject() ? "" : "disabled"}>왼쪽 정렬</button>
          <button type="button" data-quick-action="align-center" ${currentObject() ? "" : "disabled"}>가운데 정렬</button>
          <button type="button" data-quick-action="align-right" ${currentObject() ? "" : "disabled"}>오른쪽 정렬</button>
          <button type="button" data-quick-action="save-reusable" ${currentObject() ? "" : "disabled"}>재사용 블록 저장</button>
          <button type="button" data-quick-action="duplicate-object" ${currentObject() ? "" : "disabled"}>오브젝트 복제</button>
          <button type="button" class="danger" data-quick-action="delete-object" ${currentObject() ? "" : "disabled"}>오브젝트 삭제</button>
        </div>
      </div>
      ${(state.reusableBlocks || []).length ? `
        <div class="quick-action-group">
          <span>재사용 블록 삽입</span>
          <div class="quick-action-buttons">
            ${(state.reusableBlocks || []).slice(0, 4).map((block) => `<button type="button" data-quick-action="insert-reusable:${block.id}" ${currentSection() ? "" : "disabled"}>${escapeHtml(block.name)}</button>`).join("")}
          </div>
        </div>` : ""}
    </div>
  `;
}

function renderApp() {
  const focusSnapshot = captureRenderFocus();
  if (compositionLock && focusSnapshot) {
    pendingRender = true;
    return;
  }
  ensureSelectionSection();
  renderPageList();
  renderSectionList();
  renderSectionLibrary();
  renderWorkspacePreview();
  renderGlobalForm();
  renderLayers();
  renderInspector();
  renderPageStage();
  renderContext();
  renderModePills();
  renderQuickActions();
  restoreRenderFocus(focusSnapshot);
  pendingRender = false;
}

function getPointerPoint(event) {
  return { x: event.clientX, y: event.clientY };
}

function onPointerMove(event) {
  if (!dragState) return;
  if (dragState.mode === "marquee") {
    const nextX = Math.min(Math.max(event.clientX - dragState.canvasRect.left, 0), dragState.canvasRect.width);
    const nextY = Math.min(Math.max(event.clientY - dragState.canvasRect.top, 0), dragState.canvasRect.height);
    dragState.currentX = nextX;
    dragState.currentY = nextY;
    const marquee = pageStage.querySelector("[data-selection-marquee]");
    if (marquee) {
      const left = Math.min(dragState.startX, nextX);
      const top = Math.min(dragState.startY, nextY);
      const width = Math.abs(nextX - dragState.startX);
      const height = Math.abs(nextY - dragState.startY);
      marquee.hidden = false;
      marquee.style.left = `${left}px`;
      marquee.style.top = `${top}px`;
      marquee.style.width = `${width}px`;
      marquee.style.height = `${height}px`;
    }
    return;
  }
  if (dragState.mode === "section-resize") {
    const section = state.sections.find((item) => item.id === dragState.sectionId);
    if (!section) return;
    const scale = dragState.pageLayout?.scale || 1;
    const nextHeight = Math.max(
      dragState.minHeight || 140,
      Math.round(((dragState.startHeight || 0) + ((event.clientY - dragState.startY) / scale)) * 100) / 100
    );
    updateSection(section.id, { minHeight: nextHeight });
    return;
  }
  const object = state.objects.find((item) => item.id === dragState.objectId);
  if (!object) return;
  const dx = event.clientX - dragState.startX;
  const dy = event.clientY - dragState.startY;
  if (dragState.mode === "move") {
    const scale = dragState.pageLayout?.scale || 1;
    const currentFrame = objectFrameForDevice(object);
    const nextLogicalFrame = clampObjectFrameToLayout({
      x: (dragState.sourceFrame?.x || 0) + (dx / scale),
      y: (dragState.sourceFrame?.y || 0) + (dy / scale),
      w: dragState.sourceFrame?.w || currentFrame.w || 160,
      h: dragState.sourceFrame?.h || currentFrame.h || 60,
      rotation: dragState.sourceFrame?.rotation || 0
    }, object, dragState.pageLayout);
    if (dragState.pageLayout) {
      const region = object.regionId && dragState.pageLayout.regions.find((item) => item.id === object.regionId);
      if (region && region.kind !== "main") {
        updateObject(object.id, {
          regionId: region.id,
          sectionId: dragState.sourceSectionId || ""
        });
        updateObjectFrame(object.id, { x: nextLogicalFrame.x, y: nextLogicalFrame.y });
      } else {
        updateObject(object.id, {
          regionId: dragState.pageLayout.mainRegion.id,
          sectionId: dragState.sourceSectionId || ""
        });
        updateObjectFrame(object.id, { x: nextLogicalFrame.x, y: nextLogicalFrame.y });
      }
      return;
    }
    updateObjectFrame(object.id, { x: nextLogicalFrame.x, y: nextLogicalFrame.y });
    return;
  }
  if (dragState.mode === "resize") {
    const scale = dragState.pageLayout?.scale || 1;
    const currentFrame = objectFrameForDevice(object);
    const nextFrame = clampObjectFrameToLayout({
      ...currentFrame,
      x: currentFrame.x || 0,
      y: currentFrame.y || 0,
      w: (dragState.startFrame.w + dx) / scale,
      h: (dragState.startFrame.h + dy) / scale
    }, object, dragState.pageLayout);
    updateObjectFrame(object.id, {
      w: nextFrame.w,
      h: nextFrame.h
    });
    return;
  }
  if (dragState.mode === "rotate") {
    const angle = Math.atan2(event.clientY - dragState.centerY, event.clientX - dragState.centerX);
    const delta = ((angle - dragState.startAngle) * 180) / Math.PI;
    updateObjectFrame(object.id, {
      rotation: Math.round((dragState.startRotation + delta) * 10) / 10
    });
  }
}

function onPointerUp() {
  if (dragState?.mode === "marquee") {
    const width = Math.abs((dragState.currentX || dragState.startX) - dragState.startX);
    const height = Math.abs((dragState.currentY || dragState.startY) - dragState.startY);
    const marquee = pageStage.querySelector("[data-selection-marquee]");
    if (marquee) {
      marquee.hidden = true;
      marquee.style.width = "0px";
      marquee.style.height = "0px";
    }
    if (width < 4 && height < 4) {
      setObjectSelection([], "", { level: "page", objectId: "" });
    } else {
      const left = Math.min(dragState.startX, dragState.currentX || dragState.startX);
      const top = Math.min(dragState.startY, dragState.currentY || dragState.startY);
      const right = Math.max(dragState.startX, dragState.currentX || dragState.startX);
      const bottom = Math.max(dragState.startY, dragState.currentY || dragState.startY);
      const selectedIds = pageObjects(selection.pageId)
        .filter((object) => objectVisibleForDevice(object))
        .filter((object) => {
          const frame = objectStageFrame(object, dragState.pageLayout);
          const objectLeft = frame.x || 0;
          const objectTop = frame.y || 0;
          const objectRight = objectLeft + (frame.w || 0);
          const objectBottom = objectTop + (frame.h || 0);
          return objectRight >= left && objectLeft <= right && objectBottom >= top && objectTop <= bottom;
        })
        .map((object) => object.id);
      setObjectSelection(selectedIds, selectedIds[selectedIds.length - 1] || "", { level: selectedIds.length ? "object" : "page" });
    }
    dragState = null;
    window.removeEventListener("pointermove", onPointerMove);
    return;
  }
  const shouldPersistImmediately = Boolean(dragState && ["move", "resize", "rotate", "section-resize"].includes(dragState.mode));
  dragState = null;
  window.removeEventListener("pointermove", onPointerMove);
  if (shouldPersistImmediately) {
    forceSaveState();
  }
}

function startObjectDrag(event, objectId, mode) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  const layout = currentPage() ? buildPageStageLayout(currentPage()) : null;
  const currentFrame = objectFrameForDevice(object);
  const startFrame = layout ? objectStageFrame(object, layout) : { ...currentFrame };
  const stageRect = pageStage.getBoundingClientRect();
  const centerX = stageRect.left + (startFrame.x || 0) + ((startFrame.w || 0) / 2);
  const centerY = stageRect.top + (startFrame.y || 0) + ((startFrame.h || 0) / 2);
  dragState = {
    objectId,
    mode,
    startX: event.clientX,
    startY: event.clientY,
    startFrame,
    sourceFrame: { ...currentFrame },
    sourceSectionId: object.sectionId || "",
    pageLayout: layout,
    centerX,
    centerY,
    startAngle: Math.atan2(event.clientY - centerY, event.clientX - centerX),
    startRotation: Number(currentFrame.rotation || 0)
  };
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp, { once: true });
}

function startSectionResize(event, sectionId) {
  const section = state.sections.find((item) => item.id === sectionId);
  if (!section) return;
  dragState = {
    mode: "section-resize",
    sectionId,
    startY: event.clientY,
    startHeight: Number(section.minHeight || 320),
    minHeight: sectionRegionKind(section) === "main" ? 220 : 140,
    pageLayout: currentPage() ? buildPageStageLayout(currentPage()) : null
  };
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp, { once: true });
}

function startMarqueeSelection(event) {
  const canvas = pageStage.querySelector("[data-page-canvas]");
  const page = currentPage();
  if (!(canvas instanceof HTMLElement) || !page) return;
  const canvasRect = canvas.getBoundingClientRect();
  const startX = Math.min(Math.max(event.clientX - canvasRect.left, 0), canvasRect.width);
  const startY = Math.min(Math.max(event.clientY - canvasRect.top, 0), canvasRect.height);
  dragState = {
    mode: "marquee",
    startX,
    startY,
    currentX: startX,
    currentY: startY,
    canvasRect,
    pageLayout: buildPageStageLayout(page)
  };
  const marquee = pageStage.querySelector("[data-selection-marquee]");
  if (marquee) {
    marquee.hidden = false;
    marquee.style.left = `${startX}px`;
    marquee.style.top = `${startY}px`;
    marquee.style.width = "0px";
    marquee.style.height = "0px";
  }
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp, { once: true });
}

async function handleEditorFileChange(target) {
  const pageBackgroundUpload = target.dataset.pageBackgroundUpload;
  const [backgroundFile] = target.files || [];
  if (pageBackgroundUpload && backgroundFile) {
    const payload = await prepareAssetPayload(backgroundFile);
    const asset = createAssetFromFile(backgroundFile, payload.dataUrl, [{ kind: "page-background", id: pageBackgroundUpload }], payload);
    const page = state.pages.find((item) => item.id === pageBackgroundUpload);
    if (page) {
      page.background = { ...(page.background || {}), mode: "image", imageUrl: asset.url, imageAssetId: asset.id };
      page.canvas = {
        ...(page.canvas || {}),
        background: {
          ...(page.canvas?.background || {}),
          mode: "image",
          imageUrl: asset.url,
          imageAssetId: asset.id,
          color: page.background?.color || state.site.theme?.bg || "#f6f0e7"
        }
      };
      forceSaveState();
      renderApp();
    }
    target.value = "";
    return true;
  }

  const objectUploadId = target.dataset.objectUpload;
  const [objectFile] = target.files || [];
  if (objectUploadId && objectFile) {
    const payload = await prepareAssetPayload(objectFile);
    const asset = createAssetFromFile(objectFile, payload.dataUrl, [{ kind: "object", id: objectUploadId }], payload);
    applyObjectUpload(objectUploadId, asset, "");
    target.value = "";
    return true;
  }

  const slotId = target.dataset.gallerySlotUpload;
  const [file] = target.files || [];
  if (slotId && file) {
    const payload = await prepareAssetPayload(file);
    const asset = createAssetFromFile(file, payload.dataUrl, [{ kind: "gallery-slot", id: slotId }], payload);
    updateGallerySlot(slotId, {
      assetId: asset.id,
      mediaUrl: "",
      mediaType: asset.type,
      cropX: 50,
      cropY: 50,
      cropScale: 100
    });
    target.value = "";
    return true;
  }
  return false;
}

function handleInspectorInput(name, value, type) {
  const page = currentPage();
  const section = currentSection();
  const object = currentObject();

  if (name.startsWith("site.")) {
    if (name === "site.brand") state.site.brand = value;
    if (name === "site.tagline") state.site.tagline = value;
    if (name === "site.theme.bg") state.site.theme.bg = value;
    if (name === "site.theme.surface") state.site.theme.surface = value;
    if (name === "site.theme.ink") state.site.theme.ink = value;
    saveState();
    renderApp();
    return;
  }

  if (name.startsWith("page.") && page) {
    if (name === "page.title") updatePage(page.id, { title: value });
    if (name === "page.slug") updatePage(page.id, { slug: uniquePageSlug(value, page.id) });
    if (name === "page.status") updatePage(page.id, { status: value });
    if (name === "page.showInNav") updatePage(page.id, { showInNav: value });
    if (name === "page.background.mode") {
      updatePageDeep(page.id, "background", { mode: value });
      updatePageDeep(page.id, "canvas", { background: { ...(page.canvas?.background || {}), mode: value } });
    }
    if (name === "page.background.color") {
      updatePageDeep(page.id, "background", { color: value });
      updatePageDeep(page.id, "canvas", { background: { ...(page.canvas?.background || {}), color: value } });
    }
    if (name === "page.background.size") {
      updatePageDeep(page.id, "background", { size: value });
      updatePageDeep(page.id, "canvas", { background: { ...(page.canvas?.background || {}), size: value } });
    }
    if (name === "page.background.position") {
      updatePageDeep(page.id, "background", { position: value });
      updatePageDeep(page.id, "canvas", { background: { ...(page.canvas?.background || {}), position: value } });
    }
    if (name === "page.background.repeat") {
      updatePageDeep(page.id, "background", { repeat: value });
      updatePageDeep(page.id, "canvas", { background: { ...(page.canvas?.background || {}), repeat: value } });
    }
    if (name === "page.canvas.width") updatePageDeep(page.id, "canvas", { width: Number(value) || 1440 });
    if (name === "page.canvas.minHeight") updatePageDeep(page.id, "canvas", { minHeight: Number(value) || 1600 });
    if (name === "page.seo.title") updatePageDeep(page.id, "seo", { title: value });
    if (name === "page.seo.description") updatePageDeep(page.id, "seo", { description: value });
    if (name === "page.headerOverride.enabled") updatePageDeep(page.id, "headerOverride", { enabled: value });
    if (name === "page.headerOverride.visible") updatePageDeep(page.id, "headerOverride", { visible: value });
    if (name === "page.headerOverride.transparent") updatePageDeep(page.id, "headerOverride", { transparent: value });
    if (name === "page.footerOverride.enabled") updatePageDeep(page.id, "footerOverride", { enabled: value });
    if (name === "page.footerOverride.visible") updatePageDeep(page.id, "footerOverride", { visible: value });
    saveState();
    renderApp();
    return;
  }

  if (name.startsWith("section.") && section) {
    const key = name.replace("section.", "");
    const parsedValue = type === "number" ? Number(value) : value;
    updateSection(section.id, { [key]: parsedValue });
    if (key === "regionKind") {
      setSelection("section", { sectionId: section.id, regionId: `${page?.id}-region-${parsedValue}`, objectId: "" });
      return;
    }
    return;
  }

  if (name.startsWith("object.") && object) {
    const path = name.replace("object.", "");
    const parsedValue = type === "number" ? Number(value) : value;
    if (path === "name") updateObject(object.id, { name: value });
    else if (path === "styleClass") updateObject(object.id, { styleClass: value });
    else if (path === "componentKey") updateObject(object.id, { componentKey: value.trim() });
    else if (path.startsWith("frame.")) updateObjectFrame(object.id, { [path.replace("frame.", "")]: parsedValue });
    else if (path.startsWith("style.")) updateObjectStyle(object.id, { [path.replace("style.", "")]: parsedValue });
    else if (path.startsWith("content.")) updateObjectContent(object.id, { [path.replace("content.", "")]: value });
    else if (path.startsWith("motion.")) updateObject(object.id, { motion: setNestedValue(object.motion, path.replace("motion.", ""), parsedValue) });
    else if (path.startsWith("interactions.")) {
      const interactionValue = type === "checkbox" ? Boolean(value) : parsedValue;
      updateObject(object.id, { interactions: setNestedValue(object.interactions, path.replace("interactions.", ""), interactionValue) });
    }
    else if (path.startsWith("responsive.")) {
      const responsivePath = path.replace("responsive.", "");
      const normalizedValue = type === "checkbox" ? !value : parsedValue;
      updateObject(object.id, { responsive: setNestedValue(object.responsive, responsivePath, normalizedValue) });
    }
  }
}

function beginInlineObjectTextEdit(objectId) {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object || !INLINE_TEXT_KINDS.has(object.kind)) return;
  if (object.kind === "icon" && resolveObjectImageSource(object)) return;
  const objectEl = pageStage.querySelector(`[data-object-id="${escapeSelectorValue(objectId)}"]`);
  const contentEl = objectEl?.querySelector(".canvas-content");
  if (!(contentEl instanceof HTMLElement)) return;
  contentEl.setAttribute("contenteditable", "true");
  contentEl.dataset.inlineTextEdit = "true";
  contentEl.dataset.objectId = objectId;
  contentEl.focus({ preventScroll: true });
  const selectionRange = window.getSelection();
  if (selectionRange) {
    const range = document.createRange();
    range.selectNodeContents(contentEl);
    range.collapse(false);
    selectionRange.removeAllRanges();
    selectionRange.addRange(range);
  }
}

function commitInlineObjectTextEdit(target) {
  if (!(target instanceof HTMLElement)) return;
  if (target.dataset.inlineTextEdit !== "true") return;
  const objectId = target.dataset.objectId;
  const object = state.objects.find((item) => item.id === objectId);
  target.removeAttribute("contenteditable");
  delete target.dataset.inlineTextEdit;
  if (!objectId || !object) return;
  const nextText = normalizeInlineTextValue(object, target.innerText);
  updateObjectContent(objectId, { text: nextText });
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    loginError.hidden = false;
    loginError.textContent = "Supabase 설정이 없습니다.";
    return;
  }
  const data = new FormData(loginForm);
  const email = String(data.get("email") || "").trim();
  const password = String(data.get("password") || "").trim();
  loginError.hidden = true;

  let signIn = await supabaseClient.auth.signInWithPassword({ email, password });
  if (signIn.error) {
    const signUp = await supabaseClient.auth.signUp({ email, password });
    if (signUp.error) {
      loginError.hidden = false;
      loginError.textContent = signIn.error?.message || signUp.error.message || "로그인 실패";
      return;
    }
    signIn = await supabaseClient.auth.signInWithPassword({ email, password });
    if (signIn.error) {
      loginError.hidden = false;
      loginError.textContent = signIn.error.message || "로그인 실패";
      return;
    }
  }

  currentUser = signIn.data?.user || null;
  await loadCloudStateForUser(currentUser);
  checkAuth(Boolean(currentUser));
  renderApp();
});

document.querySelector("[data-logout]").addEventListener("click", async () => {
  if (supabaseClient) await supabaseClient.auth.signOut();
  currentUser = null;
  checkAuth(false);
});

languageSwitch.addEventListener("change", (event) => setLanguage(event.target.value));

pageList.addEventListener("click", (event) => {
  const pageAction = event.target.dataset.pageAction;
  const actionPageId = event.target.dataset.pageId;
  if (pageAction && actionPageId) {
    if (pageAction === "copy-url") {
      copyTextValue(event.target.dataset.pageUrl || absolutePageUrl(state.pages.find((page) => page.id === actionPageId)?.slug || "home"))
        .then(() => {
          if (saveIndicator) saveIndicator.textContent = "페이지 URL 복사됨";
        })
        .catch(() => {
          if (saveIndicator) saveIndicator.textContent = "URL 복사 실패";
        });
      return;
    }
    if (pageAction === "duplicate") {
      duplicatePage(actionPageId);
      return;
    }
    if (pageAction === "delete") {
      deletePage(actionPageId);
      return;
    }
    if (pageAction === "select") {
      const firstSection = sectionsForPage(actionPageId)[0];
      setSelection("page", { pageId: actionPageId, regionId: `${actionPageId}-region-${sectionRegionKind(firstSection)}`, sectionId: firstSection?.id || "", objectId: "" });
      return;
    }
  }
  const pageId = event.target.closest("[data-page-select]")?.dataset.pageSelect;
  if (!pageId) return;
  const firstSection = sectionsForPage(pageId)[0];
  setSelection("page", { pageId, regionId: `${pageId}-region-${sectionRegionKind(firstSection)}`, sectionId: firstSection?.id || "", objectId: "" });
});

if (sectionList) {
  sectionList.addEventListener("click", (event) => {
    const sectionId = event.target.closest("[data-section-select]")?.dataset.sectionSelect;
    if (sectionId) {
      const targetSection = state.sections.find((item) => item.id === sectionId);
      setSelection("section", { sectionId, regionId: `${selection.pageId}-region-${sectionRegionKind(targetSection)}`, objectId: "" });
      return;
    }
    const sectionAction = event.target.dataset.sectionAction;
    const actionId = event.target.dataset.sectionId;
    if (!sectionAction || !actionId) return;
    if (sectionAction === "up") moveSection(actionId, "up");
    if (sectionAction === "down") moveSection(actionId, "down");
    if (sectionAction === "duplicate") duplicateSection(actionId);
    if (sectionAction === "delete") deleteSection(actionId);
  });

  sectionList.addEventListener("input", (event) => {
    const sectionColorInput = event.target.dataset.sectionColorInput;
    if (!sectionColorInput) return;
    updateSection(sectionColorInput, { tone: event.target.value });
  });
}

if (workspacePreview) {
  workspacePreview.addEventListener("click", (event) => {
    const sectionId = event.target.closest("[data-section-select]")?.dataset.sectionSelect;
    if (sectionId) {
      const targetSection = state.sections.find((item) => item.id === sectionId);
      setSelection("section", { sectionId, regionId: `${selection.pageId}-region-${sectionRegionKind(targetSection)}`, objectId: "" });
    }
  });
}

if (sectionLibrary) {
  sectionLibrary.addEventListener("click", (event) => {
    const mode = event.target.dataset.addSection;
    if (!mode) return;
    addSection(mode);
  });
}

layerList.addEventListener("click", (event) => {
  const visibilityToggle = event.target.closest("[data-object-visibility-toggle]");
  if (visibilityToggle) {
    toggleObjectVisibilityForDevice(visibilityToggle.dataset.objectVisibilityToggle, visibilityToggle.dataset.device);
    return;
  }
  const objectId = event.target.closest("[data-object-select]")?.dataset.objectSelect;
  if (objectId) {
    setSelection("object", { objectId });
    return;
  }
  const flowAction = event.target.dataset.flowObjectAction;
  if (flowAction) {
    moveObjectInFlow(event.target.dataset.objectId, flowAction);
    return;
  }
  const objectAction = event.target.dataset.objectAction;
  if (!objectAction) return;
  setSelection("object", { objectId: event.target.dataset.objectId });
  if (objectAction === "front") moveObjectLayer(event.target.dataset.objectId, "front");
  if (objectAction === "back") moveObjectLayer(event.target.dataset.objectId, "back");
  if (objectAction === "to-front") moveObjectLayer(event.target.dataset.objectId, "to-front");
  if (objectAction === "to-back") moveObjectLayer(event.target.dataset.objectId, "to-back");
  if (objectAction === "duplicate") duplicateObject();
  if (objectAction === "delete") deleteObject();
});

layerList.addEventListener("change", (event) => {
  const objectId = event.target.dataset.layerNameInput;
  if (!objectId) return;
  updateObject(objectId, { name: event.target.value || "Untitled Object" });
});

let draggedLayerObjectId = "";

layerList.addEventListener("dragstart", (event) => {
  const card = event.target.closest("[data-layer-drag]");
  if (!card) return;
  draggedLayerObjectId = card.dataset.layerDrag || "";
  event.dataTransfer.effectAllowed = "move";
  card.classList.add("dragging");
});

layerList.addEventListener("dragover", (event) => {
  const card = event.target.closest("[data-layer-drag]");
  if (!card || !draggedLayerObjectId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
});

layerList.addEventListener("drop", (event) => {
  const card = event.target.closest("[data-layer-drag]");
  if (!card || !draggedLayerObjectId) return;
  event.preventDefault();
  reorderLayerObjects(draggedLayerObjectId, card.dataset.layerDrag || "");
  draggedLayerObjectId = "";
});

layerList.addEventListener("dragend", () => {
  draggedLayerObjectId = "";
  layerList.querySelectorAll(".layer-card.dragging").forEach((node) => node.classList.remove("dragging"));
});

pageStage.addEventListener("click", (event) => {
  const visibilityToggle = event.target.closest("[data-object-visibility-toggle]");
  if (visibilityToggle) {
    toggleObjectVisibilityForDevice(visibilityToggle.dataset.objectVisibilityToggle, visibilityToggle.dataset.device);
    return;
  }
  const applyComponentKeyId = event.target.dataset.applyComponentKey;
  if (applyComponentKeyId) {
    setSelection("object", { objectId: applyComponentKeyId });
    applyCurrentComponentToLinkedObjects();
    return;
  }
  const clearStyleKey = event.target.dataset.clearObjectStyle;
  const clearObjectId = event.target.dataset.objectId;
  if (clearStyleKey && clearObjectId) {
    if (clearStyleKey === "fill") updateObjectStyle(clearObjectId, { fill: "transparent" });
    if (clearStyleKey === "textColor") updateObjectStyle(clearObjectId, { textColor: "" });
    return;
  }
  const popoverAlign = event.target.dataset.popoverObjectAlign;
  if (popoverAlign) {
    const objectId = event.target.dataset.objectId;
    if (objectId) alignObjectById(objectId, popoverAlign);
    return;
  }
  const popoverAction = event.target.dataset.popoverObjectAction;
  if (popoverAction) {
    const objectId = event.target.dataset.objectId;
    if (!objectId) return;
    if (popoverAction === "front") moveObjectLayer(objectId, "front");
    if (popoverAction === "back") moveObjectLayer(objectId, "back");
    if (popoverAction === "to-front") moveObjectLayer(objectId, "to-front");
    if (popoverAction === "to-back") moveObjectLayer(objectId, "to-back");
    if (popoverAction === "duplicate") duplicateObjectById(objectId);
    if (popoverAction === "delete") deleteObjectById(objectId);
    return;
  }
  if (event.target.closest("[data-object-popover]")) return;
  const objectId = event.target.closest("[data-object-select]")?.dataset.objectSelect || event.target.closest("[data-object-id]")?.dataset.objectId;
  if (objectId) {
    const object = state.objects.find((item) => item.id === objectId);
    setSelection("object", { objectId, sectionId: object?.sectionId || selection.sectionId, regionId: object?.regionId || selection.regionId });
    return;
  }
  const regionId = event.target.closest("[data-region-select]")?.dataset.regionSelect;
  if (regionId) {
    const targetRegion = (state.regions || []).find((region) => region.id === regionId);
    setSelection("page", { regionId, sectionId: targetRegion?.kind === "main" ? selection.sectionId : "", objectId: "" });
    return;
  }
  const sectionId = event.target.closest("[data-section-select]")?.dataset.sectionSelect;
  if (sectionId) {
    const targetSection = state.sections.find((item) => item.id === sectionId);
    setSelection("section", { sectionId, regionId: `${selection.pageId}-region-${sectionRegionKind(targetSection)}`, objectId: "" });
  }
  const toggleSection = event.target.dataset.toggleSection;
  if (toggleSection) {
    const section = state.sections.find((item) => item.id === toggleSection);
    if (section) updateSection(toggleSection, { visible: section.visible === false });
    return;
  }
  const stageSectionAction = event.target.dataset.stageSectionAction;
  if (stageSectionAction) {
    const sectionIdForAction = event.target.dataset.sectionId;
    if (stageSectionAction === "up") moveSection(sectionIdForAction, "up");
    if (stageSectionAction === "down") moveSection(sectionIdForAction, "down");
    if (stageSectionAction === "duplicate") duplicateSection(sectionIdForAction);
    if (stageSectionAction === "delete") deleteSection(sectionIdForAction);
    return;
  }
  const addKind = event.target.dataset.stageObjectAdd;
  if (addKind) {
    const regionIdForAdd = event.target.dataset.regionId || `${selection.pageId}-region-main`;
    setSelection("page", { regionId: regionIdForAdd, objectId: "" });
    createObject(addKind);
    return;
  }
  const flowAction = event.target.dataset.flowObjectAction;
  if (flowAction) {
    moveObjectInFlow(event.target.dataset.objectId, flowAction);
  }
});

pageStage.addEventListener("dblclick", (event) => {
  if (event.target.closest("[data-object-popover]")) return;
  const objectId = event.target.closest("[data-object-id]")?.dataset.objectId;
  if (!objectId) return;
  event.preventDefault();
  setObjectSelection([objectId], objectId, { level: "object" });
  beginInlineObjectTextEdit(objectId);
});

pageStage.addEventListener("focusout", (event) => {
  if (!(event.target instanceof HTMLElement)) return;
  if (event.relatedTarget && event.target.contains(event.relatedTarget)) return;
  commitInlineObjectTextEdit(event.target);
}, true);

pageStage.addEventListener("keydown", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.dataset.inlineTextEdit !== "true") return;
  const objectId = target.dataset.objectId;
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) return;
  if (event.key === "Escape") {
    event.preventDefault();
    target.innerText = object.content?.text || "";
    target.blur();
    return;
  }
  if (event.key === "Enter" && !MULTILINE_TEXT_KINDS.has(object.kind) && !event.shiftKey) {
    event.preventDefault();
    target.blur();
  }
});

pageStage.addEventListener("pointerdown", (event) => {
  if (event.target.closest("[data-object-popover]")) return;
  const sectionResizeId = event.target.dataset.sectionResize;
  if (sectionResizeId) {
    event.preventDefault();
    startSectionResize(event, sectionResizeId);
    return;
  }
  const objectEl = event.target.closest("[data-object-id]");
  if (!objectEl) {
    const canvasEl = event.target.closest("[data-page-canvas]");
    if (canvasEl) {
      event.preventDefault();
      startMarqueeSelection(event);
    }
    return;
  }
  const objectId = objectEl.dataset.objectId;
  const toggleMulti = event.shiftKey || event.metaKey || event.ctrlKey;
  if (toggleMulti && event.target.dataset.objectHandle !== "rotate" && event.target.dataset.objectHandle !== "resize") {
    event.preventDefault();
    const nextIds = isObjectSelected(objectId)
      ? normalizeSelectedObjectIds(selectedObjectIds).filter((id) => id !== objectId)
      : [...normalizeSelectedObjectIds(selectedObjectIds), objectId];
    setObjectSelection(nextIds, objectId, { level: nextIds.length ? "object" : "page" });
    return;
  }
  setObjectSelection([objectId], objectId, { level: "object" });
  if (event.target.dataset.objectHandle === "rotate") {
    event.preventDefault();
    startObjectDrag(event, objectId, "rotate");
    return;
  }
  if (event.target.dataset.objectHandle === "resize") {
    event.preventDefault();
    startObjectDrag(event, objectId, "resize");
    return;
  }
  event.preventDefault();
  startObjectDrag(event, objectId, "move");
});

globalForm.addEventListener("input", (event) => {
  const assetId = event.target.dataset.assetId;
  if (assetId) {
    state.assets = (state.assets || []).map((asset) => (asset.id === assetId ? { ...asset, alt: event.target.value } : asset));
    saveState();
    renderApp();
    return;
  }
  if (event.target.name === "brand") state.site.brand = event.target.value;
  if (event.target.name === "tagline") state.site.tagline = event.target.value;
  if (event.target.name === "themeBg") state.site.theme.bg = event.target.value;
  if (event.target.name === "themeSurface") state.site.theme.surface = event.target.value;
  if (event.target.name === "themeInk") state.site.theme.ink = event.target.value;
  if (event.target.name === "headerVisible") state.site.header.visible = event.target.checked;
  if (event.target.name === "headerSticky") state.site.header.sticky = event.target.checked;
  if (event.target.name === "headerTransparent") state.site.header.transparent = event.target.checked;
  if (event.target.name === "headerLayout") state.site.header.layout = event.target.value;
  if (event.target.name === "footerVisible") state.site.footer.visible = event.target.checked;
  if (event.target.name === "footerLayout") state.site.footer.layout = event.target.value;
  if (event.target.name === "footerTitle") state.site.footer.title = event.target.value;
  if (event.target.name === "footerText") state.site.footer.text = event.target.value;
  if (event.target.name === "adminPassword") state.site.security.adminPassword = event.target.value;
  if (event.target.name === "uploadPassword") state.site.security.uploadPassword = event.target.value;
  saveState();
  renderApp();
});

["compositionstart", "compositionend"].forEach((eventName) => {
  globalForm.addEventListener(eventName, (event) => {
    if (eventName === "compositionstart") {
      compositionLock = true;
      return;
    }
    compositionLock = false;
    if (pendingRender) renderApp();
  });
  inspector.addEventListener(eventName, (event) => {
    if (eventName === "compositionstart") {
      compositionLock = true;
      return;
    }
    compositionLock = false;
    if (pendingRender) renderApp();
  });
});

globalForm.addEventListener("click", (event) => {
  const reusableInsert = event.target.dataset.reusableInsert;
  if (reusableInsert) {
    insertReusableBlock(reusableInsert);
    return;
  }
  const reusableDelete = event.target.dataset.reusableDelete;
  if (reusableDelete) {
    state.reusableBlocks = (state.reusableBlocks || []).filter((block) => block.id !== reusableDelete);
    saveState();
    renderApp();
    return;
  }
  const revisionRestore = event.target.dataset.revisionRestore;
  if (revisionRestore) {
    const revision = (state.revisions || []).find((item) => item.id === revisionRestore);
    if (!revision?.snapshot) return;
    state = window.AtelierStore.migrateSiteData(revision.snapshot);
    forceSaveState();
    selection = {
      level: "page",
      pageId: state.pages[0]?.id || "",
      regionId: `${state.pages[0]?.id || ""}-region-main`,
      sectionId: state.pages[0]?.sectionOrder?.[0] || "",
      objectId: ""
    };
    renderApp();
  }
});

inspector.addEventListener("click", (event) => {
  const applyComponentKeyId = event.target.dataset.applyComponentKey;
  if (applyComponentKeyId) {
    setSelection("object", { objectId: applyComponentKeyId });
    applyCurrentComponentToLinkedObjects();
    return;
  }
  const clearStyleKey = event.target.dataset.clearObjectStyle;
  const clearObjectId = event.target.dataset.objectId;
  if (clearStyleKey && clearObjectId) {
    if (clearStyleKey === "fill") updateObjectStyle(clearObjectId, { fill: "transparent" });
    if (clearStyleKey === "textColor") updateObjectStyle(clearObjectId, { textColor: "" });
    return;
  }
  const deleteCurrentSectionId = event.target.dataset.deleteCurrentSection;
  if (deleteCurrentSectionId) {
    deleteSection(deleteCurrentSectionId);
    return;
  }
  const clearUploadId = event.target.dataset.objectUploadClear;
  if (!clearUploadId) return;
  saveObjectUploads(loadObjectUploads().filter((item) => item.objectId !== clearUploadId));
  renderApp();
});

inspector.addEventListener("input", (event) => {
  const gallerySlotId = event.target.dataset.gallerySlotId;
  const gallerySlotField = event.target.dataset.gallerySlotField;
  if (gallerySlotId && gallerySlotField) {
    const rawValue = event.target.value;
    updateGallerySlot(gallerySlotId, { [gallerySlotField]: ["x", "y", "width", "height", "cropX", "cropY", "cropScale"].includes(gallerySlotField) ? Number(rawValue) : rawValue });
    return;
  }
  const type = event.target.type === "checkbox" ? "checkbox" : event.target.type === "number" ? "number" : "text";
  const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
  handleInspectorInput(event.target.name, value, type);
});

inspector.addEventListener("change", async (event) => {
  await handleEditorFileChange(event.target);
});

pageStage.addEventListener("input", (event) => {
  if (!event.target.closest("[data-object-popover]")) return;
  const type = event.target.type === "checkbox" ? "checkbox" : event.target.type === "number" ? "number" : "text";
  const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
  handleInspectorInput(event.target.name, value, type);
});

pageStage.addEventListener("change", async (event) => {
  if (!event.target.closest("[data-object-popover]")) return;
  await handleEditorFileChange(event.target);
});

document.addEventListener("click", (event) => {
  const sidebarTab = event.target.dataset.sidebarTab;
  if (sidebarTab) {
    sidebarTabs.forEach((button) => button.classList.toggle("active", button.dataset.sidebarTab === sidebarTab));
    sidebarViews.forEach((view) => view.classList.toggle("active", view.dataset.sidebarView === sidebarTab));
    return;
  }

  const modeSelect = event.target.dataset.modeSelect;
  if (modeSelect) {
    if (modeSelect === "site") setSelection("site", { objectId: "" });
    if (modeSelect === "page") setSelection("page", { objectId: "" });
    if (modeSelect === "section") setSelection("section", { objectId: "" });
    if (modeSelect === "object" && currentObject()) setSelection("object");
    return;
  }

  const quickAction = event.target.dataset.quickAction;
  if (!quickAction) return;
  if (quickAction === "add-page") addPage();
  if (quickAction === "add-section-header") addSection("header");
  if (quickAction === "add-section-main") addSection("main");
  if (quickAction === "add-section-footer") addSection("footer");
  if (quickAction === "publish-site") publishSite();
  if (quickAction === "snapshot-revision") {
    pushRevision("Manual snapshot", "manual");
    forceSaveState();
    renderApp();
  }
  if (quickAction === "device-desktop") {
    previewDevice = "desktop";
    renderApp();
  }
  if (quickAction === "device-tablet") {
    previewDevice = "tablet";
    renderApp();
  }
  if (quickAction === "device-mobile") {
    previewDevice = "mobile";
    renderApp();
  }
  if (quickAction === "add-heading") createObject("heading");
  if (quickAction === "add-text") createObject("text");
  if (quickAction === "add-button") createObject("button");
  if (quickAction === "add-menu") createObject("menu");
  if (quickAction === "add-icon") createObject("icon");
  if (quickAction === "add-card") createObject("card");
  if (quickAction === "add-container") createObject("container");
  if (quickAction === "add-image") {
    uploadTargetObjectId = "";
    uploadInput.click();
  }
  if (quickAction === "add-divider") createObject("divider");
  if (quickAction === "align-left") alignCurrentObject("left");
  if (quickAction === "align-center") alignCurrentObject("center");
  if (quickAction === "align-right") alignCurrentObject("right");
  if (quickAction === "save-reusable") saveCurrentObjectAsReusable();
  if (quickAction.startsWith("insert-reusable:")) insertReusableBlock(quickAction.split(":")[1]);
  if (quickAction === "duplicate-object") duplicateObject();
  if (quickAction === "delete-object") deleteObject();
});

document.addEventListener("keydown", (event) => {
  if (isEditableTarget(event.target)) return;
  if ((event.key === "Backspace" || event.key === "Delete") && normalizeSelectedObjectIds(selectedObjectIds).length) {
    event.preventDefault();
    deleteObject();
    return;
  }
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  const object = currentObject();
  if (!object || selection.level !== "object" || normalizeSelectedObjectIds(selectedObjectIds).length !== 1) return;
  event.preventDefault();
  const step = event.shiftKey ? 5 : 1;
  const currentFrame = objectFrameForDevice(object);
  let nextX = Number(currentFrame.x || 0);
  let nextY = Number(currentFrame.y || 0);
  if (event.key === "ArrowLeft") nextX -= step;
  if (event.key === "ArrowRight") nextX += step;
  if (event.key === "ArrowUp") nextY -= step;
  if (event.key === "ArrowDown") nextY += step;
  updateObjectFrame(object.id, {
    x: Math.round(nextX * 100) / 100,
    y: Math.round(nextY * 100) / 100
  });
});

document.querySelectorAll("[data-action]").forEach((node) => {
  node.addEventListener("click", () => {
    const action = node.dataset.action;
    if (action === "add-page") addPage();
    if (action === "add-heading") createObject("heading");
    if (action === "add-paragraph") createObject("text");
    if (action === "add-button") createObject("button");
    if (action === "add-menu") createObject("menu");
    if (action === "add-icon") createObject("icon");
    if (action === "add-card") createObject("card");
    if (action === "add-badge") createObject("badge");
    if (action === "add-divider") createObject("divider");
    if (action === "add-shape") createObject("frame");
    if (action === "add-frame") createObject("container");
    if (action === "add-decor") createObject("divider");
    if (action === "trigger-upload") {
      uploadTargetObjectId = "";
      uploadInput.click();
    }
    if (action === "duplicate-layer") duplicateObject();
    if (action === "delete-layer") deleteObject();
  });
});

uploadInput.addEventListener("change", async (event) => {
  const [file] = event.target.files || [];
  if (!file) return;

  const objectId = uploadTargetObjectId || (() => {
    createObject("image");
    return selection.objectId;
  })();

  const payload = await prepareAssetPayload(file);
  const asset = createAssetFromFile(file, payload.dataUrl, [{ kind: "object", id: objectId }], payload);
  applyObjectUpload(objectId, asset, file.name.replace(/\.[^.]+$/, ""));
  uploadInput.value = "";
});

setLanguage("ko");
checkAuth(false);
renderApp();
initAuthSession();
