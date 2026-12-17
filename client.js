(() => {
  // node_modules/diff/libesm/diff/base.js
  var Diff = class {
    diff(oldStr, newStr, options = {}) {
      let callback;
      if (typeof options === "function") {
        callback = options;
        options = {};
      } else if ("callback" in options) {
        callback = options.callback;
      }
      const oldString = this.castInput(oldStr, options);
      const newString = this.castInput(newStr, options);
      const oldTokens = this.removeEmpty(this.tokenize(oldString, options));
      const newTokens = this.removeEmpty(this.tokenize(newString, options));
      return this.diffWithOptionsObj(oldTokens, newTokens, options, callback);
    }
    diffWithOptionsObj(oldTokens, newTokens, options, callback) {
      var _a;
      const done = (value) => {
        value = this.postProcess(value, options);
        if (callback) {
          setTimeout(function() {
            callback(value);
          }, 0);
          return void 0;
        } else {
          return value;
        }
      };
      const newLen = newTokens.length, oldLen = oldTokens.length;
      let editLength = 1;
      let maxEditLength = newLen + oldLen;
      if (options.maxEditLength != null) {
        maxEditLength = Math.min(maxEditLength, options.maxEditLength);
      }
      const maxExecutionTime = (_a = options.timeout) !== null && _a !== void 0 ? _a : Infinity;
      const abortAfterTimestamp = Date.now() + maxExecutionTime;
      const bestPath = [{ oldPos: -1, lastComponent: void 0 }];
      let newPos = this.extractCommon(bestPath[0], newTokens, oldTokens, 0, options);
      if (bestPath[0].oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
        return done(this.buildValues(bestPath[0].lastComponent, newTokens, oldTokens));
      }
      let minDiagonalToConsider = -Infinity, maxDiagonalToConsider = Infinity;
      const execEditLength = () => {
        for (let diagonalPath = Math.max(minDiagonalToConsider, -editLength); diagonalPath <= Math.min(maxDiagonalToConsider, editLength); diagonalPath += 2) {
          let basePath;
          const removePath = bestPath[diagonalPath - 1], addPath = bestPath[diagonalPath + 1];
          if (removePath) {
            bestPath[diagonalPath - 1] = void 0;
          }
          let canAdd = false;
          if (addPath) {
            const addPathNewPos = addPath.oldPos - diagonalPath;
            canAdd = addPath && 0 <= addPathNewPos && addPathNewPos < newLen;
          }
          const canRemove = removePath && removePath.oldPos + 1 < oldLen;
          if (!canAdd && !canRemove) {
            bestPath[diagonalPath] = void 0;
            continue;
          }
          if (!canRemove || canAdd && removePath.oldPos < addPath.oldPos) {
            basePath = this.addToPath(addPath, true, false, 0, options);
          } else {
            basePath = this.addToPath(removePath, false, true, 1, options);
          }
          newPos = this.extractCommon(basePath, newTokens, oldTokens, diagonalPath, options);
          if (basePath.oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
            return done(this.buildValues(basePath.lastComponent, newTokens, oldTokens)) || true;
          } else {
            bestPath[diagonalPath] = basePath;
            if (basePath.oldPos + 1 >= oldLen) {
              maxDiagonalToConsider = Math.min(maxDiagonalToConsider, diagonalPath - 1);
            }
            if (newPos + 1 >= newLen) {
              minDiagonalToConsider = Math.max(minDiagonalToConsider, diagonalPath + 1);
            }
          }
        }
        editLength++;
      };
      if (callback) {
        (function exec() {
          setTimeout(function() {
            if (editLength > maxEditLength || Date.now() > abortAfterTimestamp) {
              return callback(void 0);
            }
            if (!execEditLength()) {
              exec();
            }
          }, 0);
        })();
      } else {
        while (editLength <= maxEditLength && Date.now() <= abortAfterTimestamp) {
          const ret = execEditLength();
          if (ret) {
            return ret;
          }
        }
      }
    }
    addToPath(path, added, removed, oldPosInc, options) {
      const last = path.lastComponent;
      if (last && !options.oneChangePerToken && last.added === added && last.removed === removed) {
        return {
          oldPos: path.oldPos + oldPosInc,
          lastComponent: { count: last.count + 1, added, removed, previousComponent: last.previousComponent }
        };
      } else {
        return {
          oldPos: path.oldPos + oldPosInc,
          lastComponent: { count: 1, added, removed, previousComponent: last }
        };
      }
    }
    extractCommon(basePath, newTokens, oldTokens, diagonalPath, options) {
      const newLen = newTokens.length, oldLen = oldTokens.length;
      let oldPos = basePath.oldPos, newPos = oldPos - diagonalPath, commonCount = 0;
      while (newPos + 1 < newLen && oldPos + 1 < oldLen && this.equals(oldTokens[oldPos + 1], newTokens[newPos + 1], options)) {
        newPos++;
        oldPos++;
        commonCount++;
        if (options.oneChangePerToken) {
          basePath.lastComponent = { count: 1, previousComponent: basePath.lastComponent, added: false, removed: false };
        }
      }
      if (commonCount && !options.oneChangePerToken) {
        basePath.lastComponent = { count: commonCount, previousComponent: basePath.lastComponent, added: false, removed: false };
      }
      basePath.oldPos = oldPos;
      return newPos;
    }
    equals(left, right, options) {
      if (options.comparator) {
        return options.comparator(left, right);
      } else {
        return left === right || !!options.ignoreCase && left.toLowerCase() === right.toLowerCase();
      }
    }
    removeEmpty(array) {
      const ret = [];
      for (let i = 0; i < array.length; i++) {
        if (array[i]) {
          ret.push(array[i]);
        }
      }
      return ret;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    castInput(value, options) {
      return value;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    tokenize(value, options) {
      return Array.from(value);
    }
    join(chars) {
      return chars.join("");
    }
    postProcess(changeObjects, options) {
      return changeObjects;
    }
    get useLongestToken() {
      return false;
    }
    buildValues(lastComponent, newTokens, oldTokens) {
      const components = [];
      let nextComponent;
      while (lastComponent) {
        components.push(lastComponent);
        nextComponent = lastComponent.previousComponent;
        delete lastComponent.previousComponent;
        lastComponent = nextComponent;
      }
      components.reverse();
      const componentLen = components.length;
      let componentPos = 0, newPos = 0, oldPos = 0;
      for (; componentPos < componentLen; componentPos++) {
        const component = components[componentPos];
        if (!component.removed) {
          if (!component.added && this.useLongestToken) {
            let value = newTokens.slice(newPos, newPos + component.count);
            value = value.map(function(value2, i) {
              const oldValue = oldTokens[oldPos + i];
              return oldValue.length > value2.length ? oldValue : value2;
            });
            component.value = this.join(value);
          } else {
            component.value = this.join(newTokens.slice(newPos, newPos + component.count));
          }
          newPos += component.count;
          if (!component.added) {
            oldPos += component.count;
          }
        } else {
          component.value = this.join(oldTokens.slice(oldPos, oldPos + component.count));
          oldPos += component.count;
        }
      }
      return components;
    }
  };

  // node_modules/diff/libesm/diff/character.js
  var CharacterDiff = class extends Diff {
  };
  var characterDiff = new CharacterDiff();
  function diffChars(oldStr, newStr, options) {
    return characterDiff.diff(oldStr, newStr, options);
  }

  // src/client.jsx
  window.__ModuleLoader__.load({
    id: "@local/dsh-git",
    factory(require2) {
      const React = require2("react");
      const NS = "dshGit";
      const GIT_ID = "@local/dsh-git";
      const GIT_KIND = "git";
      const MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace";
      function baseName(filePath) {
        const index = filePath.lastIndexOf("/");
        return index < 0 ? filePath : filePath.slice(index + 1);
      }
      function dirName(filePath) {
        const index = filePath.lastIndexOf("/");
        return index < 0 ? "" : filePath.slice(0, index);
      }
      function extName(filePath) {
        const name = baseName(filePath);
        const index = name.lastIndexOf(".");
        return index <= 0 ? "" : name.slice(index).toLowerCase();
      }
      const IMAGE_EXT = /* @__PURE__ */ new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".ico", ".avif", ".svg"]);
      const MD_EXT = /* @__PURE__ */ new Set([".md", ".markdown", ".mdx"]);
      function readLayout() {
        try {
          return localStorage.getItem("dsh-git.layout") === "flat" ? "flat" : "tree";
        } catch {
          return "tree";
        }
      }
      function readDiffMode() {
        try {
          const value = localStorage.getItem("dsh-git.diffMode");
          return value === "inline" || value === "raw" ? value : "split";
        } catch {
          return "split";
        }
      }
      function readFullFile() {
        try {
          return localStorage.getItem("dsh-git.fullFile") === "1";
        } catch {
          return false;
        }
      }
      function parseUnifiedDiff(text) {
        const hunks = [];
        let combined = false;
        let hunk = null;
        let oldNo = 0;
        let newNo = 0;
        for (const line of String(text || "").split("\n")) {
          if (line.startsWith("@@@")) {
            combined = true;
            hunk = null;
            continue;
          }
          if (line.startsWith("@@ ")) {
            const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/.exec(line);
            if (match) {
              oldNo = Number(match[1]);
              newNo = Number(match[3]);
              hunk = { header: line, lines: [] };
              hunks.push(hunk);
            } else {
              hunk = null;
            }
            continue;
          }
          if (!hunk) continue;
          if (line.startsWith("diff --git ")) {
            hunk = null;
            continue;
          }
          const marker = line[0];
          if (marker === "\\") continue;
          if (marker === " ") {
            hunk.lines.push({ kind: "ctx", text: line.slice(1), oldNo, newNo });
            oldNo += 1;
            newNo += 1;
          } else if (marker === "-") {
            hunk.lines.push({ kind: "del", text: line.slice(1), oldNo });
            oldNo += 1;
          } else if (marker === "+") {
            hunk.lines.push({ kind: "add", text: line.slice(1), newNo });
            newNo += 1;
          }
        }
        return { hunks, combined };
      }
      function splitDiffHunks(hunks) {
        return hunks.map((hunk) => {
          const rows = [];
          let index = 0;
          while (index < hunk.lines.length) {
            const line = hunk.lines[index];
            if (line.kind === "ctx") {
              rows.push({ left: line, right: line });
              index += 1;
              continue;
            }
            const deleted = [];
            const added = [];
            while (index < hunk.lines.length && hunk.lines[index].kind !== "ctx") {
              if (hunk.lines[index].kind === "del") deleted.push(hunk.lines[index]);
              else added.push(hunk.lines[index]);
              index += 1;
            }
            const count = Math.max(deleted.length, added.length);
            for (let i = 0; i < count; i += 1) {
              rows.push({ left: deleted[i] || null, right: added[i] || null });
            }
          }
          return { header: hunk.header, rows };
        });
      }
      function buildFileTree(items) {
        const root = { name: "", path: "", dirs: /* @__PURE__ */ new Map(), files: [] };
        for (const file of items) {
          const parts = file.path.split("/");
          let node = root;
          let prefix = "";
          for (let i = 0; i < parts.length - 1; i += 1) {
            prefix = prefix ? `${prefix}/${parts[i]}` : parts[i];
            let child = node.dirs.get(parts[i]);
            if (!child) {
              child = { name: parts[i], path: prefix, dirs: /* @__PURE__ */ new Map(), files: [] };
              node.dirs.set(parts[i], child);
            }
            node = child;
          }
          node.files.push({ file, name: parts[parts.length - 1] });
        }
        for (const child of root.dirs.values()) compactFileTree(child);
        return root;
      }
      function compactFileTree(node) {
        while (node.dirs.size === 1 && node.files.length === 0) {
          const child = node.dirs.values().next().value;
          node.name = node.name ? `${node.name}/${child.name}` : child.name;
          node.path = child.path;
          node.dirs = child.dirs;
          node.files = child.files;
        }
        for (const child of node.dirs.values()) compactFileTree(child);
        if (node.dirs.size === 0 && node.files.length === 1) node.singleFile = node.files[0];
        return node;
      }
      function letterOf(file, kind) {
        if (file.conflict) return "U";
        if (kind === "staged") return file.index !== "." ? file.index : "M";
        return file.worktree === "?" ? "U" : file.worktree !== "." ? file.worktree : "M";
      }
      function mergeSegments(segments) {
        const out = [];
        for (const segment of segments) {
          if (!segment.text) continue;
          const last = out[out.length - 1];
          if (last && last.changed === segment.changed) last.text += segment.text;
          else out.push({ text: segment.text, changed: segment.changed });
        }
        return out;
      }
      function diffCharSegments(oldText, newText) {
        if (oldText === newText) return null;
        if (oldText.length + newText.length > 6e3) return null;
        const changes = diffChars(oldText, newText, { timeout: 25, maxEditLength: 400 });
        if (!changes) return null;
        const left = [];
        const right = [];
        for (const change of changes) {
          if (change.added) right.push({ text: change.value, changed: true });
          else if (change.removed) left.push({ text: change.value, changed: true });
          else {
            left.push({ text: change.value, changed: false });
            right.push({ text: change.value, changed: false });
          }
        }
        return { left: mergeSegments(left), right: mergeSegments(right) };
      }
      function SegmentedText({ text, segments, kind }) {
        if (!segments || segments.length === 0) return text === "" ? "\xA0" : text;
        return segments.map((segment, index) => segment.changed ? /* @__PURE__ */ React.createElement("span", { key: index, className: `dg-word dg-word-${kind}` }, segment.text) : /* @__PURE__ */ React.createElement(React.Fragment, { key: index }, segment.text));
      }
      function safeHref(url) {
        const value = String(url || "").trim();
        if (/^(https?:|mailto:|#)/i.test(value)) return value;
        return null;
      }
      function safeImageSrc(url) {
        const value = String(url || "").trim();
        if (/^https?:/i.test(value)) return value;
        if (/^data:image\/(png|jpeg|gif|webp);base64,/i.test(value)) return value;
        return null;
      }
      function mdInline(text) {
        const source = String(text || "");
        const out = [];
        const pattern = /(`+)([\s\S]*?)\1|!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\*\*([\s\S]+?)\*\*|__([\s\S]+?)__|~~([\s\S]+?)~~|\*([^*\n]+?)\*|_([^_\n]+?)_|(https?:\/\/[^\s<>()]+)/g;
        let last = 0;
        let match;
        let key = 0;
        while ((match = pattern.exec(source)) !== null) {
          if (match.index > last) out.push(source.slice(last, match.index));
          const keyPart = `md-${key++}`;
          if (match[1] !== void 0) {
            out.push(/* @__PURE__ */ React.createElement("code", { key: keyPart, className: "dg-md-inlinecode" }, match[2]));
          } else if (match[3] !== void 0) {
            const src = safeImageSrc(match[4]);
            if (src) out.push(/* @__PURE__ */ React.createElement("img", { key: keyPart, className: "dg-md-img", src, alt: match[3] }));
            else out.push(/* @__PURE__ */ React.createElement("span", { key: keyPart }, match[3]));
          } else if (match[5] !== void 0) {
            const href = safeHref(match[6]);
            if (href) out.push(/* @__PURE__ */ React.createElement("a", { key: keyPart, href, target: "_blank", rel: "noreferrer noopener" }, mdInline(match[5])));
            else out.push(/* @__PURE__ */ React.createElement("span", { key: keyPart }, match[5]));
          } else if (match[7] !== void 0 || match[8] !== void 0) {
            const inner = match[7] !== void 0 ? match[7] : match[8];
            out.push(/* @__PURE__ */ React.createElement("strong", { key: keyPart }, mdInline(inner)));
          } else if (match[9] !== void 0) {
            out.push(/* @__PURE__ */ React.createElement("del", { key: keyPart }, mdInline(match[9])));
          } else if (match[10] !== void 0 || match[11] !== void 0) {
            const inner = match[10] !== void 0 ? match[10] : match[11];
            out.push(/* @__PURE__ */ React.createElement("em", { key: keyPart }, mdInline(inner)));
          } else if (match[12] !== void 0) {
            const href = safeHref(match[12]);
            if (href) out.push(/* @__PURE__ */ React.createElement("a", { key: keyPart, href, target: "_blank", rel: "noreferrer noopener" }, match[12]));
            else out.push(match[12]);
          } else {
            out.push(match[0]);
          }
          last = pattern.lastIndex;
        }
        if (last < source.length) out.push(source.slice(last));
        return out;
      }
      function isMdBlockStart(line) {
        return /^\s{0,3}(`{3,}|~{3,})/.test(line) || /^\s{0,3}#{1,6}\s+/.test(line) || /^\s{0,3}>/.test(line) || /^\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(line) || /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line);
      }
      function splitTableRow(line) {
        let text = line.trim();
        if (text.startsWith("|")) text = text.slice(1);
        if (text.endsWith("|")) text = text.slice(0, -1);
        return text.split("|").map((cell) => cell.trim());
      }
      function renderMarkdown(text) {
        const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n");
        const out = [];
        let index = 0;
        let key = 0;
        while (index < lines.length) {
          const line = lines[index];
          if (!line.trim()) {
            index += 1;
            continue;
          }
          const fence = /^\s{0,3}(`{3,}|~{3,})\s*([^\s`]*)?.*$/.exec(line);
          if (fence) {
            const marker = fence[1];
            const code = [];
            index += 1;
            while (index < lines.length && !new RegExp("^\\s{0,3}" + marker[0] + "{" + marker.length + ",}\\s*$").test(lines[index])) {
              code.push(lines[index]);
              index += 1;
            }
            if (index < lines.length) index += 1;
            out.push(
              /* @__PURE__ */ React.createElement("pre", { key: `md-block-${key++}`, className: "dg-md-pre" }, /* @__PURE__ */ React.createElement("code", null, code.join("\n")))
            );
            continue;
          }
          const heading = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line);
          if (heading) {
            const level = heading[1].length;
            const Tag = "h" + level;
            out.push(
              /* @__PURE__ */ React.createElement(Tag, { key: `md-block-${key++}`, className: "dg-md-heading" }, mdInline(heading[2].replace(/\s+#+\s*$/, "")))
            );
            index += 1;
            continue;
          }
          if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
            out.push(/* @__PURE__ */ React.createElement("hr", { key: `md-block-${key++}`, className: "dg-md-hr" }));
            index += 1;
            continue;
          }
          if (/^\s{0,3}>/.test(line)) {
            const quoted = [];
            while (index < lines.length && /^\s{0,3}>/.test(lines[index])) {
              quoted.push(lines[index].replace(/^\s{0,3}> ?/, ""));
              index += 1;
            }
            out.push(
              /* @__PURE__ */ React.createElement("blockquote", { key: `md-block-${key++}`, className: "dg-md-quote" }, renderMarkdown(quoted.join("\n")))
            );
            continue;
          }
          if (line.includes("|") && index + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[index + 1])) {
            const header = splitTableRow(line);
            index += 2;
            const rows = [];
            while (index < lines.length && lines[index].trim() && lines[index].includes("|")) {
              rows.push(splitTableRow(lines[index]));
              index += 1;
            }
            out.push(
              /* @__PURE__ */ React.createElement("div", { key: `md-block-${key++}`, className: "dg-md-tablewrap" }, /* @__PURE__ */ React.createElement("table", null, /* @__PURE__ */ React.createElement("thead", null, /* @__PURE__ */ React.createElement("tr", null, header.map((cell, cellIndex) => /* @__PURE__ */ React.createElement("th", { key: cellIndex }, mdInline(cell))))), /* @__PURE__ */ React.createElement("tbody", null, rows.map((row, rowIndex) => /* @__PURE__ */ React.createElement("tr", { key: rowIndex }, header.map((_, cellIndex) => /* @__PURE__ */ React.createElement("td", { key: cellIndex }, mdInline(row[cellIndex] || ""))))))))
            );
            continue;
          }
          if (/^\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(line)) {
            const ordered = /^\s{0,3}\d+[.)]\s+/.test(line);
            const items = [];
            while (index < lines.length) {
              const item = /^\s{0,3}(?:[-+*]|\d+[.)])\s+(.*)$/.exec(lines[index]);
              if (!item) break;
              let content = item[1];
              index += 1;
              while (index < lines.length && lines[index].trim() && !/^\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(lines[index]) && !isMdBlockStart(lines[index])) {
                content += " " + lines[index].trim();
                index += 1;
              }
              items.push(content);
            }
            const ListTag = ordered ? "ol" : "ul";
            out.push(
              /* @__PURE__ */ React.createElement(ListTag, { key: `md-block-${key++}`, className: "dg-md-list" }, items.map((item, itemIndex) => /* @__PURE__ */ React.createElement("li", { key: itemIndex }, mdInline(item))))
            );
            continue;
          }
          const paragraph = [line.trim()];
          index += 1;
          while (index < lines.length && lines[index].trim() && !isMdBlockStart(lines[index])) {
            paragraph.push(lines[index].trim());
            index += 1;
          }
          out.push(/* @__PURE__ */ React.createElement("p", { key: `md-block-${key++}`, className: "dg-md-p" }, mdInline(paragraph.join(" "))));
        }
        return out;
      }
      function SvgIcon({ children, ...rest }) {
        return /* @__PURE__ */ React.createElement(
          "svg",
          {
            viewBox: "0 0 16 16",
            width: "16",
            height: "16",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "1.4",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            "aria-hidden": "true",
            className: "dg-svg",
            ...rest
          },
          children
        );
      }
      function GitIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("circle", { cx: "4", cy: "3", r: "1.6" }), /* @__PURE__ */ React.createElement("circle", { cx: "4", cy: "13", r: "1.6" }), /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "6", r: "1.6" }), /* @__PURE__ */ React.createElement("path", { d: "M4 4.6v6.8" }), /* @__PURE__ */ React.createElement("path", { d: "M12 7.6c0 2.2-2 3.1-4 3.1H4" }));
      }
      function RefreshIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M13.2 6.4A5.6 5.6 0 0 0 3 6.2" }), /* @__PURE__ */ React.createElement("path", { d: "M3 2.8v3.4h3.4" }), /* @__PURE__ */ React.createElement("path", { d: "M2.8 9.6A5.6 5.6 0 0 0 13 9.8" }), /* @__PURE__ */ React.createElement("path", { d: "M13 13.2v-3.4h-3.4" }));
      }
      function BackIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M9.8 3.2 5 8l4.8 4.8" }), /* @__PURE__ */ React.createElement("path", { d: "M5.2 8H13" }));
      }
      function ChevronRightIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "m6 3.4 4.6 4.6L6 12.6" }));
      }
      function ChevronDownIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "m3.4 6 4.6 4.6L12.6 6" }));
      }
      function PlusIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M8 3.2v9.6" }), /* @__PURE__ */ React.createElement("path", { d: "M3.2 8h9.6" }));
      }
      function MinusIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M3.2 8h9.6" }));
      }
      function EyeIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M1.6 8S4 3.6 8 3.6 14.4 8 14.4 8 12 12.4 8 12.4 1.6 8 1.6 8Z" }), /* @__PURE__ */ React.createElement("circle", { cx: "8", cy: "8", r: "1.9" }));
      }
      function FolderIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M1.8 4.4c0-.7.5-1.2 1.2-1.2h3l1.4 1.6h5.6c.7 0 1.2.5 1.2 1.2v6c0 .7-.5 1.2-1.2 1.2H3c-.7 0-1.2-.5-1.2-1.2Z" }));
      }
      function FileIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M4 1.8h4.6L12 5.2v9H4Z" }), /* @__PURE__ */ React.createElement("path", { d: "M8.4 1.8v3.6H12" }));
      }
      function CheckIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "m2.8 8.6 3.4 3.2 7-7.2" }));
      }
      function WarningIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M8 2.2 14.6 13.4H1.4Z" }), /* @__PURE__ */ React.createElement("path", { d: "M8 6.2v3.4" }), /* @__PURE__ */ React.createElement("circle", { cx: "8", cy: "11.4", r: ".5", fill: "currentColor" }));
      }
      function TrashIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M2.8 4.2h10.4" }), /* @__PURE__ */ React.createElement("path", { d: "M6.2 4.2V2.8h3.6v1.4" }), /* @__PURE__ */ React.createElement("path", { d: "M4.2 4.4 4.8 13h6.4l.6-8.6" }));
      }
      function CloseIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "m3.6 3.6 8.8 8.8" }), /* @__PURE__ */ React.createElement("path", { d: "m12.4 3.6-8.8 8.8" }));
      }
      function ArrowUpIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M8 13V3" }), /* @__PURE__ */ React.createElement("path", { d: "m4.5 6.5 3.5-3.5 3.5 3.5" }));
      }
      function ArrowDownIcon(props) {
        return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M8 3v10" }), /* @__PURE__ */ React.createElement("path", { d: "m4.5 9.5 3.5 3.5 3.5-3.5" }));
      }
      function StatusBadge({ letter }) {
        return /* @__PURE__ */ React.createElement("span", { className: `dg-badge dg-b-${letter}`, "aria-label": letter }, letter);
      }
      function DiffCell({ cell, side, segments }) {
        if (!cell) {
          return /* @__PURE__ */ React.createElement("div", { className: "dg-side dg-side-empty" }, /* @__PURE__ */ React.createElement("span", { className: "dg-gutter" }), /* @__PURE__ */ React.createElement("code", { className: "dg-code" }));
        }
        const kindClass = cell.kind === "add" ? "dg-add" : cell.kind === "del" ? "dg-del" : "";
        return /* @__PURE__ */ React.createElement("div", { className: `dg-side ${kindClass}` }, /* @__PURE__ */ React.createElement("span", { className: "dg-gutter" }, side === "left" ? cell.oldNo : cell.newNo), /* @__PURE__ */ React.createElement("code", { className: "dg-code" }, /* @__PURE__ */ React.createElement(SegmentedText, { text: cell.text, segments, kind: cell.kind })));
      }
      function DiffView({ diff, mode, staged, t, scrollRef }) {
        const parsed = React.useMemo(() => parseUnifiedDiff(diff.text), [diff.text]);
        const split = React.useMemo(() => splitDiffHunks(parsed.hunks), [parsed]);
        const conflict = diff.conflict === true;
        const rawText = diff.raw || diff.text;
        const banner = conflict ? /* @__PURE__ */ React.createElement("div", { className: "dg-conflict-note", role: "note" }, t("diffConflictBanner")) : null;
        const charMarks = React.useMemo(() => {
          const marks = /* @__PURE__ */ new Map();
          for (const hunk of split) {
            for (const row of hunk.rows) {
              if (!row.left || !row.right) continue;
              if (row.left.kind !== "del" || row.right.kind !== "add") continue;
              const segments = diffCharSegments(row.left.text, row.right.text);
              if (segments) {
                marks.set(row.left, segments.left);
                marks.set(row.right, segments.right);
              }
            }
          }
          return marks;
        }, [split]);
        const inlineStarts = React.useMemo(() => {
          const starts = /* @__PURE__ */ new Set();
          for (const hunk of parsed.hunks) {
            let previousChanged = false;
            for (const line of hunk.lines) {
              const changed = line.kind !== "ctx";
              if (changed && !previousChanged) starts.add(line);
              previousChanged = changed;
            }
          }
          return starts;
        }, [parsed]);
        const splitStarts = React.useMemo(() => {
          const starts = /* @__PURE__ */ new Set();
          split.forEach((hunk, hunkIndex) => {
            let previousChanged = false;
            hunk.rows.forEach((row, rowIndex) => {
              const changed = Boolean(row.left && row.left.kind !== "ctx" || row.right && row.right.kind !== "ctx");
              if (changed && !previousChanged) starts.add(`${hunkIndex}-${rowIndex}`);
              previousChanged = changed;
            });
          });
          return starts;
        }, [split]);
        if (diff.binary) {
          return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-empty dg-empty-inline" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, t("diffBinary"))));
        }
        if (!diff.text && !conflict) {
          return /* @__PURE__ */ React.createElement("div", { className: "dg-empty dg-empty-inline" }, /* @__PURE__ */ React.createElement("div", null, t("diffEmpty")));
        }
        if (mode === "raw" || parsed.hunks.length === 0) {
          return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-diffwrap", "data-diff-mode": "raw" }, parsed.combined && !conflict ? /* @__PURE__ */ React.createElement("div", { className: "dg-conflict-note" }, t("diffCombined")) : null, /* @__PURE__ */ React.createElement("pre", { className: "dg-raw" }, rawText), diff.truncated ? /* @__PURE__ */ React.createElement("div", { className: "dg-truncated" }, t("diffTruncated")) : null));
        }
        if (mode === "inline") {
          return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-diffwrap", "data-diff-mode": "inline", "data-diff-conflict": conflict ? "true" : void 0, ref: scrollRef }, /* @__PURE__ */ React.createElement("div", { className: "dg-inline" }, parsed.hunks.map((hunk, hunkIndex) => /* @__PURE__ */ React.createElement(React.Fragment, { key: hunkIndex }, /* @__PURE__ */ React.createElement("div", { className: "dg-hunk-header" }, hunk.header), hunk.lines.map((line, lineIndex) => /* @__PURE__ */ React.createElement(
            "div",
            {
              key: `${hunkIndex}-${lineIndex}`,
              className: `dg-irow ${line.kind === "add" ? "dg-add" : line.kind === "del" ? "dg-del" : ""}`,
              "data-diff-change": inlineStarts.has(line) ? "true" : void 0
            },
            /* @__PURE__ */ React.createElement("span", { className: "dg-gutter dg-oldno" }, line.kind === "add" ? "" : line.oldNo),
            /* @__PURE__ */ React.createElement("span", { className: "dg-gutter dg-newno" }, line.kind === "del" ? "" : line.newNo),
            /* @__PURE__ */ React.createElement("span", { className: "dg-marker" }, line.kind === "add" ? "+" : line.kind === "del" ? "\u2212" : "\xA0"),
            /* @__PURE__ */ React.createElement("code", { className: "dg-code" }, /* @__PURE__ */ React.createElement(SegmentedText, { text: line.text, segments: charMarks.get(line), kind: line.kind }))
          ))))), diff.truncated ? /* @__PURE__ */ React.createElement("div", { className: "dg-truncated" }, t("diffTruncated")) : null));
        }
        const oldLabel = conflict ? t("diffOurs") : staged ? t("diffStagedOld") : t("diffWorktreeOld");
        const newLabel = conflict ? t("diffTheirs") : staged ? t("diffStagedNew") : t("diffWorktreeNew");
        return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-diffwrap", "data-diff-mode": "split", "data-diff-conflict": conflict ? "true" : void 0, ref: scrollRef }, /* @__PURE__ */ React.createElement("div", { className: "dg-split" }, /* @__PURE__ */ React.createElement("div", { className: "dg-split-head" }, /* @__PURE__ */ React.createElement("span", null, oldLabel), /* @__PURE__ */ React.createElement("span", null, newLabel)), split.map((hunk, hunkIndex) => /* @__PURE__ */ React.createElement(React.Fragment, { key: hunkIndex }, /* @__PURE__ */ React.createElement("div", { className: "dg-hunk-header" }, hunk.header), hunk.rows.map((row, rowIndex) => /* @__PURE__ */ React.createElement(
          "div",
          {
            key: `${hunkIndex}-${rowIndex}`,
            className: "dg-srow",
            "data-diff-change": splitStarts.has(`${hunkIndex}-${rowIndex}`) ? "true" : void 0
          },
          /* @__PURE__ */ React.createElement(DiffCell, { cell: row.left, side: "left", segments: row.left ? charMarks.get(row.left) : void 0 }),
          /* @__PURE__ */ React.createElement(DiffCell, { cell: row.right, side: "right", segments: row.right ? charMarks.get(row.right) : void 0 })
        ))))), diff.truncated ? /* @__PURE__ */ React.createElement("div", { className: "dg-truncated" }, t("diffTruncated")) : null));
      }
      function MarkdownView({ text }) {
        return /* @__PURE__ */ React.createElement("div", { className: "dg-md" }, renderMarkdown(text));
      }
      function FileRow({ file, kind, selected, onOpen, onQuick, busy, depth, displayName, t }) {
        const staged = kind === "staged";
        const letter = letterOf(file, kind);
        const name = displayName || baseName(file.path);
        const directory = depth === void 0 ? dirName(file.path) : "";
        const title = file.origPath ? `${file.origPath} \u2192 ${file.path}` : file.path;
        const style = depth === void 0 ? void 0 : { paddingLeft: 8 + depth * 14 };
        return /* @__PURE__ */ React.createElement("div", { className: "dg-row", "data-selected": selected ? "true" : "false", "data-path": file.path }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "dg-row-main",
            style,
            onClick: () => onOpen(file, staged),
            title
          },
          /* @__PURE__ */ React.createElement(StatusBadge, { letter }),
          /* @__PURE__ */ React.createElement("span", { className: "dg-filename" }, name),
          directory ? /* @__PURE__ */ React.createElement("span", { className: "dg-filedir" }, directory, "/") : null
        ), /* @__PURE__ */ React.createElement("div", { className: "dg-row-actions" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "dg-iconbtn dg-row-action",
            title: staged ? t("unstageAction") : t("stageAction"),
            "aria-label": staged ? t("unstageAction") : t("stageAction"),
            disabled: !!busy,
            onClick: (event) => {
              event.stopPropagation();
              onQuick(file, kind);
            }
          },
          staged ? /* @__PURE__ */ React.createElement(MinusIcon, null) : /* @__PURE__ */ React.createElement(PlusIcon, null)
        )));
      }
      function FileTree({ items, kind, collapsed, onToggleDir, rowProps, isSelected }) {
        const root = React.useMemo(() => buildFileTree(items), [items]);
        function renderNode(node, depth) {
          const out = [];
          const dirs = Array.from(node.dirs.values()).sort((a, b) => a.name.localeCompare(b.name));
          for (const dir of dirs) {
            if (dir.singleFile) {
              out.push(
                /* @__PURE__ */ React.createElement(
                  FileRow,
                  {
                    key: `file-${kind}-${dir.singleFile.file.path}`,
                    file: dir.singleFile.file,
                    kind,
                    depth,
                    displayName: `${dir.name}/${dir.singleFile.name}`,
                    ...rowProps,
                    selected: isSelected(dir.singleFile.file)
                  }
                )
              );
              continue;
            }
            const open = !collapsed.has(`${kind}:${dir.path}`);
            out.push(
              /* @__PURE__ */ React.createElement("div", { className: "dg-row dg-dirrow", key: `dir-${kind}-${dir.path}` }, /* @__PURE__ */ React.createElement(
                "button",
                {
                  type: "button",
                  className: "dg-row-main dg-dirbtn",
                  style: { paddingLeft: 8 + depth * 14 },
                  "aria-expanded": open,
                  onClick: () => onToggleDir(`${kind}:${dir.path}`)
                },
                /* @__PURE__ */ React.createElement(ChevronRightIcon, { className: `dg-chevron${open ? " dg-chevron-open" : ""}` }),
                /* @__PURE__ */ React.createElement(FolderIcon, { className: "dg-foldericon" }),
                /* @__PURE__ */ React.createElement("span", { className: "dg-dirname" }, dir.name)
              ))
            );
            if (open) out.push(...renderNode(dir, depth + 1));
          }
          const files = node.files.slice().sort((a, b) => a.name.localeCompare(b.name));
          for (const item of files) {
            out.push(
              /* @__PURE__ */ React.createElement(
                FileRow,
                {
                  key: `file-${kind}-${item.file.path}`,
                  file: item.file,
                  kind,
                  depth,
                  ...rowProps,
                  selected: isSelected(item.file)
                }
              )
            );
          }
          return out;
        }
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tree" }, renderNode(root, 0));
      }
      function ImagePreview({ sessionId, path, version, alt, t }) {
        const [failed, setFailed] = React.useState(false);
        React.useEffect(() => {
          setFailed(false);
        }, [path, version]);
        if (failed) {
          return /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, t("previewImageFailed")));
        }
        const src = `/dsh-git/raw?sessionId=${encodeURIComponent(sessionId)}&path=${encodeURIComponent(path)}&v=${version}`;
        return /* @__PURE__ */ React.createElement("div", { className: "dg-preview-imagewrap" }, /* @__PURE__ */ React.createElement("img", { className: "dg-preview-image", src, alt, onError: () => setFailed(true) }));
      }
      function createBody(ctx) {
        const t = ctx.locale.bind(NS);
        function GitBody(props) {
          const info = props.useTabInfo();
          const sessionId = props.sessionId;
          const tabVisible = info.tab.visible;
          const [, setLocaleTick] = React.useState(0);
          React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick((value) => value + 1)), []);
          const [status, setStatus] = React.useState(null);
          const [loadError, setLoadError] = React.useState(null);
          const [refreshing, setRefreshing] = React.useState(false);
          const [flash, setFlash] = React.useState(null);
          const [busy, setBusy] = React.useState(null);
          const [selected, setSelected] = React.useState(null);
          const [detailTab, setDetailTab] = React.useState("diff");
          const [detailMode, setDetailMode] = React.useState(readDiffMode);
          const [fullFile, setFullFile] = React.useState(readFullFile);
          const [diff, setDiff] = React.useState(null);
          const [diffLoading, setDiffLoading] = React.useState(false);
          const [diffError, setDiffError] = React.useState(null);
          const [preview, setPreview] = React.useState({ phase: "idle" });
          const [detailVersion, setDetailVersion] = React.useState(0);
          const [layout, setLayout] = React.useState(readLayout);
          const [collapsed, setCollapsed] = React.useState(() => /* @__PURE__ */ new Set());
          const [branchOpen, setBranchOpen] = React.useState(false);
          const [branches, setBranches] = React.useState(null);
          const [newBranch, setNewBranch] = React.useState("");
          const [commitMessage, setCommitMessage] = React.useState("");
          const [confirmDiscard, setConfirmDiscard] = React.useState(false);
          const busyRef = React.useRef(null);
          const selectedRef = React.useRef(null);
          const seqRef = React.useRef(0);
          const branchWrapRef = React.useRef(null);
          const diffScrollRef = React.useRef(null);
          const navIndexRef = React.useRef(-1);
          React.useEffect(() => {
            selectedRef.current = selected;
          }, [selected]);
          React.useEffect(() => {
            navIndexRef.current = -1;
          }, [diff, detailMode]);
          React.useEffect(() => {
            try {
              localStorage.setItem("dsh-git.layout", layout);
            } catch {
            }
          }, [layout]);
          React.useEffect(() => {
            try {
              localStorage.setItem("dsh-git.diffMode", detailMode);
            } catch {
            }
          }, [detailMode]);
          React.useEffect(() => {
            try {
              localStorage.setItem("dsh-git.fullFile", fullFile ? "1" : "0");
            } catch {
            }
          }, [fullFile]);
          React.useEffect(() => {
            if (!branchOpen) return void 0;
            function onDown(event) {
              if (branchWrapRef.current && !branchWrapRef.current.contains(event.target)) setBranchOpen(false);
            }
            function onKey(event) {
              if (event.key === "Escape") setBranchOpen(false);
            }
            document.addEventListener("mousedown", onDown);
            document.addEventListener("keydown", onKey);
            return () => {
              document.removeEventListener("mousedown", onDown);
              document.removeEventListener("keydown", onKey);
            };
          }, [branchOpen]);
          React.useEffect(() => {
            if (!flash || flash.kind !== "ok") return void 0;
            const timer = window.setTimeout(() => setFlash(null), 7e3);
            return () => window.clearTimeout(timer);
          }, [flash]);
          async function call(action, payload = {}) {
            let response;
            try {
              response = await fetch(`/dsh-git/${action}`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({ sessionId, ...payload })
              });
            } catch (error) {
              throw new Error("\u65E0\u6CD5\u8FDE\u63A5 Git Host \u670D\u52A1\uFF1A" + (error && error.message ? error.message : String(error)));
            }
            let body;
            try {
              body = await response.json();
            } catch {
              throw new Error(`Git \u670D\u52A1\u8FD4\u56DE\u4E86\u65E0\u6548\u54CD\u5E94\uFF08${response.status}\uFF09`);
            }
            if (!body || body.ok !== true) {
              const failure = new Error(body && body.error || `Git \u64CD\u4F5C\u5931\u8D25\uFF08${response.status}\uFF09`);
              if (body && typeof body.code === "string") failure.code = body.code;
              throw failure;
            }
            return body.data;
          }
          async function load(silent = false) {
            const seq = ++seqRef.current;
            if (!silent) setRefreshing(true);
            try {
              const data = await call("status");
              if (seq !== seqRef.current) return;
              setStatus(data);
              setLoadError(null);
              if (!data.isRepo) {
                setSelected(null);
              } else if (selectedRef.current) {
                const entry = data.files.find((file) => file.path === selectedRef.current.path);
                if (!entry) setSelected(null);
              }
              if (!silent) setDetailVersion((value) => value + 1);
            } catch (error) {
              if (seq !== seqRef.current) return;
              if (!silent || status === null) setLoadError(error.message);
            } finally {
              if (seq === seqRef.current) setRefreshing(false);
            }
          }
          React.useEffect(() => {
            selectedRef.current = null;
            setSelected(null);
            setStatus(null);
            setLoadError(null);
            setFlash(null);
            setCommitMessage("");
            setDetailVersion((value) => value + 1);
            void load();
          }, [sessionId]);
          React.useEffect(() => {
            if (!tabVisible || !status || !status.isRepo || selected) return void 0;
            const timer = window.setInterval(() => {
              if (!busyRef.current && !selectedRef.current) void load(true);
            }, 7e3);
            return () => window.clearInterval(timer);
          }, [tabVisible, status && status.isRepo, selected]);
          React.useEffect(() => {
            if (!selected || detailTab !== "diff") return void 0;
            let cancelled = false;
            setDiffLoading(true);
            setDiffError(null);
            call("diff", { path: selected.path, staged: selected.staged, full: fullFile }).then((data) => {
              if (!cancelled) setDiff(data);
            }).catch((error) => {
              if (!cancelled) {
                setDiff(null);
                setDiffError(error.message);
              }
            }).finally(() => {
              if (!cancelled) setDiffLoading(false);
            });
            return () => {
              cancelled = true;
            };
          }, [selected && selected.path, selected && selected.staged, detailTab, detailVersion, sessionId, fullFile]);
          React.useEffect(() => {
            if (!selected || detailTab !== "preview") return void 0;
            if (IMAGE_EXT.has(extName(selected.path))) {
              setPreview({ phase: "image" });
              return void 0;
            }
            let cancelled = false;
            setPreview({ phase: "loading" });
            call("text", { path: selected.path, source: "worktree" }).then((data) => {
              if (cancelled) return;
              if (!data.exists) setPreview({ phase: "missing" });
              else if (data.tooLarge) setPreview({ phase: "tooLarge", size: data.size });
              else if (data.binary) setPreview({ phase: "binary" });
              else setPreview({ phase: "ready", text: data.text });
            }).catch((error) => {
              if (!cancelled) setPreview({ phase: "error", message: error.message });
            });
            return () => {
              cancelled = true;
            };
          }, [selected && selected.path, detailTab, detailVersion]);
          function applyStatus(data) {
            setStatus(data);
            setLoadError(null);
            setDetailVersion((value) => value + 1);
            const current = selectedRef.current;
            if (!current) return;
            if (!data.isRepo) {
              setSelected(null);
              return;
            }
            const entry = data.files.find((file) => file.path === current.path);
            if (!entry) {
              setSelected(null);
              return;
            }
            if (current.staged && !entry.staged) {
              if (entry.unstaged || entry.conflict) setSelected({ path: current.path, staged: false });
              else setSelected(null);
            } else if (!current.staged && !entry.unstaged && !entry.conflict) {
              if (entry.staged) setSelected({ path: current.path, staged: true });
              else setSelected(null);
            }
          }
          async function runOperation(label, action) {
            if (busyRef.current) return void 0;
            busyRef.current = label;
            setBusy(label);
            setFlash(null);
            try {
              const outcome = await action();
              if (outcome && outcome.message) setFlash({ kind: "ok", text: outcome.message });
              return outcome;
            } catch (error) {
              const message = error && error.message || String(error);
              const code = error && error.code;
              let heading = "";
              let hint = "";
              if (code === "auth") {
                heading = t("errorAuthHeading");
                hint = t("errorAuthHint");
              } else if (code === "network") {
                heading = t("errorNetworkHeading");
                hint = t("errorNetworkHint");
              } else if (code === "non-fast-forward") {
                heading = t("errorNonFastForwardHeading");
                hint = t("errorNonFastForwardHint");
              }
              setFlash({ kind: "error", heading, text: hint ? `${hint}

${message}` : message });
              return void 0;
            } finally {
              busyRef.current = null;
              setBusy(null);
            }
          }
          function clip(text) {
            const value = String(text || "").trim();
            return value.length > 1800 ? value.slice(0, 1800) + "\u2026" : value;
          }
          function jumpToChange(direction) {
            const container = diffScrollRef.current;
            if (!container) return;
            const anchors = Array.from(container.querySelectorAll('[data-diff-change="true"]'));
            if (anchors.length === 0) return;
            let next;
            const stored = navIndexRef.current;
            if (stored >= 0 && stored < anchors.length) {
              next = (stored + direction + anchors.length) % anchors.length;
            } else {
              const top = container.getBoundingClientRect().top;
              if (direction > 0) {
                const index = anchors.findIndex((node) => node.getBoundingClientRect().top > top + 30);
                next = index >= 0 ? index : 0;
              } else {
                let index = -1;
                for (let i = anchors.length - 1; i >= 0; i -= 1) {
                  if (anchors[i].getBoundingClientRect().top < top - 1) {
                    index = i;
                    break;
                  }
                }
                next = index >= 0 ? index : anchors.length - 1;
              }
            }
            navIndexRef.current = next;
            anchors[next].scrollIntoView({ block: "start", inline: "nearest" });
          }
          function openFile(file, stagedFlag) {
            setSelected({ path: file.path, staged: stagedFlag });
            setDetailTab("diff");
            setConfirmDiscard(false);
            setDiff(null);
            setDiffError(null);
            setPreview({ phase: "idle" });
            setDetailVersion((value) => value + 1);
          }
          function backToOverview() {
            setSelected(null);
            setConfirmDiscard(false);
            setDiff(null);
            setDiffError(null);
            setPreview({ phase: "idle" });
          }
          function toggleDir(key) {
            setCollapsed((previous) => {
              const next = new Set(previous);
              if (next.has(key)) next.delete(key);
              else next.add(key);
              return next;
            });
          }
          function quickFileAction(file, kind) {
            if (busyRef.current) return;
            const staging = kind !== "staged";
            void runOperation(staging ? t("stageBusy") : t("unstageBusy"), async () => {
              const data = await call(staging ? "stage" : "unstage", { paths: [file.path] });
              applyStatus(data);
              return {};
            });
          }
          function stageAll() {
            if (busyRef.current) return;
            void runOperation(t("stageBusy"), async () => {
              const data = await call("stage", { all: true });
              applyStatus(data);
              return {};
            });
          }
          function unstageAll() {
            if (busyRef.current) return;
            void runOperation(t("unstageBusy"), async () => {
              const data = await call("unstage", { all: true });
              applyStatus(data);
              return {};
            });
          }
          function stageSelected() {
            if (!selected || busyRef.current) return;
            const current = selected;
            const staging = !current.staged;
            void runOperation(staging ? t("stageBusy") : t("unstageBusy"), async () => {
              const data = await call(staging ? "stage" : "unstage", { paths: [current.path] });
              applyStatus(data);
              return {};
            });
          }
          function doCommit() {
            const message = commitMessage.trim();
            if (!message || busyRef.current) return;
            void runOperation(t("commitBusy"), async () => {
              const result = await call("commit", { message });
              setCommitMessage("");
              applyStatus(result.status);
              const output = clip(result.output);
              return { message: output ? t("commitDone") + "\n" + output : t("commitDone") };
            });
          }
          function onCommitKeyDown(event) {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              doCommit();
            }
          }
          function doFetch() {
            if (busyRef.current) return;
            void runOperation(t("fetchBusy"), async () => {
              const result = await call("fetch");
              applyStatus(result.status);
              const output = clip(result.output);
              return { message: output ? t("fetchDone") + "\n" + output : t("fetchDone") };
            });
          }
          function doPull() {
            if (busyRef.current) return;
            void runOperation(t("pullBusy"), async () => {
              const result = await call("pull");
              applyStatus(result.status);
              const output = clip(result.output);
              return { message: output ? t("pullDone") + "\n" + output : t("pullDone") };
            });
          }
          function doPush() {
            if (busyRef.current) return;
            void runOperation(t("pushBusy"), async () => {
              const result = await call("push");
              applyStatus(result.status);
              const output = clip(result.output);
              return { message: output ? t("pushDone") + "\n" + output : t("pushDone") };
            });
          }
          function doDiscard() {
            if (!selected || busyRef.current) return;
            const target = selected.path;
            setConfirmDiscard(false);
            void runOperation(t("discardBusy"), async () => {
              const data = await call("discard", { paths: [target], confirm: true });
              applyStatus(data);
              return { message: t("discardDone") };
            });
          }
          function initializeRepo() {
            if (busyRef.current) return;
            void runOperation(t("initBusy"), async () => {
              const data = await call("init");
              applyStatus(data);
              return { message: t("initDone") };
            });
          }
          async function openBranchMenu() {
            if (branchOpen) {
              setBranchOpen(false);
              return;
            }
            setBranchOpen(true);
            setBranches(null);
            try {
              const data = await call("branches");
              setBranches(data);
            } catch (error) {
              setFlash({ kind: "error", text: error.message });
              setBranches({ branches: [] });
            }
          }
          function switchBranch(name) {
            setBranchOpen(false);
            if (busyRef.current) return;
            void runOperation(t("branchSwitchBusy"), async () => {
              const data = await call("checkout", { name });
              setSelected(null);
              applyStatus(data);
              return { message: t("branchSwitchDone") };
            });
          }
          function submitNewBranch(event) {
            event.preventDefault();
            const name = newBranch.trim();
            if (!name || busyRef.current) return;
            setBranchOpen(false);
            setNewBranch("");
            void runOperation(t("branchCreateBusy"), async () => {
              const data = await call("create-branch", { name });
              setSelected(null);
              applyStatus(data);
              return { message: t("branchCreated") };
            });
          }
          function openNativePreview(filePath, absolutePath) {
            let absolute = absolutePath;
            if (!absolute && repo) {
              const file = repo.files.find((item) => item.path === filePath);
              absolute = file && file.absPath;
            }
            if (!absolute) return;
            const encoded = String(absolute).replace(/\\/g, "/").split("/").map((segment) => encodeURIComponent(segment).replace(/%3A/gi, ":")).join("/");
            const address = "dsh-resource://file/session/" + encodeURIComponent(sessionId) + "/" + encoded;
            try {
              info.tab.actions.openResource(address, { paneId: info.panel.id });
            } catch (error) {
              setFlash({ kind: "error", text: error && error.message || String(error) });
            }
          }
          const repo = status && status.isRepo ? status : null;
          const branch = repo ? repo.branch : null;
          const stagedFiles = repo ? repo.files.filter((file) => file.staged && !file.conflict) : [];
          const unstagedFiles = repo ? repo.files.filter((file) => file.unstaged && !file.conflict) : [];
          const conflictFiles = repo ? repo.files.filter((file) => file.conflict) : [];
          const totalChanged = repo ? repo.files.length : 0;
          const selectedEntry = selected && repo ? repo.files.find((file) => file.path === selected.path) : null;
          const canDiscard = !!(selected && !selected.staged && selectedEntry && selectedEntry.unstaged && !selectedEntry.conflict);
          const flashView = flash ? /* @__PURE__ */ React.createElement("div", { className: `dg-flash dg-flash--${flash.kind}`, role: flash.kind === "error" ? "alert" : "status" }, /* @__PURE__ */ React.createElement("div", { className: "dg-flash-body" }, flash.heading ? /* @__PURE__ */ React.createElement("div", { className: "dg-flash-heading" }, flash.heading) : null, /* @__PURE__ */ React.createElement("span", { className: "dg-flash-text" }, flash.text)), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-flash-close", "aria-label": t("dismiss"), onClick: () => setFlash(null) }, /* @__PURE__ */ React.createElement(CloseIcon, null))) : null;
          if (status === null) {
            return /* @__PURE__ */ React.createElement("div", { className: "dg-root", "data-dsh-git-root": true, "data-dsh-git-state": loadError ? "error" : "loading" }, /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, loadError ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", { className: "dg-empty-title" }, t("loadFailed")), /* @__PURE__ */ React.createElement("div", { className: "dg-empty-desc" }, loadError), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn dg-btn-primary", onClick: () => void load() }, t("retry"))) : /* @__PURE__ */ React.createElement("div", null, t("loading"))));
          }
          if (!status.isRepo) {
            return /* @__PURE__ */ React.createElement("div", { className: "dg-root", "data-dsh-git-root": true, "data-dsh-git-state": "no-repo" }, flashView, /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(GitIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", { className: "dg-empty-title" }, t("notRepoTitle")), /* @__PURE__ */ React.createElement("div", { className: "dg-empty-desc" }, t("notRepoDesc")), /* @__PURE__ */ React.createElement("div", { className: "dg-empty-path" }, status.workspaceRoot), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn dg-btn-primary", disabled: !!busy, onClick: initializeRepo }, busy || t("init"))));
          }
          const header = /* @__PURE__ */ React.createElement("header", { className: "dg-head" }, /* @__PURE__ */ React.createElement("div", { className: "dg-head-top" }, /* @__PURE__ */ React.createElement("span", { className: "dg-heading" }, /* @__PURE__ */ React.createElement(GitIcon, null), t("title")), /* @__PURE__ */ React.createElement("span", { className: "dg-repo", title: repo.repoRoot }, repo.repoName), busy ? /* @__PURE__ */ React.createElement("span", { className: "dg-busy", role: "status" }, busy) : null, /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-iconbtn",
              "aria-label": t("refresh"),
              title: t("refresh"),
              disabled: !!busy || refreshing,
              onClick: () => void load()
            },
            /* @__PURE__ */ React.createElement(RefreshIcon, null)
          )), /* @__PURE__ */ React.createElement("div", { className: "dg-sync-row" }, /* @__PURE__ */ React.createElement("div", { className: "dg-branch-wrap", ref: branchWrapRef }, /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-branch-btn",
              onClick: openBranchMenu,
              "aria-haspopup": "menu",
              "aria-expanded": branchOpen,
              title: t("branchMenu")
            },
            /* @__PURE__ */ React.createElement(GitIcon, { className: "dg-branch-icon" }),
            /* @__PURE__ */ React.createElement("span", { className: "dg-branch-name" }, branch.detached ? t("branchDetached") : branch.name || "\u2014"),
            /* @__PURE__ */ React.createElement(ChevronDownIcon, null)
          ), branchOpen ? /* @__PURE__ */ React.createElement("div", { className: "dg-menu", role: "menu" }, /* @__PURE__ */ React.createElement("div", { className: "dg-menu-title" }, t("branchLocal")), /* @__PURE__ */ React.createElement("div", { className: "dg-menu-list" }, branches ? branches.branches.map((item) => /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              key: item.name,
              role: "menuitemradio",
              "aria-checked": item.current,
              className: "dg-menu-item",
              onClick: () => switchBranch(item.name)
            },
            /* @__PURE__ */ React.createElement("span", { className: "dg-menu-check" }, item.current ? "\u2713" : ""),
            /* @__PURE__ */ React.createElement("span", { className: "dg-menu-name" }, item.name),
            item.upstream ? /* @__PURE__ */ React.createElement("span", { className: "dg-menu-up" }, item.upstream) : null
          )) : /* @__PURE__ */ React.createElement("div", { className: "dg-menu-empty" }, t("loadingBranches"))), /* @__PURE__ */ React.createElement("form", { className: "dg-newbranch", onSubmit: submitNewBranch }, /* @__PURE__ */ React.createElement(
            "input",
            {
              className: "dg-input",
              value: newBranch,
              onChange: (event) => setNewBranch(event.target.value),
              placeholder: t("branchNew"),
              "aria-label": t("branchNew"),
              spellCheck: false
            }
          ), /* @__PURE__ */ React.createElement("button", { type: "submit", className: "dg-btn dg-btn-primary", disabled: !newBranch.trim() || !!busy }, t("branchCreate")))) : null), branch.ahead > 0 ? /* @__PURE__ */ React.createElement("span", { className: "dg-ahead", title: t("aheadTitle") }, "\u2191", branch.ahead) : null, branch.behind > 0 ? /* @__PURE__ */ React.createElement("span", { className: "dg-behind", title: t("behindTitle") }, "\u2193", branch.behind) : null, /* @__PURE__ */ React.createElement("span", { className: "dg-upstream" }, branch.upstream || t("branchNoUpstream")), /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), /* @__PURE__ */ React.createElement("div", { className: "dg-btn-row" }, /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-btn",
              disabled: !!busy || repo.remotes.length === 0,
              title: repo.remotes.length ? t("fetch") : t("noRemote"),
              onClick: doFetch
            },
            t("fetch")
          ), /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-btn",
              disabled: !!busy || !branch.upstream,
              title: branch.upstream ? t("pull") : t("pullNoUpstream"),
              onClick: doPull
            },
            t("pull")
          ), /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-btn",
              disabled: !!busy || branch.detached,
              title: branch.detached ? t("branchDetached") : t("push"),
              onClick: doPush
            },
            t("push")
          ))));
          const rowProps = { onOpen: openFile, onQuick: quickFileAction, busy, t };
          const isFlat = layout === "flat";
          const conflictSection = conflictFiles.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "dg-section", "aria-label": t("conflicts") }, /* @__PURE__ */ React.createElement("div", { className: "dg-section-head" }, /* @__PURE__ */ React.createElement("span", null, t("conflicts")), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, conflictFiles.length)), isFlat ? conflictFiles.map((file) => /* @__PURE__ */ React.createElement(
            FileRow,
            {
              key: `conflict-${file.path}`,
              file,
              kind: "conflict",
              selected: !!selected && selected.path === file.path && !selected.staged,
              ...rowProps
            }
          )) : /* @__PURE__ */ React.createElement(
            FileTree,
            {
              items: conflictFiles,
              kind: "conflict",
              collapsed,
              onToggleDir: toggleDir,
              rowProps,
              isSelected: (file) => !!selected && selected.path === file.path && !selected.staged
            }
          )) : null;
          const stagedSection = stagedFiles.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "dg-section", "data-section": "staged", "aria-label": t("stagedChanges") }, /* @__PURE__ */ React.createElement("div", { className: "dg-section-head" }, /* @__PURE__ */ React.createElement("span", null, t("stagedChanges")), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, stagedFiles.length), /* @__PURE__ */ React.createElement("div", { className: "dg-section-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", disabled: !!busy, onClick: unstageAll }, t("unstageAll")))), isFlat ? stagedFiles.map((file) => /* @__PURE__ */ React.createElement(
            FileRow,
            {
              key: `staged-${file.path}`,
              file,
              kind: "staged",
              selected: !!selected && selected.path === file.path && selected.staged,
              ...rowProps
            }
          )) : /* @__PURE__ */ React.createElement(
            FileTree,
            {
              items: stagedFiles,
              kind: "staged",
              collapsed,
              onToggleDir: toggleDir,
              rowProps,
              isSelected: (file) => !!selected && selected.path === file.path && selected.staged
            }
          )) : null;
          const unstagedSection = unstagedFiles.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "dg-section", "data-section": "unstaged", "aria-label": t("changes") }, /* @__PURE__ */ React.createElement("div", { className: "dg-section-head" }, /* @__PURE__ */ React.createElement("span", null, t("changes")), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, unstagedFiles.length), /* @__PURE__ */ React.createElement("div", { className: "dg-section-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", disabled: !!busy, onClick: stageAll }, t("stageAll")))), isFlat ? unstagedFiles.map((file) => /* @__PURE__ */ React.createElement(
            FileRow,
            {
              key: `unstaged-${file.path}`,
              file,
              kind: "unstaged",
              selected: !!selected && selected.path === file.path && !selected.staged,
              ...rowProps
            }
          )) : /* @__PURE__ */ React.createElement(
            FileTree,
            {
              items: unstagedFiles,
              kind: "unstaged",
              collapsed,
              onToggleDir: toggleDir,
              rowProps,
              isSelected: (file) => !!selected && selected.path === file.path && !selected.staged
            }
          )) : null;
          const overview = /* @__PURE__ */ React.createElement("div", { className: "dg-body" }, /* @__PURE__ */ React.createElement("div", { className: "dg-scroll" }, totalChanged > 0 ? /* @__PURE__ */ React.createElement("div", { className: "dg-listbar" }, /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("layout") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": isFlat, onClick: () => setLayout("flat") }, t("flat")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": !isFlat, onClick: () => setLayout("tree") }, t("tree")))) : null, conflictSection, stagedSection, unstagedSection, totalChanged === 0 ? /* @__PURE__ */ React.createElement("div", { className: "dg-clean" }, /* @__PURE__ */ React.createElement(CheckIcon, { className: "dg-clean-icon" }), /* @__PURE__ */ React.createElement("div", null, t("clean"))) : null, repo.log && repo.log.length > 0 ? /* @__PURE__ */ React.createElement("details", { className: "dg-log" }, /* @__PURE__ */ React.createElement("summary", null, t("recent")), /* @__PURE__ */ React.createElement("ul", null, repo.log.map((commit) => /* @__PURE__ */ React.createElement("li", { key: commit.hash, title: `${commit.author} \xB7 ${commit.when}` }, /* @__PURE__ */ React.createElement("span", { className: "dg-log-hash" }, commit.hash), /* @__PURE__ */ React.createElement("span", { className: "dg-log-subject" }, commit.subject), /* @__PURE__ */ React.createElement("span", { className: "dg-log-when" }, commit.when))))) : null), /* @__PURE__ */ React.createElement("div", { className: "dg-commit" }, /* @__PURE__ */ React.createElement(
            "textarea",
            {
              className: "dg-textarea",
              value: commitMessage,
              onChange: (event) => setCommitMessage(event.target.value),
              onKeyDown: onCommitKeyDown,
              placeholder: t("commitPlaceholder"),
              rows: 3,
              spellCheck: false,
              "aria-label": t("commitPlaceholder")
            }
          ), /* @__PURE__ */ React.createElement("div", { className: "dg-commit-row" }, /* @__PURE__ */ React.createElement("span", { className: "dg-commit-hint" }, stagedFiles.length > 0 ? t("commitHintReady") : t("commitHintNone")), /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-btn dg-btn-primary",
              disabled: !!busy || stagedFiles.length === 0 || !commitMessage.trim(),
              onClick: doCommit
            },
            t("commitAction")
          ))));
          let diffBody = null;
          if (selected) {
            if (diffError) {
              diffBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, diffError), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => setDetailVersion((value) => value + 1) }, t("retry")));
            } else if (!diff) {
              diffBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty dg-empty-inline" }, /* @__PURE__ */ React.createElement("div", null, t("diffLoading")));
            } else {
              diffBody = /* @__PURE__ */ React.createElement(DiffView, { diff, mode: detailMode, staged: selected.staged, t, scrollRef: diffScrollRef });
            }
          }
          let previewBody = null;
          if (selected) {
            if (selected && IMAGE_EXT.has(extName(selected.path))) {
              previewBody = /* @__PURE__ */ React.createElement(
                ImagePreview,
                {
                  sessionId,
                  path: selected.path,
                  version: detailVersion,
                  alt: baseName(selected.path),
                  t
                }
              );
            } else if (preview.phase === "ready") {
              previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-preview-scroll" }, MD_EXT.has(extName(selected.path)) ? /* @__PURE__ */ React.createElement(MarkdownView, { text: preview.text }) : /* @__PURE__ */ React.createElement("pre", { className: "dg-preview-text" }, preview.text));
            } else if (preview.phase === "loading" || preview.phase === "idle") {
              previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement("div", null, t("previewLoading")));
            } else if (preview.phase === "error") {
              previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, preview.message), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => setDetailVersion((value) => value + 1) }, t("retry")));
            } else if (preview.phase === "missing") {
              previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement("div", null, t("previewMissing")));
            } else if (preview.phase === "tooLarge") {
              previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, t("previewTooLarge")));
            } else if (preview.phase === "binary") {
              previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, t("previewBinary")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => openNativePreview(selected.path) }, t("previewOpenNative")));
            }
          }
          const detail = selected ? /* @__PURE__ */ React.createElement("div", { className: "dg-detail", "data-detail-path": selected.path, "data-detail-staged": selected.staged ? "true" : "false" }, /* @__PURE__ */ React.createElement("div", { className: "dg-detail-head" }, /* @__PURE__ */ React.createElement("div", { className: "dg-detail-top" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-iconbtn", "aria-label": t("back"), title: t("back"), onClick: backToOverview }, /* @__PURE__ */ React.createElement(BackIcon, null)), /* @__PURE__ */ React.createElement("span", { className: "dg-detail-path" }, /* @__PURE__ */ React.createElement("span", { className: "dg-detail-name", title: selected.path }, baseName(selected.path)), dirName(selected.path) ? /* @__PURE__ */ React.createElement("span", { className: "dg-detail-dir" }, dirName(selected.path), "/") : null), /* @__PURE__ */ React.createElement(StatusBadge, { letter: letterOf(selectedEntry || { index: "M", worktree: "M" }, selected.staged ? "staged" : "unstaged") }), /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => openNativePreview(selected.path, selectedEntry && selectedEntry.absPath) }, /* @__PURE__ */ React.createElement(EyeIcon, null), t("previewNative"))), /* @__PURE__ */ React.createElement("div", { className: "dg-detail-tools" }, /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("detailTabs") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailTab === "diff", onClick: () => setDetailTab("diff") }, t("diffTab")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailTab === "preview", onClick: () => setDetailTab("preview") }, t("previewTab"))), detailTab === "diff" ? /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("diffMode") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailMode === "split", onClick: () => setDetailMode("split") }, t("split")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailMode === "inline", onClick: () => setDetailMode("inline") }, t("inline")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailMode === "raw", onClick: () => setDetailMode("raw") }, t("raw"))) : null, detailTab === "diff" ? /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-toggle",
              "aria-pressed": fullFile,
              title: t("fullFileHint"),
              onClick: () => setFullFile((value) => !value)
            },
            t("fullFile")
          ) : null, detailTab === "diff" && detailMode !== "raw" && diff && !diff.binary && /^@@ /m.test(diff.text) ? /* @__PURE__ */ React.createElement("div", { className: "dg-seg dg-nav", role: "group", "aria-label": t("diffNavigation") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": t("previousDiff"), title: t("previousDiff"), onClick: () => jumpToChange(-1) }, /* @__PURE__ */ React.createElement(ArrowUpIcon, null)), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": t("nextDiff"), title: t("nextDiff"), onClick: () => jumpToChange(1) }, /* @__PURE__ */ React.createElement(ArrowDownIcon, null))) : null, detailTab === "diff" && diff && !diff.binary && diff.text ? /* @__PURE__ */ React.createElement("span", { className: "dg-diffstats" }, /* @__PURE__ */ React.createElement("span", { className: "dg-stat-add" }, "+", diff.additions), /* @__PURE__ */ React.createElement("span", { className: "dg-stat-del" }, "\u2212", diff.deletions)) : null, /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), selectedEntry ? /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", disabled: !!busy, onClick: stageSelected }, selected.staged ? t("unstageAction") : t("stageAction")) : null, canDiscard ? /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn dg-btn-danger", disabled: !!busy, onClick: () => setConfirmDiscard(true) }, /* @__PURE__ */ React.createElement(TrashIcon, null), t("discardAction")) : null), confirmDiscard ? /* @__PURE__ */ React.createElement("div", { className: "dg-confirm", role: "alertdialog", "aria-label": t("discardAction") }, /* @__PURE__ */ React.createElement("span", null, t("discardConfirmText")), /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => setConfirmDiscard(false) }, t("discardCancel")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn dg-btn-danger", disabled: !!busy, onClick: doDiscard }, t("discardConfirm"))) : null), detailTab === "diff" ? diffBody : previewBody) : null;
          return /* @__PURE__ */ React.createElement("div", { className: "dg-root", "data-dsh-git-root": true, "data-dsh-git-state": "repo" }, header, flashView, detail || overview);
        }
        return GitBody;
      }
      const CSS = `
.dg-root {
  --dg-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: 1.5;
}
.dg-root *, .dg-root *::before, .dg-root *::after { box-sizing: border-box; }
.dg-root :where(button, input, textarea) { font: inherit; color: inherit; }
.dg-svg { width: 16px; height: 16px; display: block; flex: none; }
.dg-spacer { flex: 1 1 auto; min-width: 0; }

.dg-head {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px 8px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
  position: relative;
  z-index: 4;
}
.dg-head-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dg-heading { display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 13px; flex: none; }
.dg-repo { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dg-busy { flex: none; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-iconbtn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; padding: 0; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; flex: none;
}
.dg-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-iconbtn:disabled { opacity: 0.4; cursor: default; }

.dg-sync-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; min-width: 0; }
.dg-branch-wrap { position: relative; }
.dg-branch-btn {
  display: inline-flex; align-items: center; gap: 4px; max-width: 210px;
  padding: 3px 6px; border: 0; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2); cursor: pointer; font-size: 12px; font-weight: 500;
}
.dg-branch-btn:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-branch-btn .dg-svg { width: 13px; height: 13px; }
.dg-branch-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dg-branch-icon { color: var(--dsw-alias-label-secondary); }
.dg-ahead { color: var(--dsw-alias-state-success-primary); font-size: 11px; white-space: nowrap; }
.dg-behind { color: var(--dsw-alias-state-warn-label); font-size: 11px; white-space: nowrap; }
.dg-upstream { min-width: 0; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-btn-row { display: flex; gap: 2px; margin-left: auto; flex-wrap: wrap; }
.dg-btn {
  display: inline-flex; align-items: center; gap: 4px;
  height: 24px; padding: 0 7px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary);
  font-size: 12px; cursor: pointer; white-space: nowrap; flex: none;
}
.dg-btn .dg-svg { width: 14px; height: 14px; }
.dg-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-btn:disabled { opacity: 0.42; cursor: default; }
.dg-btn-primary { background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary)); color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-label-on-color, #fff)); }
.dg-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary)); color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-label-on-color, #fff)); }
.dg-btn-danger { color: var(--dsw-alias-state-error-primary); }
.dg-btn-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger); color: var(--dsw-alias-state-error-primary); }
.dg-textbtn {
  height: 20px; padding: 0 5px; border: 0; border-radius: 4px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap;
}
.dg-textbtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-textbtn:disabled { opacity: 0.42; cursor: default; }

.dg-menu {
  position: absolute; top: calc(100% + 4px); left: 0; z-index: 30;
  width: 270px; max-width: calc(100vw - 24px);
  padding: 6px; border-radius: 8px;
  background: var(--dsw-alias-bg-overlay); border: 0.5px solid var(--dsw-alias-border-l3);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}
.dg-menu-title { padding: 3px 6px 5px; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dg-menu-list { display: flex; flex-direction: column; max-height: 230px; overflow: auto; }
.dg-menu-item {
  display: flex; align-items: center; gap: 5px; width: 100%; padding: 4px 6px;
  border: 0; border-radius: 5px; background: transparent; text-align: left; cursor: pointer; font-size: 12px;
}
.dg-menu-item:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-menu-check { flex: none; width: 12px; color: var(--dsw-alias-brand-primary); }
.dg-menu-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dg-menu-up { margin-left: auto; flex: none; max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-menu-empty { padding: 8px 6px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.dg-newbranch { display: flex; gap: 4px; align-items: center; padding-top: 6px; margin-top: 6px; border-top: 0.5px solid var(--dsw-alias-border-l1); }
.dg-input {
  flex: 1 1 auto; min-width: 0; height: 24px; padding: 0 6px;
  border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 5px;
  background: var(--dsw-alias-bg-layer-1); font-size: 12px; outline: none;
}
.dg-input:focus { border-color: var(--dsw-alias-brand-primary); }

.dg-flash { display: flex; align-items: flex-start; gap: 6px; margin: 6px 12px 0; padding: 6px 8px; border-radius: 6px; font-size: 12px; line-height: 1.45; }
.dg-flash-body { flex: 1 1 auto; min-width: 0; }
.dg-flash-heading { font-weight: 600; margin-bottom: 2px; }
.dg-flash-text { display: block; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 180px; overflow: auto; }
.dg-flash--error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); }
.dg-flash--ok { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); color: var(--dsw-alias-state-success-primary); }
.dg-flash-close { flex: none; display: inline-flex; padding: 0; border: 0; background: transparent; cursor: pointer; opacity: 0.7; color: inherit; }
.dg-flash-close:hover { opacity: 1; }
.dg-flash-close .dg-svg { width: 12px; height: 12px; }

.dg-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-scroll { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 2px 0 14px; }
.dg-listbar { display: flex; justify-content: flex-end; padding: 6px 12px 2px; }
.dg-seg { display: inline-flex; align-items: center; padding: 2px; gap: 1px; border-radius: 7px; background: var(--dsw-alias-bg-layer-2); }
.dg-seg button {
  height: 22px; padding: 0 8px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap;
}
.dg-seg button[aria-pressed="true"] { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-weight: 500; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12); }
.dg-seg button:disabled { opacity: 0.42; cursor: default; }

.dg-toggle {
  display: inline-flex; align-items: center; height: 24px; padding: 0 8px; flex: none;
  border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap;
}
.dg-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dg-toggle[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }
.dg-section { min-width: 0; }
.dg-section-head { display: flex; align-items: center; gap: 6px; padding: 8px 8px 4px 12px; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; }
.dg-count { font-weight: 400; color: var(--dsw-alias-label-tertiary); }
.dg-section-actions { margin-left: auto; display: flex; align-items: center; gap: 2px; }

.dg-row { display: flex; align-items: stretch; min-height: 26px; }
.dg-row-main {
  flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 6px;
  padding: 2px 6px 2px 10px; border: 0; background: transparent; text-align: left; cursor: pointer;
}
.dg-row-main:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-row[data-selected="true"] .dg-row-main { background: var(--dsw-alias-interactive-bg-active); }
.dg-row-actions { flex: none; display: flex; align-items: center; padding-right: 4px; }
.dg-row-action { width: 22px; height: 22px; opacity: 0; }
.dg-row-action .dg-svg { width: 14px; height: 14px; }
.dg-row:hover .dg-row-action, .dg-row:focus-within .dg-row-action, .dg-row[data-selected="true"] .dg-row-action { opacity: 1; }
.dg-filename { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dg-filedir { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-dirbtn { padding-left: 8px; }
.dg-dirname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dg-dirrow .dg-row-main { min-height: 24px; }
.dg-foldericon { color: var(--dsw-alias-label-tertiary); width: 14px; height: 14px; }
.dg-chevron { width: 12px; height: 12px; color: var(--dsw-alias-label-tertiary); transition: transform 0.12s ease; }
.dg-chevron-open { transform: rotate(90deg); }
.dg-tree { min-width: 0; }

.dg-badge {
  flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 16px; border-radius: 4px;
  font-family: var(--dg-mono); font-size: 10px; font-weight: 700; line-height: 1;
}
.dg-b-A { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }
.dg-b-M { color: var(--dsw-alias-state-warn-label); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent); }
.dg-b-D { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.dg-b-R, .dg-b-C { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); }
.dg-b-U, .dg-b-T { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent); }

.dg-clean { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 30px 16px 18px; color: var(--dsw-alias-label-secondary); }
.dg-clean-icon { width: 22px; height: 22px; color: var(--dsw-alias-state-success-primary); }

.dg-log { margin: 14px 12px 0; padding-top: 6px; border-top: 0.5px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dg-log summary { cursor: pointer; font-size: 11px; font-weight: 600; }
.dg-log ul { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.dg-log li { display: flex; align-items: baseline; gap: 6px; min-width: 0; font-size: 11px; }
.dg-log-hash { flex: none; font-family: var(--dg-mono); color: var(--dsw-alias-label-tertiary); }
.dg-log-subject { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dg-log-when { flex: none; color: var(--dsw-alias-label-tertiary); }

.dg-commit { flex: none; display: flex; flex-direction: column; gap: 6px; padding: 8px 12px 10px; border-top: 0.5px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dg-textarea {
  width: 100%; min-height: 58px; max-height: 170px; resize: vertical;
  padding: 6px 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  line-height: 1.45; outline: none;
}
.dg-textarea:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.dg-commit-row { display: flex; align-items: center; gap: 8px; }
.dg-commit-hint { flex: 1 1 auto; min-width: 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }

.dg-detail { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.dg-detail-head { flex: none; display: flex; flex-direction: column; gap: 6px; padding: 8px 10px 8px 12px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-detail-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.dg-detail-path { flex: 1 1 auto; min-width: 0; display: flex; align-items: baseline; gap: 5px; overflow: hidden; }
.dg-detail-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.dg-detail-dir { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-detail-tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dg-diffstats { display: inline-flex; gap: 5px; font-family: var(--dg-mono); font-size: 11px; }
.dg-stat-add { color: var(--dsw-alias-state-success-primary); }
.dg-stat-del { color: var(--dsw-alias-state-error-primary); }
.dg-confirm { display: flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 12px; }

.dg-diffwrap { flex: 1 1 auto; min-height: 0; overflow: auto; }
.dg-hunk-header {
  padding: 3px 10px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary);
  font-family: var(--dg-mono); font-size: 11px; white-space: pre; overflow-x: auto;
  border-top: 0.5px solid var(--dsw-alias-border-l1); border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dg-irow { display: flex; align-items: flex-start; min-height: 20px; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; }
.dg-irow.dg-add { background: var(--dsw-alias-file-diff-added-bg); }
.dg-irow.dg-del { background: var(--dsw-alias-file-diff-deleted-bg); }
.dg-gutter { flex: none; min-width: 34px; padding: 0 5px; text-align: right; color: var(--dsw-alias-label-tertiary); user-select: none; font-variant-numeric: tabular-nums; font-size: 11px; line-height: inherit; }
.dg-irow.dg-add .dg-gutter { background: var(--dsw-alias-file-diff-added-gutter); color: var(--dsw-alias-file-diff-added-marker); }
.dg-irow.dg-del .dg-gutter { background: var(--dsw-alias-file-diff-deleted-gutter); color: var(--dsw-alias-file-diff-deleted-marker); }
.dg-marker { flex: none; width: 15px; text-align: center; color: var(--dsw-alias-label-tertiary); user-select: none; }
.dg-add .dg-marker { color: var(--dsw-alias-file-diff-added-marker); }
.dg-del .dg-marker { color: var(--dsw-alias-file-diff-deleted-marker); }
.dg-code { flex: 1 1 auto; min-width: 0; margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; padding-right: 10px; font-family: inherit; }
.dg-split-head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); position: sticky; top: 0; z-index: 1; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-split-head span { padding: 3px 10px; }
.dg-split-head span + span { border-left: 0.5px solid var(--dsw-alias-border-l1); }
.dg-word-add { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 34%, transparent); border-radius: 2px; }
.dg-word-del { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, transparent); border-radius: 2px; }
.dg-irow[data-diff-change="true"], .dg-srow[data-diff-change="true"] { scroll-margin-top: 30px; }
.dg-nav button { width: 24px; padding: 0; display: inline-flex; align-items: center; justify-content: center; }
.dg-nav .dg-svg { width: 13px; height: 13px; }
.dg-srow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.dg-side { display: flex; align-items: flex-start; min-width: 0; min-height: 20px; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; }
.dg-side + .dg-side { border-left: 0.5px solid var(--dsw-alias-border-l1); }
.dg-side.dg-add { background: var(--dsw-alias-file-diff-added-bg); }
.dg-side.dg-del { background: var(--dsw-alias-file-diff-deleted-bg); }
.dg-side.dg-add .dg-gutter { background: var(--dsw-alias-file-diff-added-gutter); color: var(--dsw-alias-file-diff-added-marker); }
.dg-side.dg-del .dg-gutter { background: var(--dsw-alias-file-diff-deleted-gutter); color: var(--dsw-alias-file-diff-deleted-marker); }
.dg-side-empty { background: transparent; }
.dg-raw { margin: 0; padding: 10px 12px; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; white-space: pre; color: var(--dsw-alias-label-primary); }
.dg-truncated { padding: 8px 12px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dg-conflict-note { padding: 6px 12px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; }

.dg-preview-scroll { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 12px 14px 24px; }
.dg-preview-text { margin: 0; font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.dg-preview-imagewrap { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex; align-items: center; justify-content: center; padding: 12px; }
.dg-preview-image { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 4px; background: repeating-conic-gradient(rgba(127, 127, 127, 0.12) 0% 25%, transparent 0% 50%) 50% / 16px 16px; }

.dg-md { font-size: 13px; line-height: 1.65; overflow-wrap: anywhere; }
.dg-md-heading { font-weight: 600; line-height: 1.3; margin: 18px 0 8px; }
.dg-md h1.dg-md-heading { font-size: 21px; padding-bottom: 6px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-md h2.dg-md-heading { font-size: 18px; padding-bottom: 4px; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-md h3.dg-md-heading { font-size: 15px; }
.dg-md h4.dg-md-heading, .dg-md h5.dg-md-heading, .dg-md h6.dg-md-heading { font-size: 13px; }
.dg-md-p { margin: 8px 0; }
.dg-md-pre { margin: 10px 0; padding: 10px 12px; border-radius: 8px; overflow: auto; background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-layer-2)); font-family: var(--dg-mono); font-size: 12px; line-height: 1.55; }
.dg-md-pre code { font-family: inherit; }
.dg-md-inlinecode { padding: 1px 4px; border-radius: 4px; background: var(--dsw-alias-markdown-inline-code, var(--dsw-alias-bg-layer-2)); font-family: var(--dg-mono); font-size: 0.92em; }
.dg-md-quote { margin: 8px 0; padding: 2px 12px; border-left: 3px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-secondary); }
.dg-md-quote > :first-child { margin-top: 4px; }
.dg-md-quote > :last-child { margin-bottom: 4px; }
.dg-md-list { margin: 8px 0; padding-left: 22px; }
.dg-md-list li { margin: 2px 0; }
.dg-md-hr { border: 0; border-top: 0.5px solid var(--dsw-alias-border-l2); margin: 14px 0; }
.dg-md-tablewrap { margin: 10px 0; overflow-x: auto; }
.dg-md table { border-collapse: collapse; font-size: 12px; }
.dg-md th, .dg-md td { border: 0.5px solid var(--dsw-alias-border-l2); padding: 4px 8px; text-align: left; vertical-align: top; }
.dg-md th { background: var(--dsw-alias-bg-layer-2); font-weight: 600; }
.dg-md a { color: var(--dsw-alias-link, var(--dsw-alias-brand-primary)); text-decoration: underline; text-underline-offset: 2px; }
.dg-md-img { max-width: 100%; border-radius: 4px; }
.dg-md > :first-child { margin-top: 0; }
.dg-md > :last-child { margin-bottom: 0; }

.dg-empty { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 32px 24px; text-align: center; color: var(--dsw-alias-label-secondary); }
.dg-empty-inline { padding: 24px 16px; }
.dg-empty-icon { width: 28px; height: 28px; color: var(--dsw-alias-label-tertiary); }
.dg-empty-title { font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dg-empty-desc { font-size: 12px; max-width: 320px; }
.dg-empty-path { font-family: var(--dg-mono); font-size: 11px; max-width: 100%; overflow-wrap: anywhere; color: var(--dsw-alias-label-tertiary); }
`;
      const zh = {
        guideTitle: "Git \u5DE5\u4F5C\u533A",
        guideDescription: "\u67E5\u770B\u66F4\u6539\u3001\u5BF9\u6BD4\u5DEE\u5F02\u5E76\u63D0\u4EA4",
        title: "Git",
        refresh: "\u5237\u65B0",
        loading: "\u6B63\u5728\u8BFB\u53D6 Git \u72B6\u6001\u2026",
        loadingBranches: "\u6B63\u5728\u8BFB\u53D6\u5206\u652F\u2026",
        loadFailed: "\u8BFB\u53D6 Git \u72B6\u6001\u5931\u8D25",
        retry: "\u91CD\u8BD5",
        dismiss: "\u5173\u95ED\u63D0\u793A",
        notRepoTitle: "\u5F53\u524D\u5DE5\u4F5C\u533A\u4E0D\u662F Git \u4ED3\u5E93",
        notRepoDesc: "\u521D\u59CB\u5316 Git \u4ED3\u5E93\u540E\uFF0C\u5C31\u53EF\u4EE5\u5728\u8FD9\u91CC\u67E5\u770B\u66F4\u6539\u3001\u5BF9\u6BD4\u5DEE\u5F02\u5E76\u63D0\u4EA4\u3002",
        init: "\u521D\u59CB\u5316 Git \u4ED3\u5E93",
        initBusy: "\u6B63\u5728\u521D\u59CB\u5316\u2026",
        initDone: "\u5DF2\u521D\u59CB\u5316 Git \u4ED3\u5E93",
        branchMenu: "\u5207\u6362\u5206\u652F",
        branchDetached: "\u5206\u79BB\u5934\u6307\u9488",
        branchLocal: "\u672C\u5730\u5206\u652F",
        branchNew: "\u65B0\u5206\u652F\u540D\u79F0",
        branchCreate: "\u521B\u5EFA\u5E76\u5207\u6362",
        branchCreateBusy: "\u6B63\u5728\u521B\u5EFA\u5206\u652F\u2026",
        branchCreated: "\u5DF2\u521B\u5EFA\u5E76\u5207\u6362\u5230\u65B0\u5206\u652F",
        branchSwitchBusy: "\u6B63\u5728\u5207\u6362\u5206\u652F\u2026",
        branchSwitchDone: "\u5DF2\u5207\u6362\u5206\u652F",
        branchNoUpstream: "\u672A\u8BBE\u7F6E\u4E0A\u6E38",
        aheadTitle: "\u672C\u5730\u6709\u5C1A\u672A\u63A8\u9001\u7684\u63D0\u4EA4",
        behindTitle: "\u8FDC\u7AEF\u6709\u5C1A\u672A\u62C9\u53D6\u7684\u63D0\u4EA4",
        fetch: "\u83B7\u53D6",
        fetchBusy: "\u6B63\u5728\u83B7\u53D6\u2026",
        fetchDone: "\u5DF2\u83B7\u53D6\u8FDC\u7AEF\u66F4\u65B0",
        pull: "\u62C9\u53D6",
        pullBusy: "\u6B63\u5728\u62C9\u53D6\u2026",
        pullDone: "\u5DF2\u62C9\u53D6",
        pullNoUpstream: "\u5F53\u524D\u5206\u652F\u6CA1\u6709\u4E0A\u6E38\u5206\u652F",
        push: "\u63A8\u9001",
        pushBusy: "\u6B63\u5728\u63A8\u9001\u2026",
        pushDone: "\u5DF2\u63A8\u9001",
        noRemote: "\u6CA1\u6709\u914D\u7F6E\u8FDC\u7AEF",
        stagedChanges: "\u6682\u5B58\u7684\u66F4\u6539",
        changes: "\u66F4\u6539",
        conflicts: "\u5408\u5E76\u51B2\u7A81",
        stageAll: "\u5168\u90E8\u6682\u5B58",
        unstageAll: "\u5168\u90E8\u53D6\u6D88\u6682\u5B58",
        stageAction: "\u6682\u5B58",
        unstageAction: "\u53D6\u6D88\u6682\u5B58",
        stageBusy: "\u6B63\u5728\u6682\u5B58\u2026",
        unstageBusy: "\u6B63\u5728\u53D6\u6D88\u6682\u5B58\u2026",
        discardAction: "\u653E\u5F03\u66F4\u6539",
        discardBusy: "\u6B63\u5728\u653E\u5F03\u66F4\u6539\u2026",
        discardDone: "\u5DF2\u653E\u5F03\u66F4\u6539",
        discardConfirm: "\u786E\u8BA4\u653E\u5F03",
        discardCancel: "\u53D6\u6D88",
        discardConfirmText: "\u653E\u5F03\u8FD9\u4E2A\u6587\u4EF6\u7684\u66F4\u6539\uFF1F\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002",
        clean: "\u5DE5\u4F5C\u533A\u5E72\u51C0\uFF0C\u6CA1\u6709\u5F85\u5904\u7406\u7684\u66F4\u6539",
        layout: "\u66F4\u6539\u5217\u8868\u5E03\u5C40",
        flat: "\u5E73\u94FA",
        tree: "\u76EE\u5F55\u6811",
        commitPlaceholder: "\u63D0\u4EA4\u4FE1\u606F\uFF08\u2318/Ctrl + Enter \u63D0\u4EA4\uFF09",
        commitAction: "\u63D0\u4EA4",
        commitBusy: "\u6B63\u5728\u63D0\u4EA4\u2026",
        commitDone: "\u5DF2\u63D0\u4EA4",
        commitHintReady: "\u5DF2\u6682\u5B58\u66F4\u6539\uFF0C\u53EF\u4EE5\u63D0\u4EA4",
        commitHintNone: "\u8BF7\u5148\u6682\u5B58\u8981\u63D0\u4EA4\u7684\u6587\u4EF6",
        recent: "\u6700\u8FD1\u63D0\u4EA4",
        back: "\u8FD4\u56DE\u66F4\u6539\u5217\u8868",
        detailTabs: "\u5DEE\u5F02\u4E0E\u6587\u4EF6\u9884\u89C8",
        diffTab: "\u5DEE\u5F02",
        previewTab: "\u6587\u4EF6\u9884\u89C8",
        diffMode: "\u5DEE\u5F02\u89C6\u56FE\u5F62\u5F0F",
        split: "\u5E76\u6392",
        inline: "\u5185\u8054",
        raw: "\u539F\u59CB",
        diffStagedOld: "HEAD",
        diffStagedNew: "\u6682\u5B58\u533A",
        diffWorktreeOld: "\u6682\u5B58\u533A",
        diffWorktreeNew: "\u5DE5\u4F5C\u533A",
        diffLoading: "\u6B63\u5728\u8BFB\u53D6\u5DEE\u5F02\u2026",
        diffEmpty: "\u6CA1\u6709\u5185\u5BB9\u5DEE\u5F02",
        diffBinary: "\u8FD9\u662F\u4E8C\u8FDB\u5236\u6587\u4EF6\uFF0C\u65E0\u6CD5\u663E\u793A\u6587\u672C\u5DEE\u5F02\u3002",
        diffTruncated: "\u5DEE\u5F02\u8FC7\u5927\uFF0C\u4EC5\u663E\u793A\u90E8\u5206\u5185\u5BB9\u3002",
        diffCombined: "\u5408\u5E76\u51B2\u7A81\u7684\u5DEE\u5F02\u4F7F\u7528\u5408\u5E76\u683C\u5F0F\uFF0C\u8FD9\u91CC\u4EE5\u539F\u59CB\u6587\u672C\u663E\u793A\u3002",
        diffConflictBanner: "\u5408\u5E76\u51B2\u7A81\uFF1A\u4E0B\u9762\u6BD4\u8F83\u300C\u5F53\u524D\u5206\u652F\u300D\u4E0E\u300C\u4F20\u5165\u66F4\u6539\u300D\u3002\u89E3\u51B3\u51B2\u7A81\u540E\u6682\u5B58\u8BE5\u6587\u4EF6\u5373\u53EF\u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3\u3002",
        diffOurs: "\u5F53\u524D\u5206\u652F",
        diffTheirs: "\u4F20\u5165\u66F4\u6539",
        diffNavigation: "\u5DEE\u5F02\u5BFC\u822A",
        previousDiff: "\u4E0A\u4E00\u4E2A\u5DEE\u5F02",
        nextDiff: "\u4E0B\u4E00\u4E2A\u5DEE\u5F02",
        fullFile: "\u5B8C\u6574\u6587\u4EF6",
        fullFileHint: "\u663E\u793A\u6574\u4E2A\u6587\u4EF6\uFF0C\u800C\u4E0D\u53EA\u662F\u6539\u52A8\u9644\u8FD1\u7684\u7247\u6BB5",
        errorAuthHeading: "\u8FDC\u7A0B\u4ED3\u5E93\u8BA4\u8BC1\u5931\u8D25",
        errorAuthHint: "\u8BF7\u5148\u5728\u7EC8\u7AEF\u786E\u8BA4\u672C\u673A Git \u51ED\u636E\uFF08SSH key \u6216 credential helper\uFF09\u4E0E\u8FDC\u7AEF\u5730\u5740\uFF0C\u7136\u540E\u56DE\u6765\u91CD\u8BD5\u3002Git \u4E0D\u4F1A\u5728\u6B64\u5F39\u51FA\u767B\u5F55\u6846\u3002",
        errorNetworkHeading: "\u65E0\u6CD5\u8FDE\u63A5\u8FDC\u7A0B\u4ED3\u5E93",
        errorNetworkHint: "\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5\u3001\u4EE3\u7406\u8BBE\u7F6E\u6216\u8FDC\u7AEF\u5730\u5740\uFF0C\u7136\u540E\u91CD\u8BD5\u3002",
        errorNonFastForwardHeading: "\u63A8\u9001\u88AB\u62D2\u7EDD\uFF1A\u8FDC\u7AEF\u6709\u65B0\u7684\u63D0\u4EA4",
        errorNonFastForwardHint: "\u8BF7\u5148\u70B9\u51FB\u300C\u62C9\u53D6\u300D\u5408\u5E76\u8FDC\u7AEF\u66F4\u6539\uFF0C\u518D\u5C1D\u8BD5\u63A8\u9001\u3002",
        previewLoading: "\u6B63\u5728\u8BFB\u53D6\u6587\u4EF6\u2026",
        previewMissing: "\u6587\u4EF6\u5728\u5DE5\u4F5C\u533A\u4E2D\u4E0D\u5B58\u5728",
        previewTooLarge: "\u6587\u4EF6\u8FC7\u5927\uFF0C\u65E0\u6CD5\u5728\u9762\u677F\u5185\u9884\u89C8\u3002",
        previewBinary: "\u8BE5\u6587\u4EF6\u662F\u4E8C\u8FDB\u5236\u683C\u5F0F\uFF0C\u65E0\u6CD5\u5728\u9762\u677F\u5185\u9884\u89C8\u3002",
        previewImageFailed: "\u56FE\u7247\u65E0\u6CD5\u663E\u793A",
        previewNative: "DSH \u9884\u89C8",
        previewOpenNative: "\u7528 DSH \u9884\u89C8\u6253\u5F00"
      };
      const en = {
        guideTitle: "Git workspace",
        guideDescription: "Review changes, compare diffs and commit",
        title: "Git",
        refresh: "Refresh",
        loading: "Reading Git status\u2026",
        loadingBranches: "Reading branches\u2026",
        loadFailed: "Could not read Git status",
        retry: "Retry",
        dismiss: "Dismiss",
        notRepoTitle: "This workspace is not a Git repository",
        notRepoDesc: "Initialize a Git repository to review changes, compare diffs and commit here.",
        init: "Initialize Git repository",
        initBusy: "Initializing\u2026",
        initDone: "Git repository initialized",
        branchMenu: "Switch branch",
        branchDetached: "Detached HEAD",
        branchLocal: "Local branches",
        branchNew: "New branch name",
        branchCreate: "Create and switch",
        branchCreateBusy: "Creating branch\u2026",
        branchCreated: "Created and switched to the new branch",
        branchSwitchBusy: "Switching branch\u2026",
        branchSwitchDone: "Branch switched",
        branchNoUpstream: "No upstream",
        aheadTitle: "Local commits not pushed yet",
        behindTitle: "Remote commits not pulled yet",
        fetch: "Fetch",
        fetchBusy: "Fetching\u2026",
        fetchDone: "Fetched remote updates",
        pull: "Pull",
        pullBusy: "Pulling\u2026",
        pullDone: "Pulled",
        pullNoUpstream: "This branch has no upstream branch",
        push: "Push",
        pushBusy: "Pushing\u2026",
        pushDone: "Pushed",
        noRemote: "No remote configured",
        stagedChanges: "Staged Changes",
        changes: "Changes",
        conflicts: "Merge Conflicts",
        stageAll: "Stage all",
        unstageAll: "Unstage all",
        stageAction: "Stage",
        unstageAction: "Unstage",
        stageBusy: "Staging\u2026",
        unstageBusy: "Unstaging\u2026",
        discardAction: "Discard changes",
        discardBusy: "Discarding\u2026",
        discardDone: "Changes discarded",
        discardConfirm: "Discard",
        discardCancel: "Cancel",
        discardConfirmText: "Discard the changes in this file? This cannot be undone.",
        clean: "Working tree is clean",
        layout: "Changes layout",
        flat: "Flat",
        tree: "Tree",
        commitPlaceholder: "Commit message (\u2318/Ctrl + Enter to commit)",
        commitAction: "Commit",
        commitBusy: "Committing\u2026",
        commitDone: "Committed",
        commitHintReady: "Staged changes are ready to commit",
        commitHintNone: "Stage files to commit first",
        recent: "Recent commits",
        back: "Back to changes",
        detailTabs: "Diff and preview",
        diffTab: "Diff",
        previewTab: "Preview",
        diffMode: "Diff view",
        split: "Split",
        inline: "Inline",
        raw: "Raw",
        diffStagedOld: "HEAD",
        diffStagedNew: "Index",
        diffWorktreeOld: "Index",
        diffWorktreeNew: "Working tree",
        diffLoading: "Reading diff\u2026",
        diffEmpty: "No content changes",
        diffBinary: "This is a binary file, so no text diff is available.",
        diffTruncated: "The diff is large; only part of it is shown.",
        diffCombined: "A conflict diff uses the combined format; it is shown as raw text here.",
        diffConflictBanner: "Merge conflict: this compares the current branch with the incoming changes. Resolve the conflict and stage the file to mark it resolved.",
        diffOurs: "Current branch",
        diffTheirs: "Incoming",
        diffNavigation: "Diff navigation",
        previousDiff: "Previous difference",
        nextDiff: "Next difference",
        fullFile: "Full file",
        fullFileHint: "Show the whole file instead of only hunks around changes",
        errorAuthHeading: "Remote authentication failed",
        errorAuthHint: "Check this machine's Git credentials (SSH key or credential helper) and the remote URL in a terminal, then retry here. Git cannot show a login prompt in this panel.",
        errorNetworkHeading: "Could not reach the remote repository",
        errorNetworkHint: "Check the network connection, proxy settings or remote URL, then retry.",
        errorNonFastForwardHeading: "Push rejected: the remote has new commits",
        errorNonFastForwardHint: "Pull the remote changes first, then try pushing again.",
        previewLoading: "Reading file\u2026",
        previewMissing: "The file does not exist in the working tree",
        previewTooLarge: "The file is too large to preview here.",
        previewBinary: "This binary file cannot be previewed in the panel.",
        previewImageFailed: "The image could not be displayed",
        previewNative: "DSH preview",
        previewOpenNative: "Open with DSH preview"
      };
      function apply(ctx) {
        const GitBody = createBody(ctx);
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-git: dictionaries");
        ctx.effect(() => {
          const style = document.createElement("style");
          style.setAttribute("data-dsh-git", "");
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => style.remove();
        }, "dsh-git: styles");
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: GIT_ID,
          kind: GIT_KIND,
          keepMounted: true,
          title: () => t("title"),
          guide: [{
            id: "git",
            order: 15,
            title: () => t("guideTitle"),
            description: () => t("guideDescription"),
            icon: GitIcon
          }]
        }), "dsh-git: tab type");
        ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
          name: "sidebar.right.pane.tab",
          key: GIT_ID,
          locale: NS
        }, GitBody)), "dsh-git: tab body");
      }
      return {
        inject: ["slots", "locale", "sidebarRightTabs"],
        apply,
        __test: {
          parseUnifiedDiff,
          splitDiffHunks,
          diffCharSegments,
          buildFileTree,
          renderMarkdown,
          mdInline,
          letterOf,
          baseName,
          dirName,
          extName
        }
      };
    }
  });
})();
