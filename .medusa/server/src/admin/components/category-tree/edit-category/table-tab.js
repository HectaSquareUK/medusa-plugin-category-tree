"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableTab = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const ui_1 = require("@medusajs/ui");
const icons_1 = require("@medusajs/icons");
const sdk_1 = require("../../../lib/sdk");
const EMPTY_GRID = {
    title: "",
    subtitle: "",
    headers: ["Feature / Product", "Option A", "Option B"],
    rows: [
        ["Price", "", ""],
        ["Specs", "", ""],
    ],
    highlight_column: null,
};
const TableTab = ({ tableMode, setTableMode, tableImageUrl, setTableImageUrl, tableImageUrlFr, setTableImageUrlFr, tableImageAlt, setTableImageAlt, tableData, setTableData, defaultPreset, hasExplicitConfig, onDirty, }) => {
    const fileInputRef = (0, react_1.useRef)(null);
    const frFileInputRef = (0, react_1.useRef)(null);
    const [isUploading, setIsUploading] = (0, react_1.useState)(false);
    const [isUploadingFr, setIsUploadingFr] = (0, react_1.useState)(false);
    const [showFrenchOverride, setShowFrenchOverride] = (0, react_1.useState)(Boolean(tableImageUrlFr));
    const [manualUrl, setManualUrl] = (0, react_1.useState)("");
    const safeHeaders = tableData?.headers?.length ? tableData.headers : EMPTY_GRID.headers;
    const safeRows = tableData?.rows?.length ? tableData.rows : EMPTY_GRID.rows;
    const handleUpload = async (files, target) => {
        if (!files || files.length === 0)
            return;
        if (target === "primary")
            setIsUploading(true);
        else
            setIsUploadingFr(true);
        try {
            const res = await sdk_1.sdk.admin.upload.create({ files: Array.from(files) });
            const uploaded = res?.files?.[0];
            if (!uploaded?.url)
                throw new Error("Upload did not return a file URL");
            if (target === "primary") {
                setTableImageUrl(uploaded.url);
                if (tableMode !== "image")
                    setTableMode("image");
            }
            else {
                setTableImageUrlFr(uploaded.url);
            }
            onDirty();
            ui_1.toast.success("Table image uploaded. Click 'Save Category' to publish.");
        }
        catch (err) {
            ui_1.toast.error(err?.message || "Failed to upload table image");
        }
        finally {
            if (target === "primary") {
                setIsUploading(false);
                if (fileInputRef.current)
                    fileInputRef.current.value = "";
            }
            else {
                setIsUploadingFr(false);
                if (frFileInputRef.current)
                    frFileInputRef.current.value = "";
            }
        }
    };
    const updateGrid = (updater) => {
        setTableData((prev) => {
            const base = {
                title: prev?.title || "",
                subtitle: prev?.subtitle || "",
                headers: prev?.headers?.length ? [...prev.headers] : [...EMPTY_GRID.headers],
                rows: prev?.rows?.length ? prev.rows.map((r) => [...r]) : EMPTY_GRID.rows.map((r) => [...r]),
                highlight_column: prev?.highlight_column ?? null,
            };
            return updater(base);
        });
        if (tableMode !== "grid")
            setTableMode("grid");
        onDirty();
    };
    const handleHeaderChange = (colIdx, val) => {
        updateGrid((prev) => {
            const headers = [...prev.headers];
            headers[colIdx] = val;
            return { ...prev, headers };
        });
    };
    const handleCellChange = (rowIdx, colIdx, val) => {
        updateGrid((prev) => {
            const rows = prev.rows.map((r) => [...r]);
            if (!rows[rowIdx])
                rows[rowIdx] = Array(prev.headers.length).fill("");
            rows[rowIdx][colIdx] = val;
            return { ...prev, rows };
        });
    };
    const handleAddColumn = () => {
        updateGrid((prev) => ({
            ...prev,
            headers: [...prev.headers, `Column ${prev.headers.length + 1}`],
            rows: prev.rows.map((r) => [...r, ""]),
        }));
    };
    const handleRemoveColumn = (colIdx) => {
        if (safeHeaders.length <= 1) {
            ui_1.toast.info("A table needs at least 1 column.");
            return;
        }
        updateGrid((prev) => {
            const nextHighlight = prev.highlight_column === colIdx
                ? null
                : typeof prev.highlight_column === "number" && prev.highlight_column > colIdx
                    ? prev.highlight_column - 1
                    : prev.highlight_column;
            return {
                ...prev,
                headers: prev.headers.filter((_, idx) => idx !== colIdx),
                rows: prev.rows.map((r) => r.filter((_, idx) => idx !== colIdx)),
                highlight_column: nextHighlight,
            };
        });
    };
    const handleMoveColumn = (colIdx, dir) => {
        const targetIdx = colIdx + dir;
        if (targetIdx < 0 || targetIdx >= safeHeaders.length)
            return;
        updateGrid((prev) => {
            const headers = [...prev.headers];
            const [h] = headers.splice(colIdx, 1);
            headers.splice(targetIdx, 0, h);
            const rows = prev.rows.map((r) => {
                const copy = [...r];
                const [cell] = copy.splice(colIdx, 1);
                copy.splice(targetIdx, 0, cell ?? "");
                return copy;
            });
            let nextHighlight = prev.highlight_column;
            if (prev.highlight_column === colIdx)
                nextHighlight = targetIdx;
            else if (prev.highlight_column === targetIdx)
                nextHighlight = colIdx;
            return { ...prev, headers, rows, highlight_column: nextHighlight };
        });
    };
    const handleAddRow = () => {
        updateGrid((prev) => ({
            ...prev,
            rows: [...prev.rows, Array(prev.headers.length).fill("")],
        }));
    };
    const handleRemoveRow = (rowIdx) => {
        if (safeRows.length <= 1) {
            ui_1.toast.info("Keep at least 1 row, or switch Table Mode to 'None (Hidden)'.");
            return;
        }
        updateGrid((prev) => ({
            ...prev,
            rows: prev.rows.filter((_, idx) => idx !== rowIdx),
        }));
    };
    const handleMoveRow = (rowIdx, dir) => {
        const targetIdx = rowIdx + dir;
        if (targetIdx < 0 || targetIdx >= safeRows.length)
            return;
        updateGrid((prev) => {
            const rows = [...prev.rows];
            const [item] = rows.splice(rowIdx, 1);
            rows.splice(targetIdx, 0, item);
            return { ...prev, rows };
        });
    };
    // Excel / Google Sheets multi-cell TSV paste handler
    const handleCellPaste = (e, startRow, startCol, isHeader = false) => {
        const raw = e.clipboardData.getData("text/plain");
        if (!raw || (!raw.includes("\t") && !raw.includes("\n")))
            return;
        e.preventDefault();
        const parsedRows = raw
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .split("\n")
            .filter((line, i, arr) => line.length > 0 || i < arr.length - 1)
            .map((line) => line.split("\t"));
        if (parsedRows.length === 0)
            return;
        updateGrid((prev) => {
            const maxColsNeeded = Math.max(prev.headers.length, startCol + Math.max(...parsedRows.map((r) => r.length)));
            const headers = [...prev.headers];
            while (headers.length < maxColsNeeded) {
                headers.push(`Column ${headers.length + 1}`);
            }
            const rows = prev.rows.map((r) => {
                const copy = [...r];
                while (copy.length < maxColsNeeded)
                    copy.push("");
                return copy;
            });
            parsedRows.forEach((pRow, rOffset) => {
                if (isHeader && rOffset === 0) {
                    pRow.forEach((val, cOffset) => {
                        headers[startCol + cOffset] = val.trim();
                    });
                }
                else {
                    const targetRowIdx = isHeader ? rOffset - 1 : startRow + rOffset;
                    while (rows.length <= targetRowIdx) {
                        rows.push(Array(maxColsNeeded).fill(""));
                    }
                    pRow.forEach((val, cOffset) => {
                        rows[targetRowIdx][startCol + cOffset] = val.trim();
                    });
                }
            });
            return { ...prev, headers, rows };
        });
        ui_1.toast.success("Pasted spreadsheet cells into table!");
    };
    const handleLoadDefaultPreset = () => {
        if (!defaultPreset)
            return;
        setTableData({
            title: defaultPreset.title || "",
            subtitle: defaultPreset.subtitle || "",
            headers: [...defaultPreset.headers],
            rows: defaultPreset.rows.map((r) => [...r]),
            highlight_column: defaultPreset.highlight_column ?? null,
        });
        setTableMode("grid");
        onDirty();
        ui_1.toast.success("Loaded default category comparison table into editor.");
    };
    return ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col gap-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)(ui_1.Label, { className: "text-xs font-semibold", children: "Category Comparison Table" }), (0, jsx_runtime_1.jsx)(ui_1.Text, { size: "xsmall", className: "text-ui-fg-muted", children: "Choose whether to show an uploaded comparison image, an editable Excel-like table, or hide the table completely." })] }), !hasExplicitConfig && defaultPreset && ((0, jsx_runtime_1.jsx)("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200", children: "Using built-in default table (edit or upload an image to customize)" }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                    setTableMode("none");
                                    onDirty();
                                }, className: `text-left p-3 rounded-xl border transition-all cursor-pointer ${tableMode === "none"
                                    ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                                    : "border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle"}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "text-xs font-semibold text-ui-fg-base", children: "None (Hidden)" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[11px] text-ui-fg-muted mt-0.5", children: "Do not display any comparison table on this category page." })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                    setTableMode("image");
                                    onDirty();
                                }, className: `text-left p-3 rounded-xl border transition-all cursor-pointer ${tableMode === "image"
                                    ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                                    : "border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle"}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "text-xs font-semibold text-ui-fg-base", children: "Uploaded Table Image" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[11px] text-ui-fg-muted mt-0.5", children: "Upload a custom table graphic (PNG/WebP/JPG) to replace the table." })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                    setTableMode("grid");
                                    onDirty();
                                }, className: `text-left p-3 rounded-xl border transition-all cursor-pointer ${tableMode === "grid"
                                    ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                                    : "border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle"}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "text-xs font-semibold text-ui-fg-base", children: "Excel-Like Dynamic Sheet" }), (0, jsx_runtime_1.jsx)("div", { className: "text-[11px] text-ui-fg-muted mt-0.5", children: "Edit cells, add rows/columns, or paste directly from Excel." })] })] })] }), tableMode === "none" && ((0, jsx_runtime_1.jsxs)("div", { className: "p-6 rounded-xl border border-dashed border-ui-border-base bg-ui-bg-subtle/30 text-center", children: [(0, jsx_runtime_1.jsx)(ui_1.Text, { size: "small", className: "font-medium text-ui-fg-base", children: "Table Hidden on Storefront" }), (0, jsx_runtime_1.jsxs)(ui_1.Text, { size: "xsmall", className: "text-ui-fg-muted mt-1", children: ["No comparison table or image will appear on this category page. Click", " ", (0, jsx_runtime_1.jsx)("strong", { children: "Save Category" }), " to apply."] })] })), tableMode === "image" && ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col gap-4 pt-2 border-t border-ui-border-base", children: [(0, jsx_runtime_1.jsxs)("div", { className: "p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 flex flex-col gap-1", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-semibold", children: "Recommended Table Image Dimensions & Format" }), (0, jsx_runtime_1.jsxs)("ul", { className: "list-disc list-inside text-[11px] space-y-0.5 text-blue-800", children: [(0, jsx_runtime_1.jsxs)("li", { children: [(0, jsx_runtime_1.jsx)("strong", { children: "Recommended Width:" }), " ", (0, jsx_runtime_1.jsx)("code", { children: "1600px \u2013 2400px" }), " wide (minimum ", (0, jsx_runtime_1.jsx)("code", { children: "1200px" }), " for sharp retina text)."] }), (0, jsx_runtime_1.jsxs)("li", { children: [(0, jsx_runtime_1.jsx)("strong", { children: "Recommended Aspect Ratio:" }), " Landscape ", (0, jsx_runtime_1.jsx)("code", { children: "2.5:1" }), " to ", (0, jsx_runtime_1.jsx)("code", { children: "4:1" }), " (e.g. ", (0, jsx_runtime_1.jsx)("code", { children: "2000 \u00D7 650 px" }), ")."] }), (0, jsx_runtime_1.jsxs)("li", { children: [(0, jsx_runtime_1.jsx)("strong", { children: "Format:" }), " ", (0, jsx_runtime_1.jsx)("code", { children: "PNG" }), " or ", (0, jsx_runtime_1.jsx)("code", { children: "WebP" }), " (keeps table text crisp without JPEG artifacts), max ", (0, jsx_runtime_1.jsx)("code", { children: "5 MB" }), "."] })] })] }), (0, jsx_runtime_1.jsx)("input", { ref: fileInputRef, type: "file", accept: "image/jpeg,image/png,image/webp,image/gif,image/svg+xml", onChange: (e) => handleUpload(e.target.files, "primary"), className: "hidden" }), !tableImageUrl ? ((0, jsx_runtime_1.jsxs)("div", { onDragOver: (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }, onDrop: (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!isUploading)
                                handleUpload(e.dataTransfer.files, "primary");
                        }, onClick: () => fileInputRef.current?.click(), className: "border-2 border-dashed border-ui-border-strong hover:border-ui-border-interactive rounded-xl p-7 flex flex-col items-center justify-center gap-2 bg-ui-bg-subtle/30 hover:bg-ui-bg-subtle/60 transition-colors cursor-pointer text-center", children: [(0, jsx_runtime_1.jsx)("div", { className: "w-10 h-10 rounded-full bg-ui-bg-base border border-ui-border-base flex items-center justify-center text-ui-fg-subtle shadow-2xs", children: (0, jsx_runtime_1.jsx)(icons_1.ArrowDownTray, { className: "w-5 h-5" }) }), (0, jsx_runtime_1.jsx)("span", { className: "text-xs font-semibold text-ui-fg-base", children: isUploading ? "Uploading table image…" : "Click to upload or drag & drop table image" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[11px] text-ui-fg-muted", children: "PNG, WebP, JPG or SVG \u2022 If left empty, no table will be shown" })] })) : ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-ui-border-base overflow-hidden bg-ui-bg-base shadow-xs", children: [(0, jsx_runtime_1.jsxs)("div", { className: "px-3 py-2 bg-ui-bg-subtle/50 border-b border-ui-border-base flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-xs font-medium text-ui-fg-base flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)(icons_1.Photo, { className: "w-4 h-4 text-blue-600" }), "Table Image Preview"] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(ui_1.Button, { type: "button", size: "small", variant: "secondary", isLoading: isUploading, onClick: () => fileInputRef.current?.click(), children: "Replace Image" }), (0, jsx_runtime_1.jsxs)(ui_1.Button, { type: "button", size: "small", variant: "danger", onClick: () => {
                                                    setTableImageUrl("");
                                                    onDirty();
                                                }, children: [(0, jsx_runtime_1.jsx)(icons_1.Trash, { className: "w-3.5 h-3.5 mr-1" }), " Remove"] })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "p-3 bg-white flex items-center justify-center", children: (0, jsx_runtime_1.jsx)("img", { src: tableImageUrl, alt: tableImageAlt || "Category table preview", className: "max-h-80 w-auto object-contain rounded-lg border border-ui-border-base" }) })] })), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex gap-2 items-end", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex-1", children: [(0, jsx_runtime_1.jsx)(ui_1.Label, { className: "text-[11px] text-ui-fg-muted mb-1 block", children: "Or Paste Image URL" }), (0, jsx_runtime_1.jsx)(ui_1.Input, { size: "small", placeholder: "https://...", value: manualUrl || tableImageUrl, onChange: (e) => {
                                                setManualUrl(e.target.value);
                                                setTableImageUrl(e.target.value);
                                                onDirty();
                                            } })] }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)(ui_1.Label, { className: "text-[11px] text-ui-fg-muted mb-1 block", children: "Accessible Alt Text (Optional)" }), (0, jsx_runtime_1.jsx)(ui_1.Input, { size: "small", placeholder: "e.g. Embroidery thread price comparison table", value: tableImageAlt, onChange: (e) => {
                                            setTableImageAlt(e.target.value);
                                            onDirty();
                                        } })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "pt-2 border-t border-ui-border-base", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setShowFrenchOverride((v) => !v), className: "text-xs font-medium text-blue-600 hover:underline cursor-pointer", children: showFrenchOverride
                                    ? "▾ Hide French (FR) Image Override"
                                    : "+ Add Separate French (FR) Image Override (Optional)" }), showFrenchOverride && ((0, jsx_runtime_1.jsxs)("div", { className: "mt-3 p-3 rounded-xl border border-ui-border-base bg-ui-bg-subtle/30 flex flex-col gap-2", children: [(0, jsx_runtime_1.jsx)("input", { ref: frFileInputRef, type: "file", accept: "image/jpeg,image/png,image/webp,image/gif,image/svg+xml", onChange: (e) => handleUpload(e.target.files, "fr"), className: "hidden" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)(ui_1.Text, { size: "xsmall", className: "text-ui-fg-muted", children: ["Shown on French (", (0, jsx_runtime_1.jsx)("code", { children: "/fr" }), ") storefront routes. Falls back to primary image if empty."] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 shrink-0", children: [(0, jsx_runtime_1.jsx)(ui_1.Button, { type: "button", size: "small", variant: "secondary", isLoading: isUploadingFr, onClick: () => frFileInputRef.current?.click(), children: tableImageUrlFr ? "Replace FR Image" : "Upload FR Image" }), tableImageUrlFr && ((0, jsx_runtime_1.jsx)(ui_1.Button, { type: "button", size: "small", variant: "danger", onClick: () => {
                                                            setTableImageUrlFr("");
                                                            onDirty();
                                                        }, children: "Remove" }))] })] }), tableImageUrlFr && ((0, jsx_runtime_1.jsx)("img", { src: tableImageUrlFr, alt: "French table preview", className: "max-h-56 w-auto object-contain rounded-lg border border-ui-border-base bg-white p-2" }))] }))] })] })), tableMode === "grid" && ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col gap-3 pt-2 border-t border-ui-border-base", children: [(0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)(ui_1.Label, { className: "text-[11px] font-medium mb-1 block", children: "Table Heading (Optional)" }), (0, jsx_runtime_1.jsx)(ui_1.Input, { size: "small", placeholder: "e.g. Three lines. One machine.", value: tableData?.title || "", onChange: (e) => updateGrid((prev) => ({ ...prev, title: e.target.value })) })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)(ui_1.Label, { className: "text-[11px] font-medium mb-1 block", children: "Table Subtitle (Optional)" }), (0, jsx_runtime_1.jsx)(ui_1.Input, { size: "small", placeholder: "e.g. All polyester \u00B7 5000 m cones", value: tableData?.subtitle || "", onChange: (e) => updateGrid((prev) => ({ ...prev, subtitle: e.target.value })) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-2 bg-ui-bg-subtle/60 px-3 py-2 rounded-xl border border-ui-border-base", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsxs)(ui_1.Button, { type: "button", size: "small", variant: "secondary", onClick: handleAddRow, children: [(0, jsx_runtime_1.jsx)(icons_1.Plus, { className: "w-3.5 h-3.5 mr-1" }), " Add Row"] }), (0, jsx_runtime_1.jsxs)(ui_1.Button, { type: "button", size: "small", variant: "secondary", onClick: handleAddColumn, children: [(0, jsx_runtime_1.jsx)(icons_1.Plus, { className: "w-3.5 h-3.5 mr-1" }), " Add Column"] }), defaultPreset && ((0, jsx_runtime_1.jsx)(ui_1.Button, { type: "button", size: "small", variant: "secondary", onClick: handleLoadDefaultPreset, children: "Reset to Default Table" }))] }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[11px] text-ui-fg-muted", children: ["Tip: Copy cells in Excel / Google Sheets and ", (0, jsx_runtime_1.jsx)("strong", { children: "Ctrl+V" }), " into any cell below."] })] }), (0, jsx_runtime_1.jsx)("div", { className: "overflow-x-auto rounded-xl border border-ui-border-base bg-white shadow-2xs", children: (0, jsx_runtime_1.jsxs)("table", { className: "w-full border-collapse text-xs min-w-[600px]", children: [(0, jsx_runtime_1.jsx)("thead", { children: (0, jsx_runtime_1.jsxs)("tr", { className: "bg-slate-800 text-white", children: [(0, jsx_runtime_1.jsx)("th", { className: "w-16 p-2 text-center text-[10px] font-semibold uppercase tracking-wider border-r border-slate-700", children: "Row" }), safeHeaders.map((header, colIdx) => {
                                                const isHighlighted = tableData?.highlight_column === colIdx;
                                                return ((0, jsx_runtime_1.jsxs)("th", { className: `p-2 border-r border-slate-700 min-w-[145px] align-top ${isHighlighted ? "bg-[#8A1E18]" : ""}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between gap-1 mb-1.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-0.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", disabled: colIdx === 0, onClick: () => handleMoveColumn(colIdx, -1), className: "p-0.5 text-white/70 hover:text-white disabled:opacity-30 cursor-pointer", title: "Move column left", children: (0, jsx_runtime_1.jsx)(icons_1.ArrowLeftMini, { className: "w-3.5 h-3.5" }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", disabled: colIdx === safeHeaders.length - 1, onClick: () => handleMoveColumn(colIdx, 1), className: "p-0.5 text-white/70 hover:text-white disabled:opacity-30 cursor-pointer", title: "Move column right", children: (0, jsx_runtime_1.jsx)(icons_1.ArrowRightMini, { className: "w-3.5 h-3.5" }) })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => updateGrid((prev) => ({
                                                                        ...prev,
                                                                        highlight_column: prev.highlight_column === colIdx ? null : colIdx,
                                                                    })), className: `px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${isHighlighted
                                                                        ? "bg-white text-[#8A1E18]"
                                                                        : "bg-white/15 text-white/80 hover:bg-white/25"}`, title: "Highlight column in Superpunch Red", children: isHighlighted ? "★ Highlighted" : "☆ Highlight" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleRemoveColumn(colIdx), className: "p-0.5 text-white/70 hover:text-rose-300 cursor-pointer", title: "Delete column", children: (0, jsx_runtime_1.jsx)(icons_1.Trash, { className: "w-3.5 h-3.5" }) })] }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: header, onChange: (e) => handleHeaderChange(colIdx, e.target.value), onPaste: (e) => handleCellPaste(e, 0, colIdx, true), placeholder: `Header ${colIdx + 1}`, className: "w-full rounded bg-white/95 text-slate-900 px-2 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400" })] }, colIdx));
                                            })] }) }), (0, jsx_runtime_1.jsx)("tbody", { className: "divide-y divide-ui-border-base", children: safeRows.map((row, rowIdx) => ((0, jsx_runtime_1.jsxs)("tr", { className: "hover:bg-slate-50/70", children: [(0, jsx_runtime_1.jsx)("td", { className: "p-1.5 text-center bg-slate-50 border-r border-ui-border-base align-middle", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-center gap-1", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[10px] font-mono text-ui-fg-muted w-4", children: rowIdx + 1 }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", disabled: rowIdx === 0, onClick: () => handleMoveRow(rowIdx, -1), className: "text-[10px] leading-none text-ui-fg-muted hover:text-ui-fg-base disabled:opacity-30 cursor-pointer", title: "Move row up", children: "\u25B2" }), (0, jsx_runtime_1.jsx)("button", { type: "button", disabled: rowIdx === safeRows.length - 1, onClick: () => handleMoveRow(rowIdx, 1), className: "text-[10px] leading-none text-ui-fg-muted hover:text-ui-fg-base disabled:opacity-30 cursor-pointer", title: "Move row down", children: "\u25BC" })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleRemoveRow(rowIdx), className: "p-0.5 text-ui-fg-muted hover:text-rose-600 cursor-pointer", title: "Delete row", children: (0, jsx_runtime_1.jsx)(icons_1.Trash, { className: "w-3.5 h-3.5" }) })] }) }), safeHeaders.map((_, colIdx) => {
                                                const isHighlighted = tableData?.highlight_column === colIdx;
                                                return ((0, jsx_runtime_1.jsx)("td", { className: `p-1.5 border-r border-ui-border-base ${colIdx === 0
                                                        ? "bg-slate-100/70 font-medium"
                                                        : isHighlighted
                                                            ? "bg-red-50/40"
                                                            : ""}`, children: (0, jsx_runtime_1.jsx)("input", { type: "text", value: row[colIdx] ?? "", onChange: (e) => handleCellChange(rowIdx, colIdx, e.target.value), onPaste: (e) => handleCellPaste(e, rowIdx, colIdx, false), placeholder: colIdx === 0 ? "Row label…" : "Value…", className: "w-full rounded border border-transparent hover:border-ui-border-base focus:border-blue-500 bg-transparent focus:bg-white px-2 py-1.5 text-xs text-slate-900 focus:outline-none" }) }, colIdx));
                                            })] }, rowIdx))) })] }) })] }))] }));
};
exports.TableTab = TableTab;
