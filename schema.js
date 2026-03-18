(function () {
  const STORAGE_KEY = "atelier-ledger-builder-v3";
  const ASSET_STORAGE_KEY = "atelier-ledger-builder-assets-v1";
  const PUBLISHED_STORAGE_KEY = "atelier-ledger-builder-published-v1";

  function buildDefaultCanvas(page, site, sections) {
    const pageSections = sections.filter((section) => section.pageId === page.id);
    const sectionHeight = pageSections.reduce((total, section, index) => total + (section.minHeight || 320) + (index ? 48 : 0), 0);
    return {
      width: 1440,
      minHeight: Math.max(1600, sectionHeight + 420),
      background: {
        mode: page.background?.mode || "color",
        color: page.background?.color || site.site.theme.bg
      },
      guides: true,
      snap: true
    };
  }

  function buildDefaultRegions(pages, sections) {
    return pages.flatMap((page) => {
      const canvas = page.canvas || buildDefaultCanvas(page, { site: { theme: { bg: page.background?.color || "#f6f0e7" } } }, sections);
      const headerHeight = 120;
      const footerHeight = 220;
      const mainY = headerHeight + 24;
      const mainHeight = Math.max(960, canvas.minHeight - headerHeight - footerHeight - 96);
      const footerY = mainY + mainHeight + 32;
      return [
        { id: `${page.id}-region-header`, pageId: page.id, kind: "header", name: "Header Region", frame: { x: 0, y: 0, w: canvas.width, h: headerHeight }, visible: true, locked: false },
        { id: `${page.id}-region-main`, pageId: page.id, kind: "main", name: "Main Region", frame: { x: 0, y: mainY, w: canvas.width, h: mainHeight }, visible: true, locked: false },
        { id: `${page.id}-region-footer`, pageId: page.id, kind: "footer", name: "Footer Region", frame: { x: 0, y: footerY, w: canvas.width, h: footerHeight }, visible: true, locked: false }
      ];
    });
  }

  function createDefaultSite() {
    const site = {
      meta: {
        lastSavedAt: "",
        lastPublishedAt: "",
        currentPageId: "page-home",
        currentSectionId: "section-home-hero"
      },
      revisions: [],
      reusableBlocks: [],
      regions: [],
      site: {
        id: "site-1",
        brand: "Atelier Ledger",
        tagline: "Curated portfolio and visual archive",
        logoText: "AL",
        theme: {
          bg: "#f6f0e7",
          surface: "#fffaf4",
          ink: "#201914",
          accent: "#b27b57"
        },
        cursor: {
          mode: "default",
          url: "",
          hotspotX: 4,
          hotspotY: 4
        },
        header: {
          visible: true,
          sticky: true,
          transparent: false,
          layout: "center-nav",
          objectIds: []
        },
        footer: {
          visible: true,
          layout: "editorial",
          title: "Atelier Ledger",
          text: "Private archive, public exhibition.",
          objectIds: []
        },
        security: {
          adminPassword: "atelier2026",
          uploadPassword: "archive2026"
        }
      },
      pages: [
        {
          id: "page-home",
          title: "Home",
          slug: "home",
          status: "draft",
          seo: {
            title: "Atelier Ledger | Home",
            description: "Curated portfolio and visual archive."
          },
          showInNav: true,
          parentId: "",
          background: {
            mode: "inherit",
            color: "#f6f0e7"
          },
          headerOverride: {
            enabled: false,
            visible: true,
            sticky: true,
            transparent: false
          },
          footerOverride: {
            enabled: false,
            visible: true,
            layout: "inherit"
          },
          sectionOrder: ["section-home-hero", "section-home-intro", "section-home-body"]
        },
        {
          id: "page-gallery",
          title: "Gallery",
          slug: "gallery",
          status: "draft",
          seo: {
            title: "Atelier Ledger | Gallery",
            description: "Curated visual archives and project groups."
          },
          showInNav: true,
          parentId: "",
          background: {
            mode: "inherit",
            color: "#f6f0e7"
          },
          headerOverride: {
            enabled: false,
            visible: true,
            sticky: true,
            transparent: false
          },
          footerOverride: {
            enabled: false,
            visible: true,
            layout: "inherit"
          },
          sectionOrder: ["section-gallery-hero", "section-gallery-canvas", "section-gallery-grid"]
        },
        {
          id: "page-diary",
          title: "Diary",
          slug: "diary",
          status: "draft",
          seo: {
            title: "Atelier Ledger | Diary",
            description: "Process notes, reflective entries, and editorial fragments."
          },
          showInNav: true,
          parentId: "",
          background: {
            mode: "inherit",
            color: "#f6f0e7"
          },
          headerOverride: {
            enabled: false,
            visible: true,
            sticky: true,
            transparent: false
          },
          footerOverride: {
            enabled: false,
            visible: true,
            layout: "inherit"
          },
          sectionOrder: ["section-diary-hero", "section-diary-canvas", "section-diary-feed"]
        },
        {
          id: "page-calendar",
          title: "Calendar",
          slug: "calendar",
          status: "draft",
          seo: {
            title: "Atelier Ledger | Calendar",
            description: "Exhibitions, reviews, milestones, and studio deadlines."
          },
          showInNav: true,
          parentId: "",
          background: {
            mode: "inherit",
            color: "#f6f0e7"
          },
          headerOverride: {
            enabled: false,
            visible: true,
            sticky: true,
            transparent: false
          },
          footerOverride: {
            enabled: false,
            visible: true,
            layout: "inherit"
          },
          sectionOrder: ["section-calendar-hero", "section-calendar-canvas", "section-calendar-grid"]
        }
      ],
      sections: [
        {
          id: "section-home-hero",
          pageId: "page-home",
          name: "Hero",
          mode: "flow",
          legacyType: "hero",
          visible: true,
          minHeight: 640,
          tone: "#f3eadf",
          title: "Build a portfolio that feels like a museum opening night.",
          text: "Atelier Ledger presents work, notes, and future events as one living archive.",
          objectOrder: ["obj-home-1", "obj-home-2", "obj-home-3"]
        },
        {
          id: "section-home-intro",
          pageId: "page-home",
          name: "Intro",
          mode: "flow",
          legacyType: "text",
          visible: true,
          minHeight: 260,
          tone: "#fbf6ef",
          title: "Quiet Currency",
          text: "A sequence of still-life compositions, process fragments, and editorial notes arranged as a tactile online exhibition.",
          objectOrder: []
        },
        {
          id: "section-home-body",
          pageId: "page-home",
          name: "Body Canvas",
          mode: "canvas",
          legacyType: "canvas",
          visible: true,
          minHeight: 360,
          tone: "#f1e7da",
          title: "",
          text: "",
          objectOrder: ["obj-home-4"]
        },
        {
          id: "section-gallery-hero",
          pageId: "page-gallery",
          name: "Gallery Hero",
          mode: "flow",
          legacyType: "hero",
          visible: true,
          minHeight: 500,
          tone: "#efe4d6",
          title: "Curated visual archives and exhibition-led project groups.",
          text: "A page dedicated to image-led storytelling, project groupings, and visual sequencing with room for strong art direction.",
          objectOrder: []
        },
        {
          id: "section-gallery-canvas",
          pageId: "page-gallery",
          name: "Gallery Canvas",
          mode: "canvas",
          legacyType: "canvas",
          visible: true,
          minHeight: 500,
          tone: "#f7f0e7",
          title: "",
          text: "",
          objectOrder: ["obj-gallery-1"]
        },
        {
          id: "section-gallery-grid",
          pageId: "page-gallery",
          name: "Gallery Grid",
          mode: "flow",
          legacyType: "gallery",
          visible: true,
          minHeight: 320,
          tone: "#fbf6ef",
          title: "Collections",
          text: "",
          galleryRows: 3,
          galleryCols: 3,
          galleryGap: 28,
          objectOrder: []
        },
        {
          id: "section-diary-hero",
          pageId: "page-diary",
          name: "Diary Hero",
          mode: "flow",
          legacyType: "hero",
          visible: true,
          minHeight: 420,
          tone: "#f4ede6",
          title: "Process notes, reflective entries, and editorial fragments.",
          text: "A separate diary page for writing, image notes, timestamps, and softer long-form storytelling.",
          objectOrder: []
        },
        {
          id: "section-diary-canvas",
          pageId: "page-diary",
          name: "Diary Canvas",
          mode: "canvas",
          legacyType: "canvas",
          visible: true,
          minHeight: 420,
          tone: "#f8f2ea",
          title: "",
          text: "",
          objectOrder: ["obj-diary-1"]
        },
        {
          id: "section-diary-feed",
          pageId: "page-diary",
          name: "Diary Feed",
          mode: "flow",
          legacyType: "diary",
          visible: true,
          minHeight: 260,
          tone: "#fbf6ef",
          title: "Latest notes",
          text: "",
          objectOrder: []
        },
        {
          id: "section-calendar-hero",
          pageId: "page-calendar",
          name: "Calendar Hero",
          mode: "flow",
          legacyType: "hero",
          visible: true,
          minHeight: 420,
          tone: "#f0e7dc",
          title: "Exhibitions, reviews, milestones, and studio deadlines.",
          text: "A dedicated planning page for schedule-based communication, launches, exhibition dates, and production checkpoints.",
          objectOrder: []
        },
        {
          id: "section-calendar-canvas",
          pageId: "page-calendar",
          name: "Calendar Canvas",
          mode: "canvas",
          legacyType: "canvas",
          visible: true,
          minHeight: 380,
          tone: "#f8f1e8",
          title: "",
          text: "",
          objectOrder: ["obj-calendar-1"]
        },
        {
          id: "section-calendar-grid",
          pageId: "page-calendar",
          name: "Calendar Grid",
          mode: "flow",
          legacyType: "calendar",
          visible: true,
          minHeight: 260,
          tone: "#fbf6ef",
          title: "Upcoming",
          text: "",
          objectOrder: []
        }
      ],
      objects: [
        {
          id: "obj-home-1",
          pageId: "page-home",
          sectionId: "section-home-hero",
          kind: "frame",
          name: "Backdrop",
          frame: { x: 40, y: 30, w: 640, h: 380, rotation: -2 },
          style: { opacity: 1, fill: "#f6efe6", stroke: "#d8c5af", strokeWidth: 1, radius: 34, shadow: 22, padding: 0, textColor: "#201914", fitMode: "cover", overlay: 0.2, shapeVariant: "rectangle", zIndex: 1 },
          content: { text: "", caption: "", link: "" },
          motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "none" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        },
        {
          id: "obj-home-2",
          pageId: "page-home",
          sectionId: "section-home-hero",
          kind: "image",
          name: "Image",
          frame: { x: 100, y: 78, w: 320, h: 230, rotation: 0 },
          style: { opacity: 1, fill: "#fff", stroke: "#fff", strokeWidth: 0, radius: 22, shadow: 28, padding: 0, textColor: "#201914", fitMode: "cover", overlay: 0.2, shapeVariant: "rectangle", zIndex: 2 },
          content: { text: "", caption: "Collection view", link: "" },
          media: { assetId: "", url: "linear-gradient(145deg, #796556, #2d2621)" },
          motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "zoom" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        },
        {
          id: "obj-home-3",
          pageId: "page-home",
          sectionId: "section-home-hero",
          kind: "heading",
          name: "Headline",
          frame: { x: 380, y: 100, w: 240, h: 120, rotation: 0 },
          style: { opacity: 1, fill: "transparent", stroke: "#000000", strokeWidth: 0, radius: 0, shadow: 0, padding: 6, textColor: "#211c18", fontSize: 46, fontWeight: 600, lineHeight: 1, letterSpacing: -1.2, textAlign: "left", shapeVariant: "rectangle", zIndex: 3 },
          content: { text: "Curated for stillness.", caption: "", link: "" },
          motion: { preset: "fade-up", trigger: "load", duration: 500, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "lift" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        },
        {
          id: "obj-home-4",
          pageId: "page-home",
          sectionId: "section-home-body",
          kind: "text",
          name: "Body Note",
          frame: { x: 70, y: 70, w: 360, h: 120, rotation: 0 },
          style: { opacity: 1, fill: "transparent", stroke: "#000000", strokeWidth: 0, radius: 0, shadow: 0, padding: 8, textColor: "#3f3833", fontSize: 28, fontWeight: 500, lineHeight: 1.2, letterSpacing: -0.3, textAlign: "left", shapeVariant: "rectangle", zIndex: 1 },
          content: { text: "A private studio translated into a public exhibition.", caption: "", link: "" },
          motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "none" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        },
        {
          id: "obj-gallery-1",
          pageId: "page-gallery",
          sectionId: "section-gallery-canvas",
          kind: "image",
          name: "Archive Image",
          frame: { x: 80, y: 60, w: 260, h: 340, rotation: -4 },
          style: { opacity: 1, fill: "#fff", stroke: "#fff", strokeWidth: 0, radius: 20, shadow: 20, padding: 0, textColor: "#201914", fitMode: "cover", overlay: 0.2, shapeVariant: "rectangle", zIndex: 1 },
          content: { text: "", caption: "Archive sheet", link: "" },
          media: { assetId: "", url: "linear-gradient(145deg, #cab29f, #8b6d58)" },
          motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "zoom" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        },
        {
          id: "obj-diary-1",
          pageId: "page-diary",
          sectionId: "section-diary-canvas",
          kind: "text",
          name: "Margin Note",
          frame: { x: 70, y: 80, w: 260, h: 180, rotation: 0 },
          style: { opacity: 1, fill: "transparent", stroke: "#000000", strokeWidth: 0, radius: 0, shadow: 0, padding: 8, textColor: "#5a514a", fontSize: 24, fontWeight: 400, lineHeight: 1.45, letterSpacing: 0, textAlign: "left", shapeVariant: "rectangle", zIndex: 1 },
          content: { text: "Fragments, timestamps, and process notes can live as a page-sized composition instead of a fixed template.", caption: "", link: "" },
          motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "none" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        },
        {
          id: "obj-calendar-1",
          pageId: "page-calendar",
          sectionId: "section-calendar-canvas",
          kind: "divider",
          name: "Timeline",
          frame: { x: 80, y: 140, w: 540, h: 4, rotation: 0 },
          style: { opacity: 1, fill: "#3f3833", stroke: "#3f3833", strokeWidth: 0, radius: 999, shadow: 0, padding: 0, textColor: "#201914", fitMode: "cover", overlay: 0, shapeVariant: "line", zIndex: 1 },
          content: { text: "", caption: "", link: "" },
          motion: { preset: "none", trigger: "load", duration: 400, delay: 0, easing: "ease-out", loop: false },
          interactions: { clickAction: "none", clickTarget: "", hoverEffect: "none" },
          responsive: { tablet: {}, mobile: {} },
          visible: true,
          locked: false
        }
      ],
      assets: [],
      data: {
        gallerySlots: [
          { id: "section-gallery-grid-slot-1", sectionId: "section-gallery-grid", order: 0, mediaType: "image", mediaUrl: "linear-gradient(140deg, #dcc8b2, #8b6f58 75%)", assetId: "", title: "Silent Objects", date: "March 2026", text: "Editorial still-life series exploring ritual, memory, and material weight.", spanCols: 1, spanRows: 1, x: 70, y: 40, width: 250, height: 320, cropX: 50, cropY: 50, cropScale: 100, titleX: 0, titleY: 338, dateX: 0, dateY: 388, titleSize: 34, dateSize: 16 },
          { id: "section-gallery-grid-slot-2", sectionId: "section-gallery-grid", order: 1, mediaType: "image", mediaUrl: "linear-gradient(140deg, #473e39, #161311)", assetId: "", title: "Night Ledger", date: "April 2026", text: "Photographic fragments and type studies assembled as nocturnal notes.", spanCols: 1, spanRows: 1, x: 380, y: 100, width: 210, height: 240, cropX: 50, cropY: 50, cropScale: 100, titleX: 0, titleY: 258, dateX: 0, dateY: 304, titleSize: 26, dateSize: 15 },
          { id: "section-gallery-grid-slot-3", sectionId: "section-gallery-grid", order: 2, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, x: 760, y: 40, width: 300, height: 440, cropX: 50, cropY: 50, cropScale: 100, titleX: 0, titleY: 458, dateX: 0, dateY: 504, titleSize: 34, dateSize: 16 },
          { id: "section-gallery-grid-slot-4", sectionId: "section-gallery-grid", order: 3, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, cropX: 50, cropY: 50, cropScale: 100 },
          { id: "section-gallery-grid-slot-5", sectionId: "section-gallery-grid", order: 4, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, cropX: 50, cropY: 50, cropScale: 100 },
          { id: "section-gallery-grid-slot-6", sectionId: "section-gallery-grid", order: 5, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, cropX: 50, cropY: 50, cropScale: 100 },
          { id: "section-gallery-grid-slot-7", sectionId: "section-gallery-grid", order: 6, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, cropX: 50, cropY: 50, cropScale: 100 },
          { id: "section-gallery-grid-slot-8", sectionId: "section-gallery-grid", order: 7, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, cropX: 50, cropY: 50, cropScale: 100 },
          { id: "section-gallery-grid-slot-9", sectionId: "section-gallery-grid", order: 8, mediaType: "", mediaUrl: "", assetId: "", title: "", date: "", text: "", spanCols: 1, spanRows: 1, cropX: 50, cropY: 50, cropScale: 100 }
        ],
        diaryItems: [
          { date: "March 10", title: "Collecting image fragments for the spring release", text: "Polaroids, exhibition scans, and material samples begin to shape the next edit." },
          { date: "March 04", title: "Typography tests for long-form captions", text: "Refining line height and width to keep dense text calm and readable." },
          { date: "February 27", title: "Early storyboard for the new gallery sequence", text: "Layering cinematic transitions with static layouts to preserve restraint." }
        ],
        calendarItems: [
          { date: "Mar 22", title: "Collector preview", text: "Private digital viewing room opens for selected clients.", accent: false },
          { date: "Apr 03", title: "Diary dispatch", text: "Release a new journal entry and behind-the-scenes image set.", accent: false },
          { date: "Apr 18", title: "Exhibition proposal deadline", text: "Finalize concept boards, case studies, and contact package.", accent: false },
          { date: "May 02", title: "Site relaunch", text: "Publish the refreshed edition with a new hero composition from the admin panel.", accent: true }
        ]
      },
      publishedSnapshot: null
    };

    site.pages = site.pages.map((page) => ({
      ...page,
      canvas: buildDefaultCanvas(page, site, site.sections)
    }));
    site.regions = buildDefaultRegions(site.pages, site.sections);
    site.objects = site.objects.map((object) => ({
      ...object,
      styleClass: object.styleClass || "",
      componentKey: object.componentKey || ""
    }));

    return site;
  }

  window.AtelierSchema = {
    STORAGE_KEY,
    ASSET_STORAGE_KEY,
    PUBLISHED_STORAGE_KEY,
    createDefaultSite
  };
})();
