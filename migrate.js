(function () {
  const schema = window.AtelierSchema;
  let publishedVersionCache = "";

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizeAsset(asset) {
    return {
      id: asset.id || `asset-${Math.random().toString(36).slice(2, 8)}`,
      type: asset.type || "image",
      mimeType: asset.mimeType || "",
      originalName: asset.originalName || "",
      url: asset.url || "",
      width: Number(asset.width) || 0,
      height: Number(asset.height) || 0,
      alt: asset.alt || "",
      focalPoint: {
        x: Number(asset.focalPoint?.x) || 50,
        y: Number(asset.focalPoint?.y) || 50
      },
      usedBy: Array.isArray(asset.usedBy) ? asset.usedBy : []
    };
  }

  function normalizeGallerySlot(slot) {
    return {
      ...slot,
      assetId: slot.assetId || "",
      mediaUrl: slot.mediaUrl || "",
      cropX: Number(slot.cropX) || 50,
      cropY: Number(slot.cropY) || 50,
      cropScale: Number(slot.cropScale) || 100
    };
  }

  function normalizeMotion(motion) {
    return {
      preset: motion?.preset || "none",
      trigger: motion?.trigger || "load",
      duration: Number(motion?.duration) || 400,
      delay: Number(motion?.delay) || 0,
      easing: motion?.easing || "ease-out",
      loop: Boolean(motion?.loop)
    };
  }

  function normalizeInteractions(interactions) {
    return {
      clickAction: interactions?.clickAction || "none",
      clickTarget: interactions?.clickTarget || "",
      hoverEffect: interactions?.hoverEffect || "none"
    };
  }

  function normalizeResponsive(responsive) {
    const normalizeDevice = (device) => ({
      frame: { ...(device?.frame || {}) },
      style: { ...(device?.style || {}) },
      content: { ...(device?.content || {}) },
      visible: typeof device?.visible === "boolean" ? device.visible : undefined
    });
    return {
      tablet: normalizeDevice(responsive?.tablet),
      mobile: normalizeDevice(responsive?.mobile)
    };
  }

  function normalizeObjectMedia(object, assets = []) {
    const media = { ...(object.media || {}) };
    const content = { ...(object.content || {}) };
    const assetMap = new Map((assets || []).map((asset) => [asset.id, asset.url]));
    const backupAssetId = content.imageAssetId || "";
    const backupUrl = content.imageUrl || "";
    return {
      assetId: media.assetId || backupAssetId || "",
      url: media.url || backupUrl || (media.assetId ? assetMap.get(media.assetId) || "" : "") || (backupAssetId ? assetMap.get(backupAssetId) || "" : "")
    };
  }

  function normalizeCanvas(page, themeBg) {
    return {
      width: Number(page.canvas?.width) || 1440,
      minHeight: Number(page.canvas?.minHeight) || 1600,
      background: {
        mode: page.canvas?.background?.mode || page.background?.mode || "color",
        color: page.canvas?.background?.color || page.background?.color || themeBg || "#f6f0e7"
      },
      guides: page.canvas?.guides !== false,
      snap: page.canvas?.snap !== false
    };
  }

  function generateDefaultRegions(pages, sections) {
    return pages.flatMap((page) => {
      const headerHeight = 120;
      const footerHeight = 220;
      const sectionHeight = sections
        .filter((section) => section.pageId === page.id)
        .reduce((total, section, index) => total + (section.minHeight || 320) + (index ? 48 : 0), 0);
      const mainY = headerHeight + 24;
      const mainHeight = Math.max(sectionHeight + 64, (page.canvas?.minHeight || 1600) - headerHeight - footerHeight - 96);
      const footerY = mainY + mainHeight + 32;
      return [
        { id: `${page.id}-region-header`, pageId: page.id, kind: "header", name: "Header Region", frame: { x: 0, y: 0, w: page.canvas?.width || 1440, h: headerHeight }, visible: true, locked: false },
        { id: `${page.id}-region-main`, pageId: page.id, kind: "main", name: "Main Region", frame: { x: 0, y: mainY, w: page.canvas?.width || 1440, h: mainHeight }, visible: true, locked: false },
        { id: `${page.id}-region-footer`, pageId: page.id, kind: "footer", name: "Footer Region", frame: { x: 0, y: footerY, w: page.canvas?.width || 1440, h: footerHeight }, visible: true, locked: false }
      ];
    });
  }

  function migrateLegacyData(legacy) {
    const base = schema.createDefaultSite();
    const migrated = deepClone(base);

    migrated.site.brand = legacy.site?.brand || migrated.site.brand;
    migrated.site.tagline = legacy.site?.tagline || migrated.site.tagline;
    migrated.site.logoText = legacy.site?.logoText || migrated.site.logoText;
    migrated.site.theme.bg = legacy.site?.themeBg || migrated.site.theme.bg;
    migrated.site.theme.surface = legacy.site?.themeSurface || migrated.site.theme.surface;
    migrated.site.theme.ink = legacy.site?.themeInk || migrated.site.theme.ink;
    migrated.site.theme.accent = legacy.site?.themeAccent || migrated.site.theme.accent;
    migrated.site.cursor.url = legacy.site?.cursorUrl || "";
    migrated.site.cursor.hotspotX = Number(legacy.site?.cursorHotspotX) || 4;
    migrated.site.cursor.hotspotY = Number(legacy.site?.cursorHotspotY) || 4;
    migrated.site.header.sticky = legacy.site?.headerSticky !== false;
    migrated.site.header.transparent = Boolean(legacy.site?.headerTransparent);
    migrated.site.footer.title = legacy.site?.footerTitle || migrated.site.footer.title;
    migrated.site.footer.text = legacy.site?.footerText || migrated.site.footer.text;
    migrated.site.security.adminPassword = legacy.site?.adminPassword || migrated.site.security.adminPassword;
    migrated.site.security.uploadPassword = legacy.site?.galleryUploadPassword || migrated.site.security.uploadPassword;
    migrated.meta.lastSavedAt = legacy.meta?.lastSavedAt || "";
    migrated.meta.lastPublishedAt = legacy.meta?.lastPublishedAt || "";
    migrated.meta.currentPageId = legacy.meta?.currentPageId || migrated.meta.currentPageId;
    migrated.meta.currentSectionId = legacy.meta?.currentSectionId || migrated.meta.currentSectionId;

    migrated.pages = [];
    migrated.sections = [];
    migrated.objects = [];
    migrated.assets = Array.isArray(legacy.assets) ? legacy.assets.map(normalizeAsset) : [];
    migrated.data = {
      gallerySlots: (Array.isArray(legacy.data?.gallerySlots) ? legacy.data.gallerySlots : migrated.data.gallerySlots).map(normalizeGallerySlot),
      diaryItems: Array.isArray(legacy.data?.diaryItems) ? legacy.data.diaryItems : migrated.data.diaryItems,
      calendarItems: Array.isArray(legacy.data?.calendarItems) ? legacy.data.calendarItems : migrated.data.calendarItems
    };

    const legacyLayers = Array.isArray(legacy.layers) ? legacy.layers : [];
    const legacyPages = Array.isArray(legacy.pages) ? legacy.pages : [];

    legacyPages.forEach((page) => {
      const pageId = page.id || `page-${Math.random().toString(36).slice(2, 8)}`;
      const sectionOrder = [];
      const normalizedPage = {
        id: pageId,
        title: page.title || "Untitled Page",
        slug: page.slug || `page-${migrated.pages.length + 1}`,
        status: page.status || "draft",
        seo: {
          title: page.seo?.title || `${page.title || "Untitled Page"} | Atelier Ledger`,
          description: page.seo?.description || ""
        },
        showInNav: page.showInNav !== false,
        parentId: page.parentId || "",
        background: {
          mode: page.pageBgType || "inherit",
          color: page.pageBgValue || migrated.site.theme.bg
        },
        headerOverride: {
          enabled: page.showHeader === false,
          visible: page.showHeader !== false,
          sticky: migrated.site.header.sticky,
          transparent: migrated.site.header.transparent
        },
        footerOverride: {
          enabled: page.showFooter === false,
          visible: page.showFooter !== false,
          layout: "inherit"
        },
        sectionOrder,
        canvas: normalizeCanvas(page, migrated.site.theme.bg)
      };

      migrated.pages.push(normalizedPage);

      (page.sections || []).forEach((section) => {
        const sectionId = section.id || `section-${Math.random().toString(36).slice(2, 8)}`;
        const objectOrder = [];
        sectionOrder.push(sectionId);
        migrated.sections.push({
          id: sectionId,
          pageId,
          name: section.name || "Section",
          mode: section.type === "canvas" ? "canvas" : "flow",
          legacyType: section.type || "flow",
          visible: section.visible !== false,
          minHeight: Number(section.minHeight) || 320,
          tone: section.tone || "#fbf6ef",
          title: section.title || "",
          text: section.text || "",
          galleryRows: Number(section.galleryRows) || undefined,
          galleryCols: Number(section.galleryCols) || undefined,
          galleryGap: Number(section.galleryGap) || undefined,
          objectOrder
        });

        legacyLayers
          .filter((layer) => layer.pageId === pageId && layer.sectionId === sectionId)
          .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
          .forEach((layer) => {
            const objectId = layer.id || `obj-${Math.random().toString(36).slice(2, 8)}`;
            objectOrder.push(objectId);
            migrated.objects.push({
              id: objectId,
              pageId,
              sectionId,
              kind: layer.type === "text" ? (layer.textPreset === "heading" ? "heading" : "text") : layer.type === "decor" ? "divider" : layer.type,
              name: layer.name || "Object",
              frame: {
                x: Number(layer.x) || 0,
                y: Number(layer.y) || 0,
                w: Number(layer.width) || 160,
                h: Number(layer.height) || 60,
                rotation: Number(layer.rotation) || 0
              },
              style: {
                opacity: Number(layer.opacity) || 1,
                fill: layer.fill || "#ffffff",
                stroke: layer.stroke || "transparent",
                strokeWidth: Number(layer.strokeWidth) || 0,
                radius: Number(layer.radius) || 0,
                shadow: Number(layer.shadow) || 0,
                padding: Number(layer.padding) || 0,
                textColor: layer.type === "text" ? layer.fill || "#201914" : "#201914",
                fontSize: Number(layer.fontSize) || 16,
                fontWeight: Number(layer.fontWeight) || 400,
                lineHeight: Number(layer.lineHeight) || 1.4,
                letterSpacing: Number(layer.letterSpacing) || 0,
                textAlign: layer.textAlign || "left",
                fitMode: layer.fitMode || "cover",
                overlay: Number(layer.overlay) || 0,
                shapeVariant: layer.shapeVariant || "rectangle",
                zIndex: Number(layer.zIndex) || 1
              },
              content: {
                text: layer.content || "",
                caption: layer.caption || "",
                link: layer.link || ""
              },
              styleClass: layer.styleClass || "",
              componentKey: layer.componentKey || "",
              media: {
                assetId: "",
                url: layer.image || ""
              },
              motion: normalizeMotion(layer.motion),
              interactions: normalizeInteractions(layer.interactions),
              responsive: normalizeResponsive(layer.responsive),
              visible: layer.visible !== false,
              locked: Boolean(layer.locked)
            });
          });
      });
    });

    if (!migrated.pages.length || !migrated.sections.length) {
      return schema.createDefaultSite();
    }

    migrated.regions = Array.isArray(legacy.regions) ? legacy.regions : generateDefaultRegions(migrated.pages, migrated.sections);
    migrated.publishedSnapshot = legacy.publishedSnapshot ? migrateSiteData(legacy.publishedSnapshot) : null;

    return migrated;
  }

  function compactSiteMedia(site) {
    const next = deepClone(site);
    const assetMap = new Map((next.assets || []).map((asset) => [asset.id, asset.url]));
    next.objects = (next.objects || []).map((object) => {
      const media = object.media || {};
      const content = object.content || {};
      const effectiveAssetId = media.assetId || content.imageAssetId || "";
      const effectiveUrl = media.url || content.imageUrl || (effectiveAssetId ? assetMap.get(effectiveAssetId) || "" : "");
      if (!effectiveAssetId && !effectiveUrl) return object;
      return {
        ...object,
        media: {
          ...media,
          assetId: effectiveAssetId,
          url: effectiveUrl
        },
        content: {
          ...content,
          imageAssetId: effectiveAssetId,
          imageUrl: effectiveUrl
        }
      };
    });
    next.data = {
      ...(next.data || {}),
      gallerySlots: (next.data?.gallerySlots || []).map((slot) => {
        if (!slot.assetId) return slot;
        return {
          ...slot,
          mediaUrl: slot.mediaUrl && slot.mediaUrl !== assetMap.get(slot.assetId) && !slot.mediaUrl.startsWith("data:")
            ? slot.mediaUrl
            : ""
        };
      })
    };
    if (next.publishedSnapshot) {
      next.publishedSnapshot = compactSiteMedia(next.publishedSnapshot);
    }
    return next;
  }

  function normalizeCurrentData(value) {
    const base = schema.createDefaultSite();
    const next = deepClone(base);
    next.meta = { ...base.meta, ...(value.meta || {}) };
    next.revisions = Array.isArray(value.revisions) ? value.revisions.slice(0, 20) : [];
    next.reusableBlocks = Array.isArray(value.reusableBlocks) ? value.reusableBlocks : [];
    next.site = { ...next.site, ...(value.site || {}) };
    next.site.theme = { ...base.site.theme, ...(value.site?.theme || {}) };
    next.site.cursor = { ...base.site.cursor, ...(value.site?.cursor || {}) };
    next.site.header = { ...base.site.header, ...(value.site?.header || {}) };
    next.site.footer = { ...base.site.footer, ...(value.site?.footer || {}) };
    next.site.security = { ...base.site.security, ...(value.site?.security || {}) };
    next.pages = Array.isArray(value.pages) && value.pages.length
      ? value.pages.map((page) => ({
          ...page,
          status: page.status || "draft",
          canvas: normalizeCanvas(page, next.site.theme.bg),
          seo: {
            title: page.seo?.title || `${page.title || "Untitled Page"} | Atelier Ledger`,
            description: page.seo?.description || ""
          }
        }))
      : base.pages;
    next.sections = Array.isArray(value.sections) && value.sections.length ? value.sections : base.sections;
    next.regions = Array.isArray(value.regions) && value.regions.length ? value.regions : generateDefaultRegions(next.pages, next.sections);
    next.assets = Array.isArray(value.assets) ? value.assets.map(normalizeAsset) : [];
    next.objects = Array.isArray(value.objects) ? value.objects.map((object) => ({
      ...object,
      styleClass: object.styleClass || "",
      componentKey: object.componentKey || "",
      media: normalizeObjectMedia(object, next.assets),
      content: {
        ...(object.content || {}),
        imageUrl: object.content?.imageUrl || object.media?.url || "",
        imageAssetId: object.content?.imageAssetId || object.media?.assetId || ""
      },
      motion: normalizeMotion(object.motion),
      interactions: normalizeInteractions(object.interactions),
      responsive: normalizeResponsive(object.responsive)
    })) : base.objects;
    next.data = {
      gallerySlots: Array.isArray(value.data?.gallerySlots) ? value.data.gallerySlots.map(normalizeGallerySlot) : base.data.gallerySlots,
      diaryItems: Array.isArray(value.data?.diaryItems) ? value.data.diaryItems : base.data.diaryItems,
      calendarItems: Array.isArray(value.data?.calendarItems) ? value.data.calendarItems : base.data.calendarItems
    };
    next.publishedSnapshot = value.publishedSnapshot ? normalizeCurrentData(value.publishedSnapshot) : null;
    if (!next.pages.some((page) => page.id === next.meta.currentPageId)) {
      next.meta.currentPageId = next.pages[0]?.id || "";
    }
    if (!next.sections.some((section) => section.id === next.meta.currentSectionId && section.pageId === next.meta.currentPageId)) {
      next.meta.currentSectionId = next.pages.find((page) => page.id === next.meta.currentPageId)?.sectionOrder?.[0] || "";
    }
    return next;
  }

  function migrateSiteData(raw) {
    try {
      if (!raw || typeof raw !== "object") return schema.createDefaultSite();
      if (Array.isArray(raw.sections) && Array.isArray(raw.objects)) {
        return normalizeCurrentData(raw);
      }
      if (Array.isArray(raw.pages) && raw.pages.some((page) => Array.isArray(page.sections))) {
        return migrateLegacyData(raw);
      }
      return schema.createDefaultSite();
    } catch {
      return schema.createDefaultSite();
    }
  }

  function loadSite() {
    try {
      const stored = localStorage.getItem(schema.STORAGE_KEY);
      const storedAssets = localStorage.getItem(schema.ASSET_STORAGE_KEY);
      const storedPublished = localStorage.getItem(schema.PUBLISHED_STORAGE_KEY);
      if (!stored && !storedAssets && !storedPublished) return schema.createDefaultSite();
      const parsed = stored ? JSON.parse(stored) : schema.createDefaultSite();
      const parsedAssets = storedAssets ? JSON.parse(storedAssets) : [];
      const merged = migrateSiteData({
        ...parsed,
        assets: Array.isArray(parsedAssets) ? parsedAssets : parsed.assets
      });
      if (storedAssets) {
        merged.assets = Array.isArray(parsedAssets) ? parsedAssets.map(normalizeAsset) : merged.assets;
        merged.objects = (merged.objects || []).map((object) => ({
          ...object,
          media: normalizeObjectMedia(object, merged.assets),
          content: {
            ...(object.content || {}),
            imageUrl: object.content?.imageUrl || object.media?.url || "",
            imageAssetId: object.content?.imageAssetId || object.media?.assetId || ""
          }
        }));
      }
      if (storedPublished) {
        merged.publishedSnapshot = migrateSiteData({
          ...JSON.parse(storedPublished),
          assets: merged.assets
        });
        merged.publishedSnapshot.assets = merged.assets;
      }
      return merged;
    } catch {
      return schema.createDefaultSite();
    }
  }

  function saveSite(site) {
    const safe = compactSiteMedia(migrateSiteData(site));
    const mainPayload = {
      ...safe,
      assets: [],
      publishedSnapshot: null
    };
    const assetsPayload = safe.assets || [];
    const publishedPayload = safe.publishedSnapshot
      ? {
          ...safe.publishedSnapshot,
          assets: [],
          publishedSnapshot: null
        }
      : null;
    const mainJson = JSON.stringify(mainPayload);
    const assetsJson = JSON.stringify(assetsPayload);
    const shouldUpdatePublished = safe.meta?.lastPublishedAt && safe.meta.lastPublishedAt !== publishedVersionCache;
    const publishedJson = publishedPayload && shouldUpdatePublished ? JSON.stringify(publishedPayload) : "";
    if (localStorage.getItem(schema.STORAGE_KEY) !== mainJson) {
      localStorage.setItem(schema.STORAGE_KEY, mainJson);
    }
    if (localStorage.getItem(schema.ASSET_STORAGE_KEY) !== assetsJson) {
      localStorage.setItem(schema.ASSET_STORAGE_KEY, assetsJson);
    }
    if (publishedPayload && shouldUpdatePublished) {
      if (localStorage.getItem(schema.PUBLISHED_STORAGE_KEY) !== publishedJson) {
        localStorage.setItem(schema.PUBLISHED_STORAGE_KEY, publishedJson);
      }
      publishedVersionCache = safe.meta.lastPublishedAt;
    } else {
      if (!publishedPayload) {
        localStorage.removeItem(schema.PUBLISHED_STORAGE_KEY);
        publishedVersionCache = "";
      }
    }
    return safe;
  }

  window.AtelierStore = {
    loadSite,
    saveSite,
    migrateSiteData,
    normalizeAsset,
    normalizeGallerySlot
  };
})();
