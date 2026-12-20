(function () {
    "use strict";

    const app = document.getElementById("analytics-app");
    const config = {
        overviewUrl: app?.dataset.overviewUrl || "",
        webAnalyticsUrl: app?.dataset.webAnalyticsUrl || "",
        usageUrl: app?.dataset.usageUrl || "",
        searchConsoleUrl: app?.dataset.searchConsoleUrl || "",
    };
    const rangeSelect = document.getElementById("range-select");
    const refreshButton = document.getElementById("refresh-button");
    const loading = document.getElementById("dashboard-loading");
    const content = document.getElementById("dashboard-content");
    const errorBox = document.getElementById("dashboard-error");
    const noteBox = document.getElementById("coverage-note");
    const number = new Intl.NumberFormat("zh-CN");

    function formatNumber(value) {
        return number.format(Number(value || 0));
    }

    function dateString(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function rangeParams(days) {
        const end = new Date();
        const start = new Date(end.getTime() - (Number(days) - 1) * 86400000);
        return new URLSearchParams({ from: dateString(start), to: dateString(end) });
    }

    function stripOrigin(url) {
        if (!url) return "—";
        try {
            const parsed = new URL(url);
            return parsed.pathname || "/";
        } catch {
            return String(url);
        }
    }

    function emptyRow(tbody, colSpan, text) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = colSpan;
        td.className = "analytics-muted";
        td.textContent = text || "暂无数据";
        tr.appendChild(td);
        tbody.appendChild(tr);
    }

    function appendCells(tr, values) {
        values.forEach((text) => {
            const td = document.createElement("td");
            td.textContent = text;
            tr.appendChild(td);
        });
    }

    function fillRumTable(id, items, mapLabel) {
        const body = document.getElementById(id);
        body.replaceChildren();
        const list = (items || []).slice(0, 12);
        if (!list.length) {
            emptyRow(body, 3, "暂无数据");
            return;
        }
        list.forEach((item) => {
            const tr = document.createElement("tr");
            const label = mapLabel ? mapLabel(item.value) : item.value;
            appendCells(tr, [label, formatNumber(item.pageviews), formatNumber(item.visits)]);
            body.appendChild(tr);
        });
    }

    function fillSearchTable(id, rows, keyField, mapLabel) {
        const body = document.getElementById(id);
        body.replaceChildren();
        const sorted = [...(rows || [])]
            .sort((a, b) => (b.clicks - a.clicks) || (b.impressions - a.impressions))
            .slice(0, 15);
        if (!sorted.length) {
            emptyRow(body, 4, "这段时间没有搜索记录");
            return;
        }
        sorted.forEach((row) => {
            const tr = document.createElement("tr");
            const rawKey = row[keyField] || (row.keys && row.keys[0]) || "—";
            const label = mapLabel ? mapLabel(rawKey) : rawKey;
            const pos = row.impressions ? Number(row.position || 0).toFixed(1) : "—";
            appendCells(tr, [label, formatNumber(row.clicks), formatNumber(row.impressions), pos]);
            body.appendChild(tr);
        });
    }

    function drawDaily(items) {
        const chart = document.getElementById("daily-chart");
        const empty = document.getElementById("daily-empty");
        chart.replaceChildren();
        if (!items || !items.length) {
            chart.hidden = true;
            empty.hidden = false;
            return;
        }
        chart.hidden = false;
        empty.hidden = true;
        const max = Math.max(...items.map((item) => Math.max(Number(item.pageviews || 0), Number(item.visits || 0))), 1);
        items.forEach((item) => {
            const metric = Number(item.pageviews || 0);
            const column = document.createElement("div");
            column.className = "day-column";
            column.title = `${item.date}：${formatNumber(item.pageviews)} 次浏览，${formatNumber(item.visits)} 次访问`;
            const track = document.createElement("div");
            track.className = "bar-track";
            const fill = document.createElement("div");
            fill.className = "bar-fill";
            fill.style.height = `${Math.max(4, (metric / max) * 100)}%`;
            track.appendChild(fill);
            const label = document.createElement("span");
            label.className = "day-label";
            label.textContent = item.date.slice(5);
            column.append(track, label);
            chart.appendChild(column);
        });
    }

    async function fetchJson(url) {
        const response = await fetch(url, { credentials: "same-origin" });
        const payload = await response.json();
        if (!response.ok || !payload.success) {
            throw new Error(payload.error?.message || "数据暂时无法读取。");
        }
        return payload.data || {};
    }

    function renderSearchConsole(dateData, queryData, pageData) {
        const rows = dateData.rows || [];
        const clicks = rows.reduce((sum, row) => sum + Number(row.clicks || 0), 0);
        const impressions = rows.reduce((sum, row) => sum + Number(row.impressions || 0), 0);
        const positionWeight = rows.reduce((sum, row) => sum + Number(row.position || 0) * Number(row.impressions || 0), 0);
        const avgPos = impressions ? (positionWeight / impressions).toFixed(1) : "—";
        const ctr = impressions ? `${((clicks / impressions) * 100).toFixed(2)}%` : "0%";

        document.getElementById("metric-search-clicks").textContent = formatNumber(clicks);
        document.getElementById("metric-search-sub").textContent = `${formatNumber(impressions)} 次展示 · 均排 ${avgPos}`;
        document.getElementById("search-clicks").textContent = formatNumber(clicks);
        document.getElementById("search-impressions").textContent = formatNumber(impressions);
        document.getElementById("search-ctr").textContent = ctr;
        document.getElementById("search-position").textContent = avgPos;
        document.getElementById("search-summary").textContent = rows.length
            ? "Google Search Console 数据通常有 1–3 天延迟。"
            : "这段时间没有 Google 搜索数据。";

        fillSearchTable("search-queries-table", queryData.rows, "query");
        fillSearchTable("search-pages-table", pageData.rows, "page", stripOrigin);
        return pageData.rows || [];
    }

    function renderUsage(data) {
        const totals = data.totals || {};
        document.getElementById("metric-tool-actions").textContent = formatNumber(totals.total_actions);
        document.getElementById("metric-tool-sub").textContent =
            `求签 ${formatNumber(totals.oracle_results)} · 黄历 ${formatNumber(totals.almanac_results)} · 八字 ${formatNumber(totals.ai_requests)}`;
        document.getElementById("usage-oracle").textContent = formatNumber(totals.oracle_results);
        document.getElementById("usage-almanac").textContent = formatNumber(totals.almanac_results);
        document.getElementById("usage-ai").textContent = formatNumber(totals.ai_requests);
        document.getElementById("usage-articles").textContent = formatNumber(data.published_articles);

        const daily = [...(data.daily || [])].reverse();
        const body = document.getElementById("usage-daily-table");
        body.replaceChildren();
        if (!daily.length) {
            document.getElementById("usage-summary").textContent = "这段时间没有工具调用记录。";
            emptyRow(body, 5, "暂无记录");
            return;
        }
        document.getElementById("usage-summary").textContent = `共有 ${daily.length} 天发生真实工具调用（仅列有记录日期）。`;
        daily.forEach((item) => {
            const tr = document.createElement("tr");
            appendCells(tr, [
                item.date,
                formatNumber(item.oracle_results),
                formatNumber(item.almanac_results),
                formatNumber(item.ai_requests),
                formatNumber(item.total_actions),
            ]);
            body.appendChild(tr);
        });
    }

    function renderWebAnalytics(data) {
        const totals = data.totals || {};
        document.getElementById("metric-real-visits").textContent = formatNumber(totals.visits);
        document.getElementById("metric-real-pageviews").textContent =
            `${formatNumber(totals.pageviews)} 次真实浏览（抽样）`;
        drawDaily(data.daily || []);
        fillRumTable("pages-table", data.pages);
        fillRumTable("referrers-table", data.referrers, (value) => (value === "(direct)" ? "直接访问" : value));
        fillRumTable("countries-table", data.countries);
        const notes = data.notes || [];
        noteBox.textContent = notes.join(" ");
        noteBox.hidden = !notes.length;
        return data.pages || [];
    }

    function renderTopPage(rumPages, gscPages) {
        const topRum = (rumPages || [])[0];
        if (topRum) {
            document.getElementById("metric-top-page").textContent = topRum.value;
            document.getElementById("metric-top-page-count").textContent =
                `真实浏览 ${formatNumber(topRum.pageviews)} · 访问 ${formatNumber(topRum.visits)}`;
            return;
        }
        const topGsc = [...(gscPages || [])].sort((a, b) => (b.clicks - a.clicks) || (b.impressions - a.impressions))[0];
        if (topGsc) {
            document.getElementById("metric-top-page").textContent = stripOrigin(topGsc.page);
            document.getElementById("metric-top-page-count").textContent =
                `搜索展示 ${formatNumber(topGsc.impressions)} · 点击 ${formatNumber(topGsc.clicks)}`;
            return;
        }
        document.getElementById("metric-top-page").textContent = "—";
        document.getElementById("metric-top-page-count").textContent = "暂无数据";
    }

    async function load() {
        loading.hidden = false;
        content.hidden = true;
        errorBox.hidden = true;
        refreshButton.disabled = true;
        const params = rangeParams(rangeSelect.value);
        const qs = params.toString();

        const [gscRes, usageRes, rumRes] = await Promise.allSettled([
            Promise.all([
                fetchJson(`${config.searchConsoleUrl}?${qs}&dimensions=date`),
                fetchJson(`${config.searchConsoleUrl}?${qs}&dimensions=query&limit=15`),
                fetchJson(`${config.searchConsoleUrl}?${qs}&dimensions=page&limit=15`),
            ]),
            fetchJson(`${config.usageUrl}?${qs}`),
            fetchJson(`${config.webAnalyticsUrl}?${qs}`),
        ]);

        let gscPages = [];
        let rumPages = [];
        let anySuccess = false;
        const errors = [];

        if (gscRes.status === "fulfilled") {
            gscPages = renderSearchConsole(...gscRes.value);
            anySuccess = true;
        } else {
            document.getElementById("search-summary").textContent = gscRes.reason?.message || "Search Console 暂不可用。";
            errors.push(`Search Console: ${gscRes.reason?.message || "读取失败"}`);
        }

        if (usageRes.status === "fulfilled") {
            renderUsage(usageRes.value);
            anySuccess = true;
        } else {
            document.getElementById("usage-summary").textContent = usageRes.reason?.message || "工具使用数据暂不可用。";
            errors.push(`工具使用: ${usageRes.reason?.message || "读取失败"}`);
        }

        if (rumRes.status === "fulfilled") {
            rumPages = renderWebAnalytics(rumRes.value);
            anySuccess = true;
        } else {
            noteBox.textContent = rumRes.reason?.message || "真实浏览器统计暂不可用。";
            noteBox.hidden = false;
            errors.push(`浏览器统计: ${rumRes.reason?.message || "读取失败"}`);
        }

        if (anySuccess) {
            renderTopPage(rumPages, gscPages);
            loading.hidden = true;
            content.hidden = false;
            document.getElementById("last-updated").textContent =
                `更新于 ${new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`;
            if (errors.length) {
                errorBox.textContent = `部分数据源异常：${errors.join("；")}`;
                errorBox.hidden = false;
            }
        } else {
            errorBox.textContent = errors.join("；") || "统计数据暂时无法读取。";
            errorBox.hidden = false;
            loading.hidden = true;
        }
        refreshButton.disabled = false;
    }

    refreshButton.addEventListener("click", load);
    rangeSelect.addEventListener("change", load);
    load();
})();
