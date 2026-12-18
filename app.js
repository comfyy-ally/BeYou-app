(() => {
  const TAB_HASHES = {
    studio: "#studio",
    "offline-videos": "#offline-videos",
    wallet: "#wallet",
    promote: "#promote",
    "settings-page": "#settings-page"
  };

  const currentUser = window.currentUser || {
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
    theme: "pink-glass"
  };

  const allVideos = window.allVideos || [
    {
      id: "vid_1",
      ownerId: "user_1",
      authorName: currentUser.name,
      handle: currentUser.handle,
      caption: "Studio session #texus",
      views: 1240,
      likes: 210,
      videoUrl: ""
    },
    {
      id: "vid_2",
      ownerId: "user_2",
      authorName: "Mia",
      handle: "@mia",
      caption: "Evening reel",
      views: 5300,
      likes: 890,
      videoUrl: ""
    }
  ];

  const PROMO_PACKAGES = [
    { id: "followers", title: "Get More Followers", boost: "+250 followers", price: 45 },
    { id: "likes", title: "Get More Likes", boost: "+500 likes", price: 30 },
    { id: "views", title: "Get More Views", boost: "+2,500 views", price: 55 },
    { id: "profile_views", title: "Get More Profile Views", boost: "+1,200 profile visits", price: 35 }
  ];

  const OFFLINE_CACHE_KEY = "texus_offline_reels_v1";
  let activeStudioSection = "overview";
  let selectedPromoteVideoId = null;

  const settingsModal = document.getElementById("settingsModal");

  function openSettingsModal() {
    if (settingsModal) settingsModal.classList.add("open");
  }

  function closeSettingsModal() {
    if (settingsModal) settingsModal.classList.remove("open");
  }

  document.getElementById("openSettingsModalBtn")?.addEventListener("click", openSettingsModal);
  document.getElementById("quickMenuBtn")?.addEventListener("click", openSettingsModal);
  document.getElementById("closeSettingsModalBtn")?.addEventListener("click", closeSettingsModal);

  settingsModal?.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });

  function hideAllSubtabs() {
    document.querySelectorAll(".tex-subtab").forEach((el) => {
      el.hidden = true;
      el.classList.remove("active");
    });
    document.body.classList.remove("reels-fullscreen");
  }

  function openSubtab(tabKey, options = { openInNewTab: false }) {
    const hash = TAB_HASHES[tabKey];
    if (!hash) return;

    if (options.openInNewTab) {
      const targetUrl = `${window.location.origin}${window.location.pathname}${hash}`;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      return;
    }

    closeSettingsModal();
    hideAllSubtabs();

    const target = document.getElementById(`tab-${tabKey}`);
    if (!target) return;

    target.hidden = false;
    target.classList.add("active");
    window.location.hash = hash;

    if (tabKey === "studio") renderStudioTab();
    if (tabKey === "offline-videos") renderOfflineVideosTab();
    if (tabKey === "wallet") renderWalletTab();
    if (tabKey === "promote") renderPromoteTab();
    if (tabKey === "settings-page") renderSettingsTab();
  }

  document.querySelectorAll("[data-open-tab]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const tabKey = btn.getAttribute("data-open-tab");
      const forceNewTab = e.metaKey || e.ctrlKey;
      openSubtab(tabKey, { openInNewTab: forceNewTab });
    });
  });

  document.querySelectorAll("[data-close-subtab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      hideAllSubtabs();
      history.replaceState(null, "", window.location.pathname + window.location.search);
    });
  });

  // 1. TexUs Studio
  document.querySelectorAll("[data-studio-section]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStudioSection = btn.getAttribute("data-studio-section");
      document.querySelectorAll("[data-studio-section]").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderStudioTab();
    });
  });

  function renderStudioTab() {
    const container = document.getElementById("studioSectionContent");
    if (!container) return;

    const myVideos = allVideos.filter((v) => v.ownerId === currentUser.id);
    const totalViews = myVideos.reduce((sum, v) => sum + (v.views || 0), 0);
    const totalLikes = myVideos.reduce((sum, v) => sum + (v.likes || 0), 0);

    if (activeStudioSection === "overview") {
      container.innerHTML = `
        <div class="studio-stats-grid">
          <div class="studio-stat-card"><strong>${totalViews.toLocaleString()}</strong><span>Total Views</span></div>
          <div class="studio-stat-card"><strong>${totalLikes.toLocaleString()}</strong><span>Total Likes</span></div>
          <div class="studio-stat-card"><strong>${myVideos.length}</strong><span>Published Videos</span></div>
        </div>
      `;
    } else if (activeStudioSection === "insights") {
      container.innerHTML = `
        <div class="studio-detail-card">
          <p><strong>Audience Insights:</strong> Viewers interact most during evening sessions and re-watch short clips.</p>
          <p style="margin-top:8px;"><strong>Top Region:</strong> ${currentUser.country}</p>
        </div>
      `;
    } else if (activeStudioSection === "performance") {
      const engRate = totalViews > 0 ? ((totalLikes / totalViews) * 100).toFixed(1) : "0.0";
      container.innerHTML = `
        <div class="studio-detail-card">
          <p><strong>Engagement Rate:</strong> ${engRate}% likes per view</p>
          <p style="margin-top:8px;"><strong>Performance Summary:</strong> Consistent watch completion across your reels.</p>
        </div>
      `;
    } else if (activeStudioSection === "content") {
      container.innerHTML = myVideos.length
        ? myVideos
            .map(
              (v) => `
              <div class="member-row-card" style="margin-bottom:8px;">
                <div>
                  <div class="post-author-name">${v.caption || "Untitled video"}</div>
                  <div class="post-author-handle">${v.views} views · ${v.likes} likes</div>
                </div>
                <span class="status-tag">Active</span>
              </div>
            `
            )
            .join("")
        : `<p class="empty-state">No content published yet.</p>`;
    }
  }

  // 2. Offline Videos
  async function autoDownloadReelsForOffline(reels) {
    const statusEl = document.getElementById("offlineSyncStatus");
    const savedMeta = JSON.parse(localStorage.getItem(OFFLINE_CACHE_KEY) || "[]");
    const savedIds = new Set(savedMeta.map((item) => item.id));

    for (const reel of reels) {
      if (savedIds.has(reel.id)) continue;
      if (reel.videoUrl && "caches" in window) {
        try {
          const cache = await caches.open("texus-offline-reels");
          await cache.add(reel.videoUrl);
        } catch (_) {
          // Keep metadata entry if remote video cannot be cached directly
        }
      }
      savedMeta.push({ ...reel, downloadedAt: Date.now() });
    }

    localStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(savedMeta));
    if (statusEl) {
      statusEl.textContent = `Auto-downloaded ${savedMeta.length} reel(s) • Ready to watch without using data`;
    }
    return savedMeta;
  }

  async function renderOfflineVideosTab() {
    document.body.classList.add("reels-fullscreen");
    const feedEl = document.getElementById("offlineReelsFeed");
    if (!feedEl) return;

    const downloadedList = await autoDownloadReelsForOffline(allVideos);

    if (!downloadedList.length) {
      feedEl.innerHTML = `<div class="empty-state" style="color:#fff;">No reels available to download yet.</div>`;
      return;
    }

    feedEl.innerHTML = downloadedList
      .map(
        (reel) => `
        <article class="reel-card">
          ${
            reel.videoUrl
              ? `<video class="reel-video-player" src="${reel.videoUrl}" controls playsinline loop></video>`
              : `<div class="empty-state" style="color:#fff;">Saved offline reel: ${reel.caption}</div>`
          }
          <div class="reel-top-bar">
            <span class="reel-top-username-pill">${reel.handle}</span>
            <span class="reel-glass-pill">✓ Saved Offline (No Data)</span>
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

  // 3. Tex Wallet
  function renderWalletTab() {
    const balanceEl = document.getElementById("walletBalanceDisplay");
    const studioInfoEl = document.getElementById("walletStudioInfo");
    if (!balanceEl || !studioInfoEl) return;

    const symbol = currentUser.currencySymbol || "";
    const code = currentUser.currency || "USD";
    const amount = Number(currentUser.walletBalance || 0).toFixed(2);

    balanceEl.textContent = `${symbol}${amount} ${code}`;
    studioInfoEl.innerHTML = `
      <p><strong>TexUs Studio Status:</strong> Active</p>
      <p style="margin-top:6px;">Your studio metrics and creator activity connect directly to TexUs Studio.</p>
      <button type="button" id="openStudioFromWalletBtn" class="secondary-btn" style="margin-top:12px;">Open TexUs Studio</button>
    `;

    document.getElementById("openStudioFromWalletBtn")?.addEventListener("click", () => {
      openSubtab("studio");
    });
  }

  // 4. Tex Promote
  function renderPromoteTab() {
    const videosContainer = document.getElementById("promoteUserVideos");
    const packagesContainer = document.getElementById("promotePackagesList");
    if (!videosContainer || !packagesContainer) return;

    const userOwnVideos = allVideos.filter((v) => v.ownerId === currentUser.id);

    if (!selectedPromoteVideoId && userOwnVideos[0]) {
      selectedPromoteVideoId = userOwnVideos[0].id;
    }

    videosContainer.innerHTML = userOwnVideos.length
      ? userOwnVideos
          .map(
            (vid) => `
            <button type="button" class="promote-video-chip ${vid.id === selectedPromoteVideoId ? "selected" : ""}" data-select-video="${vid.id}">
              <strong>${vid.caption || "My Video"}</strong>
              <span>${vid.views} views</span>
            </button>
          `
          )
          .join("")
      : `<p class="empty-state">You have no videos to promote yet.</p>`;

    videosContainer.querySelectorAll("[data-select-video]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedPromoteVideoId = btn.getAttribute("data-select-video");
        renderPromoteTab();
      });
    });

    const sym = currentUser.currencySymbol || "";
    packagesContainer.innerHTML = PROMO_PACKAGES.map(
      (pkg) => `
      <div class="promote-pkg-card">
        <div>
          <div class="post-author-name">${pkg.title}</div>
          <div class="post-author-handle">${pkg.boost} · ${sym}${pkg.price}</div>
        </div>
        <button type="button" class="primary-btn" data-buy-pkg="${pkg.id}">Promote</button>
      </div>
    `
    ).join("");

    packagesContainer.querySelectorAll("[data-buy-pkg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pkg = PROMO_PACKAGES.find((p) => p.id === btn.getAttribute("data-buy-pkg"));
        const chosenVideo = userOwnVideos.find((v) => v.id === selectedPromoteVideoId);
        if (!chosenVideo) {
          alert("Please select one of your videos first.");
          return;
        }
        alert(`Selected "${pkg.title}" (${pkg.boost}) for "${chosenVideo.caption}".`);
      });
    });
  }

  // 5. Settings & TexAi
  function renderSettingsTab() {
    const infoEl = document.getElementById("accountInfoText");
    const detailsEl = document.getElementById("accountDetailsText");
    const verifyEl = document.getElementById("verificationStatusText");
    const themeSelect = document.getElementById("appThemeSelect");

    if (infoEl) {
      infoEl.textContent = `${currentUser.name} (${currentUser.handle}) • ${currentUser.email}`;
    }

    if (detailsEl) {
      detailsEl.innerHTML = `
        <p><strong>Age:</strong> ${currentUser.age ?? "Not set"}</p>
        <p><strong>Date of Birth:</strong> ${currentUser.dob || "Not set"}</p>
        <p><strong>Region & Currency:</strong> ${currentUser.country} (${currentUser.currency})</p>
      `;
    }

    if (themeSelect) {
      themeSelect.value = currentUser.theme || "pink-glass";
      themeSelect.onchange = () => {
        currentUser.theme = themeSelect.value;
        document.body.setAttribute("data-theme", themeSelect.value);
      };
    }

    if (verifyEl) {
      verifyEl.textContent = currentUser.verified ? "Status: Verified Account ✓" : "Status: Unverified";
    }

    const verifyBtn = document.getElementById("requestVerifyBtn");
    if (verifyBtn) {
      verifyBtn.onclick = () => {
        currentUser.verified = true;
        renderSettingsTab();
      };
    }

    const logoutBtn = document.getElementById("logoutAccountBtn");
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        if (confirm("Are you sure you want to log out of TexUs?")) {
          window.dispatchEvent(new CustomEvent("texus:logout"));
        }
      };
    }
  }

  function appendTexAiMessage(sender, text) {
    const log = document.getElementById("texAiMessages");
    if (!log) return;
    const bubble = document.createElement("div");
    bubble.className = `texai-msg ${sender === "bot" ? "bot" : "user"}`;
    bubble.textContent = text;
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function getTexAiReply(question) {
    const q = question.toLowerCase();
    if (q.includes("offline") || q.includes("data")) {
      return "TexAi: Offline Videos automatically downloads reels locally so you can watch them without using mobile data.";
    }
    if (q.includes("wallet") || q.includes("balance")) {
      return "TexAi: Tex Wallet shows your balance next to your currency, with TexUs Studio information below it.";
    }
    if (q.includes("promote") || q.includes("followers") || q.includes("views") || q.includes("likes")) {
      return "TexAi: Tex Promote lists your own videos and packages to get more followers, likes, views, or profile views.";
    }
    if (q.includes("studio")) {
      return "TexAi: TexUs Studio includes Overview, Insights, Performance, and Content.";
    }
    if (q.includes("theme") || q.includes("verify") || q.includes("account")) {
      return "TexAi: In Settings, you can view account info and details, switch app themes, request verification, read About TexUs, or log out.";
    }
    return "TexAi: Ask me about TexUs Studio, Offline Videos, Tex Wallet, Tex Promote, or Settings.";
  }

  appendTexAiMessage("bot", "Hi! I'm TexAi. Ask me for help with any feature on TexUs.");

  document.getElementById("texAiSendBtn")?.addEventListener("click", () => {
    const input = document.getElementById("texAiInput");
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;
    appendTexAiMessage("user", val);
    input.value = "";
    setTimeout(() => appendTexAiMessage("bot", getTexAiReply(val)), 180);
  });

  document.getElementById("texAiInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("texAiSendBtn")?.click();
    }
  });

  const initialKey = Object.keys(TAB_HASHES).find((k) => TAB_HASHES[k] === window.location.hash);
  if (initialKey) openSubtab(initialKey);
})();