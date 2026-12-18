(() => {
  const PAGE_KEYS = ["studio", "offline-videos", "wallet", "promote", "settings-page"];
  const OFFLINE_STORE_KEY = "texus_offline_downloaded_reels_v1";

  const state = {
    user: {
      id: "user_1",
      name: "TexUs Creator",
      handle: "@texus_creator",
      email: "creator@texus.app",
      age: 17,
      dob: "2009-05-14",
      country: "South Africa",
      currency: "ZAR",
      currencySymbol: "R",
      walletBalance: 420.5,
      verified: false,
      theme: localStorage.getItem("texus_theme") || "pink-glass"
    },
    videos: [
      {
        id: "vid_101",
        ownerId: "user_1",
        authorName: "TexUs Creator",
        handle: "@texus_creator",
        caption: "Behind the scenes edit #texus",
        views: 1840,
        likes: 312,
        videoUrl: ""
      },
      {
        id: "vid_102",
        ownerId: "user_1",
        authorName: "TexUs Creator",
        handle: "@texus_creator",
        caption: "New reel transition test",
        views: 960,
        likes: 145,
        videoUrl: ""
      },
      {
        id: "vid_201",
        ownerId: "user_2",
        authorName: "Maya",
        handle: "@maya",
        caption: "Weekend city walk",
        views: 7420,
        likes: 1120,
        videoUrl: ""
      }
    ],
    packages: [
      { id: "pkg_followers", label: "Get More Followers", perk: "+250 followers", cost: 45 },
      { id: "pkg_likes", label: "Get More Likes", perk: "+500 likes", cost: 30 },
      { id: "pkg_views", label: "Get More Views", perk: "+2,500 views", cost: 55 },
      { id: "pkg_profile_views", label: "Get More Profile Views", perk: "+1,200 profile views", cost: 35 }
    ],
    selectedPromoteVideoId: "vid_101"
  };

  function applyTheme(themeName) {
    state.user.theme = themeName;
    document.body.setAttribute("data-theme", themeName);
    localStorage.setItem("texus_theme", themeName);
  }

  function syncTopbar() {
    const avatarEl = document.getElementById("topbarAvatar");
    const userEl = document.getElementById("topbarUsername");
    if (avatarEl) avatarEl.textContent = state.user.name.charAt(0).toUpperCase();
    if (userEl) userEl.textContent = state.user.handle;
    applyTheme(state.user.theme);
  }

  // Settings Modal Controls
  const settingsSheetModal = document.getElementById("settingsSheetModal");

  function openSettingsSheet() {
    if (settingsSheetModal) settingsSheetModal.classList.add("open");
  }

  function closeSettingsSheet() {
    if (settingsSheetModal) settingsSheetModal.classList.remove("open");
  }

  document.getElementById("openSettingsMenuBtn")?.addEventListener("click", openSettingsSheet);
  document.getElementById("homeQuickMenuBtn")?.addEventListener("click", openSettingsSheet);
  document.getElementById("closeSettingsSheetBtn")?.addEventListener("click", closeSettingsSheet);

  settingsSheetModal?.addEventListener("click", (e) => {
    if (e.target === settingsSheetModal) closeSettingsSheet();
  });

  function buildPageUrl(pageKey) {
    const url = new URL(window.location.href);
    url.searchParams.set("page", pageKey);
    url.hash = `#${pageKey}`;
    return url.toString();
  }

  function activatePage(pageKey) {
    const validKey = PAGE_KEYS.includes(pageKey) ? pageKey : "home";
    document.querySelectorAll(".tex-page").forEach((section) => {
      section.hidden = true;
    });
    document.body.classList.remove("reels-fullscreen");

    const activeSection = document.getElementById(`view-${validKey}`);
    if (activeSection) {
      activeSection.hidden = false;
    }

    if (validKey === "studio") renderStudioPage();
    if (validKey === "offline-videos") renderOfflineVideosPage();
    if (validKey === "wallet") renderWalletPage();
    if (validKey === "promote") renderPromotePage();
    if (validKey === "settings-page") renderSettingsPage();
  }

  // Clicking any button in the Settings menu opens a new tab for that page
  document.querySelectorAll("[data-launch-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pageKey = btn.getAttribute("data-launch-page");
      closeSettingsSheet();
      const targetUrl = buildPageUrl(pageKey);
      const newTab = window.open(targetUrl, "_blank", "noopener,noreferrer");
      if (!newTab) {
        window.location.href = targetUrl;
      }
    });
  });

  document.querySelectorAll("[data-go-home]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.delete("page");
      history.replaceState(null, "", url.pathname + url.search);
      activatePage("home");
    });
  });

  // 1. TexUs Studio (Insights, Overview, Performance, Content)
  function renderStudioPage(filter = "all") {
    const myVideos = state.videos.filter((v) => v.ownerId === state.user.id);
    const totalViews = myVideos.reduce((sum, v) => sum + v.views, 0);
    const totalLikes = myVideos.reduce((sum, v) => sum + v.likes, 0);
    const engRate = totalViews > 0 ? ((totalLikes / totalViews) * 100).toFixed(1) : "0.0";

    const sections = {
      overview: document.getElementById("studioOverviewBlock"),
      insights: document.getElementById("studioInsightsBlock"),
      performance: document.getElementById("studioPerformanceBlock"),
      content: document.getElementById("studioContentBlock")
    };

    Object.entries(sections).forEach(([key, el]) => {
      if (el) el.hidden = filter !== "all" && filter !== key;
    });

    const overviewCards = document.getElementById("studioOverviewCards");
    if (overviewCards) {
      overviewCards.innerHTML = `
        <div class="studio-stat-card"><strong>${totalViews.toLocaleString()}</strong><span>Total Views</span></div>
        <div class="studio-stat-card"><strong>${totalLikes.toLocaleString()}</strong><span>Total Likes</span></div>
        <div class="studio-stat-card"><strong>${myVideos.length}</strong><span>Your Videos</span></div>
      `;
    }

    const insightsCard = document.getElementById("studioInsightsCard");
    if (insightsCard) {
      insightsCard.innerHTML = `
        <p><strong>Audience Insights:</strong> Peak engagement happens in the evening, with strong completion on short reels.</p>
        <p style="margin-top:6px;"><strong>Primary Audience Location:</strong> ${state.user.country}</p>
      `;
    }

    const performanceCard = document.getElementById("studioPerformanceCard");
    if (performanceCard) {
      performanceCard.innerHTML = `
        <p><strong>Engagement Rate:</strong> ${engRate}% likes per view</p>
        <p style="margin-top:6px;"><strong>Watch Momentum:</strong> Steady growth across your published reels.</p>
      `;
    }

    const contentList = document.getElementById("studioContentList");
    if (contentList) {
      contentList.innerHTML = myVideos.length
        ? myVideos
            .map(
              (vid) => `
              <div class="member-row-card">
                <div>
                  <div class="post-author-name">${vid.caption}</div>
                  <div class="post-author-handle">${vid.views.toLocaleString()} views · ${vid.likes.toLocaleString()} likes</div>
                </div>
                <span class="status-tag">Published</span>
              </div>
            `
            )
            .join("")
        : `<div class="empty-state">No content items available yet.</div>`;
    }
  }

  document.querySelectorAll("[data-studio-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-studio-filter");
      document.querySelectorAll("[data-studio-filter]").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderStudioPage(filter);
    });
  });

  // 2. Offline Videos (Reels layout + automatic download for data-free watching)
  async function autoDownloadAllReels(reels) {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_STORE_KEY) || "[]");
    const knownIds = new Set(existing.map((item) => item.id));

    for (const reel of reels) {
      if (!knownIds.has(reel.id)) {
        if (reel.videoUrl && "caches" in window) {
          try {
            const cache = await caches.open("texus-offline-media-v1");
            await cache.add(reel.videoUrl);
          } catch (_) {
            // Keep offline record even when sample URL is empty or cross-origin
          }
        }
        existing.push({
          ...reel,
          offlineSaved: true,
          savedAt: new Date().toISOString()
        });
      }
    }

    localStorage.setItem(OFFLINE_STORE_KEY, JSON.stringify(existing));
    return existing;
  }

  async function renderOfflineVideosPage() {
    document.body.classList.add("reels-fullscreen");
    const statusEl = document.getElementById("offlineDownloadStatus");
    const container = document.getElementById("offlineReelsContainer");
    if (!container) return;

    const downloadedReels = await autoDownloadAllReels(state.videos);

    if (statusEl) {
      statusEl.textContent = `Downloaded ${downloadedReels.length} reel(s) automatically • Watchable without using data`;
    }

    container.innerHTML = downloadedReels
      .map(
        (reel) => `
        <article class="reel-card">
          ${
            reel.videoUrl
              ? `<video class="reel-video-player" src="${reel.videoUrl}" controls playsinline loop></video>`
              : `
                <div class="reel-placeholder-art">
                  <div style="font-size:42px;">🎬</div>
                  <div style="font-size:16px; font-weight:900;">${reel.caption}</div>
                  <div style="font-size:12px; opacity:0.85;">Stored locally for offline playback</div>
                </div>
              `
          }
          <div class="reel-top-bar">
            <span class="reel-top-username-pill">${reel.handle}</span>
            <span class="reel-glass-pill">Offline Ready • No Data</span>
          </div>
          <div class="reel-bottom-meta">
            <div class="reel-bottom-handle">${reel.authorName}</div>
            <div class="reel-bottom-caption">${reel.caption}</div>
          </div>
        </article>
      `
      )
      .join("");
  }

  // 3. Tex Wallet (Balance + User Currency next to it + TexUs Studio info below)
  function renderWalletPage() {
    const amountEl = document.getElementById("walletMoneyAmount");
    const badgeEl = document.getElementById("walletCurrencyBadge");
    const selectEl = document.getElementById("walletCurrencySelect");
    const studioInfoEl = document.getElementById("walletStudioInfoBody");

    const formatted = `${state.user.currencySymbol}${Number(state.user.walletBalance).toFixed(2)}`;
    if (amountEl) amountEl.textContent = formatted;
    if (badgeEl) badgeEl.textContent = state.user.currency;

    if (selectEl) {
      selectEl.value = `${state.user.currency}|${state.user.currencySymbol}`;
      selectEl.onchange = () => {
        const [code, symbol] = selectEl.value.split("|");
        state.user.currency = code;
        state.user.currencySymbol = symbol;
        renderWalletPage();
      };
    }

    if (studioInfoEl) {
      const myCount = state.videos.filter((v) => v.ownerId === state.user.id).length;
      studioInfoEl.innerHTML = `
        <p><strong>Studio Account:</strong> ${state.user.name} (${state.user.handle})</p>
        <p style="margin-top:6px;"><strong>Studio Content Count:</strong> ${myCount} video(s) tracked in TexUs Studio.</p>
        <p style="margin-top:6px;">View your full overview, insights, performance, and content inside TexUs Studio.</p>
      `;
    }

    document.getElementById("walletOpenStudioBtn")?.addEventListener("click", () => {
      const url = buildPageUrl("studio");
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) activatePage("studio");
    });
  }

  // 4. Tex Promote (User's videos only + 4 promotion packages)
  function renderPromotePage() {
    const videosGrid = document.getElementById("promoteMyVideosList");
    const packagesGrid = document.getElementById("promotePackagesGrid");
    const statusBanner = document.getElementById("promoteStatusBanner");

    const userOnlyVideos = state.videos.filter((v) => v.ownerId === state.user.id);
    if (!state.selectedPromoteVideoId && userOnlyVideos[0]) {
      state.selectedPromoteVideoId = userOnlyVideos[0].id;
    }

    if (videosGrid) {
      videosGrid.innerHTML = userOnlyVideos.length
        ? userOnlyVideos
            .map(
              (vid) => `
              <button
                type="button"
                class="promote-video-chip ${vid.id === state.selectedPromoteVideoId ? "selected" : ""}"
                data-pick-video="${vid.id}"
              >
                <strong>${vid.caption}</strong>
                <span>${vid.views.toLocaleString()} views · ${vid.likes.toLocaleString()} likes</span>
              </button>
            `
            )
            .join("")
        : `<div class="empty-state">You have no videos available to promote yet.</div>`;

      videosGrid.querySelectorAll("[data-pick-video]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.selectedPromoteVideoId = btn.getAttribute("data-pick-video");
          renderPromotePage();
        });
      });
    }

    if (packagesGrid) {
      packagesGrid.innerHTML = state.packages
        .map(
          (pkg) => `
          <div class="promote-pkg-card">
            <div>
              <div class="post-author-name">${pkg.label}</div>
              <div class="post-author-handle">${pkg.perk} · ${state.user.currencySymbol}${pkg.cost} ${state.user.currency}</div>
            </div>
            <button type="button" class="primary-btn" data-select-pkg="${pkg.id}">Select</button>
          </div>
        `
        )
        .join("");

      packagesGrid.querySelectorAll("[data-select-pkg]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const pkg = state.packages.find((p) => p.id === btn.getAttribute("data-select-pkg"));
          const targetVid = userOnlyVideos.find((v) => v.id === state.selectedPromoteVideoId);
          if (statusBanner && pkg && targetVid) {
            statusBanner.textContent = `Selected "${pkg.label}" (${pkg.perk}) for your video "${targetVid.caption}".`;
          }
        });
      });
    }
  }

  // 5. Settings & TexAi
  function renderSettingsPage() {
    const infoEl = document.getElementById("settingsAccountInfo");
    const detailsEl = document.getElementById("settingsAccountDetails");
    const themeSelect = document.getElementById("settingsThemeSelect");
    const verifyStatusEl = document.getElementById("settingsVerificationStatus");
    const verifyBtn = document.getElementById("settingsVerifyBtn");
    const logoutBtn = document.getElementById("settingsLogoutBtn");

    if (infoEl) {
      infoEl.innerHTML = `
        <p><strong>Name:</strong> ${state.user.name}</p>
        <p style="margin-top:4px;"><strong>Username:</strong> ${state.user.handle}</p>
        <p style="margin-top:4px;"><strong>Email:</strong> ${state.user.email}</p>
      `;
    }

    if (detailsEl) {
      detailsEl.innerHTML = `
        <p><strong>Age:</strong> ${state.user.age}</p>
        <p style="margin-top:4px;"><strong>Date of Birth:</strong> ${state.user.dob}</p>
        <p style="margin-top:4px;"><strong>Country / Currency:</strong> ${state.user.country} (${state.user.currency})</p>
      `;
    }

    if (themeSelect) {
      themeSelect.value = state.user.theme;
      themeSelect.onchange = () => applyTheme(themeSelect.value);
    }

    if (verifyStatusEl) {
      verifyStatusEl.textContent = state.user.verified
        ? "Verification Status: Verified ✓"
        : "Verification Status: Not yet verified";
    }

    if (verifyBtn) {
      verifyBtn.onclick = () => {
        state.user.verified = true;
        renderSettingsPage();
      };
    }

    if (logoutBtn) {
      logoutBtn.onclick = () => {
        if (confirm("Log out of TexUs?")) {
          window.dispatchEvent(new CustomEvent("texus:logout"));
          alert("You have been logged out.");
        }
      };
    }
  }

  function addTexAiMessage(role, text) {
    const box = document.getElementById("texAiChatBox");
    if (!box) return;
    const msg = document.createElement("div");
    msg.className = `texai-msg ${role}`;
    msg.textContent = text;
    box.appendChild(msg);
    box.scrollTop = box.scrollHeight;
  }

  function answerTexAi(promptText) {
    const p = promptText.toLowerCase();
    if (p.includes("studio")) {
      return "TexAi: TexUs Studio has four sections—Overview, Insights, Performance, and Content—to help you review your videos and engagement.";
    }
    if (p.includes("offline") || p.includes("data")) {
      return "TexAi: Offline Videos automatically saves reels for offline playback so you can watch them without using mobile data.";
    }
    if (p.includes("wallet") || p.includes("currency")) {
      return "TexAi: Tex Wallet displays your balance alongside your selected currency, with TexUs Studio information right below it.";
    }
    if (p.includes("promote") || p.includes("followers") || p.includes("likes") || p.includes("views")) {
      return "TexAi: Tex Promote lists only your own videos and lets you choose packages to get more followers, likes, views, or profile views.";
    }
    if (p.includes("theme") || p.includes("verify") || p.includes("account") || p.includes("log out")) {
      return "TexAi: In Settings, you can check Account Information and Account Details, switch the App Theme, request Account Verification, read About TexUs, chat with me, or Log Out.";
    }
    return "TexAi: I can guide you through TexUs Studio, Offline Videos, Tex Wallet, Tex Promote, and Settings. What would you like help with?";
  }

  addTexAiMessage("bot", "Hi! I'm TexAi, your TexUs assistant. Ask me how any feature works.");

  document.querySelectorAll("[data-texai-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.getAttribute("data-texai-q");
      addTexAiMessage("user", q);
      setTimeout(() => addTexAiMessage("bot", answerTexAi(q)), 150);
    });
  });

  document.getElementById("texAiChatSend")?.addEventListener("click", () => {
    const input = document.getElementById("texAiChatInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    addTexAiMessage("user", text);
    input.value = "";
    setTimeout(() => addTexAiMessage("bot", answerTexAi(text)), 150);
  });

  document.getElementById("texAiChatInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("texAiChatSend")?.click();
    }
  });

  function resolveInitialPage() {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get("page");
    if (fromParam && PAGE_KEYS.includes(fromParam)) return fromParam;

    const cleanHash = (window.location.hash || "").replace(/^#/, "");
    if (cleanHash && PAGE_KEYS.includes(cleanHash)) return cleanHash;

    return "home";
  }

  syncTopbar();
  activatePage(resolveInitialPage());
})();