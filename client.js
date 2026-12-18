(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/highlight.js/lib/core.js
  var require_core = __commonJS({
    "node_modules/highlight.js/lib/core.js"(exports, module) {
      var Response = class {
        /**
         * @param {CompiledMode} mode
         */
        constructor(mode) {
          if (mode.data === void 0) mode.data = {};
          this.data = mode.data;
          this.isMatchIgnored = false;
        }
        ignoreMatch() {
          this.isMatchIgnored = true;
        }
      };
      function escapeHTML(value) {
        return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
      }
      function inherit$1(original, ...objects) {
        const result = /* @__PURE__ */ Object.create(null);
        for (const key in original) {
          result[key] = original[key];
        }
        objects.forEach(function(obj) {
          for (const key in obj) {
            result[key] = obj[key];
          }
        });
        return (
          /** @type {T} */
          result
        );
      }
      function deepFreeze(obj) {
        if (obj === null || typeof obj !== "object" || Object.isFrozen(obj)) {
          return obj;
        }
        Object.freeze(obj);
        for (const name of Object.getOwnPropertyNames(obj)) {
          deepFreeze(obj[name]);
        }
        return obj;
      }
      var SPAN_CLOSE = "</span>";
      var emitsWrappingTags = (node) => {
        return !!node.scope;
      };
      var scopeToCSSClass = (name, { prefix }) => {
        if (name.startsWith("language:")) {
          return name.replace("language:", "language-");
        }
        if (name.includes(".")) {
          const pieces = name.split(".");
          return [
            `${prefix}${pieces.shift()}`,
            ...pieces.map((x, i) => `${x}${"_".repeat(i + 1)}`)
          ].join(" ");
        }
        return `${prefix}${name}`;
      };
      var HTMLRenderer = class {
        /**
         * Creates a new HTMLRenderer
         *
         * @param {Tree} parseTree - the parse tree (must support `walk` API)
         * @param {{classPrefix: string}} options
         */
        constructor(parseTree, options) {
          this.buffer = "";
          this.classPrefix = options.classPrefix;
          parseTree.walk(this);
        }
        /**
         * Adds texts to the output stream
         *
         * @param {string} text */
        addText(text) {
          this.buffer += escapeHTML(text);
        }
        /**
         * Adds a node open to the output stream (if needed)
         *
         * @param {Node} node */
        openNode(node) {
          if (!emitsWrappingTags(node)) return;
          const className = scopeToCSSClass(
            node.scope,
            { prefix: this.classPrefix }
          );
          this.span(className);
        }
        /**
         * Adds a node close to the output stream (if needed)
         *
         * @param {Node} node */
        closeNode(node) {
          if (!emitsWrappingTags(node)) return;
          this.buffer += SPAN_CLOSE;
        }
        /**
         * returns the accumulated buffer
        */
        value() {
          return this.buffer;
        }
        // helpers
        /**
         * Builds a span element
         *
         * @param {string} className */
        span(className) {
          this.buffer += `<span class="${className}">`;
        }
      };
      var newNode = (opts = {}) => {
        const result = { children: [] };
        Object.assign(result, opts);
        return result;
      };
      var TokenTree = class _TokenTree {
        constructor() {
          this.rootNode = newNode();
          this.stack = [this.rootNode];
        }
        get top() {
          return this.stack[this.stack.length - 1];
        }
        get root() {
          return this.rootNode;
        }
        /** @param {Node} node */
        add(node) {
          this.top.children.push(node);
        }
        /** @param {string} scope */
        openNode(scope) {
          const node = newNode({ scope });
          this.add(node);
          this.stack.push(node);
        }
        closeNode() {
          if (this.stack.length > 1) {
            return this.stack.pop();
          }
          return void 0;
        }
        closeAllNodes() {
          while (this.closeNode()) ;
        }
        toJSON() {
          return JSON.stringify(this.rootNode, null, 4);
        }
        /**
         * @typedef { import("./html_renderer").Renderer } Renderer
         * @param {Renderer} builder
         */
        walk(builder) {
          return this.constructor._walk(builder, this.rootNode);
        }
        /**
         * @param {Renderer} builder
         * @param {Node} node
         */
        static _walk(builder, node) {
          if (typeof node === "string") {
            builder.addText(node);
          } else if (node.children) {
            builder.openNode(node);
            node.children.forEach((child) => this._walk(builder, child));
            builder.closeNode(node);
          }
          return builder;
        }
        /**
         * @param {Node} node
         */
        static _collapse(node) {
          if (typeof node === "string") return;
          if (!node.children) return;
          if (node.children.every((el) => typeof el === "string")) {
            node.children = [node.children.join("")];
          } else {
            node.children.forEach((child) => {
              _TokenTree._collapse(child);
            });
          }
        }
      };
      var TokenTreeEmitter = class extends TokenTree {
        /**
         * @param {*} options
         */
        constructor(options) {
          super();
          this.options = options;
        }
        /**
         * @param {string} text
         */
        addText(text) {
          if (text === "") {
            return;
          }
          this.add(text);
        }
        /** @param {string} scope */
        startScope(scope) {
          this.openNode(scope);
        }
        endScope() {
          this.closeNode();
        }
        /**
         * @param {Emitter & {root: DataNode}} emitter
         * @param {string} name
         */
        __addSublanguage(emitter, name) {
          const node = emitter.root;
          if (name) node.scope = `language:${name}`;
          this.add(node);
        }
        toHTML() {
          const renderer = new HTMLRenderer(this, this.options);
          return renderer.value();
        }
        finalize() {
          this.closeAllNodes();
          return true;
        }
      };
      function source(re) {
        if (!re) return null;
        if (typeof re === "string") return re;
        return re.source;
      }
      function lookahead(re) {
        return concat("(?=", re, ")");
      }
      function anyNumberOfTimes(re) {
        return concat("(?:", re, ")*");
      }
      function optional(re) {
        return concat("(?:", re, ")?");
      }
      function concat(...args) {
        const joined = args.map((x) => source(x)).join("");
        return joined;
      }
      function stripOptionsFromArgs(args) {
        const opts = args[args.length - 1];
        if (typeof opts === "object" && opts.constructor === Object) {
          args.splice(args.length - 1, 1);
          return opts;
        } else {
          return {};
        }
      }
      function either(...args) {
        const opts = stripOptionsFromArgs(args);
        const joined = "(" + (opts.capture ? "" : "?:") + args.map((x) => source(x)).join("|") + ")";
        return joined;
      }
      function countMatchGroups(re) {
        return new RegExp(re.toString() + "|").exec("").length - 1;
      }
      function startsWith(re, lexeme) {
        const match = re && re.exec(lexeme);
        return match && match.index === 0;
      }
      var BACKREF_RE = new RegExp(either(
        /\[(?:[^\\\]]|\\.)*\]/,
        // a character class, inside which ( and \ lose their meaning
        /\(\?<(?![=!])[^>]+>/,
        // a named capture group `(?<name>` (not a lookbehind `(?<=` / `(?<!`)
        /\(\?'[^']+'/,
        // a named capture group `(?'name'`
        /\(\??/,
        // an opening parenthesis, capturing or non-capturing / lookahead
        /\\([1-9][0-9]*)/,
        // a backreference like `\1`
        /\\./
        // any other escape sequence
      ));
      function _rewriteBackreferences(regexps, { joinWith }) {
        let numCaptures = 0;
        return regexps.map((regex) => {
          numCaptures += 1;
          const offset = numCaptures;
          let re = source(regex);
          let out = "";
          while (re.length > 0) {
            const match = BACKREF_RE.exec(re);
            if (!match) {
              out += re;
              break;
            }
            out += re.substring(0, match.index);
            re = re.substring(match.index + match[0].length);
            if (match[0][0] === "\\" && match[1]) {
              out += "\\" + String(Number(match[1]) + offset);
            } else {
              out += match[0];
              if (match[0] === "(" || /^\(\?[<']/.test(match[0])) {
                numCaptures++;
              }
            }
          }
          return out;
        }).map((re) => `(${re})`).join(joinWith);
      }
      var MATCH_NOTHING_RE = /\b\B/;
      var IDENT_RE = "[a-zA-Z]\\w*";
      var UNDERSCORE_IDENT_RE = "[a-zA-Z_]\\w*";
      var NUMBER_RE = "\\b\\d+(\\.\\d+)?";
      var C_NUMBER_RE = "(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)";
      var BINARY_NUMBER_RE = "\\b(0b[01]+)";
      var RE_STARTERS_RE = "!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~";
      var SHEBANG = (opts = {}) => {
        const beginShebang = /^#![ ]*\//;
        if (opts.binary) {
          opts.begin = concat(
            beginShebang,
            /.*\b/,
            opts.binary,
            /\b.*/
          );
        }
        return inherit$1({
          scope: "meta",
          begin: beginShebang,
          end: /$/,
          relevance: 0,
          /** @type {ModeCallback} */
          "on:begin": (m, resp) => {
            if (m.index !== 0) resp.ignoreMatch();
          }
        }, opts);
      };
      var BACKSLASH_ESCAPE = {
        begin: "\\\\[\\s\\S]",
        relevance: 0
      };
      var APOS_STRING_MODE = {
        scope: "string",
        begin: "'",
        end: "'",
        illegal: "\\n",
        contains: [BACKSLASH_ESCAPE]
      };
      var QUOTE_STRING_MODE = {
        scope: "string",
        begin: '"',
        end: '"',
        illegal: "\\n",
        contains: [BACKSLASH_ESCAPE]
      };
      var PHRASAL_WORDS_MODE = {
        begin: /\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/
      };
      var COMMENT = function(begin, end, modeOptions = {}) {
        const mode = inherit$1(
          {
            scope: "comment",
            begin,
            end,
            contains: []
          },
          modeOptions
        );
        mode.contains.push({
          scope: "doctag",
          // hack to avoid the space from being included. the space is necessary to
          // match here to prevent the plain text rule below from gobbling up doctags
          begin: "[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)",
          end: /(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,
          excludeBegin: true,
          relevance: 0
        });
        const ENGLISH_WORD = either(
          // list of common 1 and 2 letter words in English
          "I",
          "a",
          "is",
          "so",
          "us",
          "to",
          "at",
          "if",
          "in",
          "it",
          "on",
          // note: this is not an exhaustive list of contractions, just popular ones
          /[A-Za-z]+['](d|ve|re|ll|t|s|n)/,
          // contractions - can't we'd they're let's, etc
          /[A-Za-z]+[-][a-z]+/,
          // `no-way`, etc.
          /[A-Za-z][a-z]{2,}/
          // allow capitalized words at beginning of sentences
        );
        mode.contains.push(
          {
            // TODO: how to include ", (, ) without breaking grammars that use these for
            // comment delimiters?
            // begin: /[ ]+([()"]?([A-Za-z'-]{3,}|is|a|I|so|us|[tT][oO]|at|if|in|it|on)[.]?[()":]?([.][ ]|[ ]|\))){3}/
            // ---
            // this tries to find sequences of 3 english words in a row (without any
            // "programming" type syntax) this gives us a strong signal that we've
            // TRULY found a comment - vs perhaps scanning with the wrong language.
            // It's possible to find something that LOOKS like the start of the
            // comment - but then if there is no readable text - good chance it is a
            // false match and not a comment.
            //
            // for a visual example please see:
            // https://github.com/highlightjs/highlight.js/issues/2827
            begin: concat(
              /[ ]+/,
              // necessary to prevent us gobbling up doctags like /* @author Bob Mcgill */
              "(",
              ENGLISH_WORD,
              /[.]?[:]?([.][ ]|[ ])/,
              "){3}"
            )
            // look for 3 words in a row
          }
        );
        return mode;
      };
      var C_LINE_COMMENT_MODE = COMMENT("//", "$");
      var C_BLOCK_COMMENT_MODE = COMMENT("/\\*", "\\*/");
      var HASH_COMMENT_MODE = COMMENT("#", "$");
      var NUMBER_MODE = {
        scope: "number",
        begin: NUMBER_RE,
        relevance: 0
      };
      var C_NUMBER_MODE = {
        scope: "number",
        begin: C_NUMBER_RE,
        relevance: 0
      };
      var BINARY_NUMBER_MODE = {
        scope: "number",
        begin: BINARY_NUMBER_RE,
        relevance: 0
      };
      var REGEXP_MODE = {
        scope: "regexp",
        begin: /\/(?=[^/\n]*\/)/,
        end: /\/[gimuy]*/,
        contains: [
          BACKSLASH_ESCAPE,
          {
            begin: /\[/,
            end: /\]/,
            relevance: 0,
            contains: [BACKSLASH_ESCAPE]
          }
        ]
      };
      var TITLE_MODE = {
        scope: "title",
        begin: IDENT_RE,
        relevance: 0
      };
      var UNDERSCORE_TITLE_MODE = {
        scope: "title",
        begin: UNDERSCORE_IDENT_RE,
        relevance: 0
      };
      var METHOD_GUARD = {
        // excludes method names from keyword processing
        begin: "\\.\\s*" + UNDERSCORE_IDENT_RE,
        relevance: 0
      };
      var END_SAME_AS_BEGIN = function(mode) {
        return Object.assign(
          mode,
          {
            /** @type {ModeCallback} */
            "on:begin": (m, resp) => {
              resp.data._beginMatch = m[1];
            },
            /** @type {ModeCallback} */
            "on:end": (m, resp) => {
              if (resp.data._beginMatch !== m[1]) resp.ignoreMatch();
            }
          }
        );
      };
      var MODES = /* @__PURE__ */ Object.freeze({
        __proto__: null,
        APOS_STRING_MODE,
        BACKSLASH_ESCAPE,
        BINARY_NUMBER_MODE,
        BINARY_NUMBER_RE,
        COMMENT,
        C_BLOCK_COMMENT_MODE,
        C_LINE_COMMENT_MODE,
        C_NUMBER_MODE,
        C_NUMBER_RE,
        END_SAME_AS_BEGIN,
        HASH_COMMENT_MODE,
        IDENT_RE,
        MATCH_NOTHING_RE,
        METHOD_GUARD,
        NUMBER_MODE,
        NUMBER_RE,
        PHRASAL_WORDS_MODE,
        QUOTE_STRING_MODE,
        REGEXP_MODE,
        RE_STARTERS_RE,
        SHEBANG,
        TITLE_MODE,
        UNDERSCORE_IDENT_RE,
        UNDERSCORE_TITLE_MODE
      });
      function skipIfHasPrecedingDot(match, response) {
        const before = match.input[match.index - 1];
        if (before === ".") {
          response.ignoreMatch();
        }
      }
      function scopeClassName(mode, _parent) {
        if (mode.className !== void 0) {
          mode.scope = mode.className;
          delete mode.className;
        }
      }
      function beginKeywords(mode, parent) {
        if (!parent) return;
        if (!mode.beginKeywords) return;
        mode.begin = "\\b(" + mode.beginKeywords.split(" ").join("|") + ")(?!\\.)(?=\\b|\\s)";
        mode.__beforeBegin = skipIfHasPrecedingDot;
        mode.keywords = mode.keywords || mode.beginKeywords;
        delete mode.beginKeywords;
        if (mode.relevance === void 0) mode.relevance = 0;
      }
      function compileIllegal(mode, _parent) {
        if (!Array.isArray(mode.illegal)) return;
        mode.illegal = either(...mode.illegal);
      }
      function compileMatch(mode, _parent) {
        if (!mode.match) return;
        if (mode.begin || mode.end) throw new Error("begin & end are not supported with match");
        mode.begin = mode.match;
        delete mode.match;
      }
      function compileRelevance(mode, _parent) {
        if (mode.relevance === void 0) mode.relevance = 1;
      }
      var beforeMatchExt = (mode, parent) => {
        if (!mode.beforeMatch) return;
        if (mode.starts) throw new Error("beforeMatch cannot be used with starts");
        const originalMode = Object.assign({}, mode);
        Object.keys(mode).forEach((key) => {
          delete mode[key];
        });
        mode.keywords = originalMode.keywords;
        mode.begin = concat(originalMode.beforeMatch, lookahead(originalMode.begin));
        mode.starts = {
          relevance: 0,
          contains: [
            Object.assign(originalMode, { endsParent: true })
          ]
        };
        mode.relevance = 0;
        delete originalMode.beforeMatch;
      };
      var COMMON_KEYWORDS = [
        "of",
        "and",
        "for",
        "in",
        "not",
        "or",
        "if",
        "then",
        "parent",
        // common variable name
        "list",
        // common variable name
        "value"
        // common variable name
      ];
      var DEFAULT_KEYWORD_SCOPE = "keyword";
      function compileKeywords(rawKeywords, caseInsensitive, scopeName = DEFAULT_KEYWORD_SCOPE) {
        const compiledKeywords = /* @__PURE__ */ Object.create(null);
        if (typeof rawKeywords === "string") {
          compileList(scopeName, rawKeywords.split(" "));
        } else if (Array.isArray(rawKeywords)) {
          compileList(scopeName, rawKeywords);
        } else {
          Object.keys(rawKeywords).forEach(function(scopeName2) {
            Object.assign(
              compiledKeywords,
              compileKeywords(rawKeywords[scopeName2], caseInsensitive, scopeName2)
            );
          });
        }
        return compiledKeywords;
        function compileList(scopeName2, keywordList) {
          if (caseInsensitive) {
            keywordList = keywordList.map((x) => x.toLowerCase());
          }
          keywordList.forEach(function(keyword) {
            const pair = keyword.split("|");
            compiledKeywords[pair[0]] = [scopeName2, scoreForKeyword(pair[0], pair[1])];
          });
        }
      }
      function scoreForKeyword(keyword, providedScore) {
        if (providedScore) {
          return Number(providedScore);
        }
        return commonKeyword(keyword) ? 0 : 1;
      }
      function commonKeyword(keyword) {
        return COMMON_KEYWORDS.includes(keyword.toLowerCase());
      }
      var seenDeprecations = {};
      var error = (message) => {
        console.error(message);
      };
      var warn = (message, ...args) => {
        console.log(`WARN: ${message}`, ...args);
      };
      var deprecated = (version2, message) => {
        if (seenDeprecations[`${version2}/${message}`]) return;
        console.log(`Deprecated as of ${version2}. ${message}`);
        seenDeprecations[`${version2}/${message}`] = true;
      };
      var MultiClassError = new Error();
      function remapScopeNames(mode, regexes, { key }) {
        let offset = 0;
        const scopeNames = mode[key];
        const emit = {};
        const positions = {};
        for (let i = 1; i <= regexes.length; i++) {
          positions[i + offset] = scopeNames[i];
          emit[i + offset] = true;
          offset += countMatchGroups(regexes[i - 1]);
        }
        mode[key] = positions;
        mode[key]._emit = emit;
        mode[key]._multi = true;
      }
      function beginMultiClass(mode) {
        if (!Array.isArray(mode.begin)) return;
        if (mode.skip || mode.excludeBegin || mode.returnBegin) {
          error("skip, excludeBegin, returnBegin not compatible with beginScope: {}");
          throw MultiClassError;
        }
        if (typeof mode.beginScope !== "object" || mode.beginScope === null) {
          error("beginScope must be object");
          throw MultiClassError;
        }
        remapScopeNames(mode, mode.begin, { key: "beginScope" });
        mode.begin = _rewriteBackreferences(mode.begin, { joinWith: "" });
      }
      function endMultiClass(mode) {
        if (!Array.isArray(mode.end)) return;
        if (mode.skip || mode.excludeEnd || mode.returnEnd) {
          error("skip, excludeEnd, returnEnd not compatible with endScope: {}");
          throw MultiClassError;
        }
        if (typeof mode.endScope !== "object" || mode.endScope === null) {
          error("endScope must be object");
          throw MultiClassError;
        }
        remapScopeNames(mode, mode.end, { key: "endScope" });
        mode.end = _rewriteBackreferences(mode.end, { joinWith: "" });
      }
      function scopeSugar(mode) {
        if (mode.scope && typeof mode.scope === "object" && mode.scope !== null) {
          mode.beginScope = mode.scope;
          delete mode.scope;
        }
      }
      function MultiClass(mode) {
        scopeSugar(mode);
        if (typeof mode.beginScope === "string") {
          mode.beginScope = { _wrap: mode.beginScope };
        }
        if (typeof mode.endScope === "string") {
          mode.endScope = { _wrap: mode.endScope };
        }
        beginMultiClass(mode);
        endMultiClass(mode);
      }
      function compileLanguage(language) {
        function langRe(value, global) {
          return new RegExp(
            source(value),
            "m" + (language.case_insensitive ? "i" : "") + (language.unicodeRegex ? "u" : "") + (global ? "g" : "")
          );
        }
        class MultiRegex {
          constructor() {
            this.matchIndexes = {};
            this.regexes = [];
            this.matchAt = 1;
            this.position = 0;
          }
          // @ts-ignore
          addRule(re, opts) {
            opts.position = this.position++;
            this.matchIndexes[this.matchAt] = opts;
            this.regexes.push([opts, re]);
            this.matchAt += countMatchGroups(re) + 1;
          }
          compile() {
            if (this.regexes.length === 0) {
              this.exec = () => null;
            }
            const terminators = this.regexes.map((el) => el[1]);
            this.matcherRe = langRe(_rewriteBackreferences(terminators, { joinWith: "|" }), true);
            this.lastIndex = 0;
          }
          /** @param {string} s */
          exec(s) {
            this.matcherRe.lastIndex = this.lastIndex;
            const match = this.matcherRe.exec(s);
            if (!match) {
              return null;
            }
            const i = match.findIndex((el, i2) => i2 > 0 && el !== void 0);
            const matchData = this.matchIndexes[i];
            match.splice(0, i);
            return Object.assign(match, matchData);
          }
        }
        class ResumableMultiRegex {
          constructor() {
            this.rules = [];
            this.multiRegexes = [];
            this.count = 0;
            this.lastIndex = 0;
            this.regexIndex = 0;
          }
          // @ts-ignore
          getMatcher(index) {
            if (this.multiRegexes[index]) return this.multiRegexes[index];
            const matcher = new MultiRegex();
            this.rules.slice(index).forEach(([re, opts]) => matcher.addRule(re, opts));
            matcher.compile();
            this.multiRegexes[index] = matcher;
            return matcher;
          }
          resumingScanAtSamePosition() {
            return this.regexIndex !== 0;
          }
          considerAll() {
            this.regexIndex = 0;
          }
          // @ts-ignore
          addRule(re, opts) {
            this.rules.push([re, opts]);
            if (opts.type === "begin") this.count++;
          }
          /** @param {string} s */
          exec(s) {
            const m = this.getMatcher(this.regexIndex);
            m.lastIndex = this.lastIndex;
            let result = m.exec(s);
            if (this.resumingScanAtSamePosition()) {
              if (result && result.index === this.lastIndex) ;
              else {
                const m2 = this.getMatcher(0);
                m2.lastIndex = this.lastIndex + 1;
                result = m2.exec(s);
              }
            }
            if (result) {
              this.regexIndex += result.position + 1;
              if (this.regexIndex === this.count) {
                this.considerAll();
              }
            }
            return result;
          }
        }
        function buildModeRegex(mode) {
          const mm = new ResumableMultiRegex();
          mode.contains.forEach((term) => mm.addRule(term.begin, { rule: term, type: "begin" }));
          if (mode.terminatorEnd) {
            mm.addRule(mode.terminatorEnd, { type: "end" });
          }
          if (mode.illegal) {
            mm.addRule(mode.illegal, { type: "illegal" });
          }
          return mm;
        }
        function compileMode(mode, parent) {
          const cmode = (
            /** @type CompiledMode */
            mode
          );
          if (mode.isCompiled) return cmode;
          [
            scopeClassName,
            // do this early so compiler extensions generally don't have to worry about
            // the distinction between match/begin
            compileMatch,
            MultiClass,
            beforeMatchExt
          ].forEach((ext) => ext(mode, parent));
          language.compilerExtensions.forEach((ext) => ext(mode, parent));
          mode.__beforeBegin = null;
          [
            beginKeywords,
            // do this later so compiler extensions that come earlier have access to the
            // raw array if they wanted to perhaps manipulate it, etc.
            compileIllegal,
            // default to 1 relevance if not specified
            compileRelevance
          ].forEach((ext) => ext(mode, parent));
          mode.isCompiled = true;
          let keywordPattern = null;
          if (typeof mode.keywords === "object" && mode.keywords.$pattern) {
            mode.keywords = Object.assign({}, mode.keywords);
            keywordPattern = mode.keywords.$pattern;
            delete mode.keywords.$pattern;
          }
          keywordPattern = keywordPattern || /\w+/;
          if (mode.keywords) {
            mode.keywords = compileKeywords(mode.keywords, language.case_insensitive);
          }
          cmode.keywordPatternRe = langRe(keywordPattern, true);
          if (parent) {
            if (!mode.begin) mode.begin = /\B|\b/;
            cmode.beginRe = langRe(cmode.begin);
            if (!mode.end && !mode.endsWithParent) mode.end = /\B|\b/;
            if (mode.end) cmode.endRe = langRe(cmode.end);
            cmode.terminatorEnd = source(cmode.end) || "";
            if (mode.endsWithParent && parent.terminatorEnd) {
              cmode.terminatorEnd += (mode.end ? "|" : "") + parent.terminatorEnd;
            }
          }
          if (mode.illegal) cmode.illegalRe = langRe(
            /** @type {RegExp | string} */
            mode.illegal
          );
          if (!mode.contains) mode.contains = [];
          mode.contains = [].concat(...mode.contains.map(function(c) {
            return expandOrCloneMode(c === "self" ? mode : c);
          }));
          mode.contains.forEach(function(c) {
            compileMode(
              /** @type Mode */
              c,
              cmode
            );
          });
          if (mode.starts) {
            compileMode(mode.starts, parent);
          }
          cmode.matcher = buildModeRegex(cmode);
          return cmode;
        }
        if (!language.compilerExtensions) language.compilerExtensions = [];
        if (language.contains && language.contains.includes("self")) {
          throw new Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");
        }
        language.classNameAliases = inherit$1(language.classNameAliases || {});
        return compileMode(
          /** @type Mode */
          language
        );
      }
      function dependencyOnParent(mode) {
        if (!mode) return false;
        return mode.endsWithParent || dependencyOnParent(mode.starts);
      }
      function expandOrCloneMode(mode) {
        if (mode.variants && !mode.cachedVariants) {
          mode.cachedVariants = mode.variants.map(function(variant) {
            return inherit$1(mode, { variants: null }, variant);
          });
        }
        if (mode.cachedVariants) {
          return mode.cachedVariants;
        }
        if (dependencyOnParent(mode)) {
          return inherit$1(mode, { starts: mode.starts ? inherit$1(mode.starts) : null });
        }
        if (Object.isFrozen(mode)) {
          return inherit$1(mode);
        }
        return mode;
      }
      var version = "11.13.0";
      var HTMLInjectionError = class extends Error {
        constructor(reason, html) {
          super(reason);
          this.name = "HTMLInjectionError";
          this.html = html;
        }
      };
      var escape = escapeHTML;
      var inherit = inherit$1;
      var NO_MATCH = /* @__PURE__ */ Symbol("nomatch");
      var MAX_KEYWORD_HITS = 7;
      var HLJS = function(hljs) {
        const languages = /* @__PURE__ */ Object.create(null);
        const aliases = /* @__PURE__ */ Object.create(null);
        const plugins = [];
        let SAFE_MODE = true;
        const LANGUAGE_NOT_FOUND = "Could not find the language '{}', did you forget to load/include a language module?";
        const PLAINTEXT_LANGUAGE = { disableAutodetect: true, name: "Plain text", contains: [] };
        let options = {
          ignoreUnescapedHTML: false,
          throwUnescapedHTML: false,
          noHighlightRe: /^(no-?highlight)$/i,
          languageDetectRe: /\blang(?:uage)?-([\w-]+)\b/i,
          classPrefix: "hljs-",
          cssSelector: "pre code",
          languages: null,
          // beta configuration options, subject to change, welcome to discuss
          // https://github.com/highlightjs/highlight.js/issues/1086
          __emitter: TokenTreeEmitter
        };
        function shouldNotHighlight(languageName) {
          return options.noHighlightRe.test(languageName);
        }
        function blockLanguage(block) {
          let classes = block.className + " ";
          classes += block.parentNode ? block.parentNode.className : "";
          const match = options.languageDetectRe.exec(classes);
          if (match) {
            const language = getLanguage(match[1]);
            if (!language) {
              warn(LANGUAGE_NOT_FOUND.replace("{}", match[1]));
              warn("Falling back to no-highlight mode for this block.", block);
            }
            return language ? match[1] : "no-highlight";
          }
          return classes.split(/\s+/).find((_class) => shouldNotHighlight(_class) || getLanguage(_class));
        }
        function highlight2(codeOrLanguageName, optionsOrCode, ignoreIllegals) {
          let code = "";
          let languageName = "";
          if (typeof optionsOrCode === "object") {
            code = codeOrLanguageName;
            ignoreIllegals = optionsOrCode.ignoreIllegals;
            languageName = optionsOrCode.language;
          } else {
            deprecated("10.7.0", "highlight(lang, code, ...args) has been deprecated.");
            deprecated("10.7.0", "Please use highlight(code, options) instead.\nhttps://github.com/highlightjs/highlight.js/issues/2277");
            languageName = codeOrLanguageName;
            code = optionsOrCode;
          }
          if (ignoreIllegals === void 0) {
            ignoreIllegals = true;
          }
          const context = {
            code,
            language: languageName
          };
          fire("before:highlight", context);
          const result = context.result ? context.result : _highlight(context.language, context.code, ignoreIllegals);
          result.code = context.code;
          fire("after:highlight", result);
          return result;
        }
        function _highlight(languageName, codeToHighlight, ignoreIllegals, continuation) {
          const keywordHits = /* @__PURE__ */ Object.create(null);
          function keywordData(mode, matchText) {
            return mode.keywords[matchText];
          }
          function processKeywords() {
            if (!top.keywords) {
              emitter.addText(modeBuffer);
              return;
            }
            let lastIndex = 0;
            top.keywordPatternRe.lastIndex = 0;
            let match = top.keywordPatternRe.exec(modeBuffer);
            let buf = "";
            while (match) {
              buf += modeBuffer.substring(lastIndex, match.index);
              const word = language.case_insensitive ? match[0].toLowerCase() : match[0];
              const data = keywordData(top, word);
              if (data) {
                const [kind, keywordRelevance] = data;
                emitter.addText(buf);
                buf = "";
                keywordHits[word] = (keywordHits[word] || 0) + 1;
                if (keywordHits[word] <= MAX_KEYWORD_HITS) relevance += keywordRelevance;
                if (kind.startsWith("_")) {
                  buf += match[0];
                } else {
                  const cssClass = language.classNameAliases[kind] || kind;
                  emitKeyword(match[0], cssClass);
                }
              } else {
                buf += match[0];
              }
              lastIndex = top.keywordPatternRe.lastIndex;
              match = top.keywordPatternRe.exec(modeBuffer);
            }
            buf += modeBuffer.substring(lastIndex);
            emitter.addText(buf);
          }
          function processSubLanguage() {
            if (modeBuffer === "") return;
            let result2 = null;
            if (typeof top.subLanguage === "string") {
              if (!languages[top.subLanguage]) {
                emitter.addText(modeBuffer);
                return;
              }
              result2 = _highlight(top.subLanguage, modeBuffer, true, continuations[top.subLanguage]);
              continuations[top.subLanguage] = /** @type {CompiledMode[]} */
              result2._top;
            } else {
              result2 = highlightAuto(modeBuffer, top.subLanguage.length ? top.subLanguage : null);
            }
            if (top.relevance > 0) {
              relevance += result2.relevance;
            }
            emitter.__addSublanguage(result2._emitter, result2.language);
          }
          function processBuffer() {
            if (top.subLanguage != null) {
              processSubLanguage();
            } else {
              processKeywords();
            }
            modeBuffer = "";
          }
          function emitKeyword(keyword, scope) {
            if (keyword === "") return;
            emitter.startScope(scope);
            emitter.addText(keyword);
            emitter.endScope();
          }
          function emitMultiClass(scope, match) {
            let i = 1;
            const max = match.length - 1;
            while (i <= max) {
              if (!scope._emit[i]) {
                i++;
                continue;
              }
              const klass = language.classNameAliases[scope[i]] || scope[i];
              const text = match[i];
              if (klass) {
                emitKeyword(text, klass);
              } else {
                modeBuffer = text;
                processKeywords();
                modeBuffer = "";
              }
              i++;
            }
          }
          function startNewMode(mode, match) {
            if (mode.scope && typeof mode.scope === "string") {
              emitter.openNode(language.classNameAliases[mode.scope] || mode.scope);
            }
            if (mode.beginScope) {
              if (mode.beginScope._wrap) {
                emitKeyword(modeBuffer, language.classNameAliases[mode.beginScope._wrap] || mode.beginScope._wrap);
                modeBuffer = "";
              } else if (mode.beginScope._multi) {
                emitMultiClass(mode.beginScope, match);
                modeBuffer = "";
              }
            }
            modeStack.push(mode);
            top = mode;
            return top;
          }
          function endOfMode(stackIndex, match, matchPlusRemainder) {
            const mode = modeStack[stackIndex];
            let matched = startsWith(mode.endRe, matchPlusRemainder);
            if (matched) {
              if (mode["on:end"]) {
                const resp = new Response(mode);
                mode["on:end"](match, resp);
                if (resp.isMatchIgnored) matched = false;
              }
              if (matched) {
                while (modeStack[stackIndex].endsParent && stackIndex > 0) {
                  stackIndex--;
                }
                return stackIndex;
              }
            }
            if (mode.endsWithParent && stackIndex > 0) {
              return endOfMode(stackIndex - 1, match, matchPlusRemainder);
            }
            return null;
          }
          function doIgnore(lexeme) {
            if (top.matcher.regexIndex === 0) {
              modeBuffer += lexeme[0];
              return 1;
            } else {
              resumeScanAtSamePosition = true;
              return 0;
            }
          }
          function doBeginMatch(match) {
            const lexeme = match[0];
            const newMode = match.rule;
            const resp = new Response(newMode);
            const beforeCallbacks = [newMode.__beforeBegin, newMode["on:begin"]];
            for (const cb of beforeCallbacks) {
              if (!cb) continue;
              cb(match, resp);
              if (resp.isMatchIgnored) return doIgnore(lexeme);
            }
            if (newMode.skip) {
              modeBuffer += lexeme;
            } else {
              if (newMode.excludeBegin) {
                modeBuffer += lexeme;
              }
              processBuffer();
              if (!newMode.returnBegin && !newMode.excludeBegin) {
                modeBuffer = lexeme;
              }
            }
            startNewMode(newMode, match);
            return newMode.returnBegin ? 0 : lexeme.length;
          }
          function doEndMatch(match) {
            const lexeme = match[0];
            const matchPlusRemainder = codeToHighlight.substring(match.index);
            const endIndex = endOfMode(modeStack.length - 1, match, matchPlusRemainder);
            if (endIndex === null) {
              return NO_MATCH;
            }
            const endMode = modeStack[endIndex];
            const origin = top;
            if (top.endScope && top.endScope._wrap) {
              processBuffer();
              emitKeyword(lexeme, top.endScope._wrap);
            } else if (top.endScope && top.endScope._multi) {
              processBuffer();
              emitMultiClass(top.endScope, match);
            } else if (origin.skip) {
              modeBuffer += lexeme;
            } else {
              if (!(origin.returnEnd || origin.excludeEnd)) {
                modeBuffer += lexeme;
              }
              processBuffer();
              if (origin.excludeEnd) {
                modeBuffer = lexeme;
              }
            }
            while (modeStack.length > endIndex) {
              if (top.scope) {
                emitter.closeNode();
              }
              if (!top.skip && !top.subLanguage) {
                relevance += top.relevance;
              }
              modeStack.pop();
              top = modeStack[modeStack.length - 1];
            }
            if (endMode.starts) {
              startNewMode(endMode.starts, match);
            }
            return origin.returnEnd ? 0 : lexeme.length;
          }
          function processContinuations() {
            for (let i = 1; i < modeStack.length; i++) {
              const scope = modeStack[i].scope;
              if (scope) {
                emitter.openNode(scope);
              }
            }
          }
          let lastMatch = {};
          function processLexeme(textBeforeMatch, match) {
            const lexeme = match && match[0];
            modeBuffer += textBeforeMatch;
            if (lexeme == null) {
              processBuffer();
              return 0;
            }
            if (lastMatch.type === "begin" && match.type === "end" && lastMatch.index === match.index && lexeme === "") {
              modeBuffer += codeToHighlight.slice(match.index, match.index + 1);
              if (!SAFE_MODE) {
                const err = new Error(`0 width match regex (${languageName})`);
                err.languageName = languageName;
                err.badRule = lastMatch.rule;
                throw err;
              }
              return 1;
            }
            lastMatch = match;
            if (match.type === "begin") {
              return doBeginMatch(match);
            } else if (match.type === "illegal" && !ignoreIllegals) {
              const err = new Error('Illegal lexeme "' + lexeme + '" for mode "' + (top.scope || "<unnamed>") + '"');
              err.mode = top;
              throw err;
            } else if (match.type === "end") {
              const processed = doEndMatch(match);
              if (processed !== NO_MATCH) {
                return processed;
              }
            }
            if (match.type === "illegal" && lexeme === "") {
              if (match.index === codeToHighlight.length) ;
              else {
                modeBuffer += "\n";
              }
              return 1;
            }
            if (iterations > 1e5 && iterations > match.index * 3) {
              const err = new Error("potential infinite loop, way more iterations than matches");
              throw err;
            }
            modeBuffer += lexeme;
            return lexeme.length;
          }
          const language = getLanguage(languageName);
          if (!language) {
            error(LANGUAGE_NOT_FOUND.replace("{}", languageName));
            throw new Error('Unknown language: "' + languageName + '"');
          }
          const md = compileLanguage(language);
          let result = "";
          const modeStack = continuation ? continuation.slice() : [md];
          let top = modeStack[modeStack.length - 1];
          const continuations = {};
          const emitter = new options.__emitter(options);
          processContinuations();
          let modeBuffer = "";
          let relevance = 0;
          let index = 0;
          let iterations = 0;
          let resumeScanAtSamePosition = false;
          try {
            if (!language.__emitTokens) {
              top.matcher.considerAll();
              for (; ; ) {
                iterations++;
                if (resumeScanAtSamePosition) {
                  resumeScanAtSamePosition = false;
                } else {
                  top.matcher.considerAll();
                }
                top.matcher.lastIndex = index;
                const match = top.matcher.exec(codeToHighlight);
                if (!match) break;
                const beforeMatch = codeToHighlight.substring(index, match.index);
                const processedCount = processLexeme(beforeMatch, match);
                index = match.index + processedCount;
              }
              processLexeme(codeToHighlight.substring(index));
            } else {
              language.__emitTokens(codeToHighlight, emitter);
            }
            emitter.finalize();
            result = emitter.toHTML();
            return {
              language: languageName,
              value: result,
              relevance,
              illegal: false,
              _emitter: emitter,
              _top: modeStack
            };
          } catch (err) {
            if (err.message && err.message.includes("Illegal")) {
              return {
                language: languageName,
                value: escape(codeToHighlight),
                illegal: true,
                relevance: 0,
                _illegalBy: {
                  message: err.message,
                  index,
                  context: codeToHighlight.slice(index - 100, index + 100),
                  mode: err.mode,
                  resultSoFar: result
                },
                _emitter: emitter
              };
            } else if (SAFE_MODE) {
              return {
                language: languageName,
                value: escape(codeToHighlight),
                illegal: false,
                relevance: 0,
                errorRaised: err,
                _emitter: emitter,
                _top: modeStack
              };
            } else {
              throw err;
            }
          }
        }
        function justTextHighlightResult(code) {
          const result = {
            value: escape(code),
            illegal: false,
            relevance: 0,
            _top: [PLAINTEXT_LANGUAGE],
            _emitter: new options.__emitter(options)
          };
          result._emitter.addText(code);
          return result;
        }
        function highlightAuto(code, languageSubset) {
          languageSubset = languageSubset || options.languages || Object.keys(languages);
          const plaintext = justTextHighlightResult(code);
          const results = languageSubset.filter(getLanguage).filter(autoDetection).map(
            (name) => _highlight(name, code, false)
          );
          results.unshift(plaintext);
          const sorted = results.sort((a, b) => {
            if (a.relevance !== b.relevance) return b.relevance - a.relevance;
            if (a.language && b.language) {
              if (getLanguage(a.language).supersetOf === b.language) {
                return 1;
              } else if (getLanguage(b.language).supersetOf === a.language) {
                return -1;
              }
            }
            return 0;
          });
          const [best, secondBest] = sorted;
          const result = best;
          result.secondBest = secondBest;
          return result;
        }
        function updateClassName(element, currentLang, resultLang) {
          const language = currentLang && aliases[currentLang] || resultLang;
          element.classList.add("hljs");
          element.classList.add(`language-${language}`);
        }
        function highlightElement(element) {
          let node = null;
          const language = blockLanguage(element);
          if (shouldNotHighlight(language)) return;
          fire(
            "before:highlightElement",
            { el: element, language }
          );
          if (element.dataset.highlighted) {
            console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.", element);
            return;
          }
          if (element.children.length > 0) {
            if (!options.ignoreUnescapedHTML) {
              console.warn("One of your code blocks includes unescaped HTML. This is a potentially serious security risk.");
              console.warn("https://github.com/highlightjs/highlight.js/wiki/security");
              console.warn("The element with unescaped HTML:");
              console.warn(element);
            }
            if (options.throwUnescapedHTML) {
              const err = new HTMLInjectionError(
                "One of your code blocks includes unescaped HTML.",
                element.innerHTML
              );
              throw err;
            }
          }
          node = element;
          const text = node.textContent;
          const result = language ? highlight2(text, { language, ignoreIllegals: true }) : highlightAuto(text);
          element.innerHTML = result.value;
          element.dataset.highlighted = "yes";
          updateClassName(element, language, result.language);
          element.result = {
            language: result.language,
            // TODO: remove with version 11.0
            re: result.relevance,
            relevance: result.relevance
          };
          if (result.secondBest) {
            element.secondBest = {
              language: result.secondBest.language,
              relevance: result.secondBest.relevance
            };
          }
          fire("after:highlightElement", { el: element, result, text });
        }
        function configure(userOptions) {
          options = inherit(options, userOptions);
        }
        const initHighlighting = () => {
          highlightAll();
          deprecated("10.6.0", "initHighlighting() deprecated.  Use highlightAll() now.");
        };
        function initHighlightingOnLoad() {
          highlightAll();
          deprecated("10.6.0", "initHighlightingOnLoad() deprecated.  Use highlightAll() now.");
        }
        let wantsHighlight = false;
        function highlightAll(userOptions) {
          const root = userOptions && userOptions.root || document;
          function boot() {
            highlightAll(userOptions);
          }
          if (root === document && document.readyState === "loading") {
            if (!wantsHighlight) {
              window.addEventListener("DOMContentLoaded", boot, false);
            }
            wantsHighlight = true;
            return;
          }
          const blocks = root.querySelectorAll(options.cssSelector);
          blocks.forEach(highlightElement);
        }
        function registerLanguage(languageName, languageDefinition) {
          let lang = null;
          try {
            lang = languageDefinition(hljs);
          } catch (error$1) {
            error("Language definition for '{}' could not be registered.".replace("{}", languageName));
            if (!SAFE_MODE) {
              throw error$1;
            } else {
              error(error$1);
            }
            lang = PLAINTEXT_LANGUAGE;
          }
          if (!lang.name) lang.name = languageName;
          languages[languageName] = lang;
          lang.rawDefinition = languageDefinition.bind(null, hljs);
          if (lang.aliases) {
            registerAliases(lang.aliases, { languageName });
          }
        }
        function unregisterLanguage(languageName) {
          delete languages[languageName];
          for (const alias of Object.keys(aliases)) {
            if (aliases[alias] === languageName) {
              delete aliases[alias];
            }
          }
        }
        function listLanguages() {
          return Object.keys(languages);
        }
        function getLanguage(name) {
          name = (name || "").toLowerCase();
          return languages[name] || languages[aliases[name]];
        }
        function registerAliases(aliasList, { languageName }) {
          if (typeof aliasList === "string") {
            aliasList = [aliasList];
          }
          aliasList.forEach((alias) => {
            aliases[alias.toLowerCase()] = languageName;
          });
        }
        function autoDetection(name) {
          const lang = getLanguage(name);
          return lang && !lang.disableAutodetect;
        }
        function upgradePluginAPI(plugin) {
          if (plugin["before:highlightBlock"] && !plugin["before:highlightElement"]) {
            plugin["before:highlightElement"] = (data) => {
              plugin["before:highlightBlock"](
                Object.assign({ block: data.el }, data)
              );
            };
          }
          if (plugin["after:highlightBlock"] && !plugin["after:highlightElement"]) {
            plugin["after:highlightElement"] = (data) => {
              plugin["after:highlightBlock"](
                Object.assign({ block: data.el }, data)
              );
            };
          }
        }
        function addPlugin(plugin) {
          upgradePluginAPI(plugin);
          plugins.push(plugin);
        }
        function removePlugin(plugin) {
          const index = plugins.indexOf(plugin);
          if (index !== -1) {
            plugins.splice(index, 1);
          }
        }
        function fire(event, args) {
          const cb = event;
          plugins.forEach(function(plugin) {
            if (plugin[cb]) {
              plugin[cb](args);
            }
          });
        }
        function deprecateHighlightBlock(el) {
          deprecated("10.7.0", "highlightBlock will be removed entirely in v12.0");
          deprecated("10.7.0", "Please use highlightElement now.");
          return highlightElement(el);
        }
        Object.assign(hljs, {
          highlight: highlight2,
          highlightAuto,
          highlightAll,
          highlightElement,
          // TODO: Remove with v12 API
          highlightBlock: deprecateHighlightBlock,
          configure,
          initHighlighting,
          initHighlightingOnLoad,
          registerLanguage,
          unregisterLanguage,
          listLanguages,
          getLanguage,
          registerAliases,
          autoDetection,
          inherit,
          addPlugin,
          removePlugin
        });
        hljs.debugMode = function() {
          SAFE_MODE = false;
        };
        hljs.safeMode = function() {
          SAFE_MODE = true;
        };
        hljs.versionString = version;
        hljs.regex = {
          concat,
          lookahead,
          either,
          optional,
          anyNumberOfTimes
        };
        for (const key in MODES) {
          if (typeof MODES[key] === "object") {
            deepFreeze(MODES[key]);
          }
        }
        Object.assign(hljs, MODES);
        return hljs;
      };
      var highlight = HLJS({});
      highlight.newInstance = () => HLJS({});
      module.exports = highlight;
      highlight.HighlightJS = highlight;
      highlight.default = highlight;
    }
  });

  // node_modules/highlight.js/lib/languages/xml.js
  var require_xml = __commonJS({
    "node_modules/highlight.js/lib/languages/xml.js"(exports, module) {
      function xml(hljs) {
        const regex = hljs.regex;
        const TAG_NAME_RE = regex.concat(/[\p{L}_]/u, regex.optional(/[\p{L}0-9_.-]*:/u), /[\p{L}0-9_.-]*/u);
        const XML_IDENT_RE = /[\p{L}0-9._:-]+/u;
        const XML_ENTITIES = {
          className: "symbol",
          begin: /&[a-z]+;|&#[0-9]+;|&#x[a-f0-9]+;/
        };
        const XML_META_KEYWORDS = {
          begin: /\s/,
          contains: [
            {
              className: "keyword",
              begin: /#?[a-z_][a-z1-9_-]+/,
              illegal: /\n/
            }
          ]
        };
        const XML_META_PAR_KEYWORDS = hljs.inherit(XML_META_KEYWORDS, {
          begin: /\(/,
          end: /\)/
        });
        const APOS_META_STRING_MODE = hljs.inherit(hljs.APOS_STRING_MODE, { className: "string" });
        const QUOTE_META_STRING_MODE = hljs.inherit(hljs.QUOTE_STRING_MODE, { className: "string" });
        const TAG_INTERNALS = {
          endsWithParent: true,
          illegal: /</,
          relevance: 0,
          contains: [
            {
              className: "attr",
              begin: XML_IDENT_RE,
              relevance: 0
            },
            {
              begin: /=\s*/,
              relevance: 0,
              contains: [
                {
                  className: "string",
                  endsParent: true,
                  variants: [
                    {
                      begin: /"/,
                      end: /"/,
                      contains: [XML_ENTITIES]
                    },
                    {
                      begin: /'/,
                      end: /'/,
                      contains: [XML_ENTITIES]
                    },
                    { begin: /[^\s"'=<>`]+/ }
                  ]
                }
              ]
            }
          ]
        };
        return {
          name: "HTML, XML",
          aliases: [
            "html",
            "xhtml",
            "rss",
            "atom",
            "xjb",
            "xsd",
            "xsl",
            "plist",
            "wsf",
            "svg"
          ],
          case_insensitive: true,
          unicodeRegex: true,
          contains: [
            {
              className: "meta",
              begin: /<![a-z]/,
              end: />/,
              relevance: 10,
              contains: [
                XML_META_KEYWORDS,
                QUOTE_META_STRING_MODE,
                APOS_META_STRING_MODE,
                XML_META_PAR_KEYWORDS,
                {
                  begin: /\[/,
                  end: /\]/,
                  contains: [
                    {
                      className: "meta",
                      begin: /<![a-z]/,
                      end: />/,
                      contains: [
                        XML_META_KEYWORDS,
                        XML_META_PAR_KEYWORDS,
                        QUOTE_META_STRING_MODE,
                        APOS_META_STRING_MODE
                      ]
                    }
                  ]
                }
              ]
            },
            hljs.COMMENT(
              /<!--/,
              /-->/,
              { relevance: 10 }
            ),
            {
              begin: /<!\[CDATA\[/,
              end: /\]\]>/,
              relevance: 10
            },
            XML_ENTITIES,
            // xml processing instructions
            {
              className: "meta",
              end: /\?>/,
              variants: [
                {
                  begin: /<\?xml/,
                  relevance: 10,
                  contains: [
                    QUOTE_META_STRING_MODE
                  ]
                },
                {
                  begin: /<\?[a-z][a-z0-9]+/
                }
              ]
            },
            {
              className: "tag",
              /*
              The lookahead pattern (?=...) ensures that 'begin' only matches
              '<style' as a single word, followed by a whitespace or an
              ending bracket.
              */
              begin: /<style(?=\s|>)/,
              end: />/,
              keywords: { name: "style" },
              contains: [TAG_INTERNALS],
              starts: {
                end: /<\/style>/,
                returnEnd: true,
                subLanguage: "css"
              }
            },
            {
              className: "tag",
              // See the comment in the <style tag about the lookahead pattern
              begin: /<script(?=\s|>)/,
              end: />/,
              keywords: { name: "script" },
              contains: [TAG_INTERNALS],
              starts: {
                end: /<\/script>/,
                returnEnd: true,
                subLanguage: "javascript"
              }
            },
            // we need this for now for jSX
            {
              className: "tag",
              begin: /<>|<\/>/
            },
            // open tag
            {
              className: "tag",
              begin: regex.concat(
                /</,
                regex.lookahead(regex.concat(
                  TAG_NAME_RE,
                  // <tag/>
                  // <tag>
                  // <tag ...
                  regex.either(/\/>/, />/, /\s/)
                ))
              ),
              end: /\/?>/,
              contains: [
                {
                  className: "name",
                  begin: TAG_NAME_RE,
                  relevance: 0,
                  starts: TAG_INTERNALS
                }
              ]
            },
            // close tag
            {
              className: "tag",
              begin: regex.concat(
                /<\//,
                regex.lookahead(regex.concat(
                  TAG_NAME_RE,
                  />/
                ))
              ),
              contains: [
                {
                  className: "name",
                  begin: TAG_NAME_RE,
                  relevance: 0
                },
                {
                  begin: />/,
                  relevance: 0,
                  endsParent: true
                }
              ]
            }
          ]
        };
      }
      module.exports = xml;
    }
  });

  // node_modules/highlight.js/lib/languages/bash.js
  var require_bash = __commonJS({
    "node_modules/highlight.js/lib/languages/bash.js"(exports, module) {
      function bash(hljs) {
        const regex = hljs.regex;
        const VAR = {};
        const BRACED_VAR = {
          begin: /\$\{/,
          end: /\}/,
          contains: [
            "self",
            {
              begin: /:-/,
              contains: [VAR]
            }
            // default values
          ]
        };
        Object.assign(VAR, {
          className: "variable",
          variants: [
            { begin: regex.concat(
              /\$[\w\d#@][\w\d_]*/,
              // negative look-ahead tries to avoid matching patterns that are not
              // Perl at all like $ident$, @ident@, etc.
              `(?![\\w\\d])(?![$])`
            ) },
            BRACED_VAR
          ]
        });
        const SUBST = {
          className: "subst",
          begin: /\$\(/,
          end: /\)/,
          contains: [hljs.BACKSLASH_ESCAPE]
        };
        function COMMENT_BOUNDARY_CALLBACK(match, response) {
          if (match.index === 0) {
            return;
          }
          const charBeforeMatch = match.input[match.index - 1];
          if (/\s/.test(charBeforeMatch)) {
            return;
          }
          response.ignoreMatch();
        }
        const COMMENT = hljs.inherit(
          hljs.COMMENT(/#/, /$/),
          { "on:begin": COMMENT_BOUNDARY_CALLBACK }
        );
        const HERE_DOC = {
          begin: /<<-?\s*(?=\w+)/,
          starts: { contains: [
            hljs.END_SAME_AS_BEGIN({
              begin: /(\w+)/,
              end: /(\w+)/,
              className: "string"
            })
          ] }
        };
        const QUOTE_STRING = {
          className: "string",
          begin: /"/,
          end: /"/,
          contains: [
            hljs.BACKSLASH_ESCAPE,
            VAR,
            SUBST
          ]
        };
        SUBST.contains.push(QUOTE_STRING);
        const ESCAPED_QUOTE = {
          match: /\\"/
        };
        const APOS_STRING = {
          className: "string",
          begin: /'/,
          end: /'/
        };
        const ESCAPED_APOS = {
          match: /\\'/
        };
        const ARITHMETIC = {
          begin: /\$?\(\(/,
          end: /\)\)/,
          contains: [
            {
              begin: /\d+#[0-9a-f]+/,
              className: "number"
            },
            hljs.NUMBER_MODE,
            VAR
          ]
        };
        const SH_LIKE_SHELLS = [
          "fish",
          "bash",
          "zsh",
          "sh",
          "csh",
          "ksh",
          "tcsh",
          "dash",
          "scsh"
        ];
        const KNOWN_SHEBANG = hljs.SHEBANG({
          binary: `(${SH_LIKE_SHELLS.join("|")})`,
          relevance: 10
        });
        const FUNCTION = {
          scope: "function",
          begin: /\b\w+\s*\(\s*\)\s*\{/,
          returnBegin: true,
          contains: [hljs.inherit(hljs.TITLE_MODE, { begin: /\w+/ })],
          relevance: 0
        };
        const BASH_ARGUMENTS = {
          match: [/\s/, /-{1,2}[\w-]+/],
          scope: { 2: "attr" }
        };
        const KEYWORDS = [
          "if",
          "then",
          "else",
          "elif",
          "fi",
          "time",
          "for",
          "while",
          "until",
          "in",
          "do",
          "done",
          "case",
          "esac",
          "coproc",
          "function",
          "select"
        ];
        const LITERALS = [
          "true",
          "false"
        ];
        const PATH_MODE = { match: /(\/[a-z._-]+)+/ };
        const SHELL_BUILT_INS = [
          "break",
          "cd",
          "continue",
          "eval",
          "exec",
          "exit",
          "export",
          "getopts",
          "hash",
          "pwd",
          "readonly",
          "return",
          "shift",
          "test",
          "times",
          "trap",
          "umask",
          "unset"
        ];
        const BASH_BUILT_INS = [
          "alias",
          "bind",
          "builtin",
          "caller",
          "command",
          "declare",
          "echo",
          "enable",
          "help",
          "let",
          "local",
          "logout",
          "mapfile",
          "printf",
          "read",
          "readarray",
          "source",
          "sudo",
          "type",
          "typeset",
          "ulimit",
          "unalias"
        ];
        const ZSH_BUILT_INS = [
          "autoload",
          "bg",
          "bindkey",
          "bye",
          "cap",
          "chdir",
          "clone",
          "comparguments",
          "compcall",
          "compctl",
          "compdescribe",
          "compfiles",
          "compgroups",
          "compquote",
          "comptags",
          "comptry",
          "compvalues",
          "dirs",
          "disable",
          "disown",
          "echotc",
          "echoti",
          "emulate",
          "fc",
          "fg",
          "float",
          "functions",
          "getcap",
          "getln",
          "history",
          "integer",
          "jobs",
          "kill",
          "limit",
          "log",
          "noglob",
          "popd",
          "print",
          "pushd",
          "pushln",
          "rehash",
          "sched",
          "setcap",
          "setopt",
          "stat",
          "suspend",
          "ttyctl",
          "unfunction",
          "unhash",
          "unlimit",
          "unsetopt",
          "vared",
          "wait",
          "whence",
          "where",
          "which",
          "zcompile",
          "zformat",
          "zftp",
          "zle",
          "zmodload",
          "zparseopts",
          "zprof",
          "zpty",
          "zregexparse",
          "zsocket",
          "zstyle",
          "ztcp"
        ];
        const GNU_CORE_UTILS = [
          "chcon",
          "chgrp",
          "chown",
          "chmod",
          "cp",
          "dd",
          "df",
          "dir",
          "dircolors",
          "ln",
          "ls",
          "mkdir",
          "mkfifo",
          "mknod",
          "mktemp",
          "mv",
          "realpath",
          "rm",
          "rmdir",
          "shred",
          "sync",
          "touch",
          "truncate",
          "vdir",
          "b2sum",
          "base32",
          "base64",
          "cat",
          "cksum",
          "comm",
          "csplit",
          "cut",
          "expand",
          "fmt",
          "fold",
          "head",
          "join",
          "md5sum",
          "nl",
          "numfmt",
          "od",
          "paste",
          "ptx",
          "pr",
          "sha1sum",
          "sha224sum",
          "sha256sum",
          "sha384sum",
          "sha512sum",
          "shuf",
          "sort",
          "split",
          "sum",
          "tac",
          "tail",
          "tr",
          "tsort",
          "unexpand",
          "uniq",
          "wc",
          "arch",
          "basename",
          "chroot",
          "date",
          "dirname",
          "du",
          "echo",
          "env",
          "expr",
          "factor",
          // "false", // keyword literal already
          "groups",
          "hostid",
          "id",
          "link",
          "logname",
          "nice",
          "nohup",
          "nproc",
          "pathchk",
          "pinky",
          "printenv",
          "printf",
          "pwd",
          "readlink",
          "runcon",
          "seq",
          "sleep",
          "stat",
          "stdbuf",
          "stty",
          "tee",
          "test",
          "timeout",
          // "true", // keyword literal already
          "tty",
          "uname",
          "unlink",
          "uptime",
          "users",
          "who",
          "whoami",
          "yes"
        ];
        return {
          name: "Bash",
          aliases: [
            "sh",
            "zsh"
          ],
          keywords: {
            $pattern: /\b[a-z][a-z0-9._-]+\b/,
            keyword: KEYWORDS,
            literal: LITERALS,
            built_in: [
              ...SHELL_BUILT_INS,
              ...BASH_BUILT_INS,
              // Shell modifiers
              "set",
              "shopt",
              ...ZSH_BUILT_INS,
              ...GNU_CORE_UTILS
            ]
          },
          contains: [
            KNOWN_SHEBANG,
            // to catch known shells and boost relevancy
            hljs.SHEBANG(),
            // to catch unknown shells but still highlight the shebang
            FUNCTION,
            ARITHMETIC,
            COMMENT,
            BASH_ARGUMENTS,
            HERE_DOC,
            PATH_MODE,
            QUOTE_STRING,
            ESCAPED_QUOTE,
            APOS_STRING,
            ESCAPED_APOS,
            VAR
          ]
        };
      }
      module.exports = bash;
    }
  });

  // node_modules/highlight.js/lib/languages/c.js
  var require_c = __commonJS({
    "node_modules/highlight.js/lib/languages/c.js"(exports, module) {
      function c(hljs) {
        const regex = hljs.regex;
        const C_LINE_COMMENT_MODE = hljs.COMMENT("//", "$", { contains: [{ begin: /\\\n/ }] });
        const DECLTYPE_AUTO_RE = "decltype\\(auto\\)";
        const NAMESPACE_RE = "[a-zA-Z_]\\w*::";
        const TEMPLATE_ARGUMENT_RE = "<[^<>]+>";
        const FUNCTION_TYPE_RE = "(" + DECLTYPE_AUTO_RE + "|" + regex.optional(NAMESPACE_RE) + "[a-zA-Z_]\\w*" + regex.optional(TEMPLATE_ARGUMENT_RE) + ")";
        const ATOMIC_TYPES = regex.concat(/\batomic_/, regex.either(
          "bool",
          "char",
          "schar",
          "uchar",
          "short",
          "ushort",
          "int",
          "uint",
          "long",
          "ulong",
          "llong",
          "ullong",
          "char16_t",
          "char32_t",
          "wchar_t",
          "int_least8_t",
          "uint_least8_t",
          "int_least16_t",
          "uint_least16_t",
          "int_least32_t",
          "uint_least32_t",
          "int_least64_t",
          "uint_least64_t",
          "int_fast8_t",
          "uint_fast8_t",
          "int_fast16_t",
          "uint_fast16_t",
          "int_fast32_t",
          "uint_fast32_t",
          "int_fast64_t",
          "uint_fast64_t",
          "intptr_t",
          "uintptr_t",
          "size_t",
          "ptrdiff_t",
          "intmax_t",
          "uintmax_t"
        ), /\b/);
        const TYPES = {
          className: "type",
          variants: [
            { begin: "\\b[a-z\\d_]*_t\\b" },
            { match: ATOMIC_TYPES }
          ]
        };
        const CHARACTER_ESCAPES = "\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)";
        const STRINGS = {
          className: "string",
          variants: [
            {
              begin: '(u8?|U|L)?"',
              end: '"',
              illegal: "\\n",
              contains: [hljs.BACKSLASH_ESCAPE]
            },
            {
              begin: "(u8?|U|L)?'(" + CHARACTER_ESCAPES + "|.)",
              end: "'",
              illegal: "."
            },
            // https://en.cppreference.com/w/cpp/language/string_literal
            // a d-char-sequence never contains parentheses, backslashes or whitespace;
            // quotes are excluded as well so the closing delimiter cannot swallow the
            // quote that actually terminates the literal
            hljs.END_SAME_AS_BEGIN({
              begin: /(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,
              end: /\)([^()\\\s"]{0,16})"/
            })
          ]
        };
        const NUMBERS = {
          className: "number",
          variants: [
            { match: /\b(0b[01']+)/ },
            { match: /(-?)\b([\d']+(\.[\d']*)?|\.[\d']+)((ll|LL|l|L)(u|U)?|(u|U)(ll|LL|l|L)?|f|F|b|B)/ },
            { match: /(-?)\b(0[xX][a-fA-F0-9]+(?:'[a-fA-F0-9]+)*(?:\.[a-fA-F0-9]*(?:'[a-fA-F0-9]*)*)?(?:[pP][-+]?[0-9]+)?(l|L)?(u|U)?)/ },
            { match: /(-?)\b\d+(?:'\d+)*(?:\.\d*(?:'\d*)*)?(?:[eE][-+]?\d+)?/ }
          ],
          relevance: 0
        };
        const CONTINUED_PREPROCESSOR_NUMBER = {
          scope: "number",
          begin: /[+-]?\b[0-9](?:'?[0-9])*(?:'\\\n[0-9](?:'?[0-9])*)+/
        };
        const UNHIGHLIGHTED_PREPROCESSOR_NUMBER = {
          begin: /[+-]?\b[0-9](?:'?[0-9])*(?:'\\\n[0-9](?:'?[0-9])*)*/
        };
        const PREPROCESSOR_CONTAINS = [
          {
            begin: /\\\n/,
            relevance: 0
          },
          hljs.inherit(STRINGS, { className: "string" }),
          C_LINE_COMMENT_MODE,
          hljs.C_BLOCK_COMMENT_MODE
        ];
        const PREPROCESSOR_INCLUDE = {
          scope: "meta",
          begin: /#\s*include\b/,
          end: /$/,
          keywords: { keyword: "include" },
          contains: [
            {
              // the `\` at the end of a line signaling continuation
              begin: /\\\n/
            },
            STRINGS,
            {
              scope: "string",
              begin: /<.*?>/
            },
            C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE
          ]
        };
        const PREPROCESSOR = {
          className: "meta",
          end: /$/,
          keywords: { keyword: "if else elif endif define undef warning error line pragma _Pragma ifdef ifndef elifdef elifndef include" },
          variants: [
            {
              begin: /#\s*define\b/,
              contains: [
                CONTINUED_PREPROCESSOR_NUMBER,
                NUMBERS,
                ...PREPROCESSOR_CONTAINS
              ]
            },
            {
              begin: /#\s*[a-z]+\b/,
              contains: [
                UNHIGHLIGHTED_PREPROCESSOR_NUMBER,
                ...PREPROCESSOR_CONTAINS
              ]
            }
          ]
        };
        const PREPROCESSORS = [
          PREPROCESSOR_INCLUDE,
          PREPROCESSOR
        ];
        const TITLE_MODE = {
          className: "title",
          begin: regex.optional(NAMESPACE_RE) + hljs.IDENT_RE,
          relevance: 0
        };
        const FUNCTION_TITLE = regex.optional(NAMESPACE_RE) + hljs.IDENT_RE + "\\s*\\(";
        const MAX_FUNCTION_TYPE_TOKENS = 12;
        const C_KEYWORDS = [
          "asm",
          "auto",
          "break",
          "case",
          "continue",
          "default",
          "do",
          "else",
          "enum",
          "extern",
          "for",
          "fortran",
          "goto",
          "if",
          "inline",
          "register",
          "restrict",
          "return",
          "sizeof",
          "typeof",
          "typeof_unqual",
          "struct",
          "switch",
          "typedef",
          "union",
          "volatile",
          "while",
          "_Alignas",
          "_Alignof",
          "_Atomic",
          "_Generic",
          "_Noreturn",
          "_Static_assert",
          "_Thread_local",
          // aliases
          "alignas",
          "alignof",
          "noreturn",
          "static_assert",
          "thread_local",
          // not a C keyword but is, for all intents and purposes, treated exactly like one.
          "_Pragma"
        ];
        const C_TYPES = [
          "float",
          "double",
          "signed",
          "unsigned",
          "int",
          "short",
          "long",
          "char",
          "void",
          "_Bool",
          "_BitInt",
          "_Complex",
          "_Imaginary",
          "_Decimal32",
          "_Decimal64",
          "_Decimal96",
          "_Decimal128",
          "_Decimal64x",
          "_Decimal128x",
          "_Float16",
          "_Float32",
          "_Float64",
          "_Float128",
          "_Float32x",
          "_Float64x",
          "_Float128x",
          // modifiers
          "const",
          "static",
          "constexpr",
          // aliases
          "complex",
          "bool",
          "imaginary"
        ];
        const C_LITERALS = [
          "true",
          "false",
          "NULL"
        ];
        const C_BUILT_INS = [
          "stdin",
          "stdout",
          "stderr",
          "abort",
          "abs",
          "acos",
          "asin",
          "atan2",
          "atan",
          "calloc",
          "ceil",
          "cosh",
          "cos",
          "exit",
          "exp",
          "fabs",
          "floor",
          "fmod",
          "fprintf",
          "fputs",
          "free",
          "frexp",
          "fscanf",
          "isalnum",
          "isalpha",
          "iscntrl",
          "isdigit",
          "isgraph",
          "islower",
          "isprint",
          "ispunct",
          "isspace",
          "isupper",
          "isxdigit",
          "tolower",
          "toupper",
          "labs",
          "ldexp",
          "log10",
          "log",
          "malloc",
          "realloc",
          "memchr",
          "memcmp",
          "memcpy",
          "memset",
          "modf",
          "pow",
          "printf",
          "putchar",
          "puts",
          "scanf",
          "sinh",
          "sin",
          "snprintf",
          "sprintf",
          "sqrt",
          "sscanf",
          "strcat",
          "strchr",
          "strcmp",
          "strcpy",
          "strcspn",
          "strlen",
          "strncat",
          "strncmp",
          "strncpy",
          "strpbrk",
          "strrchr",
          "strspn",
          "strstr",
          "tanh",
          "tan",
          "vfprintf",
          "vprintf",
          "vsprintf"
        ];
        const KEYWORDS = {
          keyword: C_KEYWORDS,
          type: C_TYPES,
          literal: C_LITERALS,
          // TODO: apply hinting work similar to what was done in cpp.js
          built_in: C_BUILT_INS
        };
        const EXPRESSION_CONTAINS = [
          ...PREPROCESSORS,
          TYPES,
          C_LINE_COMMENT_MODE,
          hljs.C_BLOCK_COMMENT_MODE,
          NUMBERS,
          STRINGS
        ];
        const EXPRESSION_CONTEXT = {
          // This mode covers expression context where we can't expect a function
          // definition and shouldn't highlight anything that looks like one:
          // `return some()`, `else if()`, `(x*sum(1, 2))`
          variants: [
            {
              begin: /=/,
              end: /;/
            },
            {
              begin: /\(/,
              end: /\)/
            },
            {
              beginKeywords: "new throw return else",
              end: /;/
            }
          ],
          keywords: KEYWORDS,
          contains: EXPRESSION_CONTAINS.concat([
            {
              begin: /\(/,
              end: /\)/,
              keywords: KEYWORDS,
              contains: EXPRESSION_CONTAINS.concat(["self"]),
              relevance: 0
            }
          ]),
          relevance: 0
        };
        const FUNCTION_DECLARATION = {
          begin: "(" + FUNCTION_TYPE_RE + "[\\*&\\s]+){1," + MAX_FUNCTION_TYPE_TOKENS + "}" + FUNCTION_TITLE,
          returnBegin: true,
          end: /[{;=]/,
          excludeEnd: true,
          keywords: KEYWORDS,
          illegal: /[^\w\s\*&:<>.]/,
          contains: [
            {
              // to prevent it from being confused as the function title
              begin: DECLTYPE_AUTO_RE,
              keywords: KEYWORDS,
              relevance: 0
            },
            {
              begin: FUNCTION_TITLE,
              returnBegin: true,
              contains: [hljs.inherit(TITLE_MODE, { className: "title.function" })],
              relevance: 0
            },
            // allow for multiple declarations, e.g.:
            // extern void f(int), g(char);
            {
              relevance: 0,
              match: /,/
            },
            {
              className: "params",
              begin: /\(/,
              end: /\)/,
              keywords: KEYWORDS,
              relevance: 0,
              contains: [
                C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE,
                STRINGS,
                NUMBERS,
                TYPES,
                // Count matching parentheses.
                {
                  begin: /\(/,
                  end: /\)/,
                  keywords: KEYWORDS,
                  relevance: 0,
                  contains: [
                    "self",
                    C_LINE_COMMENT_MODE,
                    hljs.C_BLOCK_COMMENT_MODE,
                    STRINGS,
                    NUMBERS,
                    TYPES
                  ]
                }
              ]
            },
            TYPES,
            C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            ...PREPROCESSORS
          ]
        };
        return {
          name: "C",
          aliases: ["h"],
          keywords: KEYWORDS,
          // Until differentiations are added between `c` and `cpp`, `c` will
          // not be auto-detected to avoid auto-detect conflicts between C and C++
          disableAutodetect: true,
          illegal: "</",
          contains: [].concat(
            EXPRESSION_CONTEXT,
            FUNCTION_DECLARATION,
            EXPRESSION_CONTAINS,
            [
              ...PREPROCESSORS,
              {
                begin: hljs.IDENT_RE + "::",
                keywords: KEYWORDS
              },
              {
                className: "class",
                beginKeywords: "enum class struct union",
                end: /[{;:<>=]/,
                contains: [
                  { beginKeywords: "final class struct" },
                  hljs.TITLE_MODE
                ]
              }
            ]
          ),
          exports: {
            preprocessor: PREPROCESSOR,
            strings: STRINGS,
            keywords: KEYWORDS
          }
        };
      }
      module.exports = c;
    }
  });

  // node_modules/highlight.js/lib/languages/cpp.js
  var require_cpp = __commonJS({
    "node_modules/highlight.js/lib/languages/cpp.js"(exports, module) {
      function cpp(hljs) {
        const regex = hljs.regex;
        const C_LINE_COMMENT_MODE = hljs.COMMENT("//", "$", { contains: [{ begin: /\\\n/ }] });
        const DECLTYPE_AUTO_RE = "decltype\\(auto\\)";
        const NAMESPACE_RE = "[a-zA-Z_]\\w*::";
        const TEMPLATE_ARGUMENT_RE = "<[^<>]+>";
        const FUNCTION_TYPE_RE = "(?!struct)(" + DECLTYPE_AUTO_RE + "|" + regex.optional(NAMESPACE_RE) + "[a-zA-Z_]\\w*" + regex.optional(TEMPLATE_ARGUMENT_RE) + ")";
        const CPP_PRIMITIVE_TYPES = {
          className: "type",
          begin: "\\b[a-z\\d_]*_t\\b"
        };
        const CHARACTER_ESCAPES = "\\\\(x[0-9A-Fa-f]{2}|u[0-9A-Fa-f]{4,8}|[0-7]{3}|\\S)";
        const STRINGS = {
          className: "string",
          variants: [
            {
              begin: '(u8?|U|L)?"',
              end: '"',
              illegal: "\\n",
              contains: [hljs.BACKSLASH_ESCAPE]
            },
            {
              begin: "(u8?|U|L)?'(" + CHARACTER_ESCAPES + "|.)",
              end: "'",
              illegal: "."
            },
            // https://en.cppreference.com/w/cpp/language/string_literal
            // a d-char-sequence never contains parentheses, backslashes or whitespace;
            // quotes are excluded as well so the closing delimiter cannot swallow the
            // quote that actually terminates the literal
            hljs.END_SAME_AS_BEGIN({
              begin: /(?:u8?|U|L)?R"([^()\\\s"]{0,16})\(/,
              end: /\)([^()\\\s"]{0,16})"/
            })
          ]
        };
        const NUMBERS = {
          className: "number",
          variants: [
            // Floating-point literal.
            {
              begin: "[+-]?(?:(?:\\b[0-9](?:'?[0-9])*\\.(?:[0-9](?:'?[0-9])*)?|\\.[0-9](?:'?[0-9])*)(?:[Ee][+-]?[0-9](?:'?[0-9])*)?|\\b[0-9](?:'?[0-9])*[Ee][+-]?[0-9](?:'?[0-9])*|\\b0[Xx](?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*(?:\\.(?:[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)?)?|\\.[0-9A-Fa-f](?:'?[0-9A-Fa-f])*)[Pp][+-]?[0-9](?:'?[0-9])*)(?:[Ff](?:16|32|64|128)?|(BF|bf)16|[Ll]|)"
            },
            // Integer literal.
            {
              begin: "[+-]?\\b(?:0[Bb][01](?:'?[01])*|0[Xx][0-9A-Fa-f](?:'?[0-9A-Fa-f])*|0(?:'?[0-7])*|[1-9](?:'?[0-9])*)(?:[Uu](?:LL?|ll?)|[Uu][Zz]?|(?:LL?|ll?)[Uu]?|[Zz][Uu]|)"
              // Note: there are user-defined literal suffixes too, but perhaps having the custom suffix not part of the
              // literal highlight actually makes it stand out more.
            }
          ],
          relevance: 0
        };
        const PREPROCESSOR_INCLUDE = {
          scope: "meta",
          begin: /#\s*include\b/,
          end: /$/,
          keywords: [
            "include"
          ],
          contains: [
            {
              // the `\` at the end of a line signaling continuation
              begin: /\\\n/
            },
            STRINGS,
            {
              scope: "string",
              begin: /<.*?>/
            },
            C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE
          ]
        };
        const CONTINUED_PREPROCESSOR_NUMBER = {
          scope: "number",
          begin: /[+-]?\b[0-9](?:'?[0-9])*(?:'\\\n[0-9](?:'?[0-9])*)+/
        };
        const UNHIGHLIGHTED_PREPROCESSOR_NUMBER = {
          begin: /[+-]?\b[0-9](?:'?[0-9])*(?:'\\\n[0-9](?:'?[0-9])*)*/
        };
        const PREPROCESSOR_CONTAINS = [
          {
            begin: /\\\n/,
            relevance: 0
          },
          hljs.inherit(STRINGS, { className: "string" }),
          C_LINE_COMMENT_MODE,
          hljs.C_BLOCK_COMMENT_MODE
        ];
        const PREPROCESSOR = {
          className: "meta",
          end: /$/,
          keywords: [
            "if",
            "else",
            "elif",
            "embed",
            "endif",
            "define",
            "undef",
            "warning",
            "error",
            "line",
            "pragma",
            "_Pragma",
            "ifdef",
            "ifndef",
            "elifdef",
            "elifndef",
            "include"
          ],
          variants: [
            {
              begin: /#\s*define\b/,
              contains: [
                CONTINUED_PREPROCESSOR_NUMBER,
                NUMBERS,
                ...PREPROCESSOR_CONTAINS
              ]
            },
            {
              begin: /#\s*[a-z]+\b/,
              contains: [
                UNHIGHLIGHTED_PREPROCESSOR_NUMBER,
                ...PREPROCESSOR_CONTAINS
              ]
            }
          ]
        };
        const PREPROCESSORS = [
          PREPROCESSOR_INCLUDE,
          PREPROCESSOR
        ];
        const TITLE_MODE = {
          className: "title",
          begin: regex.optional(NAMESPACE_RE) + hljs.IDENT_RE,
          relevance: 0
        };
        const MAX_FUNCTION_TYPE_TOKENS = 12;
        const RESERVED_KEYWORDS = [
          "alignas",
          "alignof",
          "and",
          "and_eq",
          "asm",
          "atomic_cancel",
          "atomic_commit",
          "atomic_noexcept",
          "auto",
          "bitand",
          "bitor",
          "break",
          "case",
          "catch",
          "class",
          "co_await",
          "co_return",
          "co_yield",
          "compl",
          "concept",
          "const_cast|10",
          "consteval",
          "constexpr",
          "constinit",
          "continue",
          "contract_assert",
          "decltype",
          "default",
          "delete",
          "do",
          "dynamic_cast|10",
          "else",
          "enum",
          "explicit",
          "export",
          "extern",
          "false",
          "final",
          "for",
          "friend",
          "goto",
          "if",
          "import",
          "inline",
          "module",
          "mutable",
          "namespace",
          "new",
          "noexcept",
          "not",
          "not_eq",
          "nullptr",
          "operator",
          "or",
          "or_eq",
          "override",
          "pre",
          "private",
          "protected",
          "post",
          "public",
          "reflexpr",
          "register",
          "reinterpret_cast|10",
          "requires",
          "return",
          "sizeof",
          "static_assert",
          "static_cast|10",
          "struct",
          "switch",
          "synchronized",
          "template",
          "this",
          "thread_local",
          "throw",
          "transaction_safe",
          "transaction_safe_dynamic",
          "true",
          "try",
          "typedef",
          "typeid",
          "typename",
          "union",
          "using",
          "virtual",
          "volatile",
          "while",
          "xor",
          "xor_eq",
          "_Atomic",
          "_BitInt"
        ];
        const FUNCTION_TITLE = regex.optional(NAMESPACE_RE) + `\\b(?!(?:${RESERVED_KEYWORDS.map((k) => k.replace(/\|\d+/, "")).join("|")})\\b)` + hljs.IDENT_RE + "\\s*\\(";
        const RESERVED_TYPES = [
          "bool",
          "char",
          "char16_t",
          "char32_t",
          "char8_t",
          "double",
          "float",
          "int",
          "long",
          "short",
          "void",
          "wchar_t",
          "unsigned",
          "signed",
          "const",
          "static"
        ];
        const TYPE_HINTS = [
          "any",
          "auto_ptr",
          "barrier",
          "binary_semaphore",
          "bitset",
          "complex",
          "condition_variable",
          "condition_variable_any",
          "counting_semaphore",
          "deque",
          "false_type",
          "flat_map",
          "flat_set",
          "future",
          "imaginary",
          "initializer_list",
          "istringstream",
          "jthread",
          "latch",
          "lock_guard",
          "multimap",
          "multiset",
          "mutex",
          "optional",
          "ostringstream",
          "packaged_task",
          "pair",
          "promise",
          "priority_queue",
          "queue",
          "recursive_mutex",
          "recursive_timed_mutex",
          "scoped_lock",
          "set",
          "shared_future",
          "shared_lock",
          "shared_mutex",
          "shared_timed_mutex",
          "shared_ptr",
          "stack",
          "string_view",
          "stringstream",
          "timed_mutex",
          "thread",
          "true_type",
          "tuple",
          "unique_lock",
          "unique_ptr",
          "unordered_map",
          "unordered_multimap",
          "unordered_multiset",
          "unordered_set",
          "variant",
          "vector",
          "weak_ptr",
          "wstring",
          "wstring_view"
        ];
        const FUNCTION_HINTS = [
          "abort",
          "abs",
          "acos",
          "apply",
          "as_const",
          "asin",
          "atan",
          "atan2",
          "calloc",
          "ceil",
          "cerr",
          "cin",
          "clog",
          "cos",
          "cosh",
          "cout",
          "declval",
          "endl",
          "exchange",
          "exit",
          "exp",
          "fabs",
          "floor",
          "fmod",
          "forward",
          "fprintf",
          "fputs",
          "free",
          "frexp",
          "fscanf",
          "future",
          "invoke",
          "isalnum",
          "isalpha",
          "iscntrl",
          "isdigit",
          "isgraph",
          "islower",
          "isprint",
          "ispunct",
          "isspace",
          "isupper",
          "isxdigit",
          "labs",
          "launder",
          "ldexp",
          "log",
          "log10",
          "make_pair",
          "make_shared",
          "make_shared_for_overwrite",
          "make_tuple",
          "make_unique",
          "malloc",
          "memchr",
          "memcmp",
          "memcpy",
          "memset",
          "modf",
          "move",
          "pow",
          "printf",
          "putchar",
          "puts",
          "realloc",
          "scanf",
          "sin",
          "sinh",
          "snprintf",
          "sprintf",
          "sqrt",
          "sscanf",
          "std",
          "stderr",
          "stdin",
          "stdout",
          "strcat",
          "strchr",
          "strcmp",
          "strcpy",
          "strcspn",
          "strlen",
          "strncat",
          "strncmp",
          "strncpy",
          "strpbrk",
          "strrchr",
          "strspn",
          "strstr",
          "swap",
          "tan",
          "tanh",
          "terminate",
          "to_underlying",
          "tolower",
          "toupper",
          "vfprintf",
          "visit",
          "vprintf",
          "vsprintf"
        ];
        const LITERALS = [
          "NULL",
          "false",
          "nullopt",
          "nullptr",
          "true"
        ];
        const BUILT_IN = ["_Pragma"];
        const CPP_KEYWORDS = {
          type: RESERVED_TYPES,
          keyword: RESERVED_KEYWORDS,
          literal: LITERALS,
          built_in: BUILT_IN,
          _type_hints: TYPE_HINTS
        };
        const RESERVED_KEYWORD_RE = regex.either(
          ...RESERVED_KEYWORDS.map((keyword) => keyword.replace(/\|\d+$/, ""))
        );
        const FUNCTION_DISPATCH = {
          scope: "function.dispatch",
          keywords: {
            // Only for relevance, not highlighting.
            _hint: FUNCTION_HINTS
          },
          begin: regex.concat(
            /\b/,
            `(?!${RESERVED_KEYWORD_RE}\\b)`,
            hljs.IDENT_RE,
            regex.lookahead(/(<[^<>]+>|)\s*\(/)
          )
        };
        const EXPRESSION_CONTAINS = [
          FUNCTION_DISPATCH,
          ...PREPROCESSORS,
          CPP_PRIMITIVE_TYPES,
          C_LINE_COMMENT_MODE,
          hljs.C_BLOCK_COMMENT_MODE,
          NUMBERS,
          STRINGS
        ];
        const EXPRESSION_CONTEXT = {
          // This mode covers expression context where we can't expect a function
          // definition and shouldn't highlight anything that looks like one:
          // `return some()`, `else if()`, `(x*sum(1, 2))`
          variants: [
            {
              begin: /=/,
              end: /;/
            },
            {
              begin: /\(/,
              end: /\)/
            },
            {
              beginKeywords: "new throw return else",
              end: /;/
            }
          ],
          keywords: CPP_KEYWORDS,
          contains: EXPRESSION_CONTAINS.concat([
            {
              begin: /\(/,
              end: /\)/,
              keywords: CPP_KEYWORDS,
              contains: EXPRESSION_CONTAINS.concat(["self"]),
              relevance: 0
            }
          ]),
          relevance: 0
        };
        const FUNCTION_DECLARATION = {
          className: "function",
          begin: "(" + FUNCTION_TYPE_RE + "[\\*&\\s]+){1," + MAX_FUNCTION_TYPE_TOKENS + "}" + FUNCTION_TITLE,
          returnBegin: true,
          end: /[{;=]/,
          excludeEnd: true,
          keywords: CPP_KEYWORDS,
          illegal: /[^\w\s\*&:<>.]/,
          contains: [
            {
              // to prevent it from being confused as the function title
              begin: DECLTYPE_AUTO_RE,
              keywords: CPP_KEYWORDS,
              relevance: 0
            },
            {
              begin: FUNCTION_TITLE,
              returnBegin: true,
              contains: [TITLE_MODE],
              relevance: 0
            },
            // needed because we do not have look-behind on the below rule
            // to prevent it from grabbing the final : in a :: pair
            {
              begin: /::/,
              relevance: 0
            },
            // initializers
            {
              begin: /:/,
              endsWithParent: true,
              contains: [
                STRINGS,
                NUMBERS
              ]
            },
            // allow for multiple declarations, e.g.:
            // extern void f(int), g(char);
            {
              relevance: 0,
              match: /,/
            },
            {
              className: "params",
              begin: /\(/,
              end: /\)/,
              keywords: CPP_KEYWORDS,
              relevance: 0,
              contains: [
                C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE,
                STRINGS,
                NUMBERS,
                CPP_PRIMITIVE_TYPES,
                // Count matching parentheses.
                {
                  begin: /\(/,
                  end: /\)/,
                  keywords: CPP_KEYWORDS,
                  relevance: 0,
                  contains: [
                    "self",
                    C_LINE_COMMENT_MODE,
                    hljs.C_BLOCK_COMMENT_MODE,
                    STRINGS,
                    NUMBERS,
                    CPP_PRIMITIVE_TYPES
                  ]
                }
              ]
            },
            CPP_PRIMITIVE_TYPES,
            C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            ...PREPROCESSORS
          ]
        };
        return {
          name: "C++",
          aliases: [
            "cc",
            "c++",
            "h++",
            "hpp",
            "hh",
            "hxx",
            "cxx"
          ],
          keywords: CPP_KEYWORDS,
          illegal: "</",
          classNameAliases: { "function.dispatch": "built_in" },
          contains: [].concat(
            EXPRESSION_CONTEXT,
            FUNCTION_DECLARATION,
            FUNCTION_DISPATCH,
            EXPRESSION_CONTAINS,
            [
              ...PREPROCESSORS,
              {
                // containers: ie, `vector <int> rooms (9);`
                begin: "\\b(deque|list|queue|priority_queue|pair|stack|vector|map|set|bitset|multiset|multimap|unordered_map|unordered_set|unordered_multiset|unordered_multimap|array|tuple|optional|variant|function|flat_map|flat_set)\\s*<(?!<)",
                end: ">",
                keywords: CPP_KEYWORDS,
                contains: [
                  "self",
                  CPP_PRIMITIVE_TYPES
                ]
              },
              {
                begin: hljs.IDENT_RE + "::",
                keywords: CPP_KEYWORDS
              },
              {
                match: [
                  // extra complexity to deal with `enum class` and `enum struct`
                  /\b(?:enum(?:\s+(?:class|struct))?|class|struct|union)/,
                  /\s+/,
                  /\w+/
                ],
                className: {
                  1: "keyword",
                  3: "title.class"
                }
              }
            ]
          )
        };
      }
      module.exports = cpp;
    }
  });

  // node_modules/highlight.js/lib/languages/csharp.js
  var require_csharp = __commonJS({
    "node_modules/highlight.js/lib/languages/csharp.js"(exports, module) {
      function csharp(hljs) {
        const BUILT_IN_KEYWORDS = [
          "bool",
          "byte",
          "char",
          "decimal",
          "delegate",
          "double",
          "dynamic",
          "enum",
          "float",
          "int",
          "long",
          "nint",
          "nuint",
          "object",
          "sbyte",
          "short",
          "string",
          "ulong",
          "uint",
          "ushort"
        ];
        const FUNCTION_MODIFIERS = [
          "public",
          "private",
          "protected",
          "static",
          "internal",
          "protected",
          "abstract",
          "async",
          "extern",
          "override",
          "unsafe",
          "virtual",
          "new",
          "sealed",
          "partial"
        ];
        const LITERAL_KEYWORDS = [
          "default",
          "false",
          "null",
          "true"
        ];
        const NORMAL_KEYWORDS = [
          "abstract",
          "as",
          "base",
          "break",
          "case",
          "catch",
          "class",
          "const",
          "continue",
          "do",
          "else",
          "event",
          "explicit",
          "extern",
          "finally",
          "fixed",
          "for",
          "foreach",
          "goto",
          "if",
          "implicit",
          "in",
          "interface",
          "internal",
          "is",
          "lock",
          "namespace",
          "new",
          "operator",
          "out",
          "override",
          "params",
          "private",
          "protected",
          "public",
          "readonly",
          "record",
          "ref",
          "return",
          "scoped",
          "sealed",
          "sizeof",
          "stackalloc",
          "static",
          "struct",
          "switch",
          "this",
          "throw",
          "try",
          "typeof",
          "unchecked",
          "unsafe",
          "using",
          "virtual",
          "void",
          "volatile",
          "while"
        ];
        const CONTEXTUAL_KEYWORDS = [
          "add",
          "alias",
          "and",
          "ascending",
          "args",
          "async",
          "await",
          "by",
          "descending",
          "dynamic",
          "equals",
          "file",
          "from",
          "get",
          "global",
          "group",
          "init",
          "into",
          "join",
          "let",
          "nameof",
          "not",
          "notnull",
          "on",
          "or",
          "orderby",
          "partial",
          "record",
          "remove",
          "required",
          "scoped",
          "select",
          "set",
          "unmanaged",
          "value|0",
          "var",
          "when",
          "where",
          "with",
          "yield"
        ];
        const KEYWORDS = {
          keyword: NORMAL_KEYWORDS.concat(CONTEXTUAL_KEYWORDS),
          built_in: BUILT_IN_KEYWORDS,
          literal: LITERAL_KEYWORDS
        };
        const TITLE_MODE = hljs.inherit(hljs.TITLE_MODE, { begin: "[a-zA-Z](\\.?\\w)*" });
        const DIGITS = "\\d(_*\\d)*";
        const INTEGER_SUFFIX = "([uU][lL]?|[lL][uU]?)?";
        const REAL_SUFFIX = "([fFdDmM]|[uU][lL]?|[lL][uU]?)?";
        const NUMBERS = {
          className: "number",
          variants: [
            { begin: "\\b0[bB]_*[01](_*[01])*" + INTEGER_SUFFIX },
            { begin: "(-?)\\b0[xX]_*[a-fA-F0-9](_*[a-fA-F0-9])*" + INTEGER_SUFFIX },
            { begin: "(-?)(\\b" + DIGITS + "(\\.(" + DIGITS + ")?)?|\\." + DIGITS + ")([eE][-+]?" + DIGITS + ")?" + REAL_SUFFIX }
          ],
          relevance: 0
        };
        const RAW_STRING = {
          scope: "string",
          begin: /"""("*)(?!")(?:(?!"""\1(?!"))[^])*?"""\1(?!")/
        };
        const VERBATIM_STRING = {
          className: "string",
          begin: '@"',
          end: '"',
          contains: [{ begin: '""' }]
        };
        const VERBATIM_STRING_NO_LF = hljs.inherit(VERBATIM_STRING, { illegal: /\n/ });
        const SUBST = {
          className: "subst",
          begin: /\{/,
          end: /\}/,
          keywords: KEYWORDS
        };
        const SUBST_NO_LF = hljs.inherit(SUBST, { illegal: /\n/ });
        const INTERPOLATED_STRING = {
          className: "string",
          begin: /\$"/,
          end: '"',
          illegal: /\n/,
          contains: [
            { begin: /\{\{/ },
            { begin: /\}\}/ },
            hljs.BACKSLASH_ESCAPE,
            SUBST_NO_LF
          ]
        };
        const INTERPOLATED_VERBATIM_STRING = {
          className: "string",
          begin: /\$@"/,
          end: '"',
          contains: [
            { begin: /\{\{/ },
            { begin: /\}\}/ },
            { begin: '""' },
            SUBST
          ]
        };
        const INTERPOLATED_VERBATIM_STRING_NO_LF = hljs.inherit(INTERPOLATED_VERBATIM_STRING, {
          illegal: /\n/,
          contains: [
            { begin: /\{\{/ },
            { begin: /\}\}/ },
            { begin: '""' },
            SUBST_NO_LF
          ]
        });
        SUBST.contains = [
          INTERPOLATED_VERBATIM_STRING,
          INTERPOLATED_STRING,
          VERBATIM_STRING,
          hljs.APOS_STRING_MODE,
          hljs.QUOTE_STRING_MODE,
          NUMBERS,
          hljs.C_BLOCK_COMMENT_MODE
        ];
        SUBST_NO_LF.contains = [
          INTERPOLATED_VERBATIM_STRING_NO_LF,
          INTERPOLATED_STRING,
          VERBATIM_STRING_NO_LF,
          hljs.APOS_STRING_MODE,
          hljs.QUOTE_STRING_MODE,
          NUMBERS,
          hljs.inherit(hljs.C_BLOCK_COMMENT_MODE, { illegal: /\n/ })
        ];
        const STRING = { variants: [
          RAW_STRING,
          INTERPOLATED_VERBATIM_STRING,
          INTERPOLATED_STRING,
          VERBATIM_STRING,
          hljs.APOS_STRING_MODE,
          hljs.QUOTE_STRING_MODE
        ] };
        const GENERIC_MODIFIER = {
          begin: "<",
          end: ">",
          contains: [
            { beginKeywords: "in out" },
            TITLE_MODE
          ]
        };
        const TYPE_IDENT_RE = hljs.IDENT_RE + "(<" + hljs.IDENT_RE + "(\\s*,\\s*" + hljs.IDENT_RE + ")*>)?(\\[\\])?";
        const AT_IDENTIFIER = {
          // prevents expressions like `@class` from incorrect flagging
          // `class` as a keyword
          begin: "@" + hljs.IDENT_RE,
          relevance: 0
        };
        return {
          name: "C#",
          aliases: [
            "cs",
            "c#"
          ],
          keywords: KEYWORDS,
          illegal: /::/,
          contains: [
            hljs.COMMENT(
              "///",
              "$",
              {
                returnBegin: true,
                contains: [
                  {
                    className: "doctag",
                    variants: [
                      {
                        begin: "///",
                        relevance: 0
                      },
                      { begin: "<!--|-->" },
                      {
                        begin: "</?",
                        end: ">"
                      }
                    ]
                  }
                ]
              }
            ),
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            {
              className: "meta",
              begin: "#",
              end: "$",
              keywords: { keyword: "if else elif endif define undef warning error line region endregion pragma checksum" }
            },
            STRING,
            NUMBERS,
            {
              beginKeywords: "class interface",
              relevance: 0,
              end: /[{;=]/,
              illegal: /[^\s:,]/,
              contains: [
                { beginKeywords: "where class" },
                TITLE_MODE,
                GENERIC_MODIFIER,
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            {
              beginKeywords: "namespace",
              relevance: 0,
              end: /[{;=]/,
              illegal: /[^\s:]/,
              contains: [
                TITLE_MODE,
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            {
              beginKeywords: "record",
              relevance: 0,
              end: /[{;=]/,
              illegal: /[^\s:]/,
              contains: [
                TITLE_MODE,
                GENERIC_MODIFIER,
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            {
              // [Attributes("")]
              scope: "meta",
              begin: /^[^\S\r\n\u2028\u2029]*\[(?=\w)/,
              excludeBegin: true,
              end: /\]/,
              excludeEnd: true,
              contains: [
                {
                  className: "string",
                  begin: /"/,
                  end: /"/
                }
              ]
            },
            {
              // Expression keywords prevent 'keyword Name(...)' from being
              // recognized as a function definition
              beginKeywords: "new return throw await else",
              relevance: 0
            },
            {
              scope: "function",
              // a method's own type parameters never nest, so `<[^<>=]+>` stops at the
              // first '>': in `Task<int> Run<T>(` the name is `Run`, not `Task`
              begin: "\\b(" + TYPE_IDENT_RE + "\\s+){1,10}" + hljs.IDENT_RE + "\\s*(<[^<>=]+>\\s*)?\\(",
              returnBegin: true,
              end: /\s*[{;=]/,
              excludeEnd: true,
              keywords: KEYWORDS,
              contains: [
                // prevents these from being highlighted `title`
                {
                  beginKeywords: FUNCTION_MODIFIERS.join(" "),
                  relevance: 0
                },
                {
                  begin: hljs.IDENT_RE + "\\s*(<[^<>=]+>\\s*)?\\(",
                  returnBegin: true,
                  contains: [
                    hljs.TITLE_MODE,
                    GENERIC_MODIFIER
                  ],
                  relevance: 0
                },
                { match: /\(\)/ },
                {
                  className: "params",
                  begin: /\(/,
                  end: /\)/,
                  excludeBegin: true,
                  excludeEnd: true,
                  keywords: KEYWORDS,
                  relevance: 0,
                  contains: [
                    STRING,
                    NUMBERS,
                    hljs.C_BLOCK_COMMENT_MODE
                  ]
                },
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            AT_IDENTIFIER
          ]
        };
      }
      module.exports = csharp;
    }
  });

  // node_modules/highlight.js/lib/languages/css.js
  var require_css = __commonJS({
    "node_modules/highlight.js/lib/languages/css.js"(exports, module) {
      var ESCAPE_RE = "\\\\(?:[\\da-fA-F]{6}(?=[\\da-fA-F])|[\\da-fA-F]{1,6}(?![\\da-fA-F]) ?|[^\\da-fA-F\\r\\n])";
      var SELECTOR_IDENT_RE = (first, rest) => "(?:" + first + "|" + ESCAPE_RE + ")(?:" + rest + "|" + ESCAPE_RE + ")*";
      var CSS_LENGTH_UNITS = [
        "svmin",
        "svmax",
        "lvmin",
        "lvmax",
        "dvmin",
        "dvmax",
        "cqmin",
        "cqmax",
        "vmin",
        "vmax",
        "dpcm",
        "dppx",
        "grad",
        "turn",
        "svw",
        "svh",
        "svi",
        "svb",
        "lvw",
        "lvh",
        "lvi",
        "lvb",
        "dvw",
        "dvh",
        "dvi",
        "dvb",
        "cqw",
        "cqh",
        "cqi",
        "cqb",
        "rem",
        "dpi",
        "kHz",
        "deg",
        "rad",
        "em",
        "ex",
        "ch",
        "vw",
        "vh",
        "vi",
        "vb",
        "cm",
        "mm",
        "in",
        "pt",
        "pc",
        "px",
        "Hz",
        "ms",
        "%",
        "s"
      ];
      var MODES = (hljs) => {
        const regex = hljs.regex;
        return {
          IMPORTANT: {
            scope: "meta",
            begin: "!important"
          },
          BLOCK_COMMENT: hljs.C_BLOCK_COMMENT_MODE,
          HEXCOLOR: {
            scope: "number",
            begin: /#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/
          },
          UNICODE_RANGE: {
            scope: "number",
            begin: /\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/
          },
          FUNCTION_DISPATCH: {
            className: "built_in",
            begin: /[\w-]+(?=\()/
          },
          // url() and Less data-uri() take a quoted string or an unquoted URL token.
          // The name is scoped here so it is not eaten before FUNCTION_DISPATCH, and
          // the opening parenthesis is consumed but not scoped. Quoted arguments stay
          // real strings, including data-uri's two-string form. An unquoted token may
          // contain commas (data URLs). A comma does not start a token, so it stays
          // plain between data-uri's quoted arguments. The mode also ends at a newline
          // so a missing ')' cannot consume the next rule.
          URL_FUNCTION: {
            begin: [/\b(?:url|data-uri)\b/, /\(/],
            beginScope: { 1: "built_in" },
            end: /\)|\n/,
            // A missing ')' must not scan into the next rule for a later parenthesis.
            endsWithParent: true,
            contains: [
              hljs.APOS_STRING_MODE,
              hljs.QUOTE_STRING_MODE,
              {
                scope: "string",
                // Do not start on a brace; that belongs to the surrounding rule.
                begin: /[^)\s,'"{}]/,
                end: /(?=[)\s'"{}])/
              }
            ]
          },
          ATTRIBUTE_SELECTOR_MODE: {
            scope: "selector-attr",
            begin: /\[/,
            end: /\]/,
            illegal: "$",
            contains: [
              hljs.APOS_STRING_MODE,
              hljs.QUOTE_STRING_MODE
            ]
          },
          CSS_NUMBER_MODE: {
            scope: "number",
            begin: regex.concat(
              hljs.NUMBER_RE,
              regex.optional(regex.either(...CSS_LENGTH_UNITS))
            )
          },
          // Consume identifiers before CSS_NUMBER_MODE can split a digit after '-'.
          // preserve-3d / --gray-500 start at a letter; --3d starts at '--', before
          // the number rule can match the digit. Forward scan only: no lookbehind
          // (v11) and no callback. relevance 0 so idents do not affect autodetection.
          CSS_IDENTIFIER: {
            match: /[a-zA-Z_][a-zA-Z0-9_-]*|--[0-9][a-zA-Z0-9_-]*/,
            relevance: 0
          },
          CSS_VARIABLE: {
            // A dashed identifier can start with another hyphen or a digit after '--'.
            scope: "attr",
            match: /--[A-Za-z0-9_-]+/
          },
          // `from` / `to` keyframe selectors (scoped like CSS does it). Only a whole
          // word whose next token is `{`, `,`, end of line, or the start of a
          // comment. Comment rules already in the grammar consume the comment; do
          // not lex it here. Leave `to right`, `@for $i from 1 through 3`, and
          // `&-leave-to {}` alone.
          KEYFRAME_POSITION: {
            match: [
              /(?:^|[\s,{}])/,
              /(?:from|to)(?=\s*(?:\/\*|\/\/|[{,]|$))/
            ],
            scope: { 2: "selector-tag" }
          }
        };
      };
      var HTML_TAGS = [
        "a",
        "abbr",
        "address",
        "article",
        "aside",
        "audio",
        "b",
        "blockquote",
        "body",
        "button",
        "canvas",
        "caption",
        "cite",
        "code",
        "dd",
        "del",
        "details",
        "dfn",
        "div",
        "dl",
        "dt",
        "em",
        "fieldset",
        "figcaption",
        "figure",
        "footer",
        "form",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "header",
        "hgroup",
        "html",
        "i",
        "iframe",
        "img",
        "input",
        "ins",
        "kbd",
        "label",
        "legend",
        "li",
        "main",
        "mark",
        "menu",
        "nav",
        "object",
        "ol",
        "optgroup",
        "option",
        "p",
        "picture",
        "q",
        "quote",
        "samp",
        "section",
        "select",
        "source",
        "span",
        "strong",
        "summary",
        "sup",
        "table",
        "tbody",
        "td",
        "textarea",
        "tfoot",
        "th",
        "thead",
        "time",
        "tr",
        "ul",
        "var",
        "video"
      ];
      var SVG_TAGS = [
        "defs",
        "g",
        "marker",
        "mask",
        "pattern",
        "svg",
        "switch",
        "symbol",
        "feBlend",
        "feColorMatrix",
        "feComponentTransfer",
        "feComposite",
        "feConvolveMatrix",
        "feDiffuseLighting",
        "feDisplacementMap",
        "feFlood",
        "feGaussianBlur",
        "feImage",
        "feMerge",
        "feMorphology",
        "feOffset",
        "feSpecularLighting",
        "feTile",
        "feTurbulence",
        "linearGradient",
        "radialGradient",
        "stop",
        "circle",
        "ellipse",
        "image",
        "line",
        "path",
        "polygon",
        "polyline",
        "rect",
        "text",
        "use",
        "textPath",
        "tspan",
        "foreignObject",
        "clipPath"
      ];
      var TAGS = [
        ...HTML_TAGS,
        ...SVG_TAGS
      ];
      var SCOPE_AT_RULE = (hljs, modes, {
        lineComments = false,
        selectorInterpolation
      } = {}) => {
        const regex = hljs.regex;
        const comments = lineComments ? [hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE] : [hljs.C_BLOCK_COMMENT_MODE];
        const ident = SELECTOR_IDENT_RE("[a-zA-Z_-]", "[a-zA-Z0-9_-]");
        const id = SELECTOR_IDENT_RE("[a-zA-Z0-9_-]", "[a-zA-Z0-9_-]");
        const selectorGroup = {
          begin: /\(/,
          end: /\)/,
          contains: [
            ...comments,
            modes.ATTRIBUTE_SELECTOR_MODE,
            ...selectorInterpolation ? [selectorInterpolation] : [],
            { match: regex.concat(/\./, ident), scope: "selector-class" },
            { match: regex.concat(/#/, id), scope: "selector-id" },
            {
              match: regex.concat(/::?/, "(?:" + PSEUDO_SELECTORS.join("|") + ")", /(?![\w-])/),
              scope: "selector-pseudo"
            },
            "self"
          ]
        };
        return {
          // Less may use this name for a variable, a ruleset call, or a map lookup.
          begin: /@scope(?!\s*(?::|\[|\(\s*\)))(?=[\s({]|\/\*|$)/,
          beginScope: "keyword",
          end: /(?=[{};])/,
          keywords: { $pattern: /[a-z-]+/, keyword: "to" },
          contains: [...comments, selectorGroup]
        };
      };
      var MEDIA_FEATURES = [
        "any-hover",
        "any-pointer",
        "aspect-ratio",
        "color",
        "color-gamut",
        "color-index",
        "device-aspect-ratio",
        "device-height",
        "device-width",
        "display-mode",
        "dynamic-range",
        "forced-colors",
        "grid",
        "height",
        "hover",
        "inverted-colors",
        "monochrome",
        "orientation",
        "overflow-block",
        "overflow-inline",
        "pointer",
        "prefers-color-scheme",
        "prefers-contrast",
        "prefers-reduced-data",
        "prefers-reduced-motion",
        "prefers-reduced-transparency",
        "resolution",
        "scan",
        "scripting",
        "update",
        "video-dynamic-range",
        "width",
        // TODO: find a better solution?
        "min-width",
        "max-width",
        "min-height",
        "max-height"
      ].sort().reverse();
      var PSEUDO_CLASSES = [
        "active",
        "any-link",
        "blank",
        "checked",
        "current",
        "default",
        "defined",
        "dir",
        // dir()
        "disabled",
        "drop",
        "empty",
        "enabled",
        "first",
        "first-child",
        "first-of-type",
        "fullscreen",
        "future",
        "focus",
        "focus-visible",
        "focus-within",
        "has",
        // has()
        "host",
        // host or host()
        "host-context",
        // host-context()
        "hover",
        "indeterminate",
        "in-range",
        "invalid",
        "is",
        // is()
        "lang",
        // lang()
        "last-child",
        "last-of-type",
        "left",
        "link",
        "local-link",
        "not",
        // not()
        "nth-child",
        // nth-child()
        "nth-col",
        // nth-col()
        "nth-last-child",
        // nth-last-child()
        "nth-last-col",
        // nth-last-col()
        "nth-last-of-type",
        //nth-last-of-type()
        "nth-of-type",
        //nth-of-type()
        "only-child",
        "only-of-type",
        "optional",
        "out-of-range",
        "past",
        "placeholder-shown",
        "read-only",
        "read-write",
        "required",
        "right",
        "root",
        "scope",
        "target",
        "target-within",
        "user-invalid",
        "valid",
        "visited",
        "where"
        // where()
      ].sort().reverse();
      var DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS = [
        "checkmark",
        "details-content",
        "file-selector-button",
        "picker",
        "picker-icon"
      ];
      var PSEUDO_ELEMENTS = [
        ...DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS,
        "after",
        "backdrop",
        "before",
        "cue",
        "cue-region",
        "first-letter",
        "first-line",
        "grammar-error",
        "highlight",
        "marker",
        "part",
        "placeholder",
        "search-text",
        "selection",
        "slotted",
        "spelling-error",
        "target-text",
        "view-transition",
        "view-transition-group",
        "view-transition-group-children",
        "view-transition-image-pair",
        "view-transition-old",
        "view-transition-new"
      ].sort().reverse();
      var ATTRIBUTES = [
        "accent-color",
        "align-content",
        "align-items",
        "align-self",
        "alignment-baseline",
        "all",
        "anchor-name",
        "anchor-scope",
        "animation",
        "animation-composition",
        "animation-delay",
        "animation-direction",
        "animation-duration",
        "animation-fill-mode",
        "animation-iteration-count",
        "animation-name",
        "animation-play-state",
        "animation-range",
        "animation-range-end",
        "animation-range-start",
        "animation-timeline",
        "animation-timing-function",
        "appearance",
        "aspect-ratio",
        "backdrop-filter",
        "backface-visibility",
        "background",
        "background-attachment",
        "background-blend-mode",
        "background-clip",
        "background-color",
        "background-image",
        "background-origin",
        "background-position",
        "background-position-x",
        "background-position-y",
        "background-repeat",
        "background-size",
        "baseline-shift",
        "block-size",
        "border",
        "border-block",
        "border-block-color",
        "border-block-end",
        "border-block-end-color",
        "border-block-end-style",
        "border-block-end-width",
        "border-block-start",
        "border-block-start-color",
        "border-block-start-style",
        "border-block-start-width",
        "border-block-style",
        "border-block-width",
        "border-bottom",
        "border-bottom-color",
        "border-bottom-left-radius",
        "border-bottom-right-radius",
        "border-bottom-style",
        "border-bottom-width",
        "border-collapse",
        "border-color",
        "border-end-end-radius",
        "border-end-start-radius",
        "border-image",
        "border-image-outset",
        "border-image-repeat",
        "border-image-slice",
        "border-image-source",
        "border-image-width",
        "border-inline",
        "border-inline-color",
        "border-inline-end",
        "border-inline-end-color",
        "border-inline-end-style",
        "border-inline-end-width",
        "border-inline-start",
        "border-inline-start-color",
        "border-inline-start-style",
        "border-inline-start-width",
        "border-inline-style",
        "border-inline-width",
        "border-left",
        "border-left-color",
        "border-left-style",
        "border-left-width",
        "border-radius",
        "border-right",
        "border-right-color",
        "border-right-style",
        "border-right-width",
        "border-spacing",
        "border-start-end-radius",
        "border-start-start-radius",
        "border-style",
        "border-top",
        "border-top-color",
        "border-top-left-radius",
        "border-top-right-radius",
        "border-top-style",
        "border-top-width",
        "border-width",
        "bottom",
        "box-align",
        "box-decoration-break",
        "box-direction",
        "box-flex",
        "box-flex-group",
        "box-lines",
        "box-ordinal-group",
        "box-orient",
        "box-pack",
        "box-shadow",
        "box-sizing",
        "break-after",
        "break-before",
        "break-inside",
        "caption-side",
        "caret-color",
        "clear",
        "clip",
        "clip-path",
        "clip-rule",
        "color",
        "color-interpolation",
        "color-interpolation-filters",
        "color-profile",
        "color-rendering",
        "color-scheme",
        "column-count",
        "column-fill",
        "column-gap",
        "column-rule",
        "column-rule-color",
        "column-rule-style",
        "column-rule-width",
        "column-span",
        "column-width",
        "columns",
        "contain",
        "contain-intrinsic-block-size",
        "contain-intrinsic-height",
        "contain-intrinsic-inline-size",
        "contain-intrinsic-size",
        "contain-intrinsic-width",
        "container",
        "container-name",
        "container-type",
        "content",
        "content-visibility",
        "corner-bottom-left-shape",
        "corner-bottom-right-shape",
        "corner-shape",
        "corner-top-left-shape",
        "corner-top-right-shape",
        "counter-increment",
        "counter-reset",
        "counter-set",
        "cue",
        "cue-after",
        "cue-before",
        "cursor",
        "cx",
        "cy",
        "direction",
        "display",
        "dominant-baseline",
        "empty-cells",
        "enable-background",
        "field-sizing",
        "fill",
        "fill-opacity",
        "fill-rule",
        "filter",
        "flex",
        "flex-basis",
        "flex-direction",
        "flex-flow",
        "flex-grow",
        "flex-shrink",
        "flex-wrap",
        "float",
        "flood-color",
        "flood-opacity",
        "flow",
        "font",
        "font-display",
        "font-family",
        "font-feature-settings",
        "font-kerning",
        "font-language-override",
        "font-optical-sizing",
        "font-palette",
        "font-size",
        "font-size-adjust",
        "font-smooth",
        "font-smoothing",
        "font-stretch",
        "font-style",
        "font-synthesis",
        "font-synthesis-position",
        "font-synthesis-small-caps",
        "font-synthesis-style",
        "font-synthesis-weight",
        "font-variant",
        "font-variant-alternates",
        "font-variant-caps",
        "font-variant-east-asian",
        "font-variant-emoji",
        "font-variant-ligatures",
        "font-variant-numeric",
        "font-variant-position",
        "font-variation-settings",
        "font-weight",
        "forced-color-adjust",
        "gap",
        "glyph-orientation-horizontal",
        "glyph-orientation-vertical",
        "grid",
        "grid-area",
        "grid-auto-columns",
        "grid-auto-flow",
        "grid-auto-rows",
        "grid-column",
        "grid-column-end",
        "grid-column-start",
        "grid-gap",
        "grid-row",
        "grid-row-end",
        "grid-row-start",
        "grid-template",
        "grid-template-areas",
        "grid-template-columns",
        "grid-template-rows",
        "hanging-punctuation",
        "height",
        "hyphenate-character",
        "hyphenate-limit-chars",
        "hyphens",
        "icon",
        "image-orientation",
        "image-rendering",
        "image-resolution",
        "ime-mode",
        "initial-letter",
        "initial-letter-align",
        "inline-size",
        "inset",
        "inset-area",
        "inset-block",
        "inset-block-end",
        "inset-block-start",
        "inset-inline",
        "inset-inline-end",
        "inset-inline-start",
        "isolation",
        "justify-content",
        "justify-items",
        "justify-self",
        "kerning",
        "left",
        "letter-spacing",
        "lighting-color",
        "line-break",
        "line-height",
        "line-height-step",
        "list-style",
        "list-style-image",
        "list-style-position",
        "list-style-type",
        "margin",
        "margin-block",
        "margin-block-end",
        "margin-block-start",
        "margin-bottom",
        "margin-inline",
        "margin-inline-end",
        "margin-inline-start",
        "margin-left",
        "margin-right",
        "margin-top",
        "margin-trim",
        "marker",
        "marker-end",
        "marker-mid",
        "marker-start",
        "marks",
        "mask",
        "mask-border",
        "mask-border-mode",
        "mask-border-outset",
        "mask-border-repeat",
        "mask-border-slice",
        "mask-border-source",
        "mask-border-width",
        "mask-clip",
        "mask-composite",
        "mask-image",
        "mask-mode",
        "mask-origin",
        "mask-position",
        "mask-repeat",
        "mask-size",
        "mask-type",
        "masonry-auto-flow",
        "math-depth",
        "math-shift",
        "math-style",
        "max-block-size",
        "max-height",
        "max-inline-size",
        "max-width",
        "min-block-size",
        "min-height",
        "min-inline-size",
        "min-width",
        "mix-blend-mode",
        "nav-down",
        "nav-index",
        "nav-left",
        "nav-right",
        "nav-up",
        "none",
        "normal",
        "object-fit",
        "object-position",
        "offset",
        "offset-anchor",
        "offset-distance",
        "offset-path",
        "offset-position",
        "offset-rotate",
        "opacity",
        "order",
        "orphans",
        "outline",
        "outline-color",
        "outline-offset",
        "outline-style",
        "outline-width",
        "overflow",
        "overflow-anchor",
        "overflow-block",
        "overflow-clip-margin",
        "overflow-inline",
        "overflow-wrap",
        "overflow-x",
        "overflow-y",
        "overlay",
        "overscroll-behavior",
        "overscroll-behavior-block",
        "overscroll-behavior-inline",
        "overscroll-behavior-x",
        "overscroll-behavior-y",
        "padding",
        "padding-block",
        "padding-block-end",
        "padding-block-start",
        "padding-bottom",
        "padding-inline",
        "padding-inline-end",
        "padding-inline-start",
        "padding-left",
        "padding-right",
        "padding-top",
        "page",
        "page-break-after",
        "page-break-before",
        "page-break-inside",
        "paint-order",
        "pause",
        "pause-after",
        "pause-before",
        "perspective",
        "perspective-origin",
        "place-content",
        "place-items",
        "place-self",
        "pointer-events",
        "position",
        "position-anchor",
        "position-area",
        "position-try",
        "position-try-fallbacks",
        "position-try-order",
        "position-visibility",
        "print-color-adjust",
        "quotes",
        "r",
        "resize",
        "rest",
        "rest-after",
        "rest-before",
        "right",
        "rotate",
        "row-gap",
        "ruby-align",
        "ruby-position",
        "scale",
        "scroll-behavior",
        "scroll-margin",
        "scroll-margin-block",
        "scroll-margin-block-end",
        "scroll-margin-block-start",
        "scroll-margin-bottom",
        "scroll-margin-inline",
        "scroll-margin-inline-end",
        "scroll-margin-inline-start",
        "scroll-margin-left",
        "scroll-margin-right",
        "scroll-margin-top",
        "scroll-padding",
        "scroll-padding-block",
        "scroll-padding-block-end",
        "scroll-padding-block-start",
        "scroll-padding-bottom",
        "scroll-padding-inline",
        "scroll-padding-inline-end",
        "scroll-padding-inline-start",
        "scroll-padding-left",
        "scroll-padding-right",
        "scroll-padding-top",
        "scroll-snap-align",
        "scroll-snap-stop",
        "scroll-snap-type",
        "scroll-timeline",
        "scroll-timeline-axis",
        "scroll-timeline-name",
        "scrollbar-color",
        "scrollbar-gutter",
        "scrollbar-width",
        "shape-image-threshold",
        "shape-margin",
        "shape-outside",
        "shape-rendering",
        "speak",
        "speak-as",
        "src",
        // @font-face
        "stop-color",
        "stop-opacity",
        "stroke",
        "stroke-dasharray",
        "stroke-dashoffset",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-miterlimit",
        "stroke-opacity",
        "stroke-width",
        "tab-size",
        "table-layout",
        "text-align",
        "text-align-all",
        "text-align-last",
        "text-anchor",
        "text-combine-upright",
        "text-decoration",
        "text-decoration-color",
        "text-decoration-line",
        "text-decoration-skip",
        "text-decoration-skip-ink",
        "text-decoration-style",
        "text-decoration-thickness",
        "text-emphasis",
        "text-emphasis-color",
        "text-emphasis-position",
        "text-emphasis-style",
        "text-indent",
        "text-justify",
        "text-orientation",
        "text-overflow",
        "text-rendering",
        "text-shadow",
        "text-size-adjust",
        "text-transform",
        "text-underline-offset",
        "text-underline-position",
        "text-wrap",
        "text-wrap-mode",
        "text-wrap-style",
        "timeline-scope",
        "top",
        "touch-action",
        "transform",
        "transform-box",
        "transform-origin",
        "transform-style",
        "transition",
        "transition-behavior",
        "transition-delay",
        "transition-duration",
        "transition-property",
        "transition-timing-function",
        "translate",
        "unicode-bidi",
        "unicode-range",
        "user-modify",
        "user-select",
        "vector-effect",
        "vertical-align",
        "view-timeline",
        "view-timeline-axis",
        "view-timeline-inset",
        "view-timeline-name",
        "view-transition-class",
        "view-transition-group",
        "view-transition-name",
        "view-transition-scope",
        "visibility",
        "voice-balance",
        "voice-duration",
        "voice-family",
        "voice-pitch",
        "voice-range",
        "voice-rate",
        "voice-stress",
        "voice-volume",
        "white-space",
        "white-space-collapse",
        "widows",
        "width",
        "will-change",
        "word-break",
        "word-spacing",
        "word-wrap",
        "writing-mode",
        "x",
        "y",
        "z-index",
        "zoom"
      ].sort().reverse();
      var COUNTER_STYLE_DESCRIPTORS = [
        "additive-symbols",
        "fallback",
        "negative",
        "pad",
        "prefix",
        "range",
        "speak-as",
        "suffix",
        "symbols",
        "system"
      ];
      var COUNTER_STYLE_AT_RULE = (hljs, modes, { lineComments = false } = {}) => {
        const regex = hljs.regex;
        const comments = lineComments ? [hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE] : [hljs.C_BLOCK_COMMENT_MODE];
        const trivia = /(?:[\t\n\f\r ]|\/\*(?:[^*]|\*(?!\/))*\*\/)/;
        const ident = SELECTOR_IDENT_RE("[a-zA-Z_\\u0080-\\uffff-]", "[a-zA-Z0-9_\\u0080-\\uffff-]");
        const values = [
          ...comments,
          hljs.QUOTE_STRING_MODE,
          hljs.APOS_STRING_MODE,
          modes.CSS_NUMBER_MODE,
          modes.FUNCTION_DISPATCH
        ];
        const parameters = {
          begin: /\(/,
          end: /\)/,
          contains: [...values, "self"]
        };
        return {
          begin: regex.concat(
            /@counter-style/,
            regex.lookahead(regex.concat(trivia, "+", ident, trivia, "*", /\{/))
          ),
          beginScope: "keyword",
          end: /\}/,
          contains: [
            ...comments,
            {
              begin: [
                /(?:^|[\s;{])/,
                regex.either(...COUNTER_STYLE_DESCRIPTORS),
                regex.lookahead(regex.concat(trivia, "*", /:/))
              ],
              beginScope: { 2: "attribute" },
              end: /(?=[;}])/,
              contains: [...values, parameters]
            }
          ]
        };
      };
      var PSEUDO_SELECTORS = PSEUDO_CLASSES.concat(PSEUDO_ELEMENTS).sort().reverse();
      function css(hljs) {
        const regex = hljs.regex;
        const modes = MODES(hljs);
        const VENDOR_PREFIX = { begin: /-(webkit|moz|ms|o)-(?=[a-z])/ };
        const AT_MODIFIERS = "and or not only";
        const AT_PROPERTY_RE = /@-?\w[\w]*(-\w+)*/;
        const IDENT_RE = SELECTOR_IDENT_RE("[a-zA-Z-]", "[a-zA-Z0-9_-]");
        const STRINGS = [
          hljs.APOS_STRING_MODE,
          hljs.QUOTE_STRING_MODE
        ];
        return {
          name: "CSS",
          case_insensitive: true,
          illegal: /[=|'\$]/,
          keywords: { keyframePosition: "from to" },
          classNameAliases: {
            // for visual continuity with `tag {}` and because we
            // don't have a great class for this?
            keyframePosition: "selector-tag"
          },
          contains: [
            modes.BLOCK_COMMENT,
            COUNTER_STYLE_AT_RULE(hljs, modes),
            VENDOR_PREFIX,
            // to recognize keyframe 40% etc which are outside the scope of our
            // attribute value mode
            modes.CSS_NUMBER_MODE,
            {
              className: "selector-id",
              begin: "#" + SELECTOR_IDENT_RE("[A-Za-z0-9_-]", "[A-Za-z0-9_-]"),
              relevance: 0
            },
            {
              className: "selector-class",
              begin: "\\." + IDENT_RE,
              relevance: 0
            },
            modes.ATTRIBUTE_SELECTOR_MODE,
            {
              className: "selector-pseudo",
              variants: [
                { begin: ":(" + PSEUDO_CLASSES.join("|") + ")" },
                { begin: ":(:)?(" + PSEUDO_ELEMENTS.join("|") + ")" }
              ]
            },
            // we may actually need this (12/2020)
            // { // pseudo-selector params
            //   begin: /\(/,
            //   end: /\)/,
            //   contains: [ hljs.CSS_NUMBER_MODE ]
            // },
            modes.CSS_VARIABLE,
            {
              className: "attribute",
              begin: "\\b(" + ATTRIBUTES.join("|") + ")\\b"
            },
            // attribute values
            {
              begin: /:/,
              end: /[;}{]/,
              contains: [
                modes.BLOCK_COMMENT,
                modes.HEXCOLOR,
                modes.IMPORTANT,
                modes.CSS_NUMBER_MODE,
                modes.UNICODE_RANGE,
                ...STRINGS,
                // Swallow URL tokens before illegal `=`, `'`, or `$` can see them.
                modes.URL_FUNCTION,
                modes.FUNCTION_DISPATCH,
                // after functions, so `var`/`calc` stay built_in; see CSS_IDENTIFIER
                modes.CSS_IDENTIFIER
              ]
            },
            SCOPE_AT_RULE(hljs, modes),
            {
              begin: regex.lookahead(/@/),
              end: "[{;]",
              illegal: /:/,
              // break on Less variables @var: ...
              contains: [
                {
                  className: "keyword",
                  begin: AT_PROPERTY_RE
                },
                {
                  // Prelude starts at whitespace, `(`, or a comment — not `:`, so
                  // `@supports:` still hits illegal and stays a Less variable.
                  begin: /(?=[\s(/])/,
                  endsWithParent: true,
                  excludeEnd: true,
                  keywords: {
                    $pattern: /[a-z-]+/,
                    keyword: AT_MODIFIERS,
                    attribute: MEDIA_FEATURES.join(" ")
                  },
                  contains: [
                    modes.BLOCK_COMMENT,
                    {
                      match: /\bselector(?=\()/,
                      scope: "built_in"
                    },
                    {
                      begin: /[a-z-]+(?=:)/,
                      className: "attribute"
                    },
                    ...STRINGS,
                    modes.CSS_NUMBER_MODE
                  ]
                }
              ]
            },
            {
              className: "selector-tag",
              begin: "\\b(" + TAGS.join("|") + ")\\b"
            }
          ]
        };
      }
      module.exports = css;
    }
  });

  // node_modules/highlight.js/lib/languages/markdown.js
  var require_markdown = __commonJS({
    "node_modules/highlight.js/lib/languages/markdown.js"(exports, module) {
      function markdown(hljs) {
        const INLINE_HTML = {
          begin: /<\/?[A-Za-z_]/,
          end: ">",
          subLanguage: "xml",
          relevance: 0
        };
        const HORIZONTAL_RULE = { match: /^ {0,3}([-*_])[ \t]*(?:\1[ \t]*){2,}$/ };
        const CODE = {
          className: "code",
          variants: [
            // TODO: fix to allow these to work with sublanguage also
            // Per CommonMark §4.5, a closing fence must be at least as long (>=) as
            // the opening fence; shorter fences inside are content, longer ones close it.
            {
              begin: /(`{3,})(?=[^`])/,
              end: /(`{3,})[ ]*/,
              "on:begin": (m, resp) => {
                resp.data._beginLen = m[1].length;
              },
              "on:end": (m, resp) => {
                if (m[1].length < resp.data._beginLen) resp.ignoreMatch();
              }
            },
            {
              begin: /(~{3,})(?=[^~])/,
              end: /(~{3,})[ ]*/,
              "on:begin": (m, resp) => {
                resp.data._beginLen = m[1].length;
              },
              "on:end": (m, resp) => {
                if (m[1].length < resp.data._beginLen) resp.ignoreMatch();
              }
            },
            // needed to allow markdown as a sublanguage to work
            {
              begin: "```",
              end: "```+[ ]*$"
            },
            {
              begin: "~~~",
              end: "~~~+[ ]*$"
            },
            { begin: "`.+?`" },
            {
              begin: "(?=^( {4}|\\t))",
              // use contains to gobble up multiple lines to allow the block to be whatever size
              // but only have a single open/close tag vs one per line
              contains: [
                {
                  begin: "^( {4}|\\t)",
                  end: "(\\n)$"
                }
              ],
              relevance: 0
            }
          ]
        };
        const LIST = {
          className: "bullet",
          begin: "^[ 	]*([*+-]|(\\d+\\.))(?=\\s+)",
          end: "\\s+",
          excludeEnd: true
        };
        const LINK_REFERENCE = {
          begin: /^\[[^\n]+\]:/,
          returnBegin: true,
          contains: [
            {
              className: "symbol",
              begin: /\[/,
              end: /\]/,
              excludeBegin: true,
              excludeEnd: true
            },
            {
              className: "link",
              begin: /:\s*/,
              end: /$/,
              excludeBegin: true
            }
          ]
        };
        const scheme = /(?:(?:data|javascript|mailto):|[A-Za-z][A-Za-z0-9+.-]*:\/\/)/y;
        function scanLinks(text, start) {
          const last = {
            reference: -1,
            absolute: -1,
            relative: -1,
            any: -1
          };
          const pending = Object.assign({}, last);
          let end = start;
          for (; end < text.length && !/[\n\r\u2028\u2029]/.test(text[end]); end++) {
            if (text[end] === "]") {
              last.reference = pending.reference;
              if (text[end + 1] === "[") pending.reference = end;
              if (text[end + 1] !== "(") continue;
              pending.any = end;
              scheme.lastIndex = end + 2;
              if (scheme.test(text)) pending.absolute = end;
              if (/[./?&#]/.test(text[end + 2])) pending.relative = end;
            } else if (text[end] === ")") {
              last.any = pending.any;
              last.absolute = pending.absolute;
              last.relative = pending.relative;
            }
          }
          return {
            start,
            end,
            last
          };
        }
        const linkData = {};
        function linkVariant(kind, relevance) {
          return {
            data: linkData,
            begin: /\[/,
            relevance,
            "on:begin": (match, response) => {
              const { index } = match;
              const { data } = response;
              if (data.input !== match.input || index < data.line.start || index >= data.line.end) {
                data.line = scanLinks(match.input, index);
                data.input = match.input;
              }
              const { last } = data.line;
              if (last[kind] < index + (kind === "any" ? 1 : 2)) response.ignoreMatch();
            }
          };
        }
        const PLAIN_BRACKET = {
          match: /\[/,
          relevance: 0
        };
        const LINK = {
          variants: [
            linkVariant("reference", 0),
            linkVariant("absolute", 2),
            linkVariant("relative", 1),
            linkVariant("any", 0)
          ],
          returnBegin: true,
          contains: [
            // empty strings for alt or link text
            { match: /\[(?=\])/ },
            {
              className: "string",
              relevance: 0,
              begin: "\\[",
              end: "\\]",
              excludeBegin: true,
              returnEnd: true
            },
            {
              className: "link",
              relevance: 0,
              begin: "\\]\\(",
              end: "\\)",
              excludeBegin: true,
              excludeEnd: true
            },
            {
              className: "symbol",
              relevance: 0,
              begin: "\\]\\[",
              end: "\\]",
              excludeBegin: true,
              excludeEnd: true
            }
          ]
        };
        const BOLD = {
          className: "strong",
          contains: [],
          // defined later
          variants: [
            {
              begin: /_{2}(?!\s)/,
              end: /_{2}/
            },
            {
              begin: /\*{2}(?!\s)/,
              end: /\*{2}/
            }
          ]
        };
        const ITALIC = {
          className: "emphasis",
          contains: [],
          // defined later
          variants: [
            {
              begin: /\*(?![*\s])/,
              end: /\*/
            },
            {
              begin: /_(?![_\s])/,
              end: /_/,
              relevance: 0
            }
          ]
        };
        const BOLD_WITHOUT_ITALIC = hljs.inherit(BOLD, { contains: [] });
        const ITALIC_WITHOUT_BOLD = hljs.inherit(ITALIC, { contains: [] });
        BOLD.contains.push(ITALIC_WITHOUT_BOLD);
        ITALIC.contains.push(BOLD_WITHOUT_ITALIC);
        let CONTAINABLE = [
          INLINE_HTML,
          LINK,
          PLAIN_BRACKET
        ];
        [
          BOLD,
          ITALIC,
          BOLD_WITHOUT_ITALIC,
          ITALIC_WITHOUT_BOLD
        ].forEach((m) => {
          m.contains = m.contains.concat(CONTAINABLE);
        });
        CONTAINABLE = CONTAINABLE.concat(BOLD, ITALIC);
        const HEADER = {
          className: "section",
          variants: [
            {
              begin: "^#{1,6}",
              end: "$",
              contains: CONTAINABLE
            },
            {
              begin: "(?=^.+?\\n[=-]{2,}$)",
              contains: [
                { begin: "^[=-]*$" },
                {
                  begin: "^",
                  end: "\\n",
                  contains: CONTAINABLE
                }
              ]
            }
          ]
        };
        const BLOCKQUOTE = {
          className: "quote",
          begin: "^>\\s+",
          contains: CONTAINABLE,
          end: "$"
        };
        const ENTITY = {
          // https://spec.commonmark.org/0.31.2/#entity-references
          scope: "literal",
          match: /&([a-zA-Z0-9]+|#[0-9]{1,7}|#[Xx][0-9a-fA-F]{1,6});/
        };
        return {
          name: "Markdown",
          aliases: [
            "md",
            "mkdown",
            "mkd"
          ],
          contains: [
            HEADER,
            INLINE_HTML,
            LIST,
            // must come before BOLD/ITALIC so that a `***` or `___` thematic break
            // isn't mistaken for the start of bold text
            HORIZONTAL_RULE,
            BOLD,
            ITALIC,
            BLOCKQUOTE,
            CODE,
            LINK,
            LINK_REFERENCE,
            PLAIN_BRACKET,
            ENTITY
          ]
        };
      }
      module.exports = markdown;
    }
  });

  // node_modules/highlight.js/lib/languages/diff.js
  var require_diff = __commonJS({
    "node_modules/highlight.js/lib/languages/diff.js"(exports, module) {
      function diff(hljs) {
        const regex = hljs.regex;
        return {
          name: "Diff",
          aliases: ["patch"],
          contains: [
            {
              className: "meta",
              relevance: 10,
              match: regex.either(
                /^@@ +-\d+,\d+ +\+\d+,\d+ +@@/,
                // @@ -1,2 +1,2 @@
                /^@@ +-\d+ +\+\d+,\d+ +@@/,
                // @@ -1 +1,2 @@
                /^@@ +-\d+,\d+ +\+\d+ +@@/,
                // @@ -1,2 +1 @@
                /^@@ +-\d+ +\+\d+ +@@/,
                // @@ -1 +1 @@
                /^\*\*\* +\d+,\d+ +\*\*\*\*$/,
                /^--- +\d+,\d+ +----$/
              )
            },
            {
              className: "comment",
              variants: [
                {
                  begin: regex.either(
                    /Index: /,
                    /^index/,
                    /={3,}/,
                    /^-{3}/,
                    /^\*{3} /,
                    /^\+{3}/,
                    /^diff --git/
                  ),
                  end: /$/
                },
                { match: /^\*{15}$/ }
              ]
            },
            {
              className: "addition",
              begin: /^\+/,
              end: /$/
            },
            {
              className: "deletion",
              begin: /^-/,
              end: /$/
            },
            {
              className: "addition",
              begin: /^!/,
              end: /$/
            }
          ]
        };
      }
      module.exports = diff;
    }
  });

  // node_modules/highlight.js/lib/languages/ruby.js
  var require_ruby = __commonJS({
    "node_modules/highlight.js/lib/languages/ruby.js"(exports, module) {
      function ruby(hljs) {
        const regex = hljs.regex;
        const RUBY_METHOD_RE = "([a-zA-Z_]\\w*[!?=]?|[-+~]@|<<|>>|=~|===?|<=>|[<>]=?|\\*\\*|[-/+%^&*~`|]|\\[\\]=?)";
        const CLASS_NAME_RE = regex.either(
          /\b([A-Z]+[a-z0-9]+)+/,
          // ends in caps
          /\b([A-Z]+[a-z0-9]+)+[A-Z]+/
        );
        const CLASS_NAME_WITH_NAMESPACE_RE = regex.concat(CLASS_NAME_RE, /(::\w+)*/);
        const PSEUDO_KWS = [
          "include",
          "extend",
          "prepend",
          "public",
          "private",
          "protected",
          "raise",
          "throw"
        ];
        const RUBY_KEYWORDS = {
          "variable.constant": [
            "__FILE__",
            "__LINE__",
            "__ENCODING__"
          ],
          "variable.language": [
            "self",
            "super"
          ],
          keyword: [
            "alias",
            "and",
            "begin",
            "BEGIN",
            "break",
            "case",
            "class",
            "defined",
            "do",
            "else",
            "elsif",
            "end",
            "END",
            "ensure",
            "for",
            "if",
            "in",
            "module",
            "next",
            "not",
            "or",
            "redo",
            "require",
            "rescue",
            "retry",
            "return",
            "then",
            "undef",
            "unless",
            "until",
            "when",
            "while",
            "yield",
            ...PSEUDO_KWS
          ],
          built_in: [
            "proc",
            "lambda",
            "attr_accessor",
            "attr_reader",
            "attr_writer",
            "define_method",
            "private_constant",
            "module_function"
          ],
          literal: [
            "true",
            "false",
            "nil"
          ]
        };
        const YARDOCTAG = {
          className: "doctag",
          begin: "@[A-Za-z]+"
        };
        const IRB_OBJECT = {
          begin: "#<",
          end: ">"
        };
        const COMMENT_MODES = [
          hljs.COMMENT(
            "#",
            "$",
            { contains: [YARDOCTAG] }
          ),
          hljs.COMMENT(
            "^=begin",
            "^=end",
            {
              contains: [YARDOCTAG],
              relevance: 10
            }
          ),
          hljs.COMMENT("^__END__", hljs.MATCH_NOTHING_RE)
        ];
        const SUBST = {
          className: "subst",
          begin: /#\{/,
          end: /\}/,
          keywords: RUBY_KEYWORDS
        };
        const STRING = {
          className: "string",
          contains: [
            hljs.BACKSLASH_ESCAPE,
            SUBST
          ],
          variants: [
            {
              begin: /'/,
              end: /'/
            },
            {
              begin: /"/,
              end: /"/
            },
            {
              begin: /`/,
              end: /`/
            },
            {
              begin: /%[qQwWx]?\(/,
              end: /\)/
            },
            {
              begin: /%[qQwWx]?\[/,
              end: /\]/
            },
            {
              begin: /%[qQwWx]?\{/,
              end: /\}/
            },
            {
              begin: /%[qQwWx]?</,
              end: />/
            },
            {
              begin: /%[qQwWx]?\//,
              end: /\//
            },
            {
              begin: /%[qQwWx]?%/,
              end: /%/
            },
            {
              begin: /%[qQwWx]?-/,
              end: /-/
            },
            {
              begin: /%[qQwWx]?\|/,
              end: /\|/
            },
            // in the following expressions, \B in the beginning suppresses recognition of ?-sequences
            // where ? is the last character of a preceding identifier, as in: `func?4`
            { begin: /\B\?(\\\d{1,3})/ },
            { begin: /\B\?(\\x[A-Fa-f0-9]{1,2})/ },
            { begin: /\B\?(\\u\{?[A-Fa-f0-9]{1,6}\}?)/ },
            { begin: /\B\?(\\M-\\C-|\\M-\\c|\\c\\M-|\\M-|\\C-\\M-)[\x20-\x7e]/ },
            { begin: /\B\?\\(c|C-)[\x20-\x7e]/ },
            { begin: /\B\?\\?\S/ },
            // heredocs
            {
              // this guard makes sure that we have an entire heredoc and not a false
              // positive (auto-detect, etc.)
              begin: regex.concat(
                /<<[-~]?'?/,
                regex.lookahead(/(\w+)(?=\W)[^\n]*\n(?:[^\n]*\n)*?\s*\1\b/)
              ),
              contains: [
                hljs.END_SAME_AS_BEGIN({
                  begin: /(\w+)/,
                  end: /(\w+)/,
                  contains: [
                    hljs.BACKSLASH_ESCAPE,
                    SUBST
                  ]
                })
              ]
            }
          ]
        };
        const decimal = "[1-9](_?[0-9])*|0";
        const digits = "[0-9](_?[0-9])*";
        const NUMBER = {
          className: "number",
          relevance: 0,
          variants: [
            // decimal integer/float, optionally exponential or rational, optionally imaginary
            { begin: `\\b(${decimal})(\\.(${digits}))?([eE][+-]?(${digits})|r)?i?\\b` },
            // explicit decimal/binary/octal/hexadecimal integer,
            // optionally rational and/or imaginary
            { begin: "\\b0[dD][0-9](_?[0-9])*r?i?\\b" },
            { begin: "\\b0[bB][0-1](_?[0-1])*r?i?\\b" },
            { begin: "\\b0[oO][0-7](_?[0-7])*r?i?\\b" },
            { begin: "\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*r?i?\\b" },
            // 0-prefixed implicit octal integer, optionally rational and/or imaginary
            { begin: "\\b0(_?[0-7])+r?i?\\b" }
          ]
        };
        const REGEXP_CONTAINS = [
          hljs.BACKSLASH_ESCAPE,
          SUBST,
          {
            begin: /\[/,
            end: /\]/,
            contains: [
              hljs.BACKSLASH_ESCAPE
            ]
          },
          {
            begin: /\{/,
            end: /\}/,
            contains: ["self", hljs.BACKSLASH_ESCAPE, SUBST]
          }
        ];
        const REGEXP = {
          scope: "regexp",
          contains: REGEXP_CONTAINS,
          illegal: /\n/,
          variants: [
            { begin: /%r\{/, end: /\}[a-z]*/ },
            { begin: /%r\(/, end: /\)[a-z]*/ },
            { begin: /%r!/, end: /![a-z]*/ },
            { begin: /%r\[/, end: /\][a-z]*/ }
          ]
        };
        const PARAMS = {
          variants: [
            {
              match: /\(\)/
            },
            {
              className: "params",
              begin: /\(/,
              end: /(?=\))/,
              excludeBegin: true,
              endsParent: true,
              keywords: RUBY_KEYWORDS
            }
          ]
        };
        const INCLUDE_EXTEND = {
          match: [
            /(include|extend)\s+/,
            CLASS_NAME_WITH_NAMESPACE_RE
          ],
          scope: {
            2: "title.class"
          },
          keywords: RUBY_KEYWORDS
        };
        const CLASS_DEFINITION = {
          variants: [
            {
              match: [
                /class\s+/,
                CLASS_NAME_WITH_NAMESPACE_RE,
                /\s+<\s+/,
                CLASS_NAME_WITH_NAMESPACE_RE
              ]
            },
            {
              match: [
                /\b(class|module)\s+/,
                CLASS_NAME_WITH_NAMESPACE_RE
              ]
            }
          ],
          scope: {
            2: "title.class",
            4: "title.class.inherited"
          },
          keywords: RUBY_KEYWORDS
        };
        const UPPER_CASE_CONSTANT = {
          relevance: 0,
          match: /\b[A-Z][A-Z_0-9]+\b/,
          className: "variable.constant"
        };
        const METHOD_DEFINITION = {
          match: [
            /def/,
            /\s+/,
            RUBY_METHOD_RE
          ],
          scope: {
            1: "keyword",
            3: "title.function"
          },
          contains: [
            PARAMS
          ]
        };
        const OBJECT_CREATION = {
          relevance: 0,
          match: [
            CLASS_NAME_WITH_NAMESPACE_RE,
            /\.new[. (]/
          ],
          scope: {
            1: "title.class"
          }
        };
        const CLASS_REFERENCE = {
          relevance: 0,
          match: CLASS_NAME_RE,
          scope: "title.class"
        };
        const RUBY_DEFAULT_CONTAINS = [
          STRING,
          CLASS_DEFINITION,
          INCLUDE_EXTEND,
          OBJECT_CREATION,
          UPPER_CASE_CONSTANT,
          CLASS_REFERENCE,
          METHOD_DEFINITION,
          REGEXP,
          {
            // swallow the scope resolution operator so `::` is not read as a symbol
            begin: "::"
          },
          {
            scope: "symbol",
            // `name:` is a symbol key, but `Name::method` is a scope resolution
            begin: regex.concat(hljs.UNDERSCORE_IDENT_RE, /(!|\?)?:(?!:)/),
            relevance: 0
          },
          {
            className: "symbol",
            begin: ":(?!\\s)",
            contains: [
              STRING,
              { begin: RUBY_METHOD_RE }
            ],
            relevance: 0
          },
          NUMBER,
          {
            // negative-look forward attempts to prevent false matches like:
            // @ident@ or $ident$ that might indicate this is not ruby at all
            className: "variable",
            begin: `(\\$\\W)|((\\$|@@?)(\\w+))(?=[^@$?])(?![A-Za-z])(?![@$?'])`
          },
          {
            className: "params",
            begin: /\|(?!=)/,
            end: /\|/,
            excludeBegin: true,
            excludeEnd: true,
            relevance: 0,
            // this could be a lot of things (in other languages) other than params
            keywords: RUBY_KEYWORDS
          },
          {
            // regexp container
            begin: "(" + hljs.RE_STARTERS_RE + "|unless)\\s*",
            keywords: "unless",
            contains: [
              {
                scope: "regexp",
                contains: REGEXP_CONTAINS,
                illegal: /\n/,
                variants: [
                  {
                    begin: "/",
                    end: "/[a-z]*"
                  }
                ]
              }
            ].concat(IRB_OBJECT, COMMENT_MODES),
            relevance: 0
          }
        ].concat(IRB_OBJECT, COMMENT_MODES);
        SUBST.contains = RUBY_DEFAULT_CONTAINS;
        PARAMS.contains = RUBY_DEFAULT_CONTAINS;
        const SIMPLE_PROMPT = "[>?]>";
        const DEFAULT_PROMPT = "[\\w#]+\\(\\w+\\):\\d+:\\d+[>*]";
        const RVM_PROMPT = "(\\w+-)?\\d+\\.\\d+\\.\\d+(p\\d+)?[^\\d][^>]+>";
        const IRB_DEFAULT = [
          {
            begin: /^[^\S\r\n\u2028\u2029]*=>/,
            starts: {
              end: "$",
              keywords: { literal: RUBY_KEYWORDS.literal },
              contains: RUBY_DEFAULT_CONTAINS
            }
          },
          {
            className: "meta.prompt",
            begin: "^(" + SIMPLE_PROMPT + "|" + DEFAULT_PROMPT + "|" + RVM_PROMPT + ")(?=[ ])",
            starts: {
              end: "$",
              keywords: RUBY_KEYWORDS,
              contains: RUBY_DEFAULT_CONTAINS
            }
          }
        ];
        COMMENT_MODES.unshift(IRB_OBJECT);
        return {
          name: "Ruby",
          aliases: [
            "rb",
            "gemspec",
            "podspec",
            "thor",
            "irb"
          ],
          keywords: RUBY_KEYWORDS,
          illegal: /\/\*/,
          contains: [hljs.SHEBANG({ binary: "ruby" })].concat(IRB_DEFAULT).concat(COMMENT_MODES).concat(RUBY_DEFAULT_CONTAINS)
        };
      }
      module.exports = ruby;
    }
  });

  // node_modules/highlight.js/lib/languages/go.js
  var require_go = __commonJS({
    "node_modules/highlight.js/lib/languages/go.js"(exports, module) {
      function go(hljs) {
        const regex = hljs.regex;
        const LITERALS = [
          "true",
          "false",
          "iota",
          "nil"
        ];
        const BUILT_INS = [
          "append",
          "cap",
          "clear",
          "close",
          "complex",
          "copy",
          "imag",
          "len",
          "make",
          "max",
          "min",
          "new",
          "panic",
          "print",
          "println",
          "real",
          "recover",
          "delete"
        ];
        const TYPES = [
          "any",
          "bool",
          "byte",
          "comparable",
          "complex64",
          "complex128",
          "error",
          "float32",
          "float64",
          "int8",
          "int16",
          "int32",
          "int64",
          "string",
          "uint8",
          "uint16",
          "uint32",
          "uint64",
          "int",
          "uint",
          "uintptr",
          "rune"
        ];
        const KWS = [
          "break",
          "case",
          "chan",
          "const",
          "continue",
          "default",
          "defer",
          "else",
          "fallthrough",
          "for",
          "func",
          "go",
          "goto",
          "if",
          "import",
          "interface",
          "map",
          "package",
          "range",
          "return",
          "select",
          "struct",
          "switch",
          "type",
          "var"
        ];
        const KEYWORDS = {
          keyword: KWS,
          type: TYPES,
          literal: LITERALS,
          built_in: BUILT_INS
        };
        const PARAMS = {
          scope: "params",
          begin: /\(/,
          end: /\)/,
          endsParent: true,
          keywords: KEYWORDS,
          illegal: /["']/
        };
        const RECEIVER = hljs.inherit(PARAMS, {
          begin: regex.concat(/\(/, regex.lookahead(/[^)]+\)\s*(?!func\b)[a-zA-Z_]\w*\s*\(/)),
          endsParent: false
        });
        return {
          name: "Go",
          aliases: ["golang"],
          keywords: KEYWORDS,
          illegal: "</",
          contains: [
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            {
              className: "string",
              variants: [
                hljs.QUOTE_STRING_MODE,
                hljs.APOS_STRING_MODE,
                {
                  begin: "`",
                  end: "`"
                }
              ]
            },
            {
              className: "number",
              variants: [
                {
                  match: /-?\b0[xX]\.[a-fA-F0-9](_?[a-fA-F0-9])*[pP][+-]?\d(_?\d)*i?/,
                  // hex without a present digit before . (making a digit afterwards required)
                  relevance: 0
                },
                {
                  match: /-?\b0[xX](_?[a-fA-F0-9])+((\.([a-fA-F0-9](_?[a-fA-F0-9])*)?)?[pP][+-]?\d(_?\d)*)?i?/,
                  // hex with a present digit before . (making a digit afterwards optional)
                  relevance: 0
                },
                {
                  match: /-?\b0[oO](_?[0-7])*i?/,
                  // leading 0o octal
                  relevance: 0
                },
                {
                  match: /-?\b0[bB](_?[01])*i?/,
                  // leading 0b binary
                  relevance: 0
                },
                {
                  match: /-?\.\d(_?\d)*([eE][+-]?\d(_?\d)*)?i?/,
                  // decimal without a present digit before . (making a digit afterwards required)
                  relevance: 0
                },
                {
                  match: /-?\b\d(_?\d)*(\.(\d(_?\d)*)?)?([eE][+-]?\d(_?\d)*)?i?/,
                  // decimal with a present digit before . (making a digit afterwards optional)
                  relevance: 0
                }
              ]
            },
            {
              begin: /:=/
              // relevance booster
            },
            {
              className: "function",
              beginKeywords: "func",
              end: "\\s*(\\{|$)",
              excludeEnd: true,
              contains: [
                RECEIVER,
                hljs.TITLE_MODE,
                PARAMS
              ]
            }
          ]
        };
      }
      module.exports = go;
    }
  });

  // node_modules/highlight.js/lib/languages/graphql.js
  var require_graphql = __commonJS({
    "node_modules/highlight.js/lib/languages/graphql.js"(exports, module) {
      function graphql(hljs) {
        const regex = hljs.regex;
        const GQL_NAME = /[_A-Za-z][_0-9A-Za-z]*/;
        return {
          name: "GraphQL",
          aliases: ["gql"],
          case_insensitive: true,
          disableAutodetect: false,
          keywords: {
            keyword: [
              "query",
              "mutation",
              "subscription",
              "type",
              "input",
              "schema",
              "directive",
              "interface",
              "union",
              "scalar",
              "fragment",
              "enum",
              "on"
            ],
            literal: [
              "true",
              "false",
              "null"
            ]
          },
          contains: [
            hljs.HASH_COMMENT_MODE,
            hljs.QUOTE_STRING_MODE,
            hljs.NUMBER_MODE,
            {
              scope: "punctuation",
              match: /[.]{3}/,
              relevance: 0
            },
            {
              scope: "punctuation",
              begin: /[\!\(\)\:\=\[\]\{\|\}]{1}/,
              relevance: 0
            },
            {
              scope: "variable",
              begin: /\$/,
              end: /\W/,
              excludeEnd: true,
              relevance: 0
            },
            {
              scope: "meta",
              match: /@\w+/,
              excludeEnd: true
            },
            {
              scope: "symbol",
              begin: regex.concat(GQL_NAME, regex.lookahead(/\s*:/)),
              relevance: 0
            }
          ],
          illegal: [
            /[;<']/,
            /BEGIN/
          ]
        };
      }
      module.exports = graphql;
    }
  });

  // node_modules/highlight.js/lib/languages/ini.js
  var require_ini = __commonJS({
    "node_modules/highlight.js/lib/languages/ini.js"(exports, module) {
      function ini(hljs) {
        const regex = hljs.regex;
        function VALUE_BOUNDARY_CALLBACK(matchdata, response) {
          if (matchdata.index > 0) {
            const charBeforeMatch = matchdata.input[matchdata.index - 1];
            if (/[\w.]/.test(charBeforeMatch)) {
              response.ignoreMatch();
              return;
            }
          }
          const nextTwo = matchdata.input.slice(matchdata.index + matchdata[0].length, matchdata.index + matchdata[0].length + 2);
          if (/^\.\d$/.test(nextTwo)) {
            response.ignoreMatch();
          }
        }
        const NUMBERS = {
          scope: "number",
          relevance: 0,
          variants: [
            { begin: /([+-]+)?[\d]+_[\d_]+/, "on:begin": VALUE_BOUNDARY_CALLBACK },
            { begin: hljs.NUMBER_RE, "on:begin": VALUE_BOUNDARY_CALLBACK }
          ]
        };
        const COMMENTS = hljs.COMMENT();
        COMMENTS.variants = [
          {
            begin: /;/,
            end: /$/
          },
          {
            begin: /#/,
            end: /$/
          }
        ];
        const VARIABLES = {
          className: "variable",
          variants: [
            { begin: /\$[\w\d"][\w\d_]*/ },
            { begin: /\$\{(.*?)\}/ }
          ]
        };
        const LITERALS = {
          className: "literal",
          begin: /\bon|off|true|false|yes|no\b/
        };
        const STRINGS = {
          className: "string",
          contains: [hljs.BACKSLASH_ESCAPE],
          variants: [
            {
              begin: "'''",
              end: "'''",
              relevance: 10
            },
            {
              begin: '"""',
              end: '"""',
              relevance: 10
            },
            {
              begin: '"',
              end: '"'
            },
            {
              begin: "'",
              end: "'"
            }
          ]
        };
        const ARRAY = {
          begin: /\[/,
          end: /\]/,
          contains: [
            COMMENTS,
            LITERALS,
            VARIABLES,
            STRINGS,
            NUMBERS,
            "self"
          ],
          relevance: 0
        };
        const BARE_KEY = /[A-Za-z0-9_-]+/;
        const QUOTED_KEY_DOUBLE_QUOTE = /"(\\"|[^"])*"/;
        const QUOTED_KEY_SINGLE_QUOTE = /'[^']*'/;
        const ANY_KEY = regex.either(
          BARE_KEY,
          QUOTED_KEY_DOUBLE_QUOTE,
          QUOTED_KEY_SINGLE_QUOTE
        );
        const DOTTED_KEY = regex.concat(
          ANY_KEY,
          "(\\s*\\.\\s*",
          ANY_KEY,
          ")*",
          regex.lookahead(/\s*=\s*[^#\s]/)
        );
        return {
          name: "TOML, also INI",
          aliases: ["toml"],
          case_insensitive: true,
          illegal: /\S/,
          contains: [
            COMMENTS,
            {
              className: "section",
              begin: /\[+/,
              end: /\]+/
            },
            {
              begin: DOTTED_KEY,
              className: "attr",
              starts: {
                end: /$/,
                contains: [
                  COMMENTS,
                  ARRAY,
                  LITERALS,
                  VARIABLES,
                  STRINGS,
                  NUMBERS
                ]
              }
            }
          ]
        };
      }
      module.exports = ini;
    }
  });

  // node_modules/highlight.js/lib/languages/java.js
  var require_java = __commonJS({
    "node_modules/highlight.js/lib/languages/java.js"(exports, module) {
      var decimalDigits = "[0-9](_*[0-9])*";
      var frac = `\\.(${decimalDigits})`;
      var hexDigits = "[0-9a-fA-F](_*[0-9a-fA-F])*";
      var NUMERIC = {
        className: "number",
        variants: [
          // DecimalFloatingPointLiteral
          // including ExponentPart
          { begin: `(\\b(${decimalDigits})((${frac})|\\.)?|(${frac}))[eE][+-]?(${decimalDigits})[fFdD]?\\b` },
          // excluding ExponentPart
          { begin: `\\b(${decimalDigits})((${frac})[fFdD]?\\b|\\.([fFdD]\\b)?)` },
          { begin: `(${frac})[fFdD]?\\b` },
          { begin: `\\b(${decimalDigits})[fFdD]\\b` },
          // HexadecimalFloatingPointLiteral
          { begin: `\\b0[xX]((${hexDigits})\\.?|(${hexDigits})?\\.(${hexDigits}))[pP][+-]?(${decimalDigits})[fFdD]?\\b` },
          // DecimalIntegerLiteral
          { begin: "\\b(0|[1-9](_*[0-9])*)[lL]?\\b" },
          // HexIntegerLiteral
          { begin: `\\b0[xX](${hexDigits})[lL]?\\b` },
          // OctalIntegerLiteral
          { begin: "\\b0(_*[0-7])*[lL]?\\b" },
          // BinaryIntegerLiteral
          { begin: "\\b0[bB][01](_*[01])*[lL]?\\b" }
        ],
        relevance: 0
      };
      function recurRegex(re, substitution, depth) {
        if (depth === -1) return "";
        return re.replace(substitution, (_) => {
          return recurRegex(re, substitution, depth - 1);
        });
      }
      function java(hljs) {
        const regex = hljs.regex;
        const JAVA_IDENT_RE = "[\xC0-\u02B8a-zA-Z_$][\xC0-\u02B8a-zA-Z_$0-9]*";
        const ARRAY_BRACKETS_OPTIONAL_RE = "(?:(?:\\s*\\[\\s*])+)?";
        const SIMPLE_TYPE_RE = JAVA_IDENT_RE + "(?:\\." + JAVA_IDENT_RE + ")*<@@@>" + ARRAY_BRACKETS_OPTIONAL_RE;
        const WILDCARD_TYPE_RE = "\\?(?:\\s+(?:extends|super)\\s+" + SIMPLE_TYPE_RE + ")?";
        const TYPE_ARG_RE = "(?:" + WILDCARD_TYPE_RE + "|" + SIMPLE_TYPE_RE + ")";
        const TYPE_ARGS_OPTIONAL_RE = recurRegex(
          "(?:\\s*<\\s*" + TYPE_ARG_RE + "(?:\\s*,\\s*" + TYPE_ARG_RE + ")*\\s*>)?",
          /<@@@>/g,
          2
        );
        const MAIN_KEYWORDS = [
          "synchronized",
          "abstract",
          "private",
          "var",
          "static",
          "if",
          "const ",
          "for",
          "while",
          "strictfp",
          "finally",
          "protected",
          "import",
          "native",
          "final",
          "void",
          "enum",
          "else",
          "break",
          "transient",
          "catch",
          "instanceof",
          "volatile",
          "case",
          "assert",
          "package",
          "default",
          "public",
          "try",
          "switch",
          "continue",
          "throws",
          "protected",
          "public",
          "private",
          "module",
          "requires",
          "exports",
          "do",
          "sealed",
          "yield",
          "permits",
          "goto",
          "when"
        ];
        const BUILT_INS = [
          "super",
          "this"
        ];
        const LITERALS = [
          "false",
          "true",
          "null"
        ];
        const TYPES = [
          "char",
          "boolean",
          "long",
          "float",
          "int",
          "byte",
          "short",
          "double"
        ];
        const KEYWORDS = {
          keyword: MAIN_KEYWORDS,
          literal: LITERALS,
          type: TYPES,
          built_in: BUILT_INS
        };
        const ANNOTATION = {
          className: "meta",
          begin: "@" + JAVA_IDENT_RE,
          contains: [
            {
              begin: /\(/,
              end: /\)/,
              contains: ["self"]
              // allow nested () inside our annotation
            }
          ]
        };
        const PARAMS = {
          className: "params",
          begin: /\(/,
          end: /\)/,
          keywords: KEYWORDS,
          relevance: 0,
          contains: [hljs.C_BLOCK_COMMENT_MODE],
          endsParent: true
        };
        return {
          name: "Java",
          aliases: ["jsp"],
          keywords: KEYWORDS,
          illegal: /<\/|#/,
          contains: [
            hljs.COMMENT(
              "/\\*\\*",
              "\\*/",
              {
                relevance: 0,
                contains: [
                  {
                    // eat up @'s in emails to prevent them to be recognized as doctags
                    begin: /\w+@/,
                    relevance: 0
                  },
                  {
                    className: "doctag",
                    begin: "@[A-Za-z]+"
                  }
                ]
              }
            ),
            // relevance boost
            {
              begin: /import java\.[a-z]+\./,
              keywords: "import",
              relevance: 2
            },
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            {
              begin: /"""/,
              end: /"""/,
              className: "string",
              contains: [hljs.BACKSLASH_ESCAPE]
            },
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE,
            {
              match: [
                /\b(?:class|interface|enum|extends|implements|new)/,
                /\s+/,
                JAVA_IDENT_RE
              ],
              className: {
                1: "keyword",
                3: "title.class"
              }
            },
            {
              // Exceptions for hyphenated keywords
              match: /non-sealed/,
              scope: "keyword"
            },
            {
              // Expression keywords prevent keyword-led expressions from being
              // recognized as variable or method declarations.
              beginKeywords: "new throw return else yield assert",
              relevance: 0
            },
            {
              begin: [
                JAVA_IDENT_RE,
                regex.concat(TYPE_ARGS_OPTIONAL_RE, ARRAY_BRACKETS_OPTIONAL_RE, /\s+/),
                JAVA_IDENT_RE,
                ARRAY_BRACKETS_OPTIONAL_RE,
                /\s*/,
                /=(?!=)/
              ],
              className: {
                1: "type",
                3: "variable",
                6: "operator"
              }
            },
            {
              begin: [
                /record/,
                /\s+/,
                JAVA_IDENT_RE
              ],
              className: {
                1: "keyword",
                3: "title.class"
              },
              contains: [
                PARAMS,
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            {
              begin: [
                JAVA_IDENT_RE,
                regex.concat(TYPE_ARGS_OPTIONAL_RE, ARRAY_BRACKETS_OPTIONAL_RE, /\s+/),
                JAVA_IDENT_RE,
                /\s*(?=\()/
              ],
              className: {
                1: "type",
                3: "title.function"
              },
              keywords: KEYWORDS,
              contains: [
                {
                  className: "params",
                  begin: /\(/,
                  end: /\)/,
                  keywords: KEYWORDS,
                  relevance: 0,
                  contains: [
                    ANNOTATION,
                    hljs.APOS_STRING_MODE,
                    hljs.QUOTE_STRING_MODE,
                    NUMERIC,
                    hljs.C_BLOCK_COMMENT_MODE
                  ]
                },
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            NUMERIC,
            ANNOTATION
          ]
        };
      }
      module.exports = java;
    }
  });

  // node_modules/highlight.js/lib/languages/javascript.js
  var require_javascript = __commonJS({
    "node_modules/highlight.js/lib/languages/javascript.js"(exports, module) {
      var IDENT_RE = "[A-Za-z$_][0-9A-Za-z$_]*";
      var KEYWORDS = [
        "as",
        // for exports
        "in",
        "of",
        "if",
        "for",
        "while",
        "finally",
        "var",
        "new",
        "function",
        "do",
        "return",
        "void",
        "else",
        "break",
        "catch",
        "instanceof",
        "with",
        "throw",
        "case",
        "default",
        "try",
        "switch",
        "continue",
        "typeof",
        "delete",
        "let",
        "yield",
        "const",
        "class",
        // JS handles these with a special rule
        // "get",
        // "set",
        "debugger",
        "async",
        "await",
        "static",
        "import",
        "from",
        "export",
        "extends",
        // It's reached stage 3, which is "recommended for implementation":
        "using"
      ];
      var LITERALS = [
        "true",
        "false",
        "null",
        "undefined",
        "NaN",
        "Infinity"
      ];
      var TYPES = [
        // Fundamental objects
        "Object",
        "Function",
        "Boolean",
        "Symbol",
        // numbers and dates
        "Math",
        "Date",
        "Number",
        "BigInt",
        // text
        "String",
        "RegExp",
        // Indexed collections
        "Array",
        "Float32Array",
        "Float64Array",
        "Int8Array",
        "Uint8Array",
        "Uint8ClampedArray",
        "Int16Array",
        "Int32Array",
        "Uint16Array",
        "Uint32Array",
        "BigInt64Array",
        "BigUint64Array",
        // Keyed collections
        "Set",
        "Map",
        "WeakSet",
        "WeakMap",
        // Structured data
        "ArrayBuffer",
        "SharedArrayBuffer",
        "Atomics",
        "DataView",
        "JSON",
        // Control abstraction objects
        "Promise",
        "Generator",
        "GeneratorFunction",
        "AsyncFunction",
        // Reflection
        "Reflect",
        "Proxy",
        // Internationalization
        "Intl",
        // WebAssembly
        "WebAssembly"
      ];
      var ERROR_TYPES = [
        "Error",
        "EvalError",
        "InternalError",
        "RangeError",
        "ReferenceError",
        "SyntaxError",
        "TypeError",
        "URIError"
      ];
      var BUILT_IN_GLOBALS = [
        "setInterval",
        "setTimeout",
        "clearInterval",
        "clearTimeout",
        "require",
        "exports",
        "eval",
        "isFinite",
        "isNaN",
        "parseFloat",
        "parseInt",
        "decodeURI",
        "decodeURIComponent",
        "encodeURI",
        "encodeURIComponent",
        "escape",
        "unescape"
      ];
      var BUILT_IN_VARIABLES = [
        "arguments",
        "this",
        "super",
        "console",
        "window",
        "document",
        "localStorage",
        "sessionStorage",
        "module",
        "self",
        "global"
        // Node.js
      ];
      var BUILT_INS = [].concat(
        BUILT_IN_GLOBALS,
        TYPES,
        ERROR_TYPES
      );
      function javascript(hljs) {
        const regex = hljs.regex;
        const hasClosingTag = (match, { after }) => {
          const tag = "</" + match[0].slice(1);
          const pos = match.input.indexOf(tag, after);
          return pos !== -1;
        };
        const IDENT_RE$1 = IDENT_RE;
        const FRAGMENT = {
          begin: "<>",
          end: "</>"
        };
        const XML_SELF_CLOSING = /<[A-Za-z0-9\\._:-]+\s*\/>/;
        const XML_TAG = {
          begin: /<[A-Za-z0-9\\._:-]+/,
          end: /\/[A-Za-z0-9\\._:-]+>|\/>/,
          /**
           * @param {RegExpMatchArray} match
           * @param {CallbackResponse} response
           */
          isTrulyOpeningTag: (match, response) => {
            const afterMatchIndex = match[0].length + match.index;
            const nextChar = match.input[afterMatchIndex];
            if (
              // HTML should not include another raw `<` inside a tag
              // nested type?
              // `<Array<Array<number>>`, etc.
              nextChar === "<" || // the , gives away that this is not HTML
              // `<T, A extends keyof T, V>`
              nextChar === "," || // the [ gives away that this is a type assertion, not HTML
              // `<string[]>`
              nextChar === "["
            ) {
              response.ignoreMatch();
              return;
            }
            if (nextChar === ">") {
              if (!hasClosingTag(match, { after: afterMatchIndex })) {
                response.ignoreMatch();
              }
            }
            let m;
            const afterMatch = match.input.substring(afterMatchIndex);
            if (m = afterMatch.match(/^\s*=/)) {
              response.ignoreMatch();
              return;
            }
            if (m = afterMatch.match(/^\s+extends\s+/)) {
              if (m.index === 0) {
                response.ignoreMatch();
                return;
              }
            }
          }
        };
        const KEYWORDS$1 = {
          $pattern: IDENT_RE,
          keyword: KEYWORDS,
          literal: LITERALS,
          built_in: BUILT_INS,
          "variable.language": BUILT_IN_VARIABLES
        };
        const decimalDigits = "[0-9](_?[0-9])*";
        const frac = `\\.(${decimalDigits})`;
        const decimalInteger = `0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*`;
        const NUMBER = {
          className: "number",
          variants: [
            // DecimalLiteral
            { begin: `(\\b(${decimalInteger})((${frac})|\\.)?|(${frac}))[eE][+-]?(${decimalDigits})\\b` },
            { begin: `\\b(${decimalInteger})\\b((${frac})\\b|\\.)?|(${frac})\\b` },
            // DecimalBigIntegerLiteral
            { begin: `\\b(0|[1-9](_?[0-9])*)n\\b` },
            // NonDecimalIntegerLiteral
            { begin: "\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b" },
            { begin: "\\b0[bB][0-1](_?[0-1])*n?\\b" },
            { begin: "\\b0[oO][0-7](_?[0-7])*n?\\b" },
            // LegacyOctalIntegerLiteral (does not include underscore separators)
            // https://tc39.es/ecma262/#sec-additional-syntax-numeric-literals
            { begin: "\\b0[0-7]+n?\\b" }
          ],
          relevance: 0
        };
        const SUBST = {
          className: "subst",
          begin: "\\$\\{",
          end: "\\}",
          keywords: KEYWORDS$1,
          contains: []
          // defined later
        };
        const HTML_TEMPLATE = {
          begin: ".?html`",
          end: "",
          starts: {
            end: "`",
            returnEnd: false,
            contains: [
              hljs.BACKSLASH_ESCAPE,
              SUBST
            ],
            subLanguage: "xml"
          }
        };
        const CSS_TEMPLATE = {
          begin: ".?css`",
          end: "",
          starts: {
            end: "`",
            returnEnd: false,
            contains: [
              hljs.BACKSLASH_ESCAPE,
              SUBST
            ],
            subLanguage: "css"
          }
        };
        const GRAPHQL_TEMPLATE = {
          begin: ".?gql`",
          end: "",
          starts: {
            end: "`",
            returnEnd: false,
            contains: [
              hljs.BACKSLASH_ESCAPE,
              SUBST
            ],
            subLanguage: "graphql"
          }
        };
        const TEMPLATE_STRING = {
          className: "string",
          begin: "`",
          end: "`",
          contains: [
            hljs.BACKSLASH_ESCAPE,
            SUBST
          ]
        };
        const JSDOC_COMMENT = hljs.COMMENT(
          /\/\*\*(?!\/)/,
          "\\*/",
          {
            relevance: 0,
            contains: [
              {
                begin: "(?=@[A-Za-z]+)",
                relevance: 0,
                contains: [
                  {
                    className: "doctag",
                    begin: "@[A-Za-z]+"
                  },
                  {
                    className: "type",
                    begin: "\\{",
                    end: "\\}",
                    excludeEnd: true,
                    excludeBegin: true,
                    relevance: 0
                  },
                  {
                    className: "variable",
                    begin: IDENT_RE$1 + "(?=\\s*(-)|$)",
                    endsParent: true,
                    relevance: 0
                  },
                  // eat spaces (not newlines) so we can find
                  // types or variables
                  {
                    begin: /(?=[^\n])\s/,
                    relevance: 0
                  }
                ]
              }
            ]
          }
        );
        const COMMENT = {
          className: "comment",
          variants: [
            JSDOC_COMMENT,
            hljs.C_BLOCK_COMMENT_MODE,
            hljs.C_LINE_COMMENT_MODE
          ]
        };
        const VALUE_START_RE = "(" + hljs.RE_STARTERS_RE + "|\\b(case|return|throw)\\b)\\s*";
        const SUBST_INTERNALS = [
          hljs.APOS_STRING_MODE,
          hljs.QUOTE_STRING_MODE,
          HTML_TEMPLATE,
          CSS_TEMPLATE,
          GRAPHQL_TEMPLATE,
          TEMPLATE_STRING,
          // Skip numbers when they are part of a variable name
          { match: /\$\d+/ },
          NUMBER
          // This is intentional:
          // See https://github.com/highlightjs/highlight.js/issues/3288
          // hljs.REGEXP_MODE
        ];
        SUBST.contains = SUBST_INTERNALS.concat({
          // we need to pair up {} inside our subst to prevent
          // it from ending too early by matching another }
          begin: /\{/,
          end: /\}/,
          keywords: KEYWORDS$1,
          contains: [
            "self",
            COMMENT,
            { match: /\+\+|--/, skip: true },
            // a slash after a postfix operator is division
            {
              // A regexp in value position can itself contain // or /*.
              begin: regex.concat(VALUE_START_RE, /(?=\/)/),
              end: /(?=\S)/,
              keywords: "return throw case",
              contains: [COMMENT, hljs.inherit(hljs.REGEXP_MODE, { endsParent: true })]
            }
          ].concat(SUBST_INTERNALS)
        });
        const SUBST_AND_COMMENTS = [].concat(COMMENT, SUBST.contains);
        const PARAMS_CONTAINS = SUBST_AND_COMMENTS.concat([
          // eat recursive parens in sub expressions
          {
            begin: /(\s*)\(/,
            end: /\)/,
            keywords: KEYWORDS$1,
            contains: ["self"].concat(SUBST_AND_COMMENTS)
          }
        ]);
        const PARAMS = {
          className: "params",
          // convert this to negative lookbehind in v12
          begin: /(\s*)\(/,
          // to match the parms with
          end: /\)/,
          excludeBegin: true,
          excludeEnd: true,
          keywords: KEYWORDS$1,
          contains: PARAMS_CONTAINS
        };
        const CLASS_OR_EXTENDS = {
          variants: [
            // class Car extends vehicle
            {
              match: [
                /class/,
                /\s+/,
                IDENT_RE$1,
                /\s+/,
                /extends/,
                /\s+/,
                regex.concat(IDENT_RE$1, "(", regex.concat(/\./, IDENT_RE$1), ")*")
              ],
              scope: {
                1: "keyword",
                3: "title.class",
                5: "keyword",
                7: "title.class.inherited"
              }
            },
            // class Car
            {
              match: [
                /class/,
                /\s+/,
                IDENT_RE$1
              ],
              scope: {
                1: "keyword",
                3: "title.class"
              }
            }
          ]
        };
        const CLASS_REFERENCE = {
          relevance: 0,
          match: regex.either(
            // Hard coded exceptions
            /\bJSON/,
            // Float32Array, OutT, Si18n
            /\b[A-Z][a-z]+([A-Z][a-z]*|\d[a-z]+|\d)*/,
            // CSSFactory, CSSFactoryT
            /\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,
            // FPs, FPsT
            /\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/
            // P
            // single letters are not highlighted
            // BLAH
            // this will be flagged as a UPPER_CASE_CONSTANT instead
          ),
          scope: "title.class",
          keywords: {
            _: [
              // se we still get relevance credit for JS library classes
              ...TYPES,
              ...ERROR_TYPES
            ]
          }
        };
        const USE_STRICT = {
          label: "use_strict",
          scope: "meta",
          relevance: 10,
          // whitespace on the directive's own line only, never across a line break (#4582)
          match: /^[^\S\r\n\u2028\u2029]*['"]use (strict|asm)['"]/
        };
        const FUNCTION_DEFINITION = {
          variants: [
            {
              match: [
                /function/,
                /\s+/,
                IDENT_RE$1,
                /(?=\s*\()/
              ]
            },
            // anonymous function
            {
              match: [
                /function/,
                /\s*(?=\()/
              ]
            }
          ],
          className: {
            1: "keyword",
            3: "title.function"
          },
          label: "func.def",
          contains: [PARAMS],
          illegal: /%/
        };
        const UPPER_CASE_CONSTANT = {
          relevance: 0,
          match: /\b[A-Z][A-Z_0-9]+\b/,
          className: "variable.constant"
        };
        function noneOf(list) {
          return regex.concat("(?!", list.join("|"), ")");
        }
        const FUNCTION_CALL = {
          match: regex.concat(
            /\b/,
            noneOf([
              ...BUILT_IN_GLOBALS,
              "super",
              "import",
              "await"
            ].map((x) => `${x}\\s*\\(`)),
            IDENT_RE$1,
            regex.lookahead(/\s*\(/)
          ),
          className: "title.function",
          relevance: 0
        };
        const PROPERTY_ACCESS = {
          begin: regex.concat(/\./, regex.lookahead(
            regex.concat(IDENT_RE$1, /(?![0-9A-Za-z$_(])/)
          )),
          end: IDENT_RE$1,
          excludeBegin: true,
          keywords: "prototype",
          className: "property",
          relevance: 0
        };
        const GETTER_OR_SETTER = {
          match: [
            /get|set/,
            /\s+/,
            IDENT_RE$1,
            /(?=\()/
          ],
          className: {
            1: "keyword",
            3: "title.function"
          },
          contains: [
            {
              // eat to avoid empty params
              begin: /\(\)/
            },
            PARAMS
          ]
        };
        const FUNC_LEAD_IN_RE = "(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|" + hljs.UNDERSCORE_IDENT_RE + ")\\s*=>";
        const FUNCTION_VARIABLE = {
          match: [
            /const|var|let/,
            /\s+/,
            IDENT_RE$1,
            /\s*/,
            /=\s*/,
            /(async\s*)?/,
            // async is optional
            regex.lookahead(FUNC_LEAD_IN_RE)
          ],
          keywords: "async",
          className: {
            1: "keyword",
            3: "title.function"
          },
          contains: [
            PARAMS
          ]
        };
        return {
          name: "JavaScript",
          aliases: ["js", "jsx", "mjs", "cjs"],
          keywords: KEYWORDS$1,
          // this will be extended by TypeScript
          exports: { PARAMS_CONTAINS, CLASS_REFERENCE, TEMPLATE_STRING },
          illegal: /#(?![$_A-Za-z])/,
          contains: [
            hljs.SHEBANG({
              label: "shebang",
              binary: "node",
              relevance: 5
            }),
            USE_STRICT,
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE,
            HTML_TEMPLATE,
            CSS_TEMPLATE,
            GRAPHQL_TEMPLATE,
            TEMPLATE_STRING,
            COMMENT,
            // Skip numbers when they are part of a variable name
            { match: /\$\d+/ },
            NUMBER,
            CLASS_REFERENCE,
            {
              scope: "attr",
              match: IDENT_RE$1 + regex.lookahead(":"),
              relevance: 0
            },
            FUNCTION_VARIABLE,
            {
              // "value" container
              begin: VALUE_START_RE,
              keywords: "return throw case",
              relevance: 0,
              contains: [
                COMMENT,
                hljs.REGEXP_MODE,
                {
                  className: "function",
                  // we have to count the parens to make sure we actually have the
                  // correct bounding ( ) before the =>.  There could be any number of
                  // sub-expressions inside also surrounded by parens.
                  begin: FUNC_LEAD_IN_RE,
                  returnBegin: true,
                  end: "\\s*=>",
                  contains: [
                    {
                      className: "params",
                      variants: [
                        {
                          begin: hljs.UNDERSCORE_IDENT_RE,
                          relevance: 0
                        },
                        {
                          className: null,
                          begin: /\(\s*\)/,
                          skip: true
                        },
                        {
                          begin: /(\s*)\(/,
                          end: /\)/,
                          excludeBegin: true,
                          excludeEnd: true,
                          keywords: KEYWORDS$1,
                          contains: PARAMS_CONTAINS
                        }
                      ]
                    }
                  ]
                },
                {
                  // could be a comma delimited list of params to a function call
                  begin: /,/,
                  relevance: 0
                },
                {
                  match: /\s+/,
                  relevance: 0
                },
                {
                  // JSX
                  variants: [
                    { begin: FRAGMENT.begin, end: FRAGMENT.end },
                    { match: XML_SELF_CLOSING },
                    {
                      begin: XML_TAG.begin,
                      // we carefully check the opening tag to see if it truly
                      // is a tag and not a false positive
                      "on:begin": XML_TAG.isTrulyOpeningTag,
                      end: XML_TAG.end
                    }
                  ],
                  subLanguage: "xml",
                  contains: [
                    {
                      begin: XML_TAG.begin,
                      end: XML_TAG.end,
                      skip: true,
                      contains: ["self"]
                    }
                  ]
                }
              ]
            },
            FUNCTION_DEFINITION,
            {
              // prevent this from getting swallowed up by function
              // since they appear "function like"
              beginKeywords: "while if switch catch for"
            },
            {
              // we have to count the parens to make sure we actually have the correct
              // bounding ( ).  There could be any number of sub-expressions inside
              // also surrounded by parens.
              begin: "\\b(?!function)" + hljs.UNDERSCORE_IDENT_RE + "\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{",
              // end parens
              returnBegin: true,
              label: "func.def",
              contains: [
                PARAMS,
                hljs.inherit(hljs.TITLE_MODE, { begin: IDENT_RE$1, className: "title.function" })
              ]
            },
            // catch ... so it won't trigger the property rule below
            {
              match: /\.\.\./,
              relevance: 0
            },
            PROPERTY_ACCESS,
            // hack: prevents detection of keywords in some circumstances
            // .keyword()
            // $keyword = x
            {
              match: "\\$" + IDENT_RE$1,
              relevance: 0
            },
            {
              match: [/\bconstructor(?=\s*\()/],
              className: { 1: "title.function" },
              contains: [PARAMS]
            },
            FUNCTION_CALL,
            UPPER_CASE_CONSTANT,
            CLASS_OR_EXTENDS,
            GETTER_OR_SETTER,
            {
              match: /\$[(.]/
              // relevance booster for a pattern common to JS libs: `$(something)` and `$.something`
            }
          ]
        };
      }
      module.exports = javascript;
    }
  });

  // node_modules/highlight.js/lib/languages/json.js
  var require_json = __commonJS({
    "node_modules/highlight.js/lib/languages/json.js"(exports, module) {
      var EXTENDED_NUMBER_RE = "([-+]?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)|NaN|[-+]?Infinity";
      var EXTENDED_NUMBER_MODE = {
        scope: "number",
        match: EXTENDED_NUMBER_RE,
        relevance: 0
      };
      function json(hljs) {
        const ATTRIBUTE = {
          className: "attr",
          begin: /(("(\\.|[^\\"\r\n])*")|('(\\.|[^\\'\r\n])*'))(?=\s*:)/,
          relevance: 1.01
        };
        const PUNCTUATION = {
          match: /[{}[\],:]/,
          className: "punctuation",
          relevance: 0
        };
        const LITERALS = [
          "true",
          "false",
          "null"
        ];
        const LITERALS_MODE = {
          scope: "literal",
          beginKeywords: LITERALS.join(" ")
        };
        return {
          name: "JSON",
          aliases: ["jsonc", "json5"],
          keywords: {
            literal: LITERALS
          },
          contains: [
            ATTRIBUTE,
            PUNCTUATION,
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE,
            LITERALS_MODE,
            EXTENDED_NUMBER_MODE,
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE
          ],
          illegal: "\\S"
        };
      }
      module.exports = json;
    }
  });

  // node_modules/highlight.js/lib/languages/kotlin.js
  var require_kotlin = __commonJS({
    "node_modules/highlight.js/lib/languages/kotlin.js"(exports, module) {
      function kotlin(hljs) {
        const KEYWORDS = {
          keyword: "abstract as val var vararg get set class object open private protected public noinline crossinline dynamic final enum if else do while for when throw try catch finally import package is in fun override companion reified inline lateinit init interface annotation data sealed internal infix operator out by constructor super tailrec where const inner suspend typealias external expect actual",
          built_in: "Byte Short Char Int Long Boolean Float Double Void Unit Nothing",
          literal: "true false null"
        };
        const KEYWORDS_WITH_LABEL = {
          className: "keyword",
          begin: /\b(break|continue|return|this)\b/,
          starts: { contains: [
            {
              className: "symbol",
              begin: /@\w+/
            }
          ] }
        };
        const LABEL = {
          className: "symbol",
          begin: hljs.UNDERSCORE_IDENT_RE + "@"
        };
        const SUBST = {
          className: "subst",
          begin: /\$\{/,
          end: /\}/,
          contains: [hljs.C_NUMBER_MODE]
        };
        const VARIABLE = {
          className: "variable",
          begin: "\\$" + hljs.UNDERSCORE_IDENT_RE
        };
        const STRING = {
          className: "string",
          variants: [
            {
              begin: '"""',
              end: '"""(?=[^"])',
              contains: [
                VARIABLE,
                SUBST
              ]
            },
            // Can't use built-in modes easily, as we want to use STRING in the meta
            // context as 'meta-string' and there's no syntax to remove explicitly set
            // classNames in built-in modes.
            {
              begin: "'",
              end: "'",
              illegal: /\n/,
              contains: [hljs.BACKSLASH_ESCAPE]
            },
            {
              begin: '"',
              end: '"',
              illegal: /\n/,
              contains: [
                hljs.BACKSLASH_ESCAPE,
                VARIABLE,
                SUBST
              ]
            }
          ]
        };
        SUBST.contains.push(STRING);
        const ANNOTATION_USE_SITE = {
          className: "meta",
          begin: "@(?:file|property|field|get|set|receiver|param|setparam|delegate)\\s*:(?:\\s*" + hljs.UNDERSCORE_IDENT_RE + ")?"
        };
        const ANNOTATION = {
          className: "meta",
          begin: "@" + hljs.UNDERSCORE_IDENT_RE,
          contains: [
            {
              begin: /\(/,
              end: /\)/,
              contains: [
                hljs.inherit(STRING, { className: "string" }),
                "self"
              ]
            }
          ]
        };
        const decimalDigits = "[0-9](_*[0-9])*";
        const fractional = `\\.(${decimalDigits})`;
        const KOTLIN_NUMBER_MODE = {
          scope: "number",
          variants: [
            // DecimalFloatingPointLiteral
            // including ExponentPart
            { match: `(\\b(${decimalDigits})((${fractional})|\\.)?|(${fractional}))[eE][+-]?(${decimalDigits})[fF]?\\b` },
            // excluding ExponentPart
            { match: `\\b(${decimalDigits})((${fractional})[fF]?\\b|\\.([fF]\\b)?)` },
            { match: `(${fractional})[fF]?\\b` },
            { match: `\\b(${decimalDigits})[fF]\\b` },
            // DecimalIntegerLiteral
            { match: /\b(0|[1-9](_*[0-9])*)[uU]?L?\b/ },
            // HexIntegerLiteral
            { match: /\b0[xX]([0-9a-fA-F](_*[0-9a-fA-F])*)[uU]?L?\b/ },
            // BinaryIntegerLiteral
            { match: /\b0[bB][01](_*[01])*[uU]?L?\b/ }
          ]
        };
        const KOTLIN_NESTED_COMMENT = hljs.COMMENT(
          "/\\*",
          "\\*/",
          { contains: [hljs.C_BLOCK_COMMENT_MODE] }
        );
        const KOTLIN_PAREN_TYPE = { variants: [
          {
            className: "type",
            begin: hljs.UNDERSCORE_IDENT_RE
          },
          {
            begin: /\(/,
            end: /\)/,
            contains: []
            // defined later
          }
        ] };
        const KOTLIN_PAREN_TYPE2 = KOTLIN_PAREN_TYPE;
        KOTLIN_PAREN_TYPE2.variants[1].contains = [KOTLIN_PAREN_TYPE];
        KOTLIN_PAREN_TYPE.variants[1].contains = [KOTLIN_PAREN_TYPE2];
        return {
          name: "Kotlin",
          aliases: [
            "kt",
            "kts",
            "ktm",
            "ktx"
          ],
          keywords: KEYWORDS,
          contains: [
            hljs.COMMENT(
              "/\\*\\*",
              "\\*/",
              {
                relevance: 0,
                contains: [
                  {
                    className: "doctag",
                    begin: "@[A-Za-z]+"
                  }
                ]
              }
            ),
            hljs.C_LINE_COMMENT_MODE,
            KOTLIN_NESTED_COMMENT,
            KEYWORDS_WITH_LABEL,
            LABEL,
            ANNOTATION_USE_SITE,
            ANNOTATION,
            {
              className: "function",
              beginKeywords: "fun",
              end: "[(]|$",
              returnBegin: true,
              excludeEnd: true,
              keywords: KEYWORDS,
              relevance: 5,
              contains: [
                {
                  begin: hljs.UNDERSCORE_IDENT_RE + "\\s*\\(",
                  returnBegin: true,
                  relevance: 0,
                  contains: [hljs.UNDERSCORE_TITLE_MODE]
                },
                {
                  className: "type",
                  begin: /</,
                  end: />/,
                  keywords: "reified",
                  relevance: 0
                },
                {
                  className: "params",
                  begin: /\(/,
                  end: /\)/,
                  endsParent: true,
                  keywords: KEYWORDS,
                  relevance: 0,
                  contains: [
                    {
                      begin: /:/,
                      end: /[=,\/]/,
                      endsWithParent: true,
                      contains: [
                        KOTLIN_PAREN_TYPE,
                        hljs.C_LINE_COMMENT_MODE,
                        KOTLIN_NESTED_COMMENT
                      ],
                      relevance: 0
                    },
                    hljs.C_LINE_COMMENT_MODE,
                    KOTLIN_NESTED_COMMENT,
                    ANNOTATION_USE_SITE,
                    ANNOTATION,
                    STRING,
                    hljs.C_NUMBER_MODE
                  ]
                },
                KOTLIN_NESTED_COMMENT
              ]
            },
            {
              begin: [
                /class|interface|trait/,
                /\s+/,
                hljs.UNDERSCORE_IDENT_RE
              ],
              beginScope: {
                3: "title.class"
              },
              keywords: "class interface trait",
              end: /[:\{(]|$/,
              excludeEnd: true,
              illegal: "extends implements",
              contains: [
                { beginKeywords: "public protected internal private constructor" },
                hljs.UNDERSCORE_TITLE_MODE,
                {
                  className: "type",
                  begin: /</,
                  end: />/,
                  excludeBegin: true,
                  excludeEnd: true,
                  relevance: 0
                },
                {
                  className: "type",
                  begin: /[,:]\s*/,
                  end: /[<\(,){\s]|$/,
                  excludeBegin: true,
                  returnEnd: true
                },
                ANNOTATION_USE_SITE,
                ANNOTATION
              ]
            },
            STRING,
            {
              className: "meta",
              begin: "^#!/usr/bin/env",
              end: "$",
              illegal: "\n"
            },
            KOTLIN_NUMBER_MODE
          ]
        };
      }
      module.exports = kotlin;
    }
  });

  // node_modules/highlight.js/lib/languages/less.js
  var require_less = __commonJS({
    "node_modules/highlight.js/lib/languages/less.js"(exports, module) {
      var ESCAPE_RE = "\\\\(?:[\\da-fA-F]{6}(?=[\\da-fA-F])|[\\da-fA-F]{1,6}(?![\\da-fA-F]) ?|[^\\da-fA-F\\r\\n])";
      var SELECTOR_IDENT_RE = (first, rest) => "(?:" + first + "|" + ESCAPE_RE + ")(?:" + rest + "|" + ESCAPE_RE + ")*";
      var CSS_LENGTH_UNITS = [
        "svmin",
        "svmax",
        "lvmin",
        "lvmax",
        "dvmin",
        "dvmax",
        "cqmin",
        "cqmax",
        "vmin",
        "vmax",
        "dpcm",
        "dppx",
        "grad",
        "turn",
        "svw",
        "svh",
        "svi",
        "svb",
        "lvw",
        "lvh",
        "lvi",
        "lvb",
        "dvw",
        "dvh",
        "dvi",
        "dvb",
        "cqw",
        "cqh",
        "cqi",
        "cqb",
        "rem",
        "dpi",
        "kHz",
        "deg",
        "rad",
        "em",
        "ex",
        "ch",
        "vw",
        "vh",
        "vi",
        "vb",
        "cm",
        "mm",
        "in",
        "pt",
        "pc",
        "px",
        "Hz",
        "ms",
        "%",
        "s"
      ];
      var MODES = (hljs) => {
        const regex = hljs.regex;
        return {
          IMPORTANT: {
            scope: "meta",
            begin: "!important"
          },
          BLOCK_COMMENT: hljs.C_BLOCK_COMMENT_MODE,
          HEXCOLOR: {
            scope: "number",
            begin: /#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/
          },
          UNICODE_RANGE: {
            scope: "number",
            begin: /\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/
          },
          FUNCTION_DISPATCH: {
            className: "built_in",
            begin: /[\w-]+(?=\()/
          },
          // url() and Less data-uri() take a quoted string or an unquoted URL token.
          // The name is scoped here so it is not eaten before FUNCTION_DISPATCH, and
          // the opening parenthesis is consumed but not scoped. Quoted arguments stay
          // real strings, including data-uri's two-string form. An unquoted token may
          // contain commas (data URLs). A comma does not start a token, so it stays
          // plain between data-uri's quoted arguments. The mode also ends at a newline
          // so a missing ')' cannot consume the next rule.
          URL_FUNCTION: {
            begin: [/\b(?:url|data-uri)\b/, /\(/],
            beginScope: { 1: "built_in" },
            end: /\)|\n/,
            // A missing ')' must not scan into the next rule for a later parenthesis.
            endsWithParent: true,
            contains: [
              hljs.APOS_STRING_MODE,
              hljs.QUOTE_STRING_MODE,
              {
                scope: "string",
                // Do not start on a brace; that belongs to the surrounding rule.
                begin: /[^)\s,'"{}]/,
                end: /(?=[)\s'"{}])/
              }
            ]
          },
          ATTRIBUTE_SELECTOR_MODE: {
            scope: "selector-attr",
            begin: /\[/,
            end: /\]/,
            illegal: "$",
            contains: [
              hljs.APOS_STRING_MODE,
              hljs.QUOTE_STRING_MODE
            ]
          },
          CSS_NUMBER_MODE: {
            scope: "number",
            begin: regex.concat(
              hljs.NUMBER_RE,
              regex.optional(regex.either(...CSS_LENGTH_UNITS))
            )
          },
          // Consume identifiers before CSS_NUMBER_MODE can split a digit after '-'.
          // preserve-3d / --gray-500 start at a letter; --3d starts at '--', before
          // the number rule can match the digit. Forward scan only: no lookbehind
          // (v11) and no callback. relevance 0 so idents do not affect autodetection.
          CSS_IDENTIFIER: {
            match: /[a-zA-Z_][a-zA-Z0-9_-]*|--[0-9][a-zA-Z0-9_-]*/,
            relevance: 0
          },
          CSS_VARIABLE: {
            // A dashed identifier can start with another hyphen or a digit after '--'.
            scope: "attr",
            match: /--[A-Za-z0-9_-]+/
          },
          // `from` / `to` keyframe selectors (scoped like CSS does it). Only a whole
          // word whose next token is `{`, `,`, end of line, or the start of a
          // comment. Comment rules already in the grammar consume the comment; do
          // not lex it here. Leave `to right`, `@for $i from 1 through 3`, and
          // `&-leave-to {}` alone.
          KEYFRAME_POSITION: {
            match: [
              /(?:^|[\s,{}])/,
              /(?:from|to)(?=\s*(?:\/\*|\/\/|[{,]|$))/
            ],
            scope: { 2: "selector-tag" }
          }
        };
      };
      var HTML_TAGS = [
        "a",
        "abbr",
        "address",
        "article",
        "aside",
        "audio",
        "b",
        "blockquote",
        "body",
        "button",
        "canvas",
        "caption",
        "cite",
        "code",
        "dd",
        "del",
        "details",
        "dfn",
        "div",
        "dl",
        "dt",
        "em",
        "fieldset",
        "figcaption",
        "figure",
        "footer",
        "form",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "header",
        "hgroup",
        "html",
        "i",
        "iframe",
        "img",
        "input",
        "ins",
        "kbd",
        "label",
        "legend",
        "li",
        "main",
        "mark",
        "menu",
        "nav",
        "object",
        "ol",
        "optgroup",
        "option",
        "p",
        "picture",
        "q",
        "quote",
        "samp",
        "section",
        "select",
        "source",
        "span",
        "strong",
        "summary",
        "sup",
        "table",
        "tbody",
        "td",
        "textarea",
        "tfoot",
        "th",
        "thead",
        "time",
        "tr",
        "ul",
        "var",
        "video"
      ];
      var SVG_TAGS = [
        "defs",
        "g",
        "marker",
        "mask",
        "pattern",
        "svg",
        "switch",
        "symbol",
        "feBlend",
        "feColorMatrix",
        "feComponentTransfer",
        "feComposite",
        "feConvolveMatrix",
        "feDiffuseLighting",
        "feDisplacementMap",
        "feFlood",
        "feGaussianBlur",
        "feImage",
        "feMerge",
        "feMorphology",
        "feOffset",
        "feSpecularLighting",
        "feTile",
        "feTurbulence",
        "linearGradient",
        "radialGradient",
        "stop",
        "circle",
        "ellipse",
        "image",
        "line",
        "path",
        "polygon",
        "polyline",
        "rect",
        "text",
        "use",
        "textPath",
        "tspan",
        "foreignObject",
        "clipPath"
      ];
      var FONT_FEATURE_AT_RULES = [
        "annotation",
        "character-variant",
        "font-feature-values",
        "ornaments",
        "styleset",
        "stylistic",
        "swash"
      ];
      var FONT_FEATURE_AT_RULE = (hljs, { lineBounded = false } = {}) => ({
        begin: hljs.regex.either(
          /@font-feature-values(?=["'])/,
          hljs.regex.concat(
            /@/,
            "(?:" + FONT_FEATURE_AT_RULES.join("|") + ")",
            /(?!\s*[:(])(?=[\s{]|\/\*|$)/
          )
        ),
        beginScope: "keyword",
        // Only Stylus uses the newline itself to end an indented header.
        end: lineBounded ? /(?=[{;}\r\n]|$)/ : /(?=[{;}])/,
        contains: [
          hljs.QUOTE_STRING_MODE,
          hljs.APOS_STRING_MODE,
          hljs.C_BLOCK_COMMENT_MODE,
          hljs.C_LINE_COMMENT_MODE
        ]
      });
      var TAGS = [
        ...HTML_TAGS,
        ...SVG_TAGS
      ];
      var SCOPE_AT_RULE = (hljs, modes, {
        lineComments = false,
        selectorInterpolation
      } = {}) => {
        const regex = hljs.regex;
        const comments = lineComments ? [hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE] : [hljs.C_BLOCK_COMMENT_MODE];
        const ident = SELECTOR_IDENT_RE("[a-zA-Z_-]", "[a-zA-Z0-9_-]");
        const id = SELECTOR_IDENT_RE("[a-zA-Z0-9_-]", "[a-zA-Z0-9_-]");
        const selectorGroup = {
          begin: /\(/,
          end: /\)/,
          contains: [
            ...comments,
            modes.ATTRIBUTE_SELECTOR_MODE,
            ...selectorInterpolation ? [selectorInterpolation] : [],
            { match: regex.concat(/\./, ident), scope: "selector-class" },
            { match: regex.concat(/#/, id), scope: "selector-id" },
            {
              match: regex.concat(/::?/, "(?:" + PSEUDO_SELECTORS.join("|") + ")", /(?![\w-])/),
              scope: "selector-pseudo"
            },
            "self"
          ]
        };
        return {
          // Less may use this name for a variable, a ruleset call, or a map lookup.
          begin: /@scope(?!\s*(?::|\[|\(\s*\)))(?=[\s({]|\/\*|$)/,
          beginScope: "keyword",
          end: /(?=[{};])/,
          keywords: { $pattern: /[a-z-]+/, keyword: "to" },
          contains: [...comments, selectorGroup]
        };
      };
      var MEDIA_FEATURES = [
        "any-hover",
        "any-pointer",
        "aspect-ratio",
        "color",
        "color-gamut",
        "color-index",
        "device-aspect-ratio",
        "device-height",
        "device-width",
        "display-mode",
        "dynamic-range",
        "forced-colors",
        "grid",
        "height",
        "hover",
        "inverted-colors",
        "monochrome",
        "orientation",
        "overflow-block",
        "overflow-inline",
        "pointer",
        "prefers-color-scheme",
        "prefers-contrast",
        "prefers-reduced-data",
        "prefers-reduced-motion",
        "prefers-reduced-transparency",
        "resolution",
        "scan",
        "scripting",
        "update",
        "video-dynamic-range",
        "width",
        // TODO: find a better solution?
        "min-width",
        "max-width",
        "min-height",
        "max-height"
      ].sort().reverse();
      var PSEUDO_CLASSES = [
        "active",
        "any-link",
        "blank",
        "checked",
        "current",
        "default",
        "defined",
        "dir",
        // dir()
        "disabled",
        "drop",
        "empty",
        "enabled",
        "first",
        "first-child",
        "first-of-type",
        "fullscreen",
        "future",
        "focus",
        "focus-visible",
        "focus-within",
        "has",
        // has()
        "host",
        // host or host()
        "host-context",
        // host-context()
        "hover",
        "indeterminate",
        "in-range",
        "invalid",
        "is",
        // is()
        "lang",
        // lang()
        "last-child",
        "last-of-type",
        "left",
        "link",
        "local-link",
        "not",
        // not()
        "nth-child",
        // nth-child()
        "nth-col",
        // nth-col()
        "nth-last-child",
        // nth-last-child()
        "nth-last-col",
        // nth-last-col()
        "nth-last-of-type",
        //nth-last-of-type()
        "nth-of-type",
        //nth-of-type()
        "only-child",
        "only-of-type",
        "optional",
        "out-of-range",
        "past",
        "placeholder-shown",
        "read-only",
        "read-write",
        "required",
        "right",
        "root",
        "scope",
        "target",
        "target-within",
        "user-invalid",
        "valid",
        "visited",
        "where"
        // where()
      ].sort().reverse();
      var DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS = [
        "checkmark",
        "details-content",
        "file-selector-button",
        "picker",
        "picker-icon"
      ];
      var PSEUDO_ELEMENTS = [
        ...DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS,
        "after",
        "backdrop",
        "before",
        "cue",
        "cue-region",
        "first-letter",
        "first-line",
        "grammar-error",
        "highlight",
        "marker",
        "part",
        "placeholder",
        "search-text",
        "selection",
        "slotted",
        "spelling-error",
        "target-text",
        "view-transition",
        "view-transition-group",
        "view-transition-group-children",
        "view-transition-image-pair",
        "view-transition-old",
        "view-transition-new"
      ].sort().reverse();
      var ATTRIBUTES = [
        "accent-color",
        "align-content",
        "align-items",
        "align-self",
        "alignment-baseline",
        "all",
        "anchor-name",
        "anchor-scope",
        "animation",
        "animation-composition",
        "animation-delay",
        "animation-direction",
        "animation-duration",
        "animation-fill-mode",
        "animation-iteration-count",
        "animation-name",
        "animation-play-state",
        "animation-range",
        "animation-range-end",
        "animation-range-start",
        "animation-timeline",
        "animation-timing-function",
        "appearance",
        "aspect-ratio",
        "backdrop-filter",
        "backface-visibility",
        "background",
        "background-attachment",
        "background-blend-mode",
        "background-clip",
        "background-color",
        "background-image",
        "background-origin",
        "background-position",
        "background-position-x",
        "background-position-y",
        "background-repeat",
        "background-size",
        "baseline-shift",
        "block-size",
        "border",
        "border-block",
        "border-block-color",
        "border-block-end",
        "border-block-end-color",
        "border-block-end-style",
        "border-block-end-width",
        "border-block-start",
        "border-block-start-color",
        "border-block-start-style",
        "border-block-start-width",
        "border-block-style",
        "border-block-width",
        "border-bottom",
        "border-bottom-color",
        "border-bottom-left-radius",
        "border-bottom-right-radius",
        "border-bottom-style",
        "border-bottom-width",
        "border-collapse",
        "border-color",
        "border-end-end-radius",
        "border-end-start-radius",
        "border-image",
        "border-image-outset",
        "border-image-repeat",
        "border-image-slice",
        "border-image-source",
        "border-image-width",
        "border-inline",
        "border-inline-color",
        "border-inline-end",
        "border-inline-end-color",
        "border-inline-end-style",
        "border-inline-end-width",
        "border-inline-start",
        "border-inline-start-color",
        "border-inline-start-style",
        "border-inline-start-width",
        "border-inline-style",
        "border-inline-width",
        "border-left",
        "border-left-color",
        "border-left-style",
        "border-left-width",
        "border-radius",
        "border-right",
        "border-right-color",
        "border-right-style",
        "border-right-width",
        "border-spacing",
        "border-start-end-radius",
        "border-start-start-radius",
        "border-style",
        "border-top",
        "border-top-color",
        "border-top-left-radius",
        "border-top-right-radius",
        "border-top-style",
        "border-top-width",
        "border-width",
        "bottom",
        "box-align",
        "box-decoration-break",
        "box-direction",
        "box-flex",
        "box-flex-group",
        "box-lines",
        "box-ordinal-group",
        "box-orient",
        "box-pack",
        "box-shadow",
        "box-sizing",
        "break-after",
        "break-before",
        "break-inside",
        "caption-side",
        "caret-color",
        "clear",
        "clip",
        "clip-path",
        "clip-rule",
        "color",
        "color-interpolation",
        "color-interpolation-filters",
        "color-profile",
        "color-rendering",
        "color-scheme",
        "column-count",
        "column-fill",
        "column-gap",
        "column-rule",
        "column-rule-color",
        "column-rule-style",
        "column-rule-width",
        "column-span",
        "column-width",
        "columns",
        "contain",
        "contain-intrinsic-block-size",
        "contain-intrinsic-height",
        "contain-intrinsic-inline-size",
        "contain-intrinsic-size",
        "contain-intrinsic-width",
        "container",
        "container-name",
        "container-type",
        "content",
        "content-visibility",
        "corner-bottom-left-shape",
        "corner-bottom-right-shape",
        "corner-shape",
        "corner-top-left-shape",
        "corner-top-right-shape",
        "counter-increment",
        "counter-reset",
        "counter-set",
        "cue",
        "cue-after",
        "cue-before",
        "cursor",
        "cx",
        "cy",
        "direction",
        "display",
        "dominant-baseline",
        "empty-cells",
        "enable-background",
        "field-sizing",
        "fill",
        "fill-opacity",
        "fill-rule",
        "filter",
        "flex",
        "flex-basis",
        "flex-direction",
        "flex-flow",
        "flex-grow",
        "flex-shrink",
        "flex-wrap",
        "float",
        "flood-color",
        "flood-opacity",
        "flow",
        "font",
        "font-display",
        "font-family",
        "font-feature-settings",
        "font-kerning",
        "font-language-override",
        "font-optical-sizing",
        "font-palette",
        "font-size",
        "font-size-adjust",
        "font-smooth",
        "font-smoothing",
        "font-stretch",
        "font-style",
        "font-synthesis",
        "font-synthesis-position",
        "font-synthesis-small-caps",
        "font-synthesis-style",
        "font-synthesis-weight",
        "font-variant",
        "font-variant-alternates",
        "font-variant-caps",
        "font-variant-east-asian",
        "font-variant-emoji",
        "font-variant-ligatures",
        "font-variant-numeric",
        "font-variant-position",
        "font-variation-settings",
        "font-weight",
        "forced-color-adjust",
        "gap",
        "glyph-orientation-horizontal",
        "glyph-orientation-vertical",
        "grid",
        "grid-area",
        "grid-auto-columns",
        "grid-auto-flow",
        "grid-auto-rows",
        "grid-column",
        "grid-column-end",
        "grid-column-start",
        "grid-gap",
        "grid-row",
        "grid-row-end",
        "grid-row-start",
        "grid-template",
        "grid-template-areas",
        "grid-template-columns",
        "grid-template-rows",
        "hanging-punctuation",
        "height",
        "hyphenate-character",
        "hyphenate-limit-chars",
        "hyphens",
        "icon",
        "image-orientation",
        "image-rendering",
        "image-resolution",
        "ime-mode",
        "initial-letter",
        "initial-letter-align",
        "inline-size",
        "inset",
        "inset-area",
        "inset-block",
        "inset-block-end",
        "inset-block-start",
        "inset-inline",
        "inset-inline-end",
        "inset-inline-start",
        "isolation",
        "justify-content",
        "justify-items",
        "justify-self",
        "kerning",
        "left",
        "letter-spacing",
        "lighting-color",
        "line-break",
        "line-height",
        "line-height-step",
        "list-style",
        "list-style-image",
        "list-style-position",
        "list-style-type",
        "margin",
        "margin-block",
        "margin-block-end",
        "margin-block-start",
        "margin-bottom",
        "margin-inline",
        "margin-inline-end",
        "margin-inline-start",
        "margin-left",
        "margin-right",
        "margin-top",
        "margin-trim",
        "marker",
        "marker-end",
        "marker-mid",
        "marker-start",
        "marks",
        "mask",
        "mask-border",
        "mask-border-mode",
        "mask-border-outset",
        "mask-border-repeat",
        "mask-border-slice",
        "mask-border-source",
        "mask-border-width",
        "mask-clip",
        "mask-composite",
        "mask-image",
        "mask-mode",
        "mask-origin",
        "mask-position",
        "mask-repeat",
        "mask-size",
        "mask-type",
        "masonry-auto-flow",
        "math-depth",
        "math-shift",
        "math-style",
        "max-block-size",
        "max-height",
        "max-inline-size",
        "max-width",
        "min-block-size",
        "min-height",
        "min-inline-size",
        "min-width",
        "mix-blend-mode",
        "nav-down",
        "nav-index",
        "nav-left",
        "nav-right",
        "nav-up",
        "none",
        "normal",
        "object-fit",
        "object-position",
        "offset",
        "offset-anchor",
        "offset-distance",
        "offset-path",
        "offset-position",
        "offset-rotate",
        "opacity",
        "order",
        "orphans",
        "outline",
        "outline-color",
        "outline-offset",
        "outline-style",
        "outline-width",
        "overflow",
        "overflow-anchor",
        "overflow-block",
        "overflow-clip-margin",
        "overflow-inline",
        "overflow-wrap",
        "overflow-x",
        "overflow-y",
        "overlay",
        "overscroll-behavior",
        "overscroll-behavior-block",
        "overscroll-behavior-inline",
        "overscroll-behavior-x",
        "overscroll-behavior-y",
        "padding",
        "padding-block",
        "padding-block-end",
        "padding-block-start",
        "padding-bottom",
        "padding-inline",
        "padding-inline-end",
        "padding-inline-start",
        "padding-left",
        "padding-right",
        "padding-top",
        "page",
        "page-break-after",
        "page-break-before",
        "page-break-inside",
        "paint-order",
        "pause",
        "pause-after",
        "pause-before",
        "perspective",
        "perspective-origin",
        "place-content",
        "place-items",
        "place-self",
        "pointer-events",
        "position",
        "position-anchor",
        "position-area",
        "position-try",
        "position-try-fallbacks",
        "position-try-order",
        "position-visibility",
        "print-color-adjust",
        "quotes",
        "r",
        "resize",
        "rest",
        "rest-after",
        "rest-before",
        "right",
        "rotate",
        "row-gap",
        "ruby-align",
        "ruby-position",
        "scale",
        "scroll-behavior",
        "scroll-margin",
        "scroll-margin-block",
        "scroll-margin-block-end",
        "scroll-margin-block-start",
        "scroll-margin-bottom",
        "scroll-margin-inline",
        "scroll-margin-inline-end",
        "scroll-margin-inline-start",
        "scroll-margin-left",
        "scroll-margin-right",
        "scroll-margin-top",
        "scroll-padding",
        "scroll-padding-block",
        "scroll-padding-block-end",
        "scroll-padding-block-start",
        "scroll-padding-bottom",
        "scroll-padding-inline",
        "scroll-padding-inline-end",
        "scroll-padding-inline-start",
        "scroll-padding-left",
        "scroll-padding-right",
        "scroll-padding-top",
        "scroll-snap-align",
        "scroll-snap-stop",
        "scroll-snap-type",
        "scroll-timeline",
        "scroll-timeline-axis",
        "scroll-timeline-name",
        "scrollbar-color",
        "scrollbar-gutter",
        "scrollbar-width",
        "shape-image-threshold",
        "shape-margin",
        "shape-outside",
        "shape-rendering",
        "speak",
        "speak-as",
        "src",
        // @font-face
        "stop-color",
        "stop-opacity",
        "stroke",
        "stroke-dasharray",
        "stroke-dashoffset",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-miterlimit",
        "stroke-opacity",
        "stroke-width",
        "tab-size",
        "table-layout",
        "text-align",
        "text-align-all",
        "text-align-last",
        "text-anchor",
        "text-combine-upright",
        "text-decoration",
        "text-decoration-color",
        "text-decoration-line",
        "text-decoration-skip",
        "text-decoration-skip-ink",
        "text-decoration-style",
        "text-decoration-thickness",
        "text-emphasis",
        "text-emphasis-color",
        "text-emphasis-position",
        "text-emphasis-style",
        "text-indent",
        "text-justify",
        "text-orientation",
        "text-overflow",
        "text-rendering",
        "text-shadow",
        "text-size-adjust",
        "text-transform",
        "text-underline-offset",
        "text-underline-position",
        "text-wrap",
        "text-wrap-mode",
        "text-wrap-style",
        "timeline-scope",
        "top",
        "touch-action",
        "transform",
        "transform-box",
        "transform-origin",
        "transform-style",
        "transition",
        "transition-behavior",
        "transition-delay",
        "transition-duration",
        "transition-property",
        "transition-timing-function",
        "translate",
        "unicode-bidi",
        "unicode-range",
        "user-modify",
        "user-select",
        "vector-effect",
        "vertical-align",
        "view-timeline",
        "view-timeline-axis",
        "view-timeline-inset",
        "view-timeline-name",
        "view-transition-class",
        "view-transition-group",
        "view-transition-name",
        "view-transition-scope",
        "visibility",
        "voice-balance",
        "voice-duration",
        "voice-family",
        "voice-pitch",
        "voice-range",
        "voice-rate",
        "voice-stress",
        "voice-volume",
        "white-space",
        "white-space-collapse",
        "widows",
        "width",
        "will-change",
        "word-break",
        "word-spacing",
        "word-wrap",
        "writing-mode",
        "x",
        "y",
        "z-index",
        "zoom"
      ].sort().reverse();
      var COUNTER_STYLE_DESCRIPTORS = [
        "additive-symbols",
        "fallback",
        "negative",
        "pad",
        "prefix",
        "range",
        "speak-as",
        "suffix",
        "symbols",
        "system"
      ];
      var COUNTER_STYLE_AT_RULE = (hljs, modes, { lineComments = false } = {}) => {
        const regex = hljs.regex;
        const comments = lineComments ? [hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE] : [hljs.C_BLOCK_COMMENT_MODE];
        const trivia = /(?:[\t\n\f\r ]|\/\*(?:[^*]|\*(?!\/))*\*\/)/;
        const ident = SELECTOR_IDENT_RE("[a-zA-Z_\\u0080-\\uffff-]", "[a-zA-Z0-9_\\u0080-\\uffff-]");
        const values = [
          ...comments,
          hljs.QUOTE_STRING_MODE,
          hljs.APOS_STRING_MODE,
          modes.CSS_NUMBER_MODE,
          modes.FUNCTION_DISPATCH
        ];
        const parameters = {
          begin: /\(/,
          end: /\)/,
          contains: [...values, "self"]
        };
        return {
          begin: regex.concat(
            /@counter-style/,
            regex.lookahead(regex.concat(trivia, "+", ident, trivia, "*", /\{/))
          ),
          beginScope: "keyword",
          end: /\}/,
          contains: [
            ...comments,
            {
              begin: [
                /(?:^|[\s;{])/,
                regex.either(...COUNTER_STYLE_DESCRIPTORS),
                regex.lookahead(regex.concat(trivia, "*", /:/))
              ],
              beginScope: { 2: "attribute" },
              end: /(?=[;}])/,
              contains: [...values, parameters]
            }
          ]
        };
      };
      var PSEUDO_SELECTORS = PSEUDO_CLASSES.concat(PSEUDO_ELEMENTS).sort().reverse();
      function less(hljs) {
        const modes = MODES(hljs);
        const PSEUDO_SELECTORS$1 = PSEUDO_SELECTORS;
        const AT_MODIFIERS = "and or not only";
        const IDENT_RE = "[\\w-]+";
        const INTERP_IDENT_RE = "(" + IDENT_RE + "|@\\{" + IDENT_RE + "\\})";
        const INTERP_SELECTOR_RE = "(" + SELECTOR_IDENT_RE("[\\w-]", "[\\w-]") + "|@\\{" + IDENT_RE + "\\})";
        const RULES = [];
        const VALUE_MODES = [];
        const STRING_MODE = function(c) {
          return {
            // Less strings are not multiline (also include '~' for more consistent coloring of "escaped" strings)
            className: "string",
            begin: "~?" + c + ".*?" + c
          };
        };
        const IDENT_MODE = function(name, begin, relevance) {
          return {
            className: name,
            begin,
            relevance
          };
        };
        const AT_KEYWORDS = {
          $pattern: /[a-z-]+/,
          keyword: AT_MODIFIERS,
          attribute: MEDIA_FEATURES.join(" ")
        };
        const PARENS_MODE = {
          // used only to properly balance nested parens inside mixin call, def. arg list
          begin: "\\(",
          end: "\\)",
          contains: VALUE_MODES,
          keywords: AT_KEYWORDS,
          relevance: 0
        };
        VALUE_MODES.push(
          hljs.C_LINE_COMMENT_MODE,
          hljs.C_BLOCK_COMMENT_MODE,
          STRING_MODE("'"),
          STRING_MODE('"'),
          modes.CSS_NUMBER_MODE,
          // fixme: it does not include dot for numbers like .5em :(
          modes.URL_FUNCTION,
          modes.UNICODE_RANGE,
          modes.HEXCOLOR,
          PARENS_MODE,
          IDENT_MODE("variable", "@@?" + IDENT_RE, 10),
          IDENT_MODE("variable", "@\\{" + IDENT_RE + "\\}"),
          IDENT_MODE("built_in", "~?`[^`]*?`"),
          // inline javascript (or whatever host language) *multiline* string
          {
            // @media features (it’s here to not duplicate things in AT_RULE_MODE with extra PARENS_MODE overriding):
            className: "attribute",
            begin: IDENT_RE + "\\s*:",
            end: ":",
            returnBegin: true,
            excludeEnd: true
          },
          modes.IMPORTANT,
          { beginKeywords: "and not" },
          modes.FUNCTION_DISPATCH
        );
        RULES.push({
          begin: /@property(?=\s+--)/,
          beginScope: "keyword",
          end: /\}/,
          contains: VALUE_MODES
        });
        const VALUE_WITH_RULESETS = VALUE_MODES.concat(modes.CSS_IDENTIFIER, {
          begin: /\{/,
          end: /\}/,
          contains: RULES
        });
        const MIXIN_GUARD_MODE = {
          beginKeywords: "when",
          endsWithParent: true,
          contains: [{ beginKeywords: "and not" }].concat(VALUE_MODES)
          // using this form to override VALUE’s 'function' match
        };
        RULES.push(SCOPE_AT_RULE(hljs, modes, {
          lineComments: true,
          selectorInterpolation: {
            match: "@\\{" + IDENT_RE + "\\}",
            scope: "variable"
          }
        }));
        const PROPERTY_VALUE_PARENS = {
          begin: /\(/,
          end: /\)/,
          keywords: AT_KEYWORDS,
          relevance: 0
        };
        const PROPERTY_VALUE_MODES = VALUE_MODES.map(
          (mode) => mode === PARENS_MODE ? PROPERTY_VALUE_PARENS : mode
        );
        PROPERTY_VALUE_MODES.push(modes.CSS_IDENTIFIER);
        PROPERTY_VALUE_PARENS.contains = PROPERTY_VALUE_MODES;
        RULES.push(COUNTER_STYLE_AT_RULE(hljs, modes, { lineComments: true }));
        const RULE_MODE = {
          begin: INTERP_IDENT_RE + "\\s*:",
          returnBegin: true,
          end: /[;}]/,
          contains: [
            { begin: /-(webkit|moz|ms|o)-/ },
            {
              scope: "attr",
              begin: hljs.regex.concat(modes.CSS_VARIABLE.match, /(?=\s*:)/),
              starts: {
                endsWithParent: true,
                contains: PROPERTY_VALUE_MODES
              }
            },
            modes.CSS_VARIABLE,
            {
              className: "attribute",
              begin: "\\b(" + ATTRIBUTES.join("|") + ")\\b",
              end: /(?=:)/,
              starts: {
                endsWithParent: true,
                illegal: "[<=$]",
                relevance: 0,
                contains: PROPERTY_VALUE_MODES
              }
            }
          ]
        };
        const AT_RULE_MODE = {
          className: "keyword",
          // Match @layer directives, excluding Less variable declarations
          // (@layer: ...) and detached ruleset calls (@layer()).
          begin: "@(import|media|charset|font-face|(-[a-z]+-)?keyframes|supports|document|namespace|page|viewport|host|layer(?!\\s*[:(])(?=[\\s;{]|/\\*|$))\\b",
          starts: {
            end: "[;{}]",
            keywords: AT_KEYWORDS,
            returnEnd: true,
            contains: VALUE_MODES,
            relevance: 0
          }
        };
        const VAR_RULE_MODE = {
          className: "variable",
          variants: [
            // using more strict pattern for higher relevance to increase chances of Less detection.
            // this is *the only* Less specific statement used in most of the sources, so...
            // (we’ll still often loose to the css-parser unless there's '//' comment,
            // simply because 1 variable just can't beat 99 properties :)
            {
              begin: "@" + IDENT_RE + "\\s*:",
              relevance: 15
            },
            { begin: "@" + IDENT_RE }
          ],
          starts: {
            end: "[;}]",
            returnEnd: true,
            contains: VALUE_WITH_RULESETS
          }
        };
        const SELECTOR_MODE = {
          // first parse unambiguous selectors (i.e. those not starting with tag)
          // then fall into the scary lookahead-discriminator variant.
          // this mode also handles mixin definitions and calls
          variants: [
            {
              begin: "[\\.#:&\\[>]",
              end: "[;{}]"
              // mixin calls end with ';'
            },
            {
              begin: INTERP_IDENT_RE,
              end: /\{/
            }
          ],
          returnBegin: true,
          returnEnd: true,
          illegal: `[<='$"]`,
          relevance: 0,
          contains: [
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            MIXIN_GUARD_MODE,
            IDENT_MODE("keyword", "all\\b"),
            IDENT_MODE("variable", "@\\{" + IDENT_RE + "\\}"),
            // otherwise it’s identified as tag
            {
              begin: "\\b(" + TAGS.join("|") + ")\\b",
              className: "selector-tag"
            },
            modes.CSS_NUMBER_MODE,
            IDENT_MODE("selector-tag", INTERP_IDENT_RE, 0),
            IDENT_MODE("selector-id", "#" + INTERP_SELECTOR_RE),
            IDENT_MODE("selector-class", "\\." + INTERP_SELECTOR_RE, 0),
            IDENT_MODE("selector-tag", "&", 0),
            modes.ATTRIBUTE_SELECTOR_MODE,
            {
              className: "selector-pseudo",
              begin: ":(" + PSEUDO_CLASSES.join("|") + ")"
            },
            {
              className: "selector-pseudo",
              begin: ":(:)?(" + PSEUDO_ELEMENTS.join("|") + ")"
            },
            {
              begin: /\(/,
              end: /\)/,
              relevance: 0,
              contains: VALUE_WITH_RULESETS
            },
            // argument list of parametric mixins
            { begin: "!important" },
            // eat !important after mixin call or it will be colored as tag
            modes.FUNCTION_DISPATCH
          ]
        };
        const PSEUDO_SELECTOR_MODE = {
          begin: IDENT_RE + `:(:)?(${PSEUDO_SELECTORS$1.join("|")})`,
          returnBegin: true,
          contains: [SELECTOR_MODE]
        };
        RULES.push(
          hljs.C_LINE_COMMENT_MODE,
          hljs.C_BLOCK_COMMENT_MODE,
          AT_RULE_MODE,
          FONT_FEATURE_AT_RULE(hljs),
          VAR_RULE_MODE,
          PSEUDO_SELECTOR_MODE,
          RULE_MODE,
          SELECTOR_MODE,
          MIXIN_GUARD_MODE,
          modes.FUNCTION_DISPATCH
        );
        return {
          name: "Less",
          case_insensitive: true,
          illegal: `[=>'/<($"]`,
          contains: RULES
        };
      }
      module.exports = less;
    }
  });

  // node_modules/highlight.js/lib/languages/lua.js
  var require_lua = __commonJS({
    "node_modules/highlight.js/lib/languages/lua.js"(exports, module) {
      function lua(hljs) {
        const OPENING_LONG_BRACKET = "\\[=*\\[";
        const CLOSING_LONG_BRACKET = "\\]=*\\]";
        const LONG_BRACKETS = {
          begin: OPENING_LONG_BRACKET,
          end: CLOSING_LONG_BRACKET,
          contains: ["self"]
        };
        const COMMENTS = [
          hljs.COMMENT("--(?!" + OPENING_LONG_BRACKET + ")", "$"),
          hljs.COMMENT(
            "--" + OPENING_LONG_BRACKET,
            CLOSING_LONG_BRACKET,
            {
              contains: [LONG_BRACKETS],
              relevance: 10
            }
          )
        ];
        return {
          name: "Lua",
          aliases: ["pluto"],
          keywords: {
            $pattern: hljs.UNDERSCORE_IDENT_RE,
            literal: "true false nil",
            keyword: "and break do else elseif end for goto if in local global not or repeat return then until while",
            built_in: (
              // Metatags and globals:
              "_G _ENV _VERSION __index __newindex __mode __call __metatable __tostring __len __gc __add __sub __mul __div __mod __pow __concat __unm __eq __lt __le assert collectgarbage dofile error getfenv getmetatable ipairs load loadfile loadstring module next pairs pcall print rawequal rawget rawset require select setfenv setmetatable tonumber tostring type unpack xpcall arg self coroutine resume yield status wrap create running debug getupvalue debug sethook getmetatable gethook setmetatable setlocal traceback setfenv getinfo setupvalue getlocal getregistry getfenv io lines write close flush open output type read stderr stdin input stdout popen tmpfile math log max acos huge ldexp pi cos tanh pow deg tan cosh sinh random randomseed frexp ceil floor rad abs sqrt modf asin min mod fmod log10 atan2 exp sin atan os exit setlocale date getenv difftime remove time clock tmpname rename execute package preload loadlib loaded loaders cpath config path seeall string sub upper len gfind rep find match char dump gmatch reverse byte format gsub lower table setn insert getn foreachi maxn foreach concat sort remove"
            )
          },
          contains: COMMENTS.concat([
            {
              className: "function",
              beginKeywords: "function",
              end: "\\)",
              contains: [
                hljs.inherit(hljs.TITLE_MODE, { begin: "([_a-zA-Z]\\w*\\.)*([_a-zA-Z]\\w*:)?[_a-zA-Z]\\w*" }),
                {
                  className: "params",
                  begin: "\\(",
                  endsWithParent: true,
                  contains: COMMENTS
                }
              ].concat(COMMENTS)
            },
            hljs.C_NUMBER_MODE,
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE,
            {
              className: "string",
              begin: OPENING_LONG_BRACKET,
              end: CLOSING_LONG_BRACKET,
              contains: [LONG_BRACKETS],
              relevance: 5
            }
          ])
        };
      }
      module.exports = lua;
    }
  });

  // node_modules/highlight.js/lib/languages/makefile.js
  var require_makefile = __commonJS({
    "node_modules/highlight.js/lib/languages/makefile.js"(exports, module) {
      function makefile(hljs) {
        const VARIABLE = {
          className: "variable",
          variants: [
            {
              begin: "\\$\\(" + hljs.UNDERSCORE_IDENT_RE + "\\)",
              contains: [hljs.BACKSLASH_ESCAPE]
            },
            { begin: /\$[@%<?\^\+\*]/ }
          ]
        };
        const QUOTE_STRING = {
          className: "string",
          begin: /"/,
          end: /"/,
          contains: [
            hljs.BACKSLASH_ESCAPE,
            VARIABLE
          ]
        };
        const FUNC = {
          className: "variable",
          begin: /\$\([\w-]+\s/,
          end: /\)/,
          keywords: { built_in: "subst patsubst strip findstring filter filter-out sort word wordlist firstword lastword dir notdir suffix basename addsuffix addprefix join wildcard realpath abspath error warning shell origin flavor foreach if or and call eval file value" },
          contains: [
            VARIABLE,
            QUOTE_STRING
            // Added QUOTE_STRING as they can be a part of functions
          ]
        };
        const ASSIGNMENT = { begin: "^" + hljs.UNDERSCORE_IDENT_RE + "\\s*(?=[:+?]?=)" };
        const META = {
          className: "meta",
          begin: /^\.PHONY:/,
          end: /$/,
          keywords: {
            $pattern: /[\.\w]+/,
            keyword: ".PHONY"
          }
        };
        const TARGET = {
          className: "section",
          begin: /^[^\s]+:/,
          end: /$/,
          contains: [VARIABLE]
        };
        return {
          name: "Makefile",
          aliases: [
            "mk",
            "mak",
            "make"
          ],
          keywords: {
            $pattern: /[\w-]+/,
            keyword: "define endef undefine ifdef ifndef ifeq ifneq else endif include -include sinclude override export unexport private vpath"
          },
          contains: [
            hljs.HASH_COMMENT_MODE,
            VARIABLE,
            QUOTE_STRING,
            FUNC,
            ASSIGNMENT,
            META,
            TARGET
          ]
        };
      }
      module.exports = makefile;
    }
  });

  // node_modules/highlight.js/lib/languages/perl.js
  var require_perl = __commonJS({
    "node_modules/highlight.js/lib/languages/perl.js"(exports, module) {
      function perl(hljs) {
        const regex = hljs.regex;
        const KEYWORDS = [
          "abs",
          "accept",
          "alarm",
          "and",
          "atan2",
          "bind",
          "binmode",
          "bless",
          "break",
          "caller",
          "chdir",
          "chmod",
          "chomp",
          "chop",
          "chown",
          "chr",
          "chroot",
          "class",
          "close",
          "closedir",
          "connect",
          "continue",
          "cos",
          "crypt",
          "dbmclose",
          "dbmopen",
          "defined",
          "delete",
          "die",
          "do",
          "dump",
          "each",
          "else",
          "elsif",
          "endgrent",
          "endhostent",
          "endnetent",
          "endprotoent",
          "endpwent",
          "endservent",
          "eof",
          "eval",
          "exec",
          "exists",
          "exit",
          "exp",
          "fcntl",
          "field",
          "fileno",
          "flock",
          "for",
          "foreach",
          "fork",
          "format",
          "formline",
          "getc",
          "getgrent",
          "getgrgid",
          "getgrnam",
          "gethostbyaddr",
          "gethostbyname",
          "gethostent",
          "getlogin",
          "getnetbyaddr",
          "getnetbyname",
          "getnetent",
          "getpeername",
          "getpgrp",
          "getpriority",
          "getprotobyname",
          "getprotobynumber",
          "getprotoent",
          "getpwent",
          "getpwnam",
          "getpwuid",
          "getservbyname",
          "getservbyport",
          "getservent",
          "getsockname",
          "getsockopt",
          "given",
          "glob",
          "gmtime",
          "goto",
          "grep",
          "gt",
          "hex",
          "if",
          "index",
          "int",
          "ioctl",
          "join",
          "keys",
          "kill",
          "last",
          "lc",
          "lcfirst",
          "length",
          "link",
          "listen",
          "local",
          "localtime",
          "log",
          "lstat",
          "lt",
          "ma",
          "map",
          "method",
          "mkdir",
          "msgctl",
          "msgget",
          "msgrcv",
          "msgsnd",
          "my",
          "ne",
          "next",
          "no",
          "not",
          "oct",
          "open",
          "opendir",
          "or",
          "ord",
          "our",
          "pack",
          "package",
          "pipe",
          "pop",
          "pos",
          "print",
          "printf",
          "prototype",
          "push",
          "q|0",
          "qq",
          "quotemeta",
          "qw",
          "qx",
          "rand",
          "read",
          "readdir",
          "readline",
          "readlink",
          "readpipe",
          "recv",
          "redo",
          "ref",
          "rename",
          "require",
          "reset",
          "return",
          "reverse",
          "rewinddir",
          "rindex",
          "rmdir",
          "say",
          "scalar",
          "seek",
          "seekdir",
          "select",
          "semctl",
          "semget",
          "semop",
          "send",
          "setgrent",
          "sethostent",
          "setnetent",
          "setpgrp",
          "setpriority",
          "setprotoent",
          "setpwent",
          "setservent",
          "setsockopt",
          "shift",
          "shmctl",
          "shmget",
          "shmread",
          "shmwrite",
          "shutdown",
          "sin",
          "sleep",
          "socket",
          "socketpair",
          "sort",
          "splice",
          "split",
          "sprintf",
          "sqrt",
          "srand",
          "stat",
          "state",
          "study",
          "sub",
          "substr",
          "symlink",
          "syscall",
          "sysopen",
          "sysread",
          "sysseek",
          "system",
          "syswrite",
          "tell",
          "telldir",
          "tie",
          "tied",
          "time",
          "times",
          "tr",
          "truncate",
          "uc",
          "ucfirst",
          "umask",
          "undef",
          "unless",
          "unlink",
          "unpack",
          "unshift",
          "untie",
          "until",
          "use",
          "utime",
          "values",
          "vec",
          "wait",
          "waitpid",
          "wantarray",
          "warn",
          "when",
          "while",
          "write",
          "x|0",
          "xor",
          "y|0"
        ];
        const REGEX_MODIFIERS = /[dualxmsipngr]{0,12}/;
        const PERL_KEYWORDS = {
          $pattern: /[\w.]+/,
          keyword: KEYWORDS.join(" ")
        };
        const SUBST = {
          className: "subst",
          begin: "[$@]\\{",
          end: "\\}",
          keywords: PERL_KEYWORDS
        };
        const METHOD = {
          begin: /->\{/,
          end: /\}/
          // contains defined later
        };
        const ATTR = {
          scope: "attr",
          match: /\s:\s*\w+(\s*\(.*?\))?/
        };
        const VAR = {
          scope: "variable",
          variants: [
            { begin: /\$\d/ },
            {
              begin: regex.concat(
                /[$%@](?!")(\^\w\b|#\w+(::\w+)*|\{\w+\}|\w+(::\w*)*)/,
                // negative look-ahead tries to avoid matching patterns that are not
                // Perl at all like $ident$, @ident@, etc.
                `(?![A-Za-z])(?![@$%])`
              )
            },
            {
              // Only $= is a special Perl variable and one can't declare @= or %=.
              begin: /[$%@](?!")[^\s\w{=]|\$=/,
              relevance: 0
            }
          ],
          contains: [ATTR]
        };
        const NUMBER = {
          className: "number",
          variants: [
            // decimal numbers:
            // include the case where a number starts with a dot (eg. .9), and
            // the leading 0? avoids mixing the first and second match on 0.x cases
            { match: /0?\.[0-9][0-9_]+\b/ },
            // include the special versioned number (eg. v5.38)
            { match: /\bv?(0|[1-9][0-9_]*(\.[0-9_]+)?|[1-9][0-9_]*)\b/ },
            // non-decimal numbers:
            { match: /\b0[0-7][0-7_]*\b/ },
            { match: /\b0x[0-9a-fA-F][0-9a-fA-F_]*\b/ },
            { match: /\b0b[0-1][0-1_]*\b/ }
          ],
          relevance: 0
        };
        const STRING_CONTAINS = [
          hljs.BACKSLASH_ESCAPE,
          SUBST,
          VAR
        ];
        const REGEX_DELIMS = [
          /!/,
          /\//,
          /\|/,
          /\?/,
          /'/,
          /"/,
          // valid but infrequent and weird
          /#/
          // valid but infrequent and weird
        ];
        const PAIRED_DOUBLE_RE = (prefix, open, close = "\\1") => {
          const middle = close === "\\1" ? close : regex.concat(close, open);
          return regex.concat(
            regex.concat("(?:", prefix, ")"),
            open,
            /(?:\\.|[^\\\/])*?/,
            middle,
            /(?:\\.|[^\\\/])*?/,
            close,
            REGEX_MODIFIERS
          );
        };
        const PAIRED_RE = (prefix, open, close) => {
          return regex.concat(
            regex.concat("(?:", prefix, ")"),
            open,
            /(?:\\.|[^\\\/])*?/,
            close,
            REGEX_MODIFIERS
          );
        };
        const PERL_DEFAULT_CONTAINS = [
          VAR,
          hljs.HASH_COMMENT_MODE,
          hljs.COMMENT(
            /^=\w/,
            /=cut/,
            { endsWithParent: true }
          ),
          METHOD,
          {
            className: "string",
            contains: STRING_CONTAINS,
            variants: [
              {
                begin: "q[qwxr]?\\s*\\(",
                end: "\\)",
                relevance: 5
              },
              {
                begin: "q[qwxr]?\\s*\\[",
                end: "\\]",
                relevance: 5
              },
              {
                begin: "q[qwxr]?\\s*\\{",
                end: "\\}",
                relevance: 5
              },
              {
                begin: "q[qwxr]?\\s*\\|",
                end: "\\|",
                relevance: 5
              },
              {
                begin: "q[qwxr]?\\s*<",
                end: ">",
                relevance: 5
              },
              {
                begin: "qw\\s+q",
                end: "q",
                relevance: 5
              },
              {
                begin: "'",
                end: "'",
                contains: [hljs.BACKSLASH_ESCAPE]
              },
              {
                begin: '"',
                end: '"'
              },
              {
                begin: "`",
                end: "`",
                contains: [hljs.BACKSLASH_ESCAPE]
              },
              {
                begin: /\{\w+\}/,
                relevance: 0
              },
              {
                begin: "-?\\b\\w+\\s*=>",
                relevance: 0
              }
            ]
          },
          NUMBER,
          {
            // regexp container
            begin: "(\\/\\/|" + hljs.RE_STARTERS_RE + "|\\b(split|return|print|reverse|grep)\\b)\\s*",
            keywords: "split return print reverse grep",
            relevance: 0,
            contains: [
              hljs.HASH_COMMENT_MODE,
              {
                className: "regexp",
                variants: [
                  // allow matching common delimiters
                  { begin: PAIRED_DOUBLE_RE("s|tr|y", regex.either(...REGEX_DELIMS, { capture: true })) },
                  // and then paired delmis
                  { begin: PAIRED_DOUBLE_RE("s|tr|y", "\\(", "\\)") },
                  { begin: PAIRED_DOUBLE_RE("s|tr|y", "\\[", "\\]") },
                  { begin: PAIRED_DOUBLE_RE("s|tr|y", "\\{", "\\}") }
                ],
                relevance: 2
              },
              {
                className: "regexp",
                variants: [
                  {
                    // could be a comment in many languages so do not count
                    // as relevant
                    begin: /(m|qr)\/\//,
                    relevance: 0
                  },
                  // prefix is optional with /regex/
                  { begin: PAIRED_RE("(?:m|qr)?", /\//, /\//) },
                  // allow matching common delimiters
                  { begin: PAIRED_RE("m|qr", regex.either(...REGEX_DELIMS, { capture: true }), /\1/) },
                  // allow common paired delmins
                  { begin: PAIRED_RE("m|qr", /\(/, /\)/) },
                  { begin: PAIRED_RE("m|qr", /\[/, /\]/) },
                  { begin: PAIRED_RE("m|qr", /\{/, /\}/) }
                ]
              }
            ]
          },
          {
            scope: "function",
            beginKeywords: "sub method",
            end: /(?:\([^()\n]*\))?[;{]/,
            excludeEnd: true,
            relevance: 5,
            contains: [hljs.TITLE_MODE, ATTR]
          },
          {
            className: "class",
            beginKeywords: "class",
            end: "[;{]",
            excludeEnd: true,
            relevance: 5,
            contains: [hljs.TITLE_MODE, ATTR, NUMBER]
          },
          {
            begin: "-\\w\\b",
            relevance: 0
          },
          {
            begin: "^__DATA__$",
            end: "^__END__$",
            subLanguage: "mojolicious",
            contains: [
              {
                begin: "^@@.*",
                end: "$",
                className: "comment"
              }
            ]
          }
        ];
        SUBST.contains = PERL_DEFAULT_CONTAINS;
        METHOD.contains = PERL_DEFAULT_CONTAINS;
        return {
          name: "Perl",
          aliases: [
            "pl",
            "pm"
          ],
          keywords: PERL_KEYWORDS,
          contains: PERL_DEFAULT_CONTAINS
        };
      }
      module.exports = perl;
    }
  });

  // node_modules/highlight.js/lib/languages/objectivec.js
  var require_objectivec = __commonJS({
    "node_modules/highlight.js/lib/languages/objectivec.js"(exports, module) {
      function objectivec(hljs) {
        const API_CLASS = {
          className: "built_in",
          begin: "\\b(AV|CA|CF|CG|CI|CL|CM|CN|CT|MK|MP|MTK|MTL|NS|SCN|SK|UI|WK|XC)\\w+"
        };
        const IDENTIFIER_RE = /[a-zA-Z@][a-zA-Z0-9_]*/;
        const TYPES = [
          "int",
          "float",
          "char",
          "unsigned",
          "signed",
          "short",
          "long",
          "double",
          "wchar_t",
          "unichar",
          "void",
          "bool",
          "BOOL",
          "id|0",
          "_Bool"
        ];
        const KWS = [
          "while",
          "export",
          "sizeof",
          "typedef",
          "const",
          "struct",
          "for",
          "union",
          "volatile",
          "static",
          "mutable",
          "if",
          "do",
          "return",
          "goto",
          "enum",
          "else",
          "break",
          "extern",
          "asm",
          "case",
          "default",
          "register",
          "explicit",
          "typename",
          "switch",
          "continue",
          "inline",
          "readonly",
          "assign",
          "readwrite",
          "self",
          "@synchronized",
          "id",
          "typeof",
          "nonatomic",
          "IBOutlet",
          "IBAction",
          "strong",
          "weak",
          "copy",
          "in",
          "out",
          "inout",
          "bycopy",
          "byref",
          "oneway",
          "__strong",
          "__weak",
          "__block",
          "__autoreleasing",
          "@private",
          "@protected",
          "@public",
          "@try",
          "@property",
          "@end",
          "@throw",
          "@catch",
          "@finally",
          "@autoreleasepool",
          "@synthesize",
          "@dynamic",
          "@selector",
          "@optional",
          "@required",
          "@encode",
          "@package",
          "@import",
          "@defs",
          "@compatibility_alias",
          "__bridge",
          "__bridge_transfer",
          "__bridge_retained",
          "__bridge_retain",
          "__covariant",
          "__contravariant",
          "__kindof",
          "_Nonnull",
          "_Nullable",
          "_Null_unspecified",
          "__FUNCTION__",
          "__PRETTY_FUNCTION__",
          "__attribute__",
          "getter",
          "setter",
          "retain",
          "unsafe_unretained",
          "nonnull",
          "nullable",
          "null_unspecified",
          "null_resettable",
          "class",
          "instancetype",
          "NS_DESIGNATED_INITIALIZER",
          "NS_UNAVAILABLE",
          "NS_REQUIRES_SUPER",
          "NS_RETURNS_INNER_POINTER",
          "NS_INLINE",
          "NS_AVAILABLE",
          "NS_DEPRECATED",
          "NS_ENUM",
          "NS_OPTIONS",
          "NS_SWIFT_UNAVAILABLE",
          "NS_ASSUME_NONNULL_BEGIN",
          "NS_ASSUME_NONNULL_END",
          "NS_REFINED_FOR_SWIFT",
          "NS_SWIFT_NAME",
          "NS_SWIFT_NOTHROW",
          "NS_DURING",
          "NS_HANDLER",
          "NS_ENDHANDLER",
          "NS_VALUERETURN",
          "NS_VOIDRETURN"
        ];
        const LITERALS = [
          "false",
          "true",
          "FALSE",
          "TRUE",
          "nil",
          "YES",
          "NO",
          "NULL"
        ];
        const BUILT_INS = [
          "dispatch_once_t",
          "dispatch_queue_t",
          "dispatch_sync",
          "dispatch_async",
          "dispatch_once"
        ];
        const KEYWORDS = {
          "variable.language": [
            "this",
            "super"
          ],
          $pattern: IDENTIFIER_RE,
          keyword: KWS,
          literal: LITERALS,
          built_in: BUILT_INS,
          type: TYPES
        };
        const CLASS_KEYWORDS = {
          $pattern: IDENTIFIER_RE,
          keyword: [
            "@interface",
            "@class",
            "@protocol",
            "@implementation"
          ]
        };
        return {
          name: "Objective-C",
          aliases: [
            "mm",
            "objc",
            "obj-c",
            "obj-c++",
            "objective-c++"
          ],
          keywords: KEYWORDS,
          illegal: "</",
          contains: [
            API_CLASS,
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            hljs.C_NUMBER_MODE,
            hljs.QUOTE_STRING_MODE,
            hljs.APOS_STRING_MODE,
            {
              className: "string",
              variants: [
                {
                  begin: '@"',
                  end: '"',
                  illegal: "\\n",
                  contains: [hljs.BACKSLASH_ESCAPE]
                }
              ]
            },
            {
              className: "meta",
              begin: /#\s*[a-z]+\b/,
              end: /$/,
              keywords: { keyword: "if else elif endif define undef warning error line pragma ifdef ifndef include" },
              contains: [
                {
                  begin: /\\\n/,
                  relevance: 0
                },
                hljs.inherit(hljs.QUOTE_STRING_MODE, { className: "string" }),
                {
                  className: "string",
                  begin: /<.*?>/,
                  end: /$/,
                  illegal: "\\n"
                },
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE
              ]
            },
            {
              className: "class",
              begin: "(" + CLASS_KEYWORDS.keyword.join("|") + ")\\b",
              end: /(\{|$)/,
              excludeEnd: true,
              keywords: CLASS_KEYWORDS,
              contains: [hljs.UNDERSCORE_TITLE_MODE]
            },
            {
              begin: "\\." + hljs.UNDERSCORE_IDENT_RE,
              relevance: 0
            }
          ]
        };
      }
      module.exports = objectivec;
    }
  });

  // node_modules/highlight.js/lib/languages/php.js
  var require_php = __commonJS({
    "node_modules/highlight.js/lib/languages/php.js"(exports, module) {
      function php(hljs) {
        const regex = hljs.regex;
        const NOT_PERL_ETC = /(?![A-Za-z0-9])(?![$])/;
        const IDENT_RE = regex.concat(
          /[a-zA-Z_\x7f-\xff][a-zA-Z0-9_\x7f-\xff]*/,
          NOT_PERL_ETC
        );
        const PASCAL_CASE_CLASS_NAME_RE = regex.concat(
          /(\\?[A-Z][a-z0-9_\x7f-\xff]+|\\?[A-Z]+(?=[A-Z][a-z0-9_\x7f-\xff])){1,}/,
          NOT_PERL_ETC
        );
        const UPCASE_NAME_RE = regex.concat(
          /[A-Z]+/,
          NOT_PERL_ETC
        );
        const VARIABLE = {
          scope: "variable",
          match: "\\$+" + IDENT_RE
        };
        const LINE_COMMENT_END = /$|(?=\?>)/;
        const C_LINE_COMMENT_MODE = hljs.COMMENT("//", LINE_COMMENT_END);
        const HASH_COMMENT_MODE = hljs.COMMENT("#", LINE_COMMENT_END);
        const PREPROCESSOR = {
          scope: "meta",
          variants: [
            { begin: /<\?php/, relevance: 10 },
            // boost for obvious PHP
            { begin: /<\?=/ },
            // less relevant per PSR-1 which says not to use short-tags
            { begin: /<\?/, relevance: 0.1 },
            { begin: /\?>/ }
            // end php tag
          ]
        };
        const SUBST = {
          scope: "subst",
          variants: [
            { begin: /\$\w+/ },
            {
              begin: /\{\$/,
              end: /\}/
            }
          ]
        };
        const SINGLE_QUOTED = hljs.inherit(hljs.APOS_STRING_MODE, { illegal: null });
        const DOUBLE_QUOTED = hljs.inherit(hljs.QUOTE_STRING_MODE, {
          illegal: null,
          contains: hljs.QUOTE_STRING_MODE.contains.concat(SUBST)
        });
        const HEREDOC = {
          begin: /<<<[ \t]*(?:(\w+)|"(\w+)")\n/,
          end: /[ \t]*(\w+)\b/,
          contains: hljs.QUOTE_STRING_MODE.contains.concat(SUBST),
          "on:begin": (m, resp) => {
            resp.data._beginMatch = m[1] || m[2];
          },
          "on:end": (m, resp) => {
            if (resp.data._beginMatch !== m[1]) resp.ignoreMatch();
          }
        };
        const NOWDOC = hljs.END_SAME_AS_BEGIN({
          begin: /<<<[ \t]*'(\w+)'\n/,
          end: /[ \t]*(\w+)\b/
        });
        const WHITESPACE = "[ 	\n]";
        const STRING = {
          scope: "string",
          variants: [
            DOUBLE_QUOTED,
            SINGLE_QUOTED,
            HEREDOC,
            NOWDOC
          ]
        };
        const NUMBER = {
          scope: "number",
          variants: [
            { begin: `\\b0[bB][01]+(?:_[01]+)*\\b` },
            // Binary w/ underscore support
            { begin: `\\b0[oO][0-7]+(?:_[0-7]+)*\\b` },
            // Octals w/ underscore support
            { begin: `\\b0[xX][\\da-fA-F]+(?:_[\\da-fA-F]+)*\\b` },
            // Hex w/ underscore support
            // Decimals w/ underscore support, with optional fragments and scientific exponent (e) suffix.
            { begin: `(?:\\b\\d+(?:_\\d+)*(\\.(?:\\d+(?:_\\d+)*))?|\\B\\.\\d+)(?:[eE][+-]?\\d+)?` }
          ],
          relevance: 0
        };
        const LITERALS = [
          "false",
          "null",
          "true"
        ];
        const KWS = [
          // Magic constants:
          // <https://www.php.net/manual/en/language.constants.predefined.php>
          "__CLASS__",
          "__DIR__",
          "__FILE__",
          "__FUNCTION__",
          "__COMPILER_HALT_OFFSET__",
          "__LINE__",
          "__METHOD__",
          "__NAMESPACE__",
          "__TRAIT__",
          // Function that look like language construct or language construct that look like function:
          // List of keywords that may not require parenthesis
          "die",
          "echo",
          "exit",
          "include",
          "include_once",
          "print",
          "require",
          "require_once",
          // These are not language construct (function) but operate on the currently-executing function and can access the current symbol table
          // 'compact extract func_get_arg func_get_args func_num_args get_called_class get_parent_class ' +
          // Other keywords:
          // <https://www.php.net/manual/en/reserved.php>
          // <https://www.php.net/manual/en/language.types.type-juggling.php>
          "array",
          "abstract",
          "and",
          "as",
          "binary",
          "bool",
          "boolean",
          "break",
          "callable",
          "case",
          "catch",
          "class",
          "clone",
          "const",
          "continue",
          "declare",
          "default",
          "do",
          "double",
          "else",
          "elseif",
          "empty",
          "enddeclare",
          "endfor",
          "endforeach",
          "endif",
          "endswitch",
          "endwhile",
          "enum",
          "eval",
          "extends",
          "final",
          "finally",
          "float",
          "for",
          "foreach",
          "from",
          "global",
          "goto",
          "if",
          "implements",
          "instanceof",
          "insteadof",
          "int",
          "integer",
          "interface",
          "isset",
          "iterable",
          "list",
          "match|0",
          "mixed",
          "new",
          "never",
          "object",
          "or",
          "private",
          "protected",
          "public",
          "readonly",
          "real",
          "return",
          "string",
          "switch",
          "throw",
          "trait",
          "try",
          "unset",
          "use",
          "var",
          "void",
          "while",
          "xor",
          "yield"
        ];
        const BUILT_INS = [
          // Standard PHP library:
          // <https://www.php.net/manual/en/book.spl.php>
          "Error|0",
          "AppendIterator",
          "ArgumentCountError",
          "ArithmeticError",
          "ArrayIterator",
          "ArrayObject",
          "AssertionError",
          "BadFunctionCallException",
          "BadMethodCallException",
          "CachingIterator",
          "CallbackFilterIterator",
          "CompileError",
          "Countable",
          "DirectoryIterator",
          "DivisionByZeroError",
          "DomainException",
          "EmptyIterator",
          "ErrorException",
          "Exception",
          "FilesystemIterator",
          "FilterIterator",
          "GlobIterator",
          "InfiniteIterator",
          "InvalidArgumentException",
          "IteratorIterator",
          "LengthException",
          "LimitIterator",
          "LogicException",
          "MultipleIterator",
          "NoRewindIterator",
          "OutOfBoundsException",
          "OutOfRangeException",
          "OuterIterator",
          "OverflowException",
          "ParentIterator",
          "ParseError",
          "RangeException",
          "RecursiveArrayIterator",
          "RecursiveCachingIterator",
          "RecursiveCallbackFilterIterator",
          "RecursiveDirectoryIterator",
          "RecursiveFilterIterator",
          "RecursiveIterator",
          "RecursiveIteratorIterator",
          "RecursiveRegexIterator",
          "RecursiveTreeIterator",
          "RegexIterator",
          "RuntimeException",
          "SeekableIterator",
          "SplDoublyLinkedList",
          "SplFileInfo",
          "SplFileObject",
          "SplFixedArray",
          "SplHeap",
          "SplMaxHeap",
          "SplMinHeap",
          "SplObjectStorage",
          "SplObserver",
          "SplPriorityQueue",
          "SplQueue",
          "SplStack",
          "SplSubject",
          "SplTempFileObject",
          "TypeError",
          "UnderflowException",
          "UnexpectedValueException",
          "UnhandledMatchError",
          // Reserved interfaces:
          // <https://www.php.net/manual/en/reserved.interfaces.php>
          "ArrayAccess",
          "BackedEnum",
          "Closure",
          "Fiber",
          "Generator",
          "Iterator",
          "IteratorAggregate",
          "Serializable",
          "Stringable",
          "Throwable",
          "Traversable",
          "UnitEnum",
          "WeakReference",
          "WeakMap",
          // Reserved classes:
          // <https://www.php.net/manual/en/reserved.classes.php>
          "Directory",
          "__PHP_Incomplete_Class",
          "parent",
          "php_user_filter",
          "self",
          "static",
          "stdClass"
        ];
        const dualCase = (items) => {
          const result = [];
          items.forEach((item) => {
            result.push(item);
            if (item.toLowerCase() === item) {
              result.push(item.toUpperCase());
            } else {
              result.push(item.toLowerCase());
            }
          });
          return result;
        };
        const KEYWORDS = {
          keyword: KWS,
          literal: dualCase(LITERALS),
          built_in: BUILT_INS
        };
        const normalizeKeywords = (items) => {
          return items.map((item) => {
            return item.replace(/\|\d+$/, "");
          });
        };
        const CONSTRUCTOR_CALL = { variants: [
          {
            match: [
              /new/,
              regex.concat(WHITESPACE, "+"),
              // to prevent built ins from being confused as the class constructor call
              regex.concat("(?!", normalizeKeywords(BUILT_INS).join("\\b|"), "\\b)"),
              PASCAL_CASE_CLASS_NAME_RE
            ],
            scope: {
              1: "keyword",
              4: "title.class"
            }
          }
        ] };
        const CONSTANT_REFERENCE = regex.concat(IDENT_RE, "\\b(?!\\()");
        const LEFT_AND_RIGHT_SIDE_OF_DOUBLE_COLON = { variants: [
          {
            match: [
              regex.concat(
                /::/,
                regex.lookahead(/(?!class\b)/)
              ),
              CONSTANT_REFERENCE
            ],
            scope: { 2: "variable.constant" }
          },
          {
            match: [
              /::/,
              /class/
            ],
            scope: { 2: "variable.language" }
          },
          {
            match: [
              PASCAL_CASE_CLASS_NAME_RE,
              regex.concat(
                /::/,
                regex.lookahead(/(?!class\b)/)
              ),
              CONSTANT_REFERENCE
            ],
            scope: {
              1: "title.class",
              3: "variable.constant"
            }
          },
          {
            match: [
              PASCAL_CASE_CLASS_NAME_RE,
              regex.concat(
                "::",
                regex.lookahead(/(?!class\b)/)
              )
            ],
            scope: { 1: "title.class" }
          },
          {
            match: [
              PASCAL_CASE_CLASS_NAME_RE,
              /::/,
              /class/
            ],
            scope: {
              1: "title.class",
              3: "variable.language"
            }
          }
        ] };
        const NAMED_ARGUMENT = {
          scope: "attr",
          match: regex.concat(IDENT_RE, regex.lookahead(":"), regex.lookahead(/(?!::)/))
        };
        const PARAMS_MODE = {
          relevance: 0,
          begin: /\(/,
          end: /\)/,
          keywords: KEYWORDS,
          contains: [
            NAMED_ARGUMENT,
            VARIABLE,
            LEFT_AND_RIGHT_SIDE_OF_DOUBLE_COLON,
            hljs.C_BLOCK_COMMENT_MODE,
            C_LINE_COMMENT_MODE,
            HASH_COMMENT_MODE,
            STRING,
            NUMBER,
            CONSTRUCTOR_CALL
          ]
        };
        const FUNCTION_INVOKE = {
          relevance: 0,
          match: [
            /\b/,
            // to prevent keywords from being confused as the function title
            regex.concat("(?!fn\\b|function\\b|", normalizeKeywords(KWS).join("\\b|"), "|", normalizeKeywords(BUILT_INS).join("\\b|"), "\\b)"),
            IDENT_RE,
            regex.concat(WHITESPACE, "*"),
            regex.lookahead(/(?=\()/)
          ],
          scope: { 3: "title.function.invoke" },
          contains: [PARAMS_MODE]
        };
        PARAMS_MODE.contains.push(FUNCTION_INVOKE);
        const ATTRIBUTE_CONTAINS = [
          NAMED_ARGUMENT,
          LEFT_AND_RIGHT_SIDE_OF_DOUBLE_COLON,
          hljs.C_BLOCK_COMMENT_MODE,
          C_LINE_COMMENT_MODE,
          HASH_COMMENT_MODE,
          STRING,
          NUMBER,
          CONSTRUCTOR_CALL
        ];
        const ATTRIBUTES = {
          begin: regex.concat(
            /#\[\s*\\?/,
            regex.either(
              PASCAL_CASE_CLASS_NAME_RE,
              UPCASE_NAME_RE
            )
          ),
          beginScope: "meta",
          end: /]/,
          endScope: "meta",
          keywords: {
            literal: LITERALS,
            keyword: [
              "new",
              "array"
            ]
          },
          contains: [
            {
              begin: /\[/,
              end: /]/,
              keywords: {
                literal: LITERALS,
                keyword: [
                  "new",
                  "array"
                ]
              },
              contains: [
                "self",
                ...ATTRIBUTE_CONTAINS
              ]
            },
            ...ATTRIBUTE_CONTAINS,
            {
              scope: "meta",
              variants: [
                { match: PASCAL_CASE_CLASS_NAME_RE },
                { match: UPCASE_NAME_RE }
              ]
            }
          ]
        };
        return {
          case_insensitive: false,
          keywords: KEYWORDS,
          contains: [
            ATTRIBUTES,
            HASH_COMMENT_MODE,
            C_LINE_COMMENT_MODE,
            hljs.COMMENT(
              "/\\*",
              "\\*/",
              { contains: [
                {
                  scope: "doctag",
                  match: "@[A-Za-z]+"
                }
              ] }
            ),
            {
              match: /__halt_compiler\(\);/,
              keywords: "__halt_compiler",
              starts: {
                scope: "comment",
                end: hljs.MATCH_NOTHING_RE,
                contains: [
                  {
                    match: /\?>/,
                    scope: "meta",
                    endsParent: true
                  }
                ]
              }
            },
            PREPROCESSOR,
            {
              scope: "variable.language",
              match: /\$this\b/
            },
            VARIABLE,
            FUNCTION_INVOKE,
            LEFT_AND_RIGHT_SIDE_OF_DOUBLE_COLON,
            {
              match: [
                /const/,
                /\s/,
                IDENT_RE
              ],
              scope: {
                1: "keyword",
                3: "variable.constant"
              }
            },
            CONSTRUCTOR_CALL,
            {
              scope: "function",
              relevance: 0,
              beginKeywords: "fn function",
              end: /[;{]/,
              excludeEnd: true,
              illegal: "[$%\\[]",
              contains: [
                { beginKeywords: "use" },
                hljs.UNDERSCORE_TITLE_MODE,
                {
                  begin: "=>",
                  // No markup, just a relevance booster
                  endsParent: true
                },
                {
                  scope: "params",
                  begin: "\\(",
                  end: "\\)",
                  excludeBegin: true,
                  excludeEnd: true,
                  keywords: KEYWORDS,
                  contains: [
                    "self",
                    ATTRIBUTES,
                    VARIABLE,
                    LEFT_AND_RIGHT_SIDE_OF_DOUBLE_COLON,
                    hljs.C_BLOCK_COMMENT_MODE,
                    C_LINE_COMMENT_MODE,
                    HASH_COMMENT_MODE,
                    STRING,
                    NUMBER
                  ]
                }
              ]
            },
            {
              scope: "class",
              variants: [
                {
                  beginKeywords: "enum",
                  illegal: /[($"]/
                },
                {
                  beginKeywords: "class interface trait",
                  illegal: /[:($"]/
                }
              ],
              relevance: 0,
              end: /\{/,
              excludeEnd: true,
              contains: [
                { beginKeywords: "extends implements" },
                hljs.UNDERSCORE_TITLE_MODE
              ]
            },
            // both use and namespace still use "old style" rules (vs multi-match)
            // because the namespace name can include `\` and we still want each
            // element to be treated as its own *individual* title
            {
              beginKeywords: "namespace",
              relevance: 0,
              end: ";",
              illegal: /[.']/,
              contains: [hljs.inherit(hljs.UNDERSCORE_TITLE_MODE, { scope: "title.class" })]
            },
            {
              beginKeywords: "use",
              relevance: 0,
              end: ";",
              contains: [
                // TODO: title.function vs title.class
                {
                  match: /\b(as|const|function)\b/,
                  scope: "keyword"
                },
                // TODO: could be title.class or title.function
                hljs.UNDERSCORE_TITLE_MODE
              ]
            },
            STRING,
            NUMBER
          ]
        };
      }
      module.exports = php;
    }
  });

  // node_modules/highlight.js/lib/languages/php-template.js
  var require_php_template = __commonJS({
    "node_modules/highlight.js/lib/languages/php-template.js"(exports, module) {
      function phpTemplate(hljs) {
        return {
          name: "PHP template",
          subLanguage: "xml",
          contains: [
            {
              begin: /<\?(php|=)?/,
              end: /\?>/,
              subLanguage: "php",
              contains: [
                // We don't want the php closing tag ?> to close the PHP block when
                // inside any of the following blocks:
                {
                  begin: "/\\*",
                  end: "\\*/",
                  skip: true
                },
                // a line comment ends at the closing tag too, so quotes inside it
                // must not open a skipped string that swallows the `?>`
                {
                  begin: /\/\/|#(?!\[)/,
                  end: /$|(?=\?>)/,
                  skip: true
                },
                {
                  begin: 'b"',
                  end: '"',
                  skip: true
                },
                {
                  begin: "b'",
                  end: "'",
                  skip: true
                },
                hljs.inherit(hljs.APOS_STRING_MODE, {
                  illegal: null,
                  className: null,
                  contains: null,
                  skip: true
                }),
                hljs.inherit(hljs.QUOTE_STRING_MODE, {
                  illegal: null,
                  className: null,
                  contains: null,
                  skip: true
                })
              ]
            }
          ]
        };
      }
      module.exports = phpTemplate;
    }
  });

  // node_modules/highlight.js/lib/languages/plaintext.js
  var require_plaintext = __commonJS({
    "node_modules/highlight.js/lib/languages/plaintext.js"(exports, module) {
      function plaintext(hljs) {
        return {
          name: "Plain text",
          aliases: [
            "text",
            "txt"
          ],
          disableAutodetect: true
        };
      }
      module.exports = plaintext;
    }
  });

  // node_modules/highlight.js/lib/languages/python.js
  var require_python = __commonJS({
    "node_modules/highlight.js/lib/languages/python.js"(exports, module) {
      function python(hljs) {
        const regex = hljs.regex;
        const IDENT_RE = /[\p{XID_Start}_]\p{XID_Continue}*/u;
        const MODULE_PATH = regex.concat(IDENT_RE, "(?:", /[ \t]*\.[ \t]*/, IDENT_RE, ")*");
        const IMPORT_FROM = regex.concat(
          /[ \t]*/,
          regex.either(
            regex.concat(/(?:\.[ \t]*)*/, MODULE_PATH, /[ \t]+/),
            /(?:\.[ \t]*)+/
          ),
          /import\b/
        );
        const RESERVED_WORDS = [
          "and",
          "as",
          "assert",
          "async",
          "await",
          "break",
          "case",
          "class",
          "continue",
          "def",
          "del",
          "elif",
          "else",
          "except",
          "finally",
          "for",
          "from",
          "global",
          "if",
          "import",
          "in",
          "is",
          "lambda",
          "lazy",
          "match",
          "nonlocal|10",
          "not",
          "or",
          "pass",
          "raise",
          "return",
          "try",
          "while",
          "with",
          "yield"
        ];
        const BUILT_INS = [
          "__import__",
          "abs",
          "aiter",
          "all",
          "anext",
          "any",
          "ascii",
          "bin",
          "bool",
          "breakpoint",
          "bytearray",
          "bytes",
          "callable",
          "chr",
          "classmethod",
          "compile",
          "complex",
          "delattr",
          "dict",
          "dir",
          "divmod",
          "enumerate",
          "eval",
          "exec",
          "filter",
          "float",
          "format",
          "frozendict",
          "frozenset",
          "getattr",
          "globals",
          "hasattr",
          "hash",
          "help",
          "hex",
          "id",
          "input",
          "int",
          "isinstance",
          "issubclass",
          "iter",
          "len",
          "list",
          "locals",
          "map",
          "max",
          "memoryview",
          "min",
          "next",
          "object",
          "oct",
          "open",
          "ord",
          "pow",
          "print",
          "property",
          "range",
          "repr",
          "reversed",
          "round",
          "sentinel",
          "set",
          "setattr",
          "slice",
          "sorted",
          "staticmethod",
          "str",
          "sum",
          "super",
          "tuple",
          "type",
          "vars",
          "zip"
        ];
        const LITERALS = [
          "__debug__",
          "Ellipsis",
          "False",
          "None",
          "NotImplemented",
          "True"
        ];
        const TYPES = [
          "Any",
          "Callable",
          "Coroutine",
          "Dict",
          "List",
          "Literal",
          "Generic",
          "Optional",
          "Sequence",
          "Set",
          "Tuple",
          "Type",
          "Union"
        ];
        const KEYWORDS = {
          $pattern: /[A-Za-z]\w+|__\w+__/,
          keyword: RESERVED_WORDS,
          built_in: BUILT_INS,
          literal: LITERALS,
          type: TYPES
        };
        const PROMPT = {
          variants: [
            {
              match: [/^[ \t]{0,40}/, />>> /],
              scope: { 2: "meta" }
            },
            {
              match: /^\.\.\. /,
              scope: "meta"
            }
          ]
        };
        const SUBST = {
          className: "subst",
          begin: /\{/,
          end: /\}/,
          keywords: KEYWORDS,
          illegal: /#/
        };
        const FORMAT_SPEC = {
          begin: /:/,
          end: /(?=\})/,
          contains: []
        };
        const BRACES = {
          begin: /\{/,
          end: /\}/,
          keywords: KEYWORDS,
          contains: []
        };
        const PARENS = {
          begin: /\(/,
          end: /\)/,
          keywords: KEYWORDS,
          contains: []
        };
        const BRACKETS = {
          begin: /\[/,
          end: /\]/,
          keywords: KEYWORDS,
          contains: []
        };
        const LITERAL_BRACKET = {
          begin: /\{\{/,
          relevance: 0
        };
        const FSTRING_ESCAPE = {
          begin: /\\[^{]/
        };
        const NAMED_UNICODE_ESCAPE = {
          begin: /\\N\{[^{}\n]*\}/
        };
        const STRING = {
          className: "string",
          contains: [hljs.BACKSLASH_ESCAPE],
          variants: [
            {
              begin: /([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?'''/,
              end: /'''/,
              contains: [
                hljs.BACKSLASH_ESCAPE,
                PROMPT
              ],
              relevance: 10
            },
            {
              begin: /([uU]|[bB]|[rR]|[bB][rR]|[rR][bB])?"""/,
              end: /"""/,
              contains: [
                hljs.BACKSLASH_ESCAPE,
                PROMPT
              ],
              relevance: 10
            },
            {
              begin: /[fFtT]'''/,
              end: /'''/,
              contains: [
                NAMED_UNICODE_ESCAPE,
                FSTRING_ESCAPE,
                PROMPT,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /[fFtT]"""/,
              end: /"""/,
              contains: [
                NAMED_UNICODE_ESCAPE,
                FSTRING_ESCAPE,
                PROMPT,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /([fFtT][rR]|[rR][fFtT])'''/,
              end: /'''/,
              contains: [
                FSTRING_ESCAPE,
                PROMPT,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /([fFtT][rR]|[rR][fFtT])"""/,
              end: /"""/,
              contains: [
                FSTRING_ESCAPE,
                PROMPT,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /([uU]|[rR])'/,
              end: /'/,
              relevance: 10
            },
            {
              begin: /([uU]|[rR])"/,
              end: /"/,
              relevance: 10
            },
            {
              begin: /([bB]|[bB][rR]|[rR][bB])'/,
              end: /'/
            },
            {
              begin: /([bB]|[bB][rR]|[rR][bB])"/,
              end: /"/
            },
            {
              begin: /[fFtT]'/,
              end: /'/,
              contains: [
                NAMED_UNICODE_ESCAPE,
                FSTRING_ESCAPE,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /[fFtT]"/,
              end: /"/,
              contains: [
                NAMED_UNICODE_ESCAPE,
                FSTRING_ESCAPE,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /([fFtT][rR]|[rR][fFtT])'/,
              end: /'/,
              contains: [
                FSTRING_ESCAPE,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            {
              begin: /([fFtT][rR]|[rR][fFtT])"/,
              end: /"/,
              contains: [
                FSTRING_ESCAPE,
                LITERAL_BRACKET,
                SUBST
              ]
            },
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE
          ]
        };
        const digitpart = "[0-9](_?[0-9])*";
        const pointfloat = `(\\b(${digitpart}))?\\.(${digitpart})|\\b(${digitpart})\\.`;
        const lookahead = `\\b|${RESERVED_WORDS.join("|")}`;
        const NUMBER = {
          className: "number",
          relevance: 0,
          variants: [
            // exponentfloat, pointfloat
            // https://docs.python.org/3.9/reference/lexical_analysis.html#floating-point-literals
            // optionally imaginary
            // https://docs.python.org/3.9/reference/lexical_analysis.html#imaginary-literals
            // Note: no leading \b because floats can start with a decimal point
            // and we don't want to mishandle e.g. `fn(.5)`,
            // no trailing \b for pointfloat because it can end with a decimal point
            // and we don't want to mishandle e.g. `0..hex()`; this should be safe
            // because both MUST contain a decimal point and so cannot be confused with
            // the interior part of an identifier
            {
              begin: `(\\b(${digitpart})|(${pointfloat}))[eE][+-]?(${digitpart})[jJ]?(?=${lookahead})`
            },
            {
              begin: `(${pointfloat})[jJ]?`
            },
            // decinteger, bininteger, octinteger, hexinteger
            // https://docs.python.org/3.9/reference/lexical_analysis.html#integer-literals
            // optionally "long" in Python 2
            // https://docs.python.org/2.7/reference/lexical_analysis.html#integer-and-long-integer-literals
            // decinteger is optionally imaginary
            // https://docs.python.org/3.9/reference/lexical_analysis.html#imaginary-literals
            {
              begin: `\\b([1-9](_?[0-9])*|0+(_?0)*)[lLjJ]?(?=${lookahead})`
            },
            {
              begin: `\\b0[bB](_?[01])+[lL]?(?=${lookahead})`
            },
            {
              begin: `\\b0[oO](_?[0-7])+[lL]?(?=${lookahead})`
            },
            {
              begin: `\\b0[xX](_?[0-9a-fA-F])+[lL]?(?=${lookahead})`
            },
            // imagnumber (digitpart-based)
            // https://docs.python.org/3.9/reference/lexical_analysis.html#imaginary-literals
            {
              begin: `\\b(${digitpart})[jJ](?=${lookahead})`
            }
          ]
        };
        const COMMENT_TYPE = {
          className: "comment",
          begin: regex.lookahead(/# type:/),
          end: /$/,
          keywords: KEYWORDS,
          contains: [
            {
              // prevent keywords from coloring `type`
              begin: /# type:/
            },
            // comment within a datatype comment includes no keywords
            {
              begin: /#/,
              end: /\b\B/,
              endsWithParent: true
            }
          ]
        };
        const PARAMS = {
          className: "params",
          variants: [
            // Exclude params in functions without params
            {
              className: "",
              begin: /\(\s*\)/,
              skip: true
            },
            {
              begin: /\(/,
              end: /\)/,
              excludeBegin: true,
              excludeEnd: true,
              keywords: KEYWORDS,
              contains: [
                "self",
                PROMPT,
                NUMBER,
                STRING,
                hljs.HASH_COMMENT_MODE
              ]
            }
          ]
        };
        FORMAT_SPEC.contains = [SUBST, NUMBER];
        PARENS.contains = ["self", BRACKETS, BRACES, STRING, NUMBER, PROMPT];
        BRACKETS.contains = ["self", PARENS, BRACES, STRING, NUMBER, PROMPT];
        BRACES.contains = ["self", PARENS, BRACKETS, STRING, NUMBER, PROMPT];
        SUBST.contains = [
          FORMAT_SPEC,
          PARENS,
          BRACKETS,
          BRACES,
          STRING,
          NUMBER,
          PROMPT
        ];
        return {
          name: "Python",
          aliases: [
            "py",
            "gyp",
            "ipython"
          ],
          unicodeRegex: true,
          keywords: KEYWORDS,
          illegal: /(<\/|\?)|=>/,
          contains: [
            PROMPT,
            NUMBER,
            {
              // very common convention
              scope: "variable.language",
              match: /\bself\b/
            },
            {
              // eat "if" prior to string so that it won't accidentally be
              // labeled as an f-string
              beginKeywords: "if",
              relevance: 0
            },
            { match: /\bor\b/, scope: "keyword" },
            {
              // Only enter import mode for `from` followed by a module and `import`.
              // Leave `yield from` and `raise ... from` in expression mode.
              begin: regex.either(
                /\bimport\b/,
                regex.concat(/\bfrom\b/, regex.lookahead(IMPORT_FROM))
              ),
              end: /$/,
              keywords: "from import as",
              contains: [hljs.HASH_COMMENT_MODE]
            },
            {
              match: [
                /\./,
                IDENT_RE,
                /(?=\s*\()/
              ],
              scope: {
                2: "title.function.invoke"
              }
            },
            {
              match: [
                /\./,
                IDENT_RE,
                /(?!\s*[\(\[])/
              ],
              scope: {
                2: "property"
              }
            },
            STRING,
            COMMENT_TYPE,
            hljs.HASH_COMMENT_MODE,
            {
              match: [
                /\bdef/,
                /\s+/,
                IDENT_RE
              ],
              scope: {
                1: "keyword",
                3: "title.function"
              },
              contains: [PARAMS]
            },
            {
              variants: [
                {
                  match: [
                    /\bclass/,
                    /\s+/,
                    IDENT_RE,
                    /\s*/,
                    /\(\s*/,
                    IDENT_RE,
                    /\s*\)/
                  ]
                },
                {
                  match: [
                    /\bclass/,
                    /\s+/,
                    IDENT_RE
                  ]
                }
              ],
              scope: {
                1: "keyword",
                3: "title.class",
                6: "title.class.inherited"
              }
            },
            {
              className: "meta",
              begin: /^[\t ]*@/,
              end: /(?=#)|$/,
              contains: [
                NUMBER,
                PARAMS,
                STRING
              ]
            }
          ]
        };
      }
      module.exports = python;
    }
  });

  // node_modules/highlight.js/lib/languages/python-repl.js
  var require_python_repl = __commonJS({
    "node_modules/highlight.js/lib/languages/python-repl.js"(exports, module) {
      function pythonRepl(hljs) {
        return {
          aliases: ["pycon"],
          contains: [
            {
              className: "meta.prompt",
              starts: {
                // a space separates the REPL prefix from the actual code
                // this is purely for cleaner HTML output
                end: / |$/,
                starts: {
                  end: "$",
                  subLanguage: "python"
                }
              },
              variants: [
                { begin: /^>>>(?=[ ]|$)/ },
                { begin: /^\.\.\.(?=[ ]|$)/ }
              ]
            }
          ]
        };
      }
      module.exports = pythonRepl;
    }
  });

  // node_modules/highlight.js/lib/languages/r.js
  var require_r = __commonJS({
    "node_modules/highlight.js/lib/languages/r.js"(exports, module) {
      function r(hljs) {
        const regex = hljs.regex;
        const IDENT_RE = /(?:(?:[a-zA-Z]|\.[._a-zA-Z])[._a-zA-Z0-9]*)|\.(?!\d)/;
        const NUMBER_TYPES_RE = regex.either(
          // Special case: only hexadecimal binary powers can contain fractions
          /0[xX][0-9a-fA-F]+\.[0-9a-fA-F]*[pP][+-]?\d+i?/,
          // Hexadecimal numbers without fraction and optional binary power
          /0[xX][0-9a-fA-F]+(?:[pP][+-]?\d+)?[Li]?/,
          // Decimal numbers
          /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?[Li]?/
        );
        const OPERATORS_RE = /[=!<>:]=|\|\||&&|:::?|<-|<<-|->>|->|\|>|[-+*\/?!$&|:<=>@^~]|\*\*/;
        const PUNCTUATION_RE = regex.either(
          /[()]/,
          /[{}]/,
          /\[\[/,
          /[[\]]/,
          /\\/,
          /,/
        );
        return {
          name: "R",
          keywords: {
            $pattern: IDENT_RE,
            keyword: "function if in break next repeat else for while",
            literal: "NULL NA TRUE FALSE Inf NaN NA_integer_|10 NA_real_|10 NA_character_|10 NA_complex_|10",
            built_in: (
              // Builtin constants
              "LETTERS letters month.abb month.name pi T F abs acos acosh all any anyNA Arg as.call as.character as.complex as.double as.environment as.integer as.logical as.null.default as.numeric as.raw asin asinh atan atanh attr attributes baseenv browser c call ceiling class Conj cos cosh cospi cummax cummin cumprod cumsum digamma dim dimnames emptyenv exp expression floor forceAndCall gamma gc.time globalenv Im interactive invisible is.array is.atomic is.call is.character is.complex is.double is.environment is.expression is.finite is.function is.infinite is.integer is.language is.list is.logical is.matrix is.na is.name is.nan is.null is.numeric is.object is.pairlist is.raw is.recursive is.single is.symbol lazyLoadDBfetch length lgamma list log max min missing Mod names nargs nzchar oldClass on.exit pos.to.env proc.time prod quote range Re rep retracemem return round seq_along seq_len seq.int sign signif sin sinh sinpi sqrt standardGeneric substitute sum switch tan tanh tanpi tracemem trigamma trunc unclass untracemem UseMethod xtfrm"
            )
          },
          contains: [
            // Roxygen comments
            hljs.COMMENT(
              /#'/,
              /$/,
              { contains: [
                {
                  // Handle `@examples` separately to cause all subsequent code
                  // until the next `@`-tag on its own line to be kept as-is,
                  // preventing highlighting. This code is example R code, so nested
                  // doctags shouldn’t be treated as such. See
                  // `test/markup/r/roxygen.txt` for an example.
                  scope: "doctag",
                  match: /@examples/,
                  starts: {
                    end: regex.lookahead(regex.either(
                      // end if another doc comment
                      /\n^#'\s*(?=@[a-zA-Z]+)/,
                      // or a line with no comment
                      /\n^(?!#')/
                    )),
                    endsParent: true
                  }
                },
                {
                  // Handle `@param` to highlight the parameter name following
                  // after.
                  scope: "doctag",
                  begin: "@param",
                  end: /$/,
                  contains: [
                    {
                      scope: "variable",
                      variants: [
                        { match: IDENT_RE },
                        { match: /`(?:\\.|[^`\\]){1,1024}`/ }
                      ],
                      endsParent: true
                    }
                  ]
                },
                {
                  scope: "doctag",
                  match: /@[a-zA-Z]+/
                },
                {
                  scope: "keyword",
                  match: /\\[a-zA-Z]+/
                }
              ] }
            ),
            hljs.HASH_COMMENT_MODE,
            {
              scope: "string",
              contains: [hljs.BACKSLASH_ESCAPE],
              variants: [
                hljs.END_SAME_AS_BEGIN({
                  begin: /[rR]"(-*)\(/,
                  end: /\)(-*)"/
                }),
                hljs.END_SAME_AS_BEGIN({
                  begin: /[rR]"(-*)\{/,
                  end: /\}(-*)"/
                }),
                hljs.END_SAME_AS_BEGIN({
                  begin: /[rR]"(-*)\[/,
                  end: /\](-*)"/
                }),
                hljs.END_SAME_AS_BEGIN({
                  begin: /[rR]'(-*)\(/,
                  end: /\)(-*)'/
                }),
                hljs.END_SAME_AS_BEGIN({
                  begin: /[rR]'(-*)\{/,
                  end: /\}(-*)'/
                }),
                hljs.END_SAME_AS_BEGIN({
                  begin: /[rR]'(-*)\[/,
                  end: /\](-*)'/
                }),
                {
                  begin: '"',
                  end: '"',
                  relevance: 0
                },
                {
                  begin: "'",
                  end: "'",
                  relevance: 0
                }
              ]
            },
            // Matching numbers immediately following punctuation and operators is
            // tricky since we need to look at the character ahead of a number to
            // ensure the number is not part of an identifier, and we cannot use
            // negative look-behind assertions. So instead we explicitly handle all
            // possible combinations of (operator|punctuation), number.
            // TODO: replace with negative look-behind when available
            // { begin: /(?<![a-zA-Z0-9._])0[xX][0-9a-fA-F]+\.[0-9a-fA-F]*[pP][+-]?\d+i?/ },
            // { begin: /(?<![a-zA-Z0-9._])0[xX][0-9a-fA-F]+([pP][+-]?\d+)?[Li]?/ },
            // { begin: /(?<![a-zA-Z0-9._])(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?[Li]?/ }
            {
              relevance: 0,
              variants: [
                {
                  scope: {
                    1: "operator",
                    2: "number"
                  },
                  match: [
                    OPERATORS_RE,
                    NUMBER_TYPES_RE
                  ]
                },
                {
                  scope: {
                    1: "operator",
                    2: "number"
                  },
                  match: [
                    /%[^%]*%/,
                    NUMBER_TYPES_RE
                  ]
                },
                {
                  scope: {
                    1: "punctuation",
                    2: "number"
                  },
                  match: [
                    PUNCTUATION_RE,
                    NUMBER_TYPES_RE
                  ]
                },
                {
                  scope: { 2: "number" },
                  match: [
                    /[^a-zA-Z0-9._]|^/,
                    // not part of an identifier, or start of document
                    NUMBER_TYPES_RE
                  ]
                }
              ]
            },
            // Operators/punctuation when they're not directly followed by numbers
            {
              // Relevance boost for the most common assignment form.
              scope: { 3: "operator" },
              match: [
                IDENT_RE,
                /\s+/,
                /<-/,
                /\s+/
              ]
            },
            {
              scope: "operator",
              relevance: 0,
              variants: [
                { match: OPERATORS_RE },
                { match: /%[^%]*%/ }
              ]
            },
            {
              scope: "punctuation",
              relevance: 0,
              match: PUNCTUATION_RE
            },
            {
              // Escaped identifier
              begin: "`",
              end: "`",
              contains: [{ begin: /\\./ }]
            }
          ]
        };
      }
      module.exports = r;
    }
  });

  // node_modules/highlight.js/lib/languages/rust.js
  var require_rust = __commonJS({
    "node_modules/highlight.js/lib/languages/rust.js"(exports, module) {
      function rust(hljs) {
        const regex = hljs.regex;
        const RAW_IDENTIFIER = /(r#)?/;
        const UNDERSCORE_IDENT_RE = regex.concat(RAW_IDENTIFIER, hljs.UNDERSCORE_IDENT_RE);
        const IDENT_RE = regex.concat(RAW_IDENTIFIER, hljs.IDENT_RE);
        const FUNCTION_INVOKE = {
          scope: "title.function.invoke",
          relevance: 0,
          begin: regex.concat(
            /\b/,
            /(?!(?:let|for|while|if|else|match)\b)/,
            IDENT_RE,
            regex.lookahead(/\s*\(/)
          )
        };
        const META_COMMENT = [
          hljs.C_LINE_COMMENT_MODE,
          hljs.COMMENT("/\\*", "\\*/", { contains: ["self"] })
        ];
        const NUMBER_SUFFIX = "([ui](8|16|32|64|128|size)|f(16|32|64|128))?";
        const KEYWORDS = [
          "abstract",
          "as",
          "async",
          "await",
          "become",
          "box",
          "break",
          "const",
          "continue",
          "crate",
          "do",
          "dyn",
          "else",
          "enum",
          "extern",
          "false",
          "final",
          "fn",
          "for",
          "if",
          "impl",
          "in",
          "let",
          "loop",
          "macro",
          "match",
          "mod",
          "move",
          "mut",
          "override",
          "priv",
          "pub",
          "raw",
          "ref",
          "return",
          "self",
          "Self",
          "static",
          "struct",
          "super",
          "trait",
          "true",
          "try",
          "type",
          "typeof",
          "union",
          "unsafe",
          "unsized",
          "use",
          "virtual",
          "where",
          "while",
          "yield"
        ];
        const LITERALS = [
          "true",
          "false",
          "Some",
          "None",
          "Ok",
          "Err"
        ];
        const BUILTINS = [
          // functions
          "drop ",
          // traits
          "Copy",
          "Send",
          "Sized",
          "Sync",
          "Drop",
          "Fn",
          "FnMut",
          "FnOnce",
          "ToOwned",
          "Clone",
          "Debug",
          "PartialEq",
          "PartialOrd",
          "Eq",
          "Ord",
          "AsRef",
          "AsMut",
          "Into",
          "From",
          "Default",
          "Iterator",
          "Extend",
          "IntoIterator",
          "DoubleEndedIterator",
          "ExactSizeIterator",
          "SliceConcatExt",
          "ToString",
          // macros
          "assert!",
          "assert_eq!",
          "bitflags!",
          "bytes!",
          "cfg!",
          "col!",
          "concat!",
          "concat_idents!",
          "debug_assert!",
          "debug_assert_eq!",
          "env!",
          "eprintln!",
          "panic!",
          "file!",
          "format!",
          "format_args!",
          "include_bytes!",
          "include_str!",
          "line!",
          "local_data_key!",
          "module_path!",
          "option_env!",
          "print!",
          "println!",
          "select!",
          "stringify!",
          "try!",
          "unimplemented!",
          "unreachable!",
          "vec!",
          "write!",
          "writeln!",
          "macro_rules!",
          "assert_ne!",
          "debug_assert_ne!"
        ];
        const QUOTE_STRING = hljs.inherit(hljs.QUOTE_STRING_MODE, {
          begin: /b?"/,
          illegal: null
        });
        const RAW_STRING = hljs.END_SAME_AS_BEGIN({
          scope: "string",
          begin: /b?r(#{0,255})"/,
          end: /"(#{0,255})/
        });
        const CHARACTER = {
          scope: "string",
          begin: /b?'/,
          end: /'/,
          contains: [
            {
              scope: "char.escape",
              match: /\\('|"|\\|\w|x\w{2}|u\w{4}|U\w{8})/
            }
          ]
        };
        const TYPES = [
          "i8",
          "i16",
          "i32",
          "i64",
          "i128",
          "isize",
          "u8",
          "u16",
          "u32",
          "u64",
          "u128",
          "usize",
          "f16",
          "f32",
          "f64",
          "f128",
          "str",
          "char",
          "bool",
          "Box",
          "Option",
          "Result",
          "String",
          "Vec"
        ];
        return {
          name: "Rust",
          aliases: ["rs"],
          keywords: {
            $pattern: hljs.IDENT_RE + "!?",
            type: TYPES,
            keyword: KEYWORDS,
            literal: LITERALS,
            built_in: BUILTINS
          },
          illegal: "</",
          contains: [
            hljs.C_LINE_COMMENT_MODE,
            hljs.COMMENT("/\\*", "\\*/", { contains: ["self"] }),
            QUOTE_STRING,
            {
              scope: "symbol",
              // negative lookahead to avoid matching `'`
              begin: /'[a-zA-Z_][a-zA-Z0-9_]*(?!')/
            },
            RAW_STRING,
            CHARACTER,
            {
              scope: "number",
              variants: [
                { begin: "\\b0b([01_]+)" + NUMBER_SUFFIX },
                { begin: "\\b0o([0-7_]+)" + NUMBER_SUFFIX },
                { begin: "\\b0x([A-Fa-f0-9_]+)" + NUMBER_SUFFIX },
                { begin: "\\b(\\d[\\d_]*(\\.[0-9_]+)?([eE][+-]?[0-9_]+)?)" + NUMBER_SUFFIX }
              ],
              relevance: 0
            },
            {
              begin: [
                /\bsafe/,
                /\s+/,
                /extern/
              ],
              scope: {
                1: "keyword",
                3: "keyword"
              }
            },
            {
              begin: [
                /fn/,
                /\s+/,
                UNDERSCORE_IDENT_RE
              ],
              scope: {
                1: "keyword",
                3: "title.function"
              }
            },
            {
              scope: "meta",
              begin: "#!?\\[",
              end: "\\]",
              contains: [
                ...META_COMMENT,
                QUOTE_STRING,
                RAW_STRING,
                CHARACTER,
                {
                  variants: [
                    {
                      begin: /\(/,
                      end: /\)/
                    },
                    {
                      begin: /\[/,
                      end: /\]/
                    },
                    {
                      begin: /\{/,
                      end: /\}/
                    }
                  ],
                  contains: [
                    "self",
                    ...META_COMMENT,
                    QUOTE_STRING,
                    RAW_STRING,
                    CHARACTER
                  ]
                }
              ]
            },
            {
              begin: [
                /let/,
                /\s+/,
                /(?:mut\s+)?/,
                UNDERSCORE_IDENT_RE
              ],
              scope: {
                1: "keyword",
                3: "keyword",
                4: "variable"
              }
            },
            // must come before impl/for rule later
            {
              begin: [
                /for/,
                /\s+/,
                UNDERSCORE_IDENT_RE,
                /\s+/,
                /in/
              ],
              scope: {
                1: "keyword",
                3: "variable",
                5: "keyword"
              }
            },
            {
              begin: [
                /type/,
                /\s+/,
                UNDERSCORE_IDENT_RE
              ],
              scope: {
                1: "keyword",
                3: "title.class"
              }
            },
            {
              begin: [
                /(?:trait|enum|struct|union|impl|for)/,
                /\s+/,
                UNDERSCORE_IDENT_RE
              ],
              scope: {
                1: "keyword",
                3: "title.class"
              }
            },
            {
              begin: hljs.IDENT_RE + "::",
              keywords: {
                keyword: "Self",
                built_in: BUILTINS,
                type: TYPES
              }
            },
            {
              scope: "punctuation",
              begin: "->"
            },
            FUNCTION_INVOKE
          ]
        };
      }
      module.exports = rust;
    }
  });

  // node_modules/highlight.js/lib/languages/scss.js
  var require_scss = __commonJS({
    "node_modules/highlight.js/lib/languages/scss.js"(exports, module) {
      var ESCAPE_RE = "\\\\(?:[\\da-fA-F]{6}(?=[\\da-fA-F])|[\\da-fA-F]{1,6}(?![\\da-fA-F]) ?|[^\\da-fA-F\\r\\n])";
      var SELECTOR_IDENT_RE = (first, rest) => "(?:" + first + "|" + ESCAPE_RE + ")(?:" + rest + "|" + ESCAPE_RE + ")*";
      var CSS_LENGTH_UNITS = [
        "svmin",
        "svmax",
        "lvmin",
        "lvmax",
        "dvmin",
        "dvmax",
        "cqmin",
        "cqmax",
        "vmin",
        "vmax",
        "dpcm",
        "dppx",
        "grad",
        "turn",
        "svw",
        "svh",
        "svi",
        "svb",
        "lvw",
        "lvh",
        "lvi",
        "lvb",
        "dvw",
        "dvh",
        "dvi",
        "dvb",
        "cqw",
        "cqh",
        "cqi",
        "cqb",
        "rem",
        "dpi",
        "kHz",
        "deg",
        "rad",
        "em",
        "ex",
        "ch",
        "vw",
        "vh",
        "vi",
        "vb",
        "cm",
        "mm",
        "in",
        "pt",
        "pc",
        "px",
        "Hz",
        "ms",
        "%",
        "s"
      ];
      var MODES = (hljs) => {
        const regex = hljs.regex;
        return {
          IMPORTANT: {
            scope: "meta",
            begin: "!important"
          },
          BLOCK_COMMENT: hljs.C_BLOCK_COMMENT_MODE,
          HEXCOLOR: {
            scope: "number",
            begin: /#(([0-9a-fA-F]{3,4})|(([0-9a-fA-F]{2}){3,4}))\b/
          },
          UNICODE_RANGE: {
            scope: "number",
            begin: /\b[Uu]\+[0-9A-Fa-f][0-9A-Fa-f?]{0,5}(-[0-9A-Fa-f][0-9A-Fa-f]{0,5})?/
          },
          FUNCTION_DISPATCH: {
            className: "built_in",
            begin: /[\w-]+(?=\()/
          },
          // url() and Less data-uri() take a quoted string or an unquoted URL token.
          // The name is scoped here so it is not eaten before FUNCTION_DISPATCH, and
          // the opening parenthesis is consumed but not scoped. Quoted arguments stay
          // real strings, including data-uri's two-string form. An unquoted token may
          // contain commas (data URLs). A comma does not start a token, so it stays
          // plain between data-uri's quoted arguments. The mode also ends at a newline
          // so a missing ')' cannot consume the next rule.
          URL_FUNCTION: {
            begin: [/\b(?:url|data-uri)\b/, /\(/],
            beginScope: { 1: "built_in" },
            end: /\)|\n/,
            // A missing ')' must not scan into the next rule for a later parenthesis.
            endsWithParent: true,
            contains: [
              hljs.APOS_STRING_MODE,
              hljs.QUOTE_STRING_MODE,
              {
                scope: "string",
                // Do not start on a brace; that belongs to the surrounding rule.
                begin: /[^)\s,'"{}]/,
                end: /(?=[)\s'"{}])/
              }
            ]
          },
          ATTRIBUTE_SELECTOR_MODE: {
            scope: "selector-attr",
            begin: /\[/,
            end: /\]/,
            illegal: "$",
            contains: [
              hljs.APOS_STRING_MODE,
              hljs.QUOTE_STRING_MODE
            ]
          },
          CSS_NUMBER_MODE: {
            scope: "number",
            begin: regex.concat(
              hljs.NUMBER_RE,
              regex.optional(regex.either(...CSS_LENGTH_UNITS))
            )
          },
          // Consume identifiers before CSS_NUMBER_MODE can split a digit after '-'.
          // preserve-3d / --gray-500 start at a letter; --3d starts at '--', before
          // the number rule can match the digit. Forward scan only: no lookbehind
          // (v11) and no callback. relevance 0 so idents do not affect autodetection.
          CSS_IDENTIFIER: {
            match: /[a-zA-Z_][a-zA-Z0-9_-]*|--[0-9][a-zA-Z0-9_-]*/,
            relevance: 0
          },
          CSS_VARIABLE: {
            // A dashed identifier can start with another hyphen or a digit after '--'.
            scope: "attr",
            match: /--[A-Za-z0-9_-]+/
          },
          // `from` / `to` keyframe selectors (scoped like CSS does it). Only a whole
          // word whose next token is `{`, `,`, end of line, or the start of a
          // comment. Comment rules already in the grammar consume the comment; do
          // not lex it here. Leave `to right`, `@for $i from 1 through 3`, and
          // `&-leave-to {}` alone.
          KEYFRAME_POSITION: {
            match: [
              /(?:^|[\s,{}])/,
              /(?:from|to)(?=\s*(?:\/\*|\/\/|[{,]|$))/
            ],
            scope: { 2: "selector-tag" }
          }
        };
      };
      var HTML_TAGS = [
        "a",
        "abbr",
        "address",
        "article",
        "aside",
        "audio",
        "b",
        "blockquote",
        "body",
        "button",
        "canvas",
        "caption",
        "cite",
        "code",
        "dd",
        "del",
        "details",
        "dfn",
        "div",
        "dl",
        "dt",
        "em",
        "fieldset",
        "figcaption",
        "figure",
        "footer",
        "form",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "header",
        "hgroup",
        "html",
        "i",
        "iframe",
        "img",
        "input",
        "ins",
        "kbd",
        "label",
        "legend",
        "li",
        "main",
        "mark",
        "menu",
        "nav",
        "object",
        "ol",
        "optgroup",
        "option",
        "p",
        "picture",
        "q",
        "quote",
        "samp",
        "section",
        "select",
        "source",
        "span",
        "strong",
        "summary",
        "sup",
        "table",
        "tbody",
        "td",
        "textarea",
        "tfoot",
        "th",
        "thead",
        "time",
        "tr",
        "ul",
        "var",
        "video"
      ];
      var SVG_TAGS = [
        "defs",
        "g",
        "marker",
        "mask",
        "pattern",
        "svg",
        "switch",
        "symbol",
        "feBlend",
        "feColorMatrix",
        "feComponentTransfer",
        "feComposite",
        "feConvolveMatrix",
        "feDiffuseLighting",
        "feDisplacementMap",
        "feFlood",
        "feGaussianBlur",
        "feImage",
        "feMerge",
        "feMorphology",
        "feOffset",
        "feSpecularLighting",
        "feTile",
        "feTurbulence",
        "linearGradient",
        "radialGradient",
        "stop",
        "circle",
        "ellipse",
        "image",
        "line",
        "path",
        "polygon",
        "polyline",
        "rect",
        "text",
        "use",
        "textPath",
        "tspan",
        "foreignObject",
        "clipPath"
      ];
      var TAGS = [
        ...HTML_TAGS,
        ...SVG_TAGS
      ];
      var SCOPE_AT_RULE = (hljs, modes, {
        lineComments = false,
        selectorInterpolation
      } = {}) => {
        const regex = hljs.regex;
        const comments = lineComments ? [hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE] : [hljs.C_BLOCK_COMMENT_MODE];
        const ident = SELECTOR_IDENT_RE("[a-zA-Z_-]", "[a-zA-Z0-9_-]");
        const id = SELECTOR_IDENT_RE("[a-zA-Z0-9_-]", "[a-zA-Z0-9_-]");
        const selectorGroup = {
          begin: /\(/,
          end: /\)/,
          contains: [
            ...comments,
            modes.ATTRIBUTE_SELECTOR_MODE,
            ...selectorInterpolation ? [selectorInterpolation] : [],
            { match: regex.concat(/\./, ident), scope: "selector-class" },
            { match: regex.concat(/#/, id), scope: "selector-id" },
            {
              match: regex.concat(/::?/, "(?:" + PSEUDO_SELECTORS.join("|") + ")", /(?![\w-])/),
              scope: "selector-pseudo"
            },
            "self"
          ]
        };
        return {
          // Less may use this name for a variable, a ruleset call, or a map lookup.
          begin: /@scope(?!\s*(?::|\[|\(\s*\)))(?=[\s({]|\/\*|$)/,
          beginScope: "keyword",
          end: /(?=[{};])/,
          keywords: { $pattern: /[a-z-]+/, keyword: "to" },
          contains: [...comments, selectorGroup]
        };
      };
      var MEDIA_FEATURES = [
        "any-hover",
        "any-pointer",
        "aspect-ratio",
        "color",
        "color-gamut",
        "color-index",
        "device-aspect-ratio",
        "device-height",
        "device-width",
        "display-mode",
        "dynamic-range",
        "forced-colors",
        "grid",
        "height",
        "hover",
        "inverted-colors",
        "monochrome",
        "orientation",
        "overflow-block",
        "overflow-inline",
        "pointer",
        "prefers-color-scheme",
        "prefers-contrast",
        "prefers-reduced-data",
        "prefers-reduced-motion",
        "prefers-reduced-transparency",
        "resolution",
        "scan",
        "scripting",
        "update",
        "video-dynamic-range",
        "width",
        // TODO: find a better solution?
        "min-width",
        "max-width",
        "min-height",
        "max-height"
      ].sort().reverse();
      var PSEUDO_CLASSES = [
        "active",
        "any-link",
        "blank",
        "checked",
        "current",
        "default",
        "defined",
        "dir",
        // dir()
        "disabled",
        "drop",
        "empty",
        "enabled",
        "first",
        "first-child",
        "first-of-type",
        "fullscreen",
        "future",
        "focus",
        "focus-visible",
        "focus-within",
        "has",
        // has()
        "host",
        // host or host()
        "host-context",
        // host-context()
        "hover",
        "indeterminate",
        "in-range",
        "invalid",
        "is",
        // is()
        "lang",
        // lang()
        "last-child",
        "last-of-type",
        "left",
        "link",
        "local-link",
        "not",
        // not()
        "nth-child",
        // nth-child()
        "nth-col",
        // nth-col()
        "nth-last-child",
        // nth-last-child()
        "nth-last-col",
        // nth-last-col()
        "nth-last-of-type",
        //nth-last-of-type()
        "nth-of-type",
        //nth-of-type()
        "only-child",
        "only-of-type",
        "optional",
        "out-of-range",
        "past",
        "placeholder-shown",
        "read-only",
        "read-write",
        "required",
        "right",
        "root",
        "scope",
        "target",
        "target-within",
        "user-invalid",
        "valid",
        "visited",
        "where"
        // where()
      ].sort().reverse();
      var DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS = [
        "checkmark",
        "details-content",
        "file-selector-button",
        "picker",
        "picker-icon"
      ];
      var PSEUDO_ELEMENTS = [
        ...DETAIL_AND_FORM_CONTROL_PSEUDO_ELEMENTS,
        "after",
        "backdrop",
        "before",
        "cue",
        "cue-region",
        "first-letter",
        "first-line",
        "grammar-error",
        "highlight",
        "marker",
        "part",
        "placeholder",
        "search-text",
        "selection",
        "slotted",
        "spelling-error",
        "target-text",
        "view-transition",
        "view-transition-group",
        "view-transition-group-children",
        "view-transition-image-pair",
        "view-transition-old",
        "view-transition-new"
      ].sort().reverse();
      var ATTRIBUTES = [
        "accent-color",
        "align-content",
        "align-items",
        "align-self",
        "alignment-baseline",
        "all",
        "anchor-name",
        "anchor-scope",
        "animation",
        "animation-composition",
        "animation-delay",
        "animation-direction",
        "animation-duration",
        "animation-fill-mode",
        "animation-iteration-count",
        "animation-name",
        "animation-play-state",
        "animation-range",
        "animation-range-end",
        "animation-range-start",
        "animation-timeline",
        "animation-timing-function",
        "appearance",
        "aspect-ratio",
        "backdrop-filter",
        "backface-visibility",
        "background",
        "background-attachment",
        "background-blend-mode",
        "background-clip",
        "background-color",
        "background-image",
        "background-origin",
        "background-position",
        "background-position-x",
        "background-position-y",
        "background-repeat",
        "background-size",
        "baseline-shift",
        "block-size",
        "border",
        "border-block",
        "border-block-color",
        "border-block-end",
        "border-block-end-color",
        "border-block-end-style",
        "border-block-end-width",
        "border-block-start",
        "border-block-start-color",
        "border-block-start-style",
        "border-block-start-width",
        "border-block-style",
        "border-block-width",
        "border-bottom",
        "border-bottom-color",
        "border-bottom-left-radius",
        "border-bottom-right-radius",
        "border-bottom-style",
        "border-bottom-width",
        "border-collapse",
        "border-color",
        "border-end-end-radius",
        "border-end-start-radius",
        "border-image",
        "border-image-outset",
        "border-image-repeat",
        "border-image-slice",
        "border-image-source",
        "border-image-width",
        "border-inline",
        "border-inline-color",
        "border-inline-end",
        "border-inline-end-color",
        "border-inline-end-style",
        "border-inline-end-width",
        "border-inline-start",
        "border-inline-start-color",
        "border-inline-start-style",
        "border-inline-start-width",
        "border-inline-style",
        "border-inline-width",
        "border-left",
        "border-left-color",
        "border-left-style",
        "border-left-width",
        "border-radius",
        "border-right",
        "border-right-color",
        "border-right-style",
        "border-right-width",
        "border-spacing",
        "border-start-end-radius",
        "border-start-start-radius",
        "border-style",
        "border-top",
        "border-top-color",
        "border-top-left-radius",
        "border-top-right-radius",
        "border-top-style",
        "border-top-width",
        "border-width",
        "bottom",
        "box-align",
        "box-decoration-break",
        "box-direction",
        "box-flex",
        "box-flex-group",
        "box-lines",
        "box-ordinal-group",
        "box-orient",
        "box-pack",
        "box-shadow",
        "box-sizing",
        "break-after",
        "break-before",
        "break-inside",
        "caption-side",
        "caret-color",
        "clear",
        "clip",
        "clip-path",
        "clip-rule",
        "color",
        "color-interpolation",
        "color-interpolation-filters",
        "color-profile",
        "color-rendering",
        "color-scheme",
        "column-count",
        "column-fill",
        "column-gap",
        "column-rule",
        "column-rule-color",
        "column-rule-style",
        "column-rule-width",
        "column-span",
        "column-width",
        "columns",
        "contain",
        "contain-intrinsic-block-size",
        "contain-intrinsic-height",
        "contain-intrinsic-inline-size",
        "contain-intrinsic-size",
        "contain-intrinsic-width",
        "container",
        "container-name",
        "container-type",
        "content",
        "content-visibility",
        "corner-bottom-left-shape",
        "corner-bottom-right-shape",
        "corner-shape",
        "corner-top-left-shape",
        "corner-top-right-shape",
        "counter-increment",
        "counter-reset",
        "counter-set",
        "cue",
        "cue-after",
        "cue-before",
        "cursor",
        "cx",
        "cy",
        "direction",
        "display",
        "dominant-baseline",
        "empty-cells",
        "enable-background",
        "field-sizing",
        "fill",
        "fill-opacity",
        "fill-rule",
        "filter",
        "flex",
        "flex-basis",
        "flex-direction",
        "flex-flow",
        "flex-grow",
        "flex-shrink",
        "flex-wrap",
        "float",
        "flood-color",
        "flood-opacity",
        "flow",
        "font",
        "font-display",
        "font-family",
        "font-feature-settings",
        "font-kerning",
        "font-language-override",
        "font-optical-sizing",
        "font-palette",
        "font-size",
        "font-size-adjust",
        "font-smooth",
        "font-smoothing",
        "font-stretch",
        "font-style",
        "font-synthesis",
        "font-synthesis-position",
        "font-synthesis-small-caps",
        "font-synthesis-style",
        "font-synthesis-weight",
        "font-variant",
        "font-variant-alternates",
        "font-variant-caps",
        "font-variant-east-asian",
        "font-variant-emoji",
        "font-variant-ligatures",
        "font-variant-numeric",
        "font-variant-position",
        "font-variation-settings",
        "font-weight",
        "forced-color-adjust",
        "gap",
        "glyph-orientation-horizontal",
        "glyph-orientation-vertical",
        "grid",
        "grid-area",
        "grid-auto-columns",
        "grid-auto-flow",
        "grid-auto-rows",
        "grid-column",
        "grid-column-end",
        "grid-column-start",
        "grid-gap",
        "grid-row",
        "grid-row-end",
        "grid-row-start",
        "grid-template",
        "grid-template-areas",
        "grid-template-columns",
        "grid-template-rows",
        "hanging-punctuation",
        "height",
        "hyphenate-character",
        "hyphenate-limit-chars",
        "hyphens",
        "icon",
        "image-orientation",
        "image-rendering",
        "image-resolution",
        "ime-mode",
        "initial-letter",
        "initial-letter-align",
        "inline-size",
        "inset",
        "inset-area",
        "inset-block",
        "inset-block-end",
        "inset-block-start",
        "inset-inline",
        "inset-inline-end",
        "inset-inline-start",
        "isolation",
        "justify-content",
        "justify-items",
        "justify-self",
        "kerning",
        "left",
        "letter-spacing",
        "lighting-color",
        "line-break",
        "line-height",
        "line-height-step",
        "list-style",
        "list-style-image",
        "list-style-position",
        "list-style-type",
        "margin",
        "margin-block",
        "margin-block-end",
        "margin-block-start",
        "margin-bottom",
        "margin-inline",
        "margin-inline-end",
        "margin-inline-start",
        "margin-left",
        "margin-right",
        "margin-top",
        "margin-trim",
        "marker",
        "marker-end",
        "marker-mid",
        "marker-start",
        "marks",
        "mask",
        "mask-border",
        "mask-border-mode",
        "mask-border-outset",
        "mask-border-repeat",
        "mask-border-slice",
        "mask-border-source",
        "mask-border-width",
        "mask-clip",
        "mask-composite",
        "mask-image",
        "mask-mode",
        "mask-origin",
        "mask-position",
        "mask-repeat",
        "mask-size",
        "mask-type",
        "masonry-auto-flow",
        "math-depth",
        "math-shift",
        "math-style",
        "max-block-size",
        "max-height",
        "max-inline-size",
        "max-width",
        "min-block-size",
        "min-height",
        "min-inline-size",
        "min-width",
        "mix-blend-mode",
        "nav-down",
        "nav-index",
        "nav-left",
        "nav-right",
        "nav-up",
        "none",
        "normal",
        "object-fit",
        "object-position",
        "offset",
        "offset-anchor",
        "offset-distance",
        "offset-path",
        "offset-position",
        "offset-rotate",
        "opacity",
        "order",
        "orphans",
        "outline",
        "outline-color",
        "outline-offset",
        "outline-style",
        "outline-width",
        "overflow",
        "overflow-anchor",
        "overflow-block",
        "overflow-clip-margin",
        "overflow-inline",
        "overflow-wrap",
        "overflow-x",
        "overflow-y",
        "overlay",
        "overscroll-behavior",
        "overscroll-behavior-block",
        "overscroll-behavior-inline",
        "overscroll-behavior-x",
        "overscroll-behavior-y",
        "padding",
        "padding-block",
        "padding-block-end",
        "padding-block-start",
        "padding-bottom",
        "padding-inline",
        "padding-inline-end",
        "padding-inline-start",
        "padding-left",
        "padding-right",
        "padding-top",
        "page",
        "page-break-after",
        "page-break-before",
        "page-break-inside",
        "paint-order",
        "pause",
        "pause-after",
        "pause-before",
        "perspective",
        "perspective-origin",
        "place-content",
        "place-items",
        "place-self",
        "pointer-events",
        "position",
        "position-anchor",
        "position-area",
        "position-try",
        "position-try-fallbacks",
        "position-try-order",
        "position-visibility",
        "print-color-adjust",
        "quotes",
        "r",
        "resize",
        "rest",
        "rest-after",
        "rest-before",
        "right",
        "rotate",
        "row-gap",
        "ruby-align",
        "ruby-position",
        "scale",
        "scroll-behavior",
        "scroll-margin",
        "scroll-margin-block",
        "scroll-margin-block-end",
        "scroll-margin-block-start",
        "scroll-margin-bottom",
        "scroll-margin-inline",
        "scroll-margin-inline-end",
        "scroll-margin-inline-start",
        "scroll-margin-left",
        "scroll-margin-right",
        "scroll-margin-top",
        "scroll-padding",
        "scroll-padding-block",
        "scroll-padding-block-end",
        "scroll-padding-block-start",
        "scroll-padding-bottom",
        "scroll-padding-inline",
        "scroll-padding-inline-end",
        "scroll-padding-inline-start",
        "scroll-padding-left",
        "scroll-padding-right",
        "scroll-padding-top",
        "scroll-snap-align",
        "scroll-snap-stop",
        "scroll-snap-type",
        "scroll-timeline",
        "scroll-timeline-axis",
        "scroll-timeline-name",
        "scrollbar-color",
        "scrollbar-gutter",
        "scrollbar-width",
        "shape-image-threshold",
        "shape-margin",
        "shape-outside",
        "shape-rendering",
        "speak",
        "speak-as",
        "src",
        // @font-face
        "stop-color",
        "stop-opacity",
        "stroke",
        "stroke-dasharray",
        "stroke-dashoffset",
        "stroke-linecap",
        "stroke-linejoin",
        "stroke-miterlimit",
        "stroke-opacity",
        "stroke-width",
        "tab-size",
        "table-layout",
        "text-align",
        "text-align-all",
        "text-align-last",
        "text-anchor",
        "text-combine-upright",
        "text-decoration",
        "text-decoration-color",
        "text-decoration-line",
        "text-decoration-skip",
        "text-decoration-skip-ink",
        "text-decoration-style",
        "text-decoration-thickness",
        "text-emphasis",
        "text-emphasis-color",
        "text-emphasis-position",
        "text-emphasis-style",
        "text-indent",
        "text-justify",
        "text-orientation",
        "text-overflow",
        "text-rendering",
        "text-shadow",
        "text-size-adjust",
        "text-transform",
        "text-underline-offset",
        "text-underline-position",
        "text-wrap",
        "text-wrap-mode",
        "text-wrap-style",
        "timeline-scope",
        "top",
        "touch-action",
        "transform",
        "transform-box",
        "transform-origin",
        "transform-style",
        "transition",
        "transition-behavior",
        "transition-delay",
        "transition-duration",
        "transition-property",
        "transition-timing-function",
        "translate",
        "unicode-bidi",
        "unicode-range",
        "user-modify",
        "user-select",
        "vector-effect",
        "vertical-align",
        "view-timeline",
        "view-timeline-axis",
        "view-timeline-inset",
        "view-timeline-name",
        "view-transition-class",
        "view-transition-group",
        "view-transition-name",
        "view-transition-scope",
        "visibility",
        "voice-balance",
        "voice-duration",
        "voice-family",
        "voice-pitch",
        "voice-range",
        "voice-rate",
        "voice-stress",
        "voice-volume",
        "white-space",
        "white-space-collapse",
        "widows",
        "width",
        "will-change",
        "word-break",
        "word-spacing",
        "word-wrap",
        "writing-mode",
        "x",
        "y",
        "z-index",
        "zoom"
      ].sort().reverse();
      var COUNTER_STYLE_DESCRIPTORS = [
        "additive-symbols",
        "fallback",
        "negative",
        "pad",
        "prefix",
        "range",
        "speak-as",
        "suffix",
        "symbols",
        "system"
      ];
      var COUNTER_STYLE_AT_RULE = (hljs, modes, { lineComments = false } = {}) => {
        const regex = hljs.regex;
        const comments = lineComments ? [hljs.C_BLOCK_COMMENT_MODE, hljs.C_LINE_COMMENT_MODE] : [hljs.C_BLOCK_COMMENT_MODE];
        const trivia = /(?:[\t\n\f\r ]|\/\*(?:[^*]|\*(?!\/))*\*\/)/;
        const ident = SELECTOR_IDENT_RE("[a-zA-Z_\\u0080-\\uffff-]", "[a-zA-Z0-9_\\u0080-\\uffff-]");
        const values = [
          ...comments,
          hljs.QUOTE_STRING_MODE,
          hljs.APOS_STRING_MODE,
          modes.CSS_NUMBER_MODE,
          modes.FUNCTION_DISPATCH
        ];
        const parameters = {
          begin: /\(/,
          end: /\)/,
          contains: [...values, "self"]
        };
        return {
          begin: regex.concat(
            /@counter-style/,
            regex.lookahead(regex.concat(trivia, "+", ident, trivia, "*", /\{/))
          ),
          beginScope: "keyword",
          end: /\}/,
          contains: [
            ...comments,
            {
              begin: [
                /(?:^|[\s;{])/,
                regex.either(...COUNTER_STYLE_DESCRIPTORS),
                regex.lookahead(regex.concat(trivia, "*", /:/))
              ],
              beginScope: { 2: "attribute" },
              end: /(?=[;}])/,
              contains: [...values, parameters]
            }
          ]
        };
      };
      var PSEUDO_SELECTORS = PSEUDO_CLASSES.concat(PSEUDO_ELEMENTS).sort().reverse();
      function scss(hljs) {
        const modes = MODES(hljs);
        const PSEUDO_ELEMENTS$1 = PSEUDO_ELEMENTS;
        const PSEUDO_CLASSES$1 = PSEUDO_CLASSES;
        const AT_IDENTIFIER = "@[a-z-]+";
        const AT_MODIFIERS = "and or not only";
        const IDENT_RE = "[a-zA-Z-][a-zA-Z0-9_-]*";
        const VARIABLE = {
          className: "variable",
          begin: "(\\$" + IDENT_RE + ")\\b",
          relevance: 0
        };
        return {
          name: "SCSS",
          case_insensitive: true,
          illegal: "[=/|']",
          contains: [
            hljs.C_LINE_COMMENT_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            COUNTER_STYLE_AT_RULE(hljs, modes, { lineComments: true }),
            // to recognize keyframe 40% etc which are outside the scope of our
            // attribute value mode
            modes.CSS_NUMBER_MODE,
            {
              className: "selector-id",
              begin: "#" + SELECTOR_IDENT_RE("[A-Za-z0-9_-]", "[A-Za-z0-9_-]"),
              relevance: 0
            },
            {
              className: "selector-class",
              begin: "\\." + SELECTOR_IDENT_RE("[A-Za-z0-9_-]", "[A-Za-z0-9_-]"),
              relevance: 0
            },
            modes.ATTRIBUTE_SELECTOR_MODE,
            {
              className: "selector-tag",
              begin: "\\b(" + TAGS.join("|") + ")\\b",
              // was there, before, but why?
              relevance: 0
            },
            modes.KEYFRAME_POSITION,
            {
              className: "selector-pseudo",
              begin: ":(" + PSEUDO_CLASSES$1.join("|") + ")"
            },
            {
              className: "selector-pseudo",
              begin: ":(:)?(" + PSEUDO_ELEMENTS$1.join("|") + ")"
            },
            VARIABLE,
            {
              // pseudo-selector params
              begin: /\(/,
              end: /\)/,
              contains: [modes.CSS_NUMBER_MODE]
            },
            modes.CSS_VARIABLE,
            {
              className: "attribute",
              begin: "\\b(" + ATTRIBUTES.join("|") + ")\\b"
            },
            { begin: "\\b(whitespace|wait|w-resize|visible|vertical-text|vertical-ideographic|uppercase|upper-roman|upper-alpha|underline|transparent|top|thin|thick|text|text-top|text-bottom|tb-rl|table-header-group|table-footer-group|sw-resize|super|strict|static|square|solid|small-caps|separate|se-resize|scroll|s-resize|rtl|row-resize|ridge|right|repeat|repeat-y|repeat-x|relative|progress|pointer|overline|outside|outset|oblique|nowrap|not-allowed|normal|none|nw-resize|no-repeat|no-drop|newspaper|ne-resize|n-resize|move|middle|medium|ltr|lr-tb|lowercase|lower-roman|lower-alpha|loose|list-item|line|line-through|line-edge|lighter|left|keep-all|justify|italic|inter-word|inter-ideograph|inside|inset|inline|inline-block|inherit|inactive|ideograph-space|ideograph-parenthesis|ideograph-numeric|ideograph-alpha|horizontal|hidden|help|hand|groove|fixed|ellipsis|e-resize|double|dotted|distribute|distribute-space|distribute-letter|distribute-all-lines|disc|disabled|default|decimal|dashed|crosshair|collapse|col-resize|circle|char|center|capitalize|break-word|break-all|bottom|both|bolder|bold|block|bidi-override|below|baseline|auto|always|all-scroll|absolute|table|table-cell)\\b" },
            {
              begin: /:/,
              end: /[;}{]/,
              relevance: 0,
              contains: [
                modes.BLOCK_COMMENT,
                VARIABLE,
                modes.HEXCOLOR,
                modes.CSS_NUMBER_MODE,
                modes.UNICODE_RANGE,
                hljs.QUOTE_STRING_MODE,
                hljs.APOS_STRING_MODE,
                modes.IMPORTANT,
                modes.URL_FUNCTION,
                modes.FUNCTION_DISPATCH,
                // property values only; @media uses its own number mode
                modes.CSS_IDENTIFIER
              ]
            },
            // matching these here allows us to treat them more like regular CSS
            // rules so everything between the {} gets regular rule highlighting,
            // which is what we want for page and font-face
            {
              begin: "@(page|font-face)",
              keywords: {
                $pattern: AT_IDENTIFIER,
                keyword: "@page @font-face"
              }
            },
            SCOPE_AT_RULE(hljs, modes, { lineComments: true }),
            {
              begin: "@",
              end: "[{;]",
              returnBegin: true,
              keywords: {
                $pattern: /[a-z-]+/,
                keyword: AT_MODIFIERS,
                attribute: MEDIA_FEATURES.join(" ")
              },
              contains: [
                hljs.C_LINE_COMMENT_MODE,
                hljs.C_BLOCK_COMMENT_MODE,
                {
                  begin: AT_IDENTIFIER,
                  className: "keyword"
                },
                {
                  match: /\bselector(?=\()/,
                  scope: "built_in"
                },
                {
                  begin: /[a-z-]+(?=:)/,
                  className: "attribute"
                },
                VARIABLE,
                hljs.QUOTE_STRING_MODE,
                hljs.APOS_STRING_MODE,
                modes.HEXCOLOR,
                modes.CSS_NUMBER_MODE
              ]
            },
            modes.FUNCTION_DISPATCH
          ]
        };
      }
      module.exports = scss;
    }
  });

  // node_modules/highlight.js/lib/languages/shell.js
  var require_shell = __commonJS({
    "node_modules/highlight.js/lib/languages/shell.js"(exports, module) {
      function shell(hljs) {
        return {
          name: "Shell Session",
          aliases: [
            "console",
            "shellsession"
          ],
          contains: [
            {
              className: "meta.prompt",
              // We cannot add \s (spaces) in the regular expression otherwise it will be too broad and produce unexpected result.
              // For instance, in the following example, it would match "echo /path/to/home >" as a prompt:
              // echo /path/to/home > t.exe
              begin: /^\s{0,3}[./~\w\d[\]()@-]*[>%$#][ ]?/,
              starts: {
                end: /[^\\](?=\s*$)/,
                subLanguage: "bash"
              }
            }
          ]
        };
      }
      module.exports = shell;
    }
  });

  // node_modules/highlight.js/lib/languages/sql.js
  var require_sql = __commonJS({
    "node_modules/highlight.js/lib/languages/sql.js"(exports, module) {
      function sql(hljs) {
        const regex = hljs.regex;
        const COMMENT_MODE = hljs.COMMENT("--", "$");
        const STRING = {
          scope: "string",
          variants: [
            {
              begin: /'/,
              end: /'/,
              contains: [{ match: /''/ }]
            }
          ]
        };
        const QUOTED_IDENTIFIER = {
          begin: /"/,
          end: /"/,
          contains: [{ match: /""/ }]
        };
        const LITERALS = [
          "true",
          "false",
          // Not sure it's correct to call NULL literal, and clauses like IS [NOT] NULL look strange that way.
          // "null",
          "unknown"
        ];
        const MULTI_WORD_TYPES = [
          "double precision",
          "large object",
          "with timezone",
          "without timezone"
        ];
        const TYPES = [
          "bigint",
          "binary",
          "blob",
          "boolean",
          "char",
          "character",
          "clob",
          "date",
          "dec",
          "decfloat",
          "decimal",
          "float",
          "int",
          "integer",
          "interval",
          "nchar",
          "nclob",
          "national",
          "numeric",
          "real",
          "row",
          "smallint",
          "time",
          "timestamp",
          "varchar",
          "varying",
          // modifier (character varying)
          "varbinary"
        ];
        const NON_RESERVED_WORDS = [
          "add",
          "asc",
          "collation",
          "desc",
          "final",
          "first",
          "last",
          "view"
        ];
        const RESERVED_WORDS = [
          "abs",
          "acos",
          "all",
          "allocate",
          "alter",
          "and",
          "any",
          "are",
          "array",
          "array_agg",
          "array_max_cardinality",
          "as",
          "asensitive",
          "asin",
          "asymmetric",
          "at",
          "atan",
          "atomic",
          "authorization",
          "avg",
          "begin",
          "begin_frame",
          "begin_partition",
          "between",
          "bigint",
          "binary",
          "blob",
          "boolean",
          "both",
          "by",
          "call",
          "called",
          "cardinality",
          "cascaded",
          "case",
          "cast",
          "ceil",
          "ceiling",
          "char",
          "char_length",
          "character",
          "character_length",
          "check",
          "classifier",
          "clob",
          "close",
          "coalesce",
          "collate",
          "collect",
          "column",
          "commit",
          "condition",
          "connect",
          "constraint",
          "contains",
          "convert",
          "copy",
          "corr",
          "corresponding",
          "cos",
          "cosh",
          "count",
          "covar_pop",
          "covar_samp",
          "create",
          "cross",
          "cube",
          "cume_dist",
          "current",
          "current_catalog",
          "current_date",
          "current_default_transform_group",
          "current_path",
          "current_role",
          "current_row",
          "current_schema",
          "current_time",
          "current_timestamp",
          "current_path",
          "current_role",
          "current_transform_group_for_type",
          "current_user",
          "cursor",
          "cycle",
          "date",
          "day",
          "deallocate",
          "dec",
          "decimal",
          "decfloat",
          "declare",
          "default",
          "define",
          "delete",
          "dense_rank",
          "deref",
          "describe",
          "deterministic",
          "disconnect",
          "distinct",
          "double",
          "drop",
          "dynamic",
          "each",
          "element",
          "else",
          "empty",
          "end",
          "end_frame",
          "end_partition",
          "end-exec",
          "equals",
          "escape",
          "every",
          "except",
          "exec",
          "execute",
          "exists",
          "exp",
          "external",
          "extract",
          "false",
          "fetch",
          "filter",
          "first_value",
          "float",
          "floor",
          "for",
          "foreign",
          "frame_row",
          "free",
          "from",
          "full",
          "function",
          "fusion",
          "get",
          "global",
          "grant",
          "group",
          "grouping",
          "groups",
          "having",
          "hold",
          "hour",
          "identity",
          "in",
          "indicator",
          "initial",
          "inner",
          "inout",
          "insensitive",
          "insert",
          "int",
          "integer",
          "intersect",
          "intersection",
          "interval",
          "into",
          "is",
          "join",
          "json_array",
          "json_arrayagg",
          "json_exists",
          "json_object",
          "json_objectagg",
          "json_query",
          "json_table",
          "json_table_primitive",
          "json_value",
          "lag",
          "language",
          "large",
          "last_value",
          "lateral",
          "lead",
          "leading",
          "left",
          "like",
          "like_regex",
          "listagg",
          "ln",
          "local",
          "localtime",
          "localtimestamp",
          "log",
          "log10",
          "lower",
          "match",
          "match_number",
          "match_recognize",
          "matches",
          "max",
          "member",
          "merge",
          "method",
          "min",
          "minute",
          "mod",
          "modifies",
          "module",
          "month",
          "multiset",
          "national",
          "natural",
          "nchar",
          "nclob",
          "new",
          "no",
          "none",
          "normalize",
          "not",
          "nth_value",
          "ntile",
          "null",
          "nullif",
          "numeric",
          "octet_length",
          "occurrences_regex",
          "of",
          "offset",
          "old",
          "omit",
          "on",
          "one",
          "only",
          "open",
          "or",
          "order",
          "out",
          "outer",
          "over",
          "overlaps",
          "overlay",
          "parameter",
          "partition",
          "pattern",
          "per",
          "percent",
          "percent_rank",
          "percentile_cont",
          "percentile_disc",
          "period",
          "portion",
          "position",
          "position_regex",
          "power",
          "precedes",
          "precision",
          "prepare",
          "primary",
          "procedure",
          "ptf",
          "range",
          "rank",
          "reads",
          "real",
          "recursive",
          "ref",
          "references",
          "referencing",
          "regr_avgx",
          "regr_avgy",
          "regr_count",
          "regr_intercept",
          "regr_r2",
          "regr_slope",
          "regr_sxx",
          "regr_sxy",
          "regr_syy",
          "release",
          "result",
          "return",
          "returns",
          "revoke",
          "right",
          "rollback",
          "rollup",
          "row",
          "row_number",
          "rows",
          "running",
          "savepoint",
          "scope",
          "scroll",
          "search",
          "second",
          "seek",
          "select",
          "sensitive",
          "session_user",
          "set",
          "show",
          "similar",
          "sin",
          "sinh",
          "skip",
          "smallint",
          "some",
          "specific",
          "specifictype",
          "sql",
          "sqlexception",
          "sqlstate",
          "sqlwarning",
          "sqrt",
          "start",
          "static",
          "stddev_pop",
          "stddev_samp",
          "submultiset",
          "subset",
          "substring",
          "substring_regex",
          "succeeds",
          "sum",
          "symmetric",
          "system",
          "system_time",
          "system_user",
          "table",
          "tablesample",
          "tan",
          "tanh",
          "then",
          "time",
          "timestamp",
          "timezone_hour",
          "timezone_minute",
          "to",
          "trailing",
          "translate",
          "translate_regex",
          "translation",
          "treat",
          "trigger",
          "trim",
          "trim_array",
          "true",
          "truncate",
          "uescape",
          "union",
          "unique",
          "unknown",
          "unnest",
          "update",
          "upper",
          "user",
          "using",
          "value",
          "values",
          "value_of",
          "var_pop",
          "var_samp",
          "varbinary",
          "varchar",
          "varying",
          "versioning",
          "when",
          "whenever",
          "where",
          "width_bucket",
          "window",
          "with",
          "within",
          "without",
          "year"
        ];
        const RESERVED_FUNCTIONS = [
          "abs",
          "acos",
          "array_agg",
          "asin",
          "atan",
          "avg",
          "cast",
          "ceil",
          "ceiling",
          "coalesce",
          "corr",
          "cos",
          "cosh",
          "count",
          "covar_pop",
          "covar_samp",
          "cume_dist",
          "dense_rank",
          "deref",
          "element",
          "exp",
          "extract",
          "first_value",
          "floor",
          "json_array",
          "json_arrayagg",
          "json_exists",
          "json_object",
          "json_objectagg",
          "json_query",
          "json_table",
          "json_table_primitive",
          "json_value",
          "lag",
          "last_value",
          "lead",
          "listagg",
          "ln",
          "log",
          "log10",
          "lower",
          "max",
          "min",
          "mod",
          "nth_value",
          "ntile",
          "nullif",
          "percent_rank",
          "percentile_cont",
          "percentile_disc",
          "position",
          "position_regex",
          "power",
          "rank",
          "regr_avgx",
          "regr_avgy",
          "regr_count",
          "regr_intercept",
          "regr_r2",
          "regr_slope",
          "regr_sxx",
          "regr_sxy",
          "regr_syy",
          "row_number",
          "sin",
          "sinh",
          "sqrt",
          "stddev_pop",
          "stddev_samp",
          "substring",
          "substring_regex",
          "sum",
          "tan",
          "tanh",
          "translate",
          "translate_regex",
          "treat",
          "trim",
          "trim_array",
          "unnest",
          "upper",
          "value_of",
          "var_pop",
          "var_samp",
          "width_bucket"
        ];
        const POSSIBLE_WITHOUT_PARENS = [
          "current_catalog",
          "current_date",
          "current_default_transform_group",
          "current_path",
          "current_role",
          "current_schema",
          "current_transform_group_for_type",
          "current_user",
          "session_user",
          "system_time",
          "system_user",
          "current_time",
          "localtime",
          "current_timestamp",
          "localtimestamp"
        ];
        const COMBOS = [
          "create table",
          "insert into",
          "primary key",
          "foreign key",
          "not null",
          "alter table",
          "add constraint",
          "grouping sets",
          "on overflow",
          "character set",
          "respect nulls",
          "ignore nulls",
          "nulls first",
          "nulls last",
          "depth first",
          "breadth first"
        ];
        const FUNCTIONS = RESERVED_FUNCTIONS;
        const KEYWORDS = [
          ...RESERVED_WORDS,
          ...NON_RESERVED_WORDS
        ].filter((keyword) => {
          return !RESERVED_FUNCTIONS.includes(keyword);
        });
        const VARIABLE = {
          scope: "variable",
          match: /@[a-z0-9][a-z0-9_]*/
        };
        const OPERATOR = {
          scope: "operator",
          match: /[-+*/=%^~]|&&?|\|\|?|!=?|<(?:=>?|<|>)?|>[>=]?/,
          relevance: 0
        };
        const FUNCTION_CALL = {
          match: regex.concat(/\b/, regex.either(...FUNCTIONS), /\s*\(/),
          relevance: 0,
          keywords: { built_in: FUNCTIONS }
        };
        function kws_to_regex(list) {
          return regex.concat(
            /\b/,
            regex.either(...list.map((kw) => {
              return kw.replace(/\s+/, "\\s+");
            })),
            /\b/
          );
        }
        const MULTI_WORD_KEYWORDS = {
          scope: "keyword",
          match: kws_to_regex(COMBOS),
          relevance: 0
        };
        function reduceRelevancy(list, {
          exceptions,
          when
        } = {}) {
          const qualifyFn = when;
          exceptions = exceptions || [];
          return list.map((item) => {
            if (item.match(/\|\d+$/) || exceptions.includes(item)) {
              return item;
            } else if (qualifyFn(item)) {
              return `${item}|0`;
            } else {
              return item;
            }
          });
        }
        return {
          name: "SQL",
          case_insensitive: true,
          // does not include {} or HTML tags `</`
          illegal: /[{}]|<\//,
          keywords: {
            $pattern: /\b[\w\.]+/,
            keyword: reduceRelevancy(KEYWORDS, { when: (x) => x.length < 3 }),
            literal: LITERALS,
            type: TYPES,
            built_in: POSSIBLE_WITHOUT_PARENS
          },
          contains: [
            {
              scope: "type",
              match: kws_to_regex(MULTI_WORD_TYPES)
            },
            MULTI_WORD_KEYWORDS,
            FUNCTION_CALL,
            VARIABLE,
            STRING,
            QUOTED_IDENTIFIER,
            hljs.C_NUMBER_MODE,
            hljs.C_BLOCK_COMMENT_MODE,
            COMMENT_MODE,
            OPERATOR
          ]
        };
      }
      module.exports = sql;
    }
  });

  // node_modules/highlight.js/lib/languages/swift.js
  var require_swift = __commonJS({
    "node_modules/highlight.js/lib/languages/swift.js"(exports, module) {
      function source(re) {
        if (!re) return null;
        if (typeof re === "string") return re;
        return re.source;
      }
      function lookahead(re) {
        return concat("(?=", re, ")");
      }
      function negativeLookahead(re) {
        return concat("(?!", re, ")");
      }
      function concat(...args) {
        const joined = args.map((x) => source(x)).join("");
        return joined;
      }
      function stripOptionsFromArgs(args) {
        const opts = args[args.length - 1];
        if (typeof opts === "object" && opts.constructor === Object) {
          args.splice(args.length - 1, 1);
          return opts;
        } else {
          return {};
        }
      }
      function either(...args) {
        const opts = stripOptionsFromArgs(args);
        const joined = "(" + (opts.capture ? "" : "?:") + args.map((x) => source(x)).join("|") + ")";
        return joined;
      }
      new RegExp(either(
        /\[(?:[^\\\]]|\\.)*\]/,
        // a character class, inside which ( and \ lose their meaning
        /\(\?<(?![=!])[^>]+>/,
        // a named capture group `(?<name>` (not a lookbehind `(?<=` / `(?<!`)
        /\(\?'[^']+'/,
        // a named capture group `(?'name'`
        /\(\??/,
        // an opening parenthesis, capturing or non-capturing / lookahead
        /\\([1-9][0-9]*)/,
        // a backreference like `\1`
        /\\./
        // any other escape sequence
      ));
      var keywordWrapper = (keyword) => concat(
        /\b/,
        keyword,
        /\w$/.test(keyword) ? /\b/ : /\B/
      );
      var dotKeywords = [
        "Protocol",
        // contextual
        "Type"
        // contextual
      ].map(keywordWrapper);
      var optionalDotKeywords = [
        "init",
        "self"
      ].map(keywordWrapper);
      var keywordTypes = [
        "Any",
        "Self"
      ];
      var keywords = [
        // strings below will be fed into the regular `keywords` engine while regex
        // will result in additional modes being created to scan for those keywords to
        // avoid conflicts with other rules
        "actor",
        "any",
        // contextual
        "associatedtype",
        "async",
        "await",
        /as\?/,
        // operator
        /as!/,
        // operator
        "as",
        // operator
        "borrowing",
        // contextual
        "break",
        "case",
        "catch",
        "class",
        "consume",
        // contextual
        "consuming",
        // contextual
        "continue",
        "convenience",
        // contextual
        "copy",
        // contextual
        "default",
        "defer",
        "deinit",
        "didSet",
        // contextual
        "distributed",
        "do",
        "dynamic",
        // contextual
        "each",
        "else",
        "enum",
        "extension",
        "fallthrough",
        /fileprivate\(set\)/,
        "fileprivate",
        "final",
        // contextual
        "for",
        "func",
        "get",
        // contextual
        "guard",
        "if",
        "import",
        "indirect",
        // contextual
        "infix",
        // contextual
        /init\?/,
        /init!/,
        "inout",
        /internal\(set\)/,
        "internal",
        "in",
        "is",
        // operator
        "isolated",
        // contextual
        "nonisolated",
        // contextual
        "lazy",
        // contextual
        "let",
        "macro",
        "mutating",
        // contextual
        "nonmutating",
        // contextual
        /open\(set\)/,
        // contextual
        "open",
        // contextual
        "operator",
        "optional",
        // contextual
        "override",
        // contextual
        "package",
        "postfix",
        // contextual
        "precedencegroup",
        "prefix",
        // contextual
        /private\(set\)/,
        "private",
        "protocol",
        /public\(set\)/,
        "public",
        "repeat",
        "required",
        // contextual
        "rethrows",
        "return",
        "set",
        // contextual
        "some",
        // contextual
        "static",
        "struct",
        "subscript",
        "super",
        "switch",
        "throws",
        "throw",
        /try\?/,
        // operator
        /try!/,
        // operator
        "try",
        // operator
        "typealias",
        /unowned\(safe\)/,
        // contextual
        /unowned\(unsafe\)/,
        // contextual
        "unowned",
        // contextual
        "var",
        "weak",
        // contextual
        "where",
        "while",
        "willSet"
        // contextual
      ];
      var literals = [
        "false",
        "nil",
        "true"
      ];
      var precedencegroupKeywords = [
        "assignment",
        "associativity",
        "higherThan",
        "left",
        "lowerThan",
        "none",
        "right"
      ];
      var numberSignKeywords = [
        "#colorLiteral",
        "#column",
        "#dsohandle",
        "#else",
        "#elseif",
        "#endif",
        "#error",
        "#file",
        "#fileID",
        "#fileLiteral",
        "#filePath",
        "#function",
        "#if",
        "#imageLiteral",
        "#keyPath",
        "#line",
        "#selector",
        "#sourceLocation",
        "#warning"
      ];
      var builtIns = [
        "abs",
        "all",
        "any",
        "assert",
        "assertionFailure",
        "debugPrint",
        "dump",
        "fatalError",
        "getVaList",
        "isKnownUniquelyReferenced",
        "max",
        "min",
        "numericCast",
        "pointwiseMax",
        "pointwiseMin",
        "precondition",
        "preconditionFailure",
        "print",
        "readLine",
        "repeatElement",
        "sequence",
        "stride",
        "swap",
        "swift_unboxFromSwiftValueWithType",
        "transcode",
        "type",
        "unsafeBitCast",
        "unsafeDowncast",
        "withExtendedLifetime",
        "withUnsafeMutablePointer",
        "withUnsafePointer",
        "withVaList",
        "withoutActuallyEscaping",
        "zip"
      ];
      var operatorHead = either(
        /[/=\-+!*%<>&|^~?]/,
        /[\u00A1-\u00A7]/,
        /[\u00A9\u00AB]/,
        /[\u00AC\u00AE]/,
        /[\u00B0\u00B1]/,
        /[\u00B6\u00BB\u00BF\u00D7\u00F7]/,
        /[\u2016-\u2017]/,
        /[\u2020-\u2027]/,
        /[\u2030-\u203E]/,
        /[\u2041-\u2053]/,
        /[\u2055-\u205E]/,
        /[\u2190-\u23FF]/,
        /[\u2500-\u2775]/,
        /[\u2794-\u2BFF]/,
        /[\u2E00-\u2E7F]/,
        /[\u3001-\u3003]/,
        /[\u3008-\u3020]/,
        /[\u3030]/
      );
      var operatorCharacter = either(
        operatorHead,
        /[\u0300-\u036F]/,
        /[\u1DC0-\u1DFF]/,
        /[\u20D0-\u20FF]/,
        /[\uFE00-\uFE0F]/,
        /[\uFE20-\uFE2F]/
        // TODO: The following characters are also allowed, but the regex isn't supported yet.
        // /[\u{E0100}-\u{E01EF}]/u
      );
      var operator = concat(operatorHead, operatorCharacter, "*");
      var identifierHead = either(
        /[a-zA-Z_]/,
        /[\u00A8\u00AA\u00AD\u00AF\u00B2-\u00B5\u00B7-\u00BA]/,
        /[\u00BC-\u00BE\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF]/,
        /[\u0100-\u02FF\u0370-\u167F\u1681-\u180D\u180F-\u1DBF]/,
        /[\u1E00-\u1FFF]/,
        /[\u200B-\u200D\u202A-\u202E\u203F-\u2040\u2054\u2060-\u206F]/,
        /[\u2070-\u20CF\u2100-\u218F\u2460-\u24FF\u2776-\u2793]/,
        /[\u2C00-\u2DFF\u2E80-\u2FFF]/,
        /[\u3004-\u3007\u3021-\u302F\u3031-\u303F\u3040-\uD7FF]/,
        /[\uF900-\uFD3D\uFD40-\uFDCF\uFDF0-\uFE1F\uFE30-\uFE44]/,
        /[\uFE47-\uFEFE\uFF00-\uFFFD]/
        // Should be /[\uFE47-\uFFFD]/, but we have to exclude FEFF.
        // The following characters are also allowed, but the regexes aren't supported yet.
        // /[\u{10000}-\u{1FFFD}\u{20000-\u{2FFFD}\u{30000}-\u{3FFFD}\u{40000}-\u{4FFFD}]/u,
        // /[\u{50000}-\u{5FFFD}\u{60000-\u{6FFFD}\u{70000}-\u{7FFFD}\u{80000}-\u{8FFFD}]/u,
        // /[\u{90000}-\u{9FFFD}\u{A0000-\u{AFFFD}\u{B0000}-\u{BFFFD}\u{C0000}-\u{CFFFD}]/u,
        // /[\u{D0000}-\u{DFFFD}\u{E0000-\u{EFFFD}]/u
      );
      var identifierCharacter = either(
        identifierHead,
        /\d/,
        /[\u0300-\u036F\u1DC0-\u1DFF\u20D0-\u20FF\uFE20-\uFE2F]/
      );
      var identifier = concat(identifierHead, identifierCharacter, "*");
      var typeIdentifier = concat(/[A-Z]/, identifierCharacter, "*");
      var keywordAttributes = [
        "attached",
        "autoclosure",
        concat(/convention\(/, either("swift", "block", "c"), /\)/),
        "discardableResult",
        "dynamicCallable",
        "dynamicMemberLookup",
        "escaping",
        "freestanding",
        "frozen",
        "GKInspectable",
        "IBAction",
        "IBDesignable",
        "IBInspectable",
        "IBOutlet",
        "IBSegueAction",
        "inlinable",
        "main",
        "nonobjc",
        "NSApplicationMain",
        "NSCopying",
        "NSManaged",
        concat(/objc\(/, identifier, /\)/),
        "objc",
        "objcMembers",
        "propertyWrapper",
        "requires_stored_property_inits",
        "resultBuilder",
        "Sendable",
        "testable",
        "UIApplicationMain",
        "unchecked",
        "unknown",
        "usableFromInline",
        "warn_unqualified_access"
      ];
      var availabilityKeywords = [
        "iOS",
        "iOSApplicationExtension",
        "macOS",
        "macOSApplicationExtension",
        "macCatalyst",
        "macCatalystApplicationExtension",
        "watchOS",
        "watchOSApplicationExtension",
        "tvOS",
        "tvOSApplicationExtension",
        "swift"
      ];
      function swift(hljs) {
        const TRAILING_PAREN_REGEX = /[^\S\r\n]*\(/;
        const WHITESPACE = {
          match: /\s+/,
          relevance: 0
        };
        const BLOCK_COMMENT = hljs.COMMENT(
          "/\\*",
          "\\*/",
          { contains: ["self"] }
        );
        const COMMENTS = [
          hljs.C_LINE_COMMENT_MODE,
          BLOCK_COMMENT
        ];
        const DOT_KEYWORD = {
          match: [
            /\./,
            either(...dotKeywords, ...optionalDotKeywords)
          ],
          className: { 2: "keyword" }
        };
        const KEYWORD_PROP_GUARD = {
          match: [
            /\./,
            either(...keywords.map(keywordWrapper)),
            negativeLookahead(TRAILING_PAREN_REGEX)
          ],
          scope: { 2: "property" }
        };
        const PLAIN_KEYWORDS = keywords.filter((kw) => typeof kw === "string").concat(["_|0"]);
        const REGEX_KEYWORDS = keywords.filter((kw) => typeof kw !== "string").concat(keywordTypes).map(keywordWrapper);
        const KEYWORD = { variants: [
          {
            className: "keyword",
            match: either(...REGEX_KEYWORDS, ...optionalDotKeywords)
          }
        ] };
        const KEYWORDS = {
          $pattern: either(
            /\b\w+/,
            // regular keywords
            /#\w+/
            // number keywords
          ),
          keyword: PLAIN_KEYWORDS.concat(numberSignKeywords),
          literal: literals
        };
        const KEYWORD_MODES = [
          DOT_KEYWORD,
          KEYWORD_PROP_GUARD,
          KEYWORD
        ];
        const BUILT_IN = {
          scope: "built_in",
          match: concat(/\b/, either(...builtIns), lookahead(TRAILING_PAREN_REGEX))
        };
        const OPERATOR_GUARD = {
          // Prevent -> from being highlighting as an operator.
          match: /->/,
          relevance: 0
        };
        const OPERATOR = {
          className: "operator",
          relevance: 0,
          variants: [
            { match: operator },
            {
              // dot-operator: only operators that start with a dot are allowed to use dots as
              // characters (..., ...<, .*, etc). So there rule here is: a dot followed by one or more
              // characters that may also include dots.
              match: `\\.(\\.|${operatorCharacter})+`
            }
          ]
        };
        const OPERATORS = [
          OPERATOR_GUARD,
          OPERATOR
        ];
        const decimalDigits = "([0-9]_*)+";
        const hexDigits = "([0-9a-fA-F]_*)+";
        const NUMBER = {
          className: "number",
          relevance: 0,
          variants: [
            // decimal floating-point-literal (subsumes decimal-literal)
            { match: `\\b(${decimalDigits})(\\.(${decimalDigits}))?([eE][+-]?(${decimalDigits}))?\\b` },
            // hexadecimal floating-point-literal (subsumes hexadecimal-literal)
            { match: `\\b0x(${hexDigits})(\\.(${hexDigits}))?([pP][+-]?(${decimalDigits}))?\\b` },
            // octal-literal
            { match: /\b0o([0-7]_*)+\b/ },
            // binary-literal
            { match: /\b0b([01]_*)+\b/ }
          ]
        };
        const ESCAPED_CHARACTER = (rawDelimiter = "") => ({
          className: "subst",
          variants: [
            { match: concat(/\\/, rawDelimiter, /[0\\tnr"']/) },
            { match: concat(/\\/, rawDelimiter, /u\{[0-9a-fA-F]{1,8}\}/) }
          ]
        });
        const ESCAPED_NEWLINE = (rawDelimiter = "") => ({
          className: "subst",
          match: concat(/\\/, rawDelimiter, /[\t ]*(?:[\r\n]|\r\n)/)
        });
        const INTERPOLATION = (rawDelimiter = "") => ({
          className: "subst",
          label: "interpol",
          begin: concat(/\\/, rawDelimiter, /\(/),
          end: /\)/
        });
        const MULTILINE_STRING = (rawDelimiter = "") => ({
          begin: concat(rawDelimiter, /"""/),
          end: concat(/"""/, rawDelimiter),
          contains: [
            ESCAPED_CHARACTER(rawDelimiter),
            ESCAPED_NEWLINE(rawDelimiter),
            INTERPOLATION(rawDelimiter)
          ]
        });
        const SINGLE_LINE_STRING = (rawDelimiter = "") => ({
          begin: concat(rawDelimiter, /"/),
          end: concat(/"/, rawDelimiter),
          contains: [
            ESCAPED_CHARACTER(rawDelimiter),
            INTERPOLATION(rawDelimiter)
          ]
        });
        const STRING = {
          className: "string",
          variants: [
            MULTILINE_STRING(),
            MULTILINE_STRING("#"),
            MULTILINE_STRING("##"),
            MULTILINE_STRING("###"),
            SINGLE_LINE_STRING(),
            SINGLE_LINE_STRING("#"),
            SINGLE_LINE_STRING("##"),
            SINGLE_LINE_STRING("###")
          ]
        };
        const REGEXP_CONTENTS = [
          hljs.BACKSLASH_ESCAPE,
          {
            begin: /\[/,
            end: /\]/,
            relevance: 0,
            contains: [hljs.BACKSLASH_ESCAPE]
          }
        ];
        const BARE_REGEXP_LITERAL = {
          begin: /\/[^\s](?=[^/\n]*\/)/,
          end: /\//,
          contains: REGEXP_CONTENTS
        };
        const EXTENDED_REGEXP_LITERAL = (rawDelimiter) => {
          const begin = concat(rawDelimiter, /\//);
          const end = concat(/\//, rawDelimiter);
          return {
            begin,
            end,
            contains: [
              ...REGEXP_CONTENTS,
              {
                scope: "comment",
                begin: `#(?!.*${end})`,
                end: /$/
              }
            ]
          };
        };
        const REGEXP = {
          scope: "regexp",
          variants: [
            EXTENDED_REGEXP_LITERAL("###"),
            EXTENDED_REGEXP_LITERAL("##"),
            EXTENDED_REGEXP_LITERAL("#"),
            BARE_REGEXP_LITERAL
          ]
        };
        const QUOTED_IDENTIFIER = { match: concat(/`/, identifier, /`/) };
        const IMPLICIT_PARAMETER = {
          className: "variable",
          match: /\$\d+/
        };
        const PROPERTY_WRAPPER_PROJECTION = {
          className: "variable",
          match: `\\$${identifierCharacter}+`
        };
        const IDENTIFIERS = [
          QUOTED_IDENTIFIER,
          IMPLICIT_PARAMETER,
          PROPERTY_WRAPPER_PROJECTION
        ];
        const AVAILABLE_ATTRIBUTE = {
          match: /(@|#(un)?)available/,
          scope: "keyword",
          starts: { contains: [
            {
              begin: /\(/,
              end: /\)/,
              keywords: availabilityKeywords,
              contains: [
                ...OPERATORS,
                NUMBER,
                STRING
              ]
            }
          ] }
        };
        const KEYWORD_ATTRIBUTE = {
          scope: "keyword",
          match: concat(/@/, either(...keywordAttributes), lookahead(either(/\(/, /\s+/)))
        };
        const USER_DEFINED_ATTRIBUTE = {
          scope: "meta",
          match: concat(/@/, identifier)
        };
        const ATTRIBUTES = [
          AVAILABLE_ATTRIBUTE,
          KEYWORD_ATTRIBUTE,
          USER_DEFINED_ATTRIBUTE
        ];
        const TYPE = {
          match: lookahead(/\b[A-Z]/),
          relevance: 0,
          contains: [
            {
              // Common Apple frameworks, for relevance boost
              className: "type",
              match: concat(/(AV|CA|CF|CG|CI|CL|CM|CN|CT|MK|MP|MTK|MTL|NS|SCN|SK|UI|WK|XC)/, identifierCharacter, "+")
            },
            {
              // Type identifier
              className: "type",
              match: typeIdentifier,
              relevance: 0
            },
            {
              // Optional type
              match: /[?!]+/,
              relevance: 0
            },
            {
              // Variadic parameter
              match: /\.\.\./,
              relevance: 0
            },
            {
              // Protocol composition
              match: concat(/\s+&\s+/, lookahead(typeIdentifier)),
              relevance: 0
            }
          ]
        };
        const GENERIC_ARGUMENTS = {
          begin: /</,
          end: />/,
          keywords: KEYWORDS,
          contains: [
            ...COMMENTS,
            ...KEYWORD_MODES,
            ...ATTRIBUTES,
            OPERATOR_GUARD,
            TYPE
          ]
        };
        TYPE.contains.push(GENERIC_ARGUMENTS);
        const TUPLE_ELEMENT_NAME = {
          match: concat(identifier, /\s*:/),
          keywords: "_|0",
          relevance: 0
        };
        const TUPLE = {
          begin: /\(/,
          end: /\)/,
          relevance: 0,
          keywords: KEYWORDS,
          contains: [
            "self",
            TUPLE_ELEMENT_NAME,
            ...COMMENTS,
            REGEXP,
            ...KEYWORD_MODES,
            BUILT_IN,
            ...OPERATORS,
            NUMBER,
            STRING,
            ...IDENTIFIERS,
            ...ATTRIBUTES,
            TYPE
          ]
        };
        const GENERIC_PARAMETERS = {
          begin: /</,
          end: />/,
          keywords: "repeat each",
          contains: [
            ...COMMENTS,
            TYPE
          ]
        };
        const FUNCTION_PARAMETER_NAME = {
          begin: either(
            lookahead(concat(identifier, /\s*:/)),
            lookahead(concat(identifier, /\s+/, identifier, /\s*:/))
          ),
          end: /:/,
          relevance: 0,
          contains: [
            {
              className: "keyword",
              match: /\b_\b/
            },
            {
              className: "params",
              match: identifier
            }
          ]
        };
        const FUNCTION_PARAMETERS = {
          begin: /\(/,
          end: /\)/,
          keywords: KEYWORDS,
          contains: [
            FUNCTION_PARAMETER_NAME,
            ...COMMENTS,
            ...KEYWORD_MODES,
            ...OPERATORS,
            NUMBER,
            STRING,
            ...ATTRIBUTES,
            TYPE,
            TUPLE
          ],
          endsParent: true,
          illegal: /["']/
        };
        const FUNCTION_IDENT = either(QUOTED_IDENTIFIER.match, identifier, operator);
        const FUNCTION_OR_MACRO = {
          match: [
            /(func|macro)/,
            /\s+/,
            FUNCTION_IDENT
          ],
          className: {
            1: "keyword",
            3: "title.function"
          },
          contains: [
            GENERIC_PARAMETERS,
            FUNCTION_PARAMETERS,
            WHITESPACE
          ],
          illegal: [
            /\[/,
            /%/
          ]
        };
        const INIT_SUBSCRIPT = {
          match: [
            /\b(?:subscript|init[?!]?)/,
            /\s*(?=[<(])/
          ],
          className: { 1: "keyword" },
          contains: [
            GENERIC_PARAMETERS,
            FUNCTION_PARAMETERS,
            WHITESPACE
          ],
          illegal: /\[|%/
        };
        const OPERATOR_DECLARATION = {
          match: [
            /operator/,
            /\s+/,
            operator
          ],
          className: {
            1: "keyword",
            3: "title"
          }
        };
        const PRECEDENCEGROUP = {
          begin: [
            /precedencegroup/,
            /\s+/,
            typeIdentifier
          ],
          className: {
            1: "keyword",
            3: "title"
          },
          contains: [TYPE],
          keywords: [
            ...precedencegroupKeywords,
            ...literals
          ],
          end: /}/
        };
        const CLASS_FUNC_DECLARATION = {
          match: [
            /\bclass\b/,
            /\s+/,
            /func\b/,
            /\s+/,
            /\b[A-Za-z_][A-Za-z0-9_]*\b/
          ],
          scope: {
            1: "keyword",
            3: "keyword",
            5: "title.function"
          }
        };
        const CLASS_VAR_DECLARATION = {
          match: [
            /\bclass\b/,
            /\s+/,
            /var\b/
          ],
          scope: {
            1: "keyword",
            3: "keyword"
          }
        };
        const TYPE_DECLARATION = {
          begin: [
            /\b(struct|protocol|class|extension|enum|actor)/,
            /\s+/,
            identifier,
            /\s*/
          ],
          beginScope: {
            1: "keyword",
            3: "title.class"
          },
          keywords: KEYWORDS,
          contains: [
            GENERIC_PARAMETERS,
            ...KEYWORD_MODES,
            {
              begin: /:/,
              end: /\{/,
              keywords: KEYWORDS,
              contains: [
                {
                  scope: "title.class.inherited",
                  match: typeIdentifier
                },
                ...KEYWORD_MODES
              ],
              relevance: 0
            }
          ]
        };
        function noneOf(list) {
          return negativeLookahead(either(...list));
        }
        const METHODS_ONLY = [...keywords, ...builtIns];
        const FUNCTION_CALL = {
          variants: [
            {
              match: [
                /\./,
                FUNCTION_IDENT,
                lookahead(TRAILING_PAREN_REGEX)
              ],
              scope: { 2: "title.function.invoke" }
            },
            {
              match: [
                /\./,
                FUNCTION_IDENT,
                negativeLookahead(TRAILING_PAREN_REGEX)
              ],
              scope: { 2: "property" }
            },
            {
              scope: "title.function.invoke",
              match: concat(
                either(/\b/, /#/),
                noneOf(METHODS_ONLY.map((x) => concat(x, TRAILING_PAREN_REGEX))),
                FUNCTION_IDENT,
                lookahead(TRAILING_PAREN_REGEX)
              )
            },
            {
              scope: "title.function.invoke",
              match: concat(
                QUOTED_IDENTIFIER.match,
                lookahead(TRAILING_PAREN_REGEX)
              )
            }
          ]
        };
        for (const variant of STRING.variants) {
          const interpolation = variant.contains.find((mode) => mode.label === "interpol");
          interpolation.keywords = KEYWORDS;
          const submodes = [
            ...KEYWORD_MODES,
            BUILT_IN,
            ...OPERATORS,
            NUMBER,
            STRING,
            ...IDENTIFIERS
          ];
          interpolation.contains = [
            ...submodes,
            {
              begin: /\(/,
              end: /\)/,
              contains: [
                "self",
                ...submodes
              ]
            }
          ];
        }
        return {
          name: "Swift",
          keywords: KEYWORDS,
          contains: [
            ...COMMENTS,
            FUNCTION_OR_MACRO,
            INIT_SUBSCRIPT,
            CLASS_FUNC_DECLARATION,
            CLASS_VAR_DECLARATION,
            TYPE_DECLARATION,
            OPERATOR_DECLARATION,
            PRECEDENCEGROUP,
            {
              beginKeywords: "import",
              end: /$/,
              contains: [...COMMENTS],
              relevance: 0
            },
            REGEXP,
            ...KEYWORD_MODES,
            BUILT_IN,
            ...OPERATORS,
            NUMBER,
            STRING,
            ...ATTRIBUTES,
            TYPE,
            TUPLE,
            FUNCTION_CALL,
            ...IDENTIFIERS
          ]
        };
      }
      module.exports = swift;
    }
  });

  // node_modules/highlight.js/lib/languages/yaml.js
  var require_yaml = __commonJS({
    "node_modules/highlight.js/lib/languages/yaml.js"(exports, module) {
      function yaml(hljs) {
        const regex = hljs.regex;
        const LITERALS = "true false yes no null";
        const URI_CHARACTERS = "[\\w#;/?:@&=+$,.~*'()[\\]]+";
        const ANCHOR_NAME_RE = /\w[^\s,[\]{}]*/;
        const NODE_START_BEFORE_RE = /(?:^[ \t]*|[-?:][ \t]+|[[{,][ \t]*|(?:^|\s)!\S*[ \t]+)$/;
        const onlyAtNodeStart = (match, response) => {
          const lookback = match.input.slice(Math.max(0, match.index - 128), match.index);
          const lineStart = lookback.lastIndexOf("\n") + 1;
          const before = lookback.slice(lineStart);
          if (!NODE_START_BEFORE_RE.test(before)) response.ignoreMatch();
        };
        const KEY_RUN_CHAR_CLASS = "[\\w*@ :()\\./-]";
        const runProbes = /* @__PURE__ */ new Map();
        const withinImplicitKeyLimit = (match, response) => {
          const keyChars = match[0].length - 1;
          const T = 1025 - keyChars;
          if (match.index < T) return;
          let probe = runProbes.get(T);
          if (!probe) {
            probe = new RegExp("^" + KEY_RUN_CHAR_CLASS + "{" + T + "}$");
            runProbes.set(T, probe);
          }
          if (probe.test(match.input.slice(match.index - T, match.index))) {
            response.ignoreMatch();
          }
        };
        const KEY = {
          scope: "attr",
          variants: [
            // added brackets support and special char support
            // Bounded on purpose: YAML caps an implicit key at 1024 characters
            // (spec 1.2.2, sections 7.4.2 and 8.2.2). Unbounded, a long line with no
            // key was rescanned to its end from every word - quadratic in the length
            // of the line. See #4582.
            {
              begin: /[\w*@][\w*@ :()\./-]{0,1023}:(?=[ \t]|$)/,
              "on:begin": withinImplicitKeyLimit
            },
            {
              // double quoted keys - with brackets and special char support
              begin: /"[\w*@][\w*@ :()\./-]*":(?=[ \t]|$)/
            },
            {
              // single quoted keys - with brackets and special char support
              begin: /'[\w*@][\w*@ :()\./-]*':(?=[ \t]|$)/
            }
          ]
        };
        const TEMPLATE_VARIABLES = {
          className: "template-variable",
          variants: [
            {
              // jinja templates Ansible
              begin: /\{\{/,
              end: /\}\}/
            },
            {
              // Ruby i18n
              begin: /%\{/,
              end: /\}/
            }
          ]
        };
        const SINGLE_QUOTE_STRING = {
          className: "string",
          relevance: 0,
          begin: /'/,
          end: /'/,
          contains: [
            {
              match: /''/,
              scope: "char.escape",
              relevance: 0
            }
          ]
        };
        const STRING = {
          className: "string",
          relevance: 0,
          variants: [
            {
              begin: /"/,
              end: /"/
            },
            { begin: /\S+/ }
          ],
          contains: [
            hljs.BACKSLASH_ESCAPE,
            TEMPLATE_VARIABLES
          ]
        };
        const CONTAINER_STRING = hljs.inherit(STRING, { variants: [
          {
            begin: /'/,
            end: /'/,
            contains: [
              {
                begin: /''/,
                relevance: 0
              }
            ]
          },
          {
            begin: /"/,
            end: /"/
          },
          { begin: /[^\s,{}[\]]+/ }
        ] });
        const DATE_RE = "[0-9]{4}(-[0-9][0-9]){0,2}";
        const TIME_RE = "([Tt \\t][0-9][0-9]?(:[0-9][0-9]){2})?";
        const FRACTION_RE = "(\\.[0-9]*)?";
        const ZONE_RE = "([ \\t])*(Z|[-+][0-9][0-9]?(:[0-9][0-9])?)?";
        const TIMESTAMP = {
          className: "number",
          begin: "\\b" + DATE_RE + TIME_RE + FRACTION_RE + ZONE_RE + "\\b"
        };
        const VALUE_CONTAINER = {
          end: ",",
          endsWithParent: true,
          excludeEnd: true,
          keywords: LITERALS,
          relevance: 0
        };
        const OBJECT = {
          begin: /\{/,
          end: /\}/,
          contains: [VALUE_CONTAINER],
          illegal: "\\n",
          relevance: 0
        };
        const ARRAY = {
          begin: "\\[",
          end: "\\]",
          contains: [VALUE_CONTAINER],
          illegal: "\\n",
          relevance: 0
        };
        const MODES = [
          KEY,
          {
            className: "meta",
            begin: "^---\\s*$",
            relevance: 10
          },
          {
            // multi line string
            // WHY: blank-line pieces stay non-capturing so \2 is the indent
            // group `( +)`. Capturing them would make indent \3 and \2 empty,
            // so the block would swallow following keys.
            scope: "string",
            begin: regex.concat(
              /[\|>]/,
              // | or > indicator
              /([1-9]?[+-])?/,
              // optional chomp / indent indicator
              /(?:[ ]*\n)+/,
              // header newline plus leading blank lines
              /( +)/,
              // indent of the first content line (\2)
              /[^ ][^\n]*\n/,
              // first non-blank content line
              regex.anyNumberOfTimes(regex.concat(
                regex.anyNumberOfTimes(/[ ]*\n/),
                // blank lines between content
                /\2[^\n]+\n?/
                // same indent; final newline optional
              ))
            )
          },
          {
            // Ruby/Rails erb
            begin: "<%[%=-]?",
            end: "[%-]?%>",
            subLanguage: "ruby",
            excludeBegin: true,
            excludeEnd: true,
            relevance: 0
          },
          {
            // named tags
            className: "type",
            begin: "!\\w+!" + URI_CHARACTERS
          },
          // https://yaml.org/spec/1.2/spec.html#id2784064
          {
            // verbatim tags
            className: "type",
            begin: "!<" + URI_CHARACTERS + ">"
          },
          {
            // primary tags
            className: "type",
            begin: "!" + URI_CHARACTERS
          },
          {
            // secondary tags
            className: "type",
            begin: "!!" + URI_CHARACTERS
          },
          {
            // anchor &ref
            scope: "meta",
            match: regex.concat("&", ANCHOR_NAME_RE),
            "on:begin": onlyAtNodeStart
          },
          {
            // alias *ref
            scope: "meta",
            match: regex.concat(/\*/, ANCHOR_NAME_RE),
            "on:begin": onlyAtNodeStart
          },
          {
            // array listing
            className: "bullet",
            // TODO: remove |$ hack when we have proper look-ahead support
            begin: "-(?=[ ]|$)",
            relevance: 0
          },
          hljs.HASH_COMMENT_MODE,
          {
            beginKeywords: LITERALS,
            keywords: { literal: LITERALS }
          },
          TIMESTAMP,
          // numbers are any valid C-style number that
          // sit isolated from other words
          {
            className: "number",
            begin: hljs.C_NUMBER_RE + "\\b",
            relevance: 0
          },
          OBJECT,
          ARRAY,
          SINGLE_QUOTE_STRING,
          STRING
        ];
        const VALUE_MODES = [...MODES];
        VALUE_MODES.pop();
        VALUE_MODES.push(CONTAINER_STRING);
        VALUE_CONTAINER.contains = VALUE_MODES;
        return {
          name: "YAML",
          case_insensitive: true,
          aliases: ["yml"],
          contains: MODES
        };
      }
      module.exports = yaml;
    }
  });

  // node_modules/highlight.js/lib/languages/typescript.js
  var require_typescript = __commonJS({
    "node_modules/highlight.js/lib/languages/typescript.js"(exports, module) {
      var IDENT_RE = "[A-Za-z$_][0-9A-Za-z$_]*";
      var KEYWORDS = [
        "as",
        // for exports
        "in",
        "of",
        "if",
        "for",
        "while",
        "finally",
        "var",
        "new",
        "function",
        "do",
        "return",
        "void",
        "else",
        "break",
        "catch",
        "instanceof",
        "with",
        "throw",
        "case",
        "default",
        "try",
        "switch",
        "continue",
        "typeof",
        "delete",
        "let",
        "yield",
        "const",
        "class",
        // JS handles these with a special rule
        // "get",
        // "set",
        "debugger",
        "async",
        "await",
        "static",
        "import",
        "from",
        "export",
        "extends",
        // It's reached stage 3, which is "recommended for implementation":
        "using"
      ];
      var LITERALS = [
        "true",
        "false",
        "null",
        "undefined",
        "NaN",
        "Infinity"
      ];
      var TYPES = [
        // Fundamental objects
        "Object",
        "Function",
        "Boolean",
        "Symbol",
        // numbers and dates
        "Math",
        "Date",
        "Number",
        "BigInt",
        // text
        "String",
        "RegExp",
        // Indexed collections
        "Array",
        "Float32Array",
        "Float64Array",
        "Int8Array",
        "Uint8Array",
        "Uint8ClampedArray",
        "Int16Array",
        "Int32Array",
        "Uint16Array",
        "Uint32Array",
        "BigInt64Array",
        "BigUint64Array",
        // Keyed collections
        "Set",
        "Map",
        "WeakSet",
        "WeakMap",
        // Structured data
        "ArrayBuffer",
        "SharedArrayBuffer",
        "Atomics",
        "DataView",
        "JSON",
        // Control abstraction objects
        "Promise",
        "Generator",
        "GeneratorFunction",
        "AsyncFunction",
        // Reflection
        "Reflect",
        "Proxy",
        // Internationalization
        "Intl",
        // WebAssembly
        "WebAssembly"
      ];
      var ERROR_TYPES = [
        "Error",
        "EvalError",
        "InternalError",
        "RangeError",
        "ReferenceError",
        "SyntaxError",
        "TypeError",
        "URIError"
      ];
      var BUILT_IN_GLOBALS = [
        "setInterval",
        "setTimeout",
        "clearInterval",
        "clearTimeout",
        "require",
        "exports",
        "eval",
        "isFinite",
        "isNaN",
        "parseFloat",
        "parseInt",
        "decodeURI",
        "decodeURIComponent",
        "encodeURI",
        "encodeURIComponent",
        "escape",
        "unescape"
      ];
      var BUILT_IN_VARIABLES = [
        "arguments",
        "this",
        "super",
        "console",
        "window",
        "document",
        "localStorage",
        "sessionStorage",
        "module",
        "self",
        "global"
        // Node.js
      ];
      var BUILT_INS = [].concat(
        BUILT_IN_GLOBALS,
        TYPES,
        ERROR_TYPES
      );
      function javascript(hljs) {
        const regex = hljs.regex;
        const hasClosingTag = (match, { after }) => {
          const tag = "</" + match[0].slice(1);
          const pos = match.input.indexOf(tag, after);
          return pos !== -1;
        };
        const IDENT_RE$1 = IDENT_RE;
        const FRAGMENT = {
          begin: "<>",
          end: "</>"
        };
        const XML_SELF_CLOSING = /<[A-Za-z0-9\\._:-]+\s*\/>/;
        const XML_TAG = {
          begin: /<[A-Za-z0-9\\._:-]+/,
          end: /\/[A-Za-z0-9\\._:-]+>|\/>/,
          /**
           * @param {RegExpMatchArray} match
           * @param {CallbackResponse} response
           */
          isTrulyOpeningTag: (match, response) => {
            const afterMatchIndex = match[0].length + match.index;
            const nextChar = match.input[afterMatchIndex];
            if (
              // HTML should not include another raw `<` inside a tag
              // nested type?
              // `<Array<Array<number>>`, etc.
              nextChar === "<" || // the , gives away that this is not HTML
              // `<T, A extends keyof T, V>`
              nextChar === "," || // the [ gives away that this is a type assertion, not HTML
              // `<string[]>`
              nextChar === "["
            ) {
              response.ignoreMatch();
              return;
            }
            if (nextChar === ">") {
              if (!hasClosingTag(match, { after: afterMatchIndex })) {
                response.ignoreMatch();
              }
            }
            let m;
            const afterMatch = match.input.substring(afterMatchIndex);
            if (m = afterMatch.match(/^\s*=/)) {
              response.ignoreMatch();
              return;
            }
            if (m = afterMatch.match(/^\s+extends\s+/)) {
              if (m.index === 0) {
                response.ignoreMatch();
                return;
              }
            }
          }
        };
        const KEYWORDS$1 = {
          $pattern: IDENT_RE,
          keyword: KEYWORDS,
          literal: LITERALS,
          built_in: BUILT_INS,
          "variable.language": BUILT_IN_VARIABLES
        };
        const decimalDigits = "[0-9](_?[0-9])*";
        const frac = `\\.(${decimalDigits})`;
        const decimalInteger = `0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*`;
        const NUMBER = {
          className: "number",
          variants: [
            // DecimalLiteral
            { begin: `(\\b(${decimalInteger})((${frac})|\\.)?|(${frac}))[eE][+-]?(${decimalDigits})\\b` },
            { begin: `\\b(${decimalInteger})\\b((${frac})\\b|\\.)?|(${frac})\\b` },
            // DecimalBigIntegerLiteral
            { begin: `\\b(0|[1-9](_?[0-9])*)n\\b` },
            // NonDecimalIntegerLiteral
            { begin: "\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b" },
            { begin: "\\b0[bB][0-1](_?[0-1])*n?\\b" },
            { begin: "\\b0[oO][0-7](_?[0-7])*n?\\b" },
            // LegacyOctalIntegerLiteral (does not include underscore separators)
            // https://tc39.es/ecma262/#sec-additional-syntax-numeric-literals
            { begin: "\\b0[0-7]+n?\\b" }
          ],
          relevance: 0
        };
        const SUBST = {
          className: "subst",
          begin: "\\$\\{",
          end: "\\}",
          keywords: KEYWORDS$1,
          contains: []
          // defined later
        };
        const HTML_TEMPLATE = {
          begin: ".?html`",
          end: "",
          starts: {
            end: "`",
            returnEnd: false,
            contains: [
              hljs.BACKSLASH_ESCAPE,
              SUBST
            ],
            subLanguage: "xml"
          }
        };
        const CSS_TEMPLATE = {
          begin: ".?css`",
          end: "",
          starts: {
            end: "`",
            returnEnd: false,
            contains: [
              hljs.BACKSLASH_ESCAPE,
              SUBST
            ],
            subLanguage: "css"
          }
        };
        const GRAPHQL_TEMPLATE = {
          begin: ".?gql`",
          end: "",
          starts: {
            end: "`",
            returnEnd: false,
            contains: [
              hljs.BACKSLASH_ESCAPE,
              SUBST
            ],
            subLanguage: "graphql"
          }
        };
        const TEMPLATE_STRING = {
          className: "string",
          begin: "`",
          end: "`",
          contains: [
            hljs.BACKSLASH_ESCAPE,
            SUBST
          ]
        };
        const JSDOC_COMMENT = hljs.COMMENT(
          /\/\*\*(?!\/)/,
          "\\*/",
          {
            relevance: 0,
            contains: [
              {
                begin: "(?=@[A-Za-z]+)",
                relevance: 0,
                contains: [
                  {
                    className: "doctag",
                    begin: "@[A-Za-z]+"
                  },
                  {
                    className: "type",
                    begin: "\\{",
                    end: "\\}",
                    excludeEnd: true,
                    excludeBegin: true,
                    relevance: 0
                  },
                  {
                    className: "variable",
                    begin: IDENT_RE$1 + "(?=\\s*(-)|$)",
                    endsParent: true,
                    relevance: 0
                  },
                  // eat spaces (not newlines) so we can find
                  // types or variables
                  {
                    begin: /(?=[^\n])\s/,
                    relevance: 0
                  }
                ]
              }
            ]
          }
        );
        const COMMENT = {
          className: "comment",
          variants: [
            JSDOC_COMMENT,
            hljs.C_BLOCK_COMMENT_MODE,
            hljs.C_LINE_COMMENT_MODE
          ]
        };
        const VALUE_START_RE = "(" + hljs.RE_STARTERS_RE + "|\\b(case|return|throw)\\b)\\s*";
        const SUBST_INTERNALS = [
          hljs.APOS_STRING_MODE,
          hljs.QUOTE_STRING_MODE,
          HTML_TEMPLATE,
          CSS_TEMPLATE,
          GRAPHQL_TEMPLATE,
          TEMPLATE_STRING,
          // Skip numbers when they are part of a variable name
          { match: /\$\d+/ },
          NUMBER
          // This is intentional:
          // See https://github.com/highlightjs/highlight.js/issues/3288
          // hljs.REGEXP_MODE
        ];
        SUBST.contains = SUBST_INTERNALS.concat({
          // we need to pair up {} inside our subst to prevent
          // it from ending too early by matching another }
          begin: /\{/,
          end: /\}/,
          keywords: KEYWORDS$1,
          contains: [
            "self",
            COMMENT,
            { match: /\+\+|--/, skip: true },
            // a slash after a postfix operator is division
            {
              // A regexp in value position can itself contain // or /*.
              begin: regex.concat(VALUE_START_RE, /(?=\/)/),
              end: /(?=\S)/,
              keywords: "return throw case",
              contains: [COMMENT, hljs.inherit(hljs.REGEXP_MODE, { endsParent: true })]
            }
          ].concat(SUBST_INTERNALS)
        });
        const SUBST_AND_COMMENTS = [].concat(COMMENT, SUBST.contains);
        const PARAMS_CONTAINS = SUBST_AND_COMMENTS.concat([
          // eat recursive parens in sub expressions
          {
            begin: /(\s*)\(/,
            end: /\)/,
            keywords: KEYWORDS$1,
            contains: ["self"].concat(SUBST_AND_COMMENTS)
          }
        ]);
        const PARAMS = {
          className: "params",
          // convert this to negative lookbehind in v12
          begin: /(\s*)\(/,
          // to match the parms with
          end: /\)/,
          excludeBegin: true,
          excludeEnd: true,
          keywords: KEYWORDS$1,
          contains: PARAMS_CONTAINS
        };
        const CLASS_OR_EXTENDS = {
          variants: [
            // class Car extends vehicle
            {
              match: [
                /class/,
                /\s+/,
                IDENT_RE$1,
                /\s+/,
                /extends/,
                /\s+/,
                regex.concat(IDENT_RE$1, "(", regex.concat(/\./, IDENT_RE$1), ")*")
              ],
              scope: {
                1: "keyword",
                3: "title.class",
                5: "keyword",
                7: "title.class.inherited"
              }
            },
            // class Car
            {
              match: [
                /class/,
                /\s+/,
                IDENT_RE$1
              ],
              scope: {
                1: "keyword",
                3: "title.class"
              }
            }
          ]
        };
        const CLASS_REFERENCE = {
          relevance: 0,
          match: regex.either(
            // Hard coded exceptions
            /\bJSON/,
            // Float32Array, OutT, Si18n
            /\b[A-Z][a-z]+([A-Z][a-z]*|\d[a-z]+|\d)*/,
            // CSSFactory, CSSFactoryT
            /\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,
            // FPs, FPsT
            /\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/
            // P
            // single letters are not highlighted
            // BLAH
            // this will be flagged as a UPPER_CASE_CONSTANT instead
          ),
          scope: "title.class",
          keywords: {
            _: [
              // se we still get relevance credit for JS library classes
              ...TYPES,
              ...ERROR_TYPES
            ]
          }
        };
        const USE_STRICT = {
          label: "use_strict",
          scope: "meta",
          relevance: 10,
          // whitespace on the directive's own line only, never across a line break (#4582)
          match: /^[^\S\r\n\u2028\u2029]*['"]use (strict|asm)['"]/
        };
        const FUNCTION_DEFINITION = {
          variants: [
            {
              match: [
                /function/,
                /\s+/,
                IDENT_RE$1,
                /(?=\s*\()/
              ]
            },
            // anonymous function
            {
              match: [
                /function/,
                /\s*(?=\()/
              ]
            }
          ],
          className: {
            1: "keyword",
            3: "title.function"
          },
          label: "func.def",
          contains: [PARAMS],
          illegal: /%/
        };
        const UPPER_CASE_CONSTANT = {
          relevance: 0,
          match: /\b[A-Z][A-Z_0-9]+\b/,
          className: "variable.constant"
        };
        function noneOf(list) {
          return regex.concat("(?!", list.join("|"), ")");
        }
        const FUNCTION_CALL = {
          match: regex.concat(
            /\b/,
            noneOf([
              ...BUILT_IN_GLOBALS,
              "super",
              "import",
              "await"
            ].map((x) => `${x}\\s*\\(`)),
            IDENT_RE$1,
            regex.lookahead(/\s*\(/)
          ),
          className: "title.function",
          relevance: 0
        };
        const PROPERTY_ACCESS = {
          begin: regex.concat(/\./, regex.lookahead(
            regex.concat(IDENT_RE$1, /(?![0-9A-Za-z$_(])/)
          )),
          end: IDENT_RE$1,
          excludeBegin: true,
          keywords: "prototype",
          className: "property",
          relevance: 0
        };
        const GETTER_OR_SETTER = {
          match: [
            /get|set/,
            /\s+/,
            IDENT_RE$1,
            /(?=\()/
          ],
          className: {
            1: "keyword",
            3: "title.function"
          },
          contains: [
            {
              // eat to avoid empty params
              begin: /\(\)/
            },
            PARAMS
          ]
        };
        const FUNC_LEAD_IN_RE = "(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|" + hljs.UNDERSCORE_IDENT_RE + ")\\s*=>";
        const FUNCTION_VARIABLE = {
          match: [
            /const|var|let/,
            /\s+/,
            IDENT_RE$1,
            /\s*/,
            /=\s*/,
            /(async\s*)?/,
            // async is optional
            regex.lookahead(FUNC_LEAD_IN_RE)
          ],
          keywords: "async",
          className: {
            1: "keyword",
            3: "title.function"
          },
          contains: [
            PARAMS
          ]
        };
        return {
          name: "JavaScript",
          aliases: ["js", "jsx", "mjs", "cjs"],
          keywords: KEYWORDS$1,
          // this will be extended by TypeScript
          exports: { PARAMS_CONTAINS, CLASS_REFERENCE, TEMPLATE_STRING },
          illegal: /#(?![$_A-Za-z])/,
          contains: [
            hljs.SHEBANG({
              label: "shebang",
              binary: "node",
              relevance: 5
            }),
            USE_STRICT,
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE,
            HTML_TEMPLATE,
            CSS_TEMPLATE,
            GRAPHQL_TEMPLATE,
            TEMPLATE_STRING,
            COMMENT,
            // Skip numbers when they are part of a variable name
            { match: /\$\d+/ },
            NUMBER,
            CLASS_REFERENCE,
            {
              scope: "attr",
              match: IDENT_RE$1 + regex.lookahead(":"),
              relevance: 0
            },
            FUNCTION_VARIABLE,
            {
              // "value" container
              begin: VALUE_START_RE,
              keywords: "return throw case",
              relevance: 0,
              contains: [
                COMMENT,
                hljs.REGEXP_MODE,
                {
                  className: "function",
                  // we have to count the parens to make sure we actually have the
                  // correct bounding ( ) before the =>.  There could be any number of
                  // sub-expressions inside also surrounded by parens.
                  begin: FUNC_LEAD_IN_RE,
                  returnBegin: true,
                  end: "\\s*=>",
                  contains: [
                    {
                      className: "params",
                      variants: [
                        {
                          begin: hljs.UNDERSCORE_IDENT_RE,
                          relevance: 0
                        },
                        {
                          className: null,
                          begin: /\(\s*\)/,
                          skip: true
                        },
                        {
                          begin: /(\s*)\(/,
                          end: /\)/,
                          excludeBegin: true,
                          excludeEnd: true,
                          keywords: KEYWORDS$1,
                          contains: PARAMS_CONTAINS
                        }
                      ]
                    }
                  ]
                },
                {
                  // could be a comma delimited list of params to a function call
                  begin: /,/,
                  relevance: 0
                },
                {
                  match: /\s+/,
                  relevance: 0
                },
                {
                  // JSX
                  variants: [
                    { begin: FRAGMENT.begin, end: FRAGMENT.end },
                    { match: XML_SELF_CLOSING },
                    {
                      begin: XML_TAG.begin,
                      // we carefully check the opening tag to see if it truly
                      // is a tag and not a false positive
                      "on:begin": XML_TAG.isTrulyOpeningTag,
                      end: XML_TAG.end
                    }
                  ],
                  subLanguage: "xml",
                  contains: [
                    {
                      begin: XML_TAG.begin,
                      end: XML_TAG.end,
                      skip: true,
                      contains: ["self"]
                    }
                  ]
                }
              ]
            },
            FUNCTION_DEFINITION,
            {
              // prevent this from getting swallowed up by function
              // since they appear "function like"
              beginKeywords: "while if switch catch for"
            },
            {
              // we have to count the parens to make sure we actually have the correct
              // bounding ( ).  There could be any number of sub-expressions inside
              // also surrounded by parens.
              begin: "\\b(?!function)" + hljs.UNDERSCORE_IDENT_RE + "\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{",
              // end parens
              returnBegin: true,
              label: "func.def",
              contains: [
                PARAMS,
                hljs.inherit(hljs.TITLE_MODE, { begin: IDENT_RE$1, className: "title.function" })
              ]
            },
            // catch ... so it won't trigger the property rule below
            {
              match: /\.\.\./,
              relevance: 0
            },
            PROPERTY_ACCESS,
            // hack: prevents detection of keywords in some circumstances
            // .keyword()
            // $keyword = x
            {
              match: "\\$" + IDENT_RE$1,
              relevance: 0
            },
            {
              match: [/\bconstructor(?=\s*\()/],
              className: { 1: "title.function" },
              contains: [PARAMS]
            },
            FUNCTION_CALL,
            UPPER_CASE_CONSTANT,
            CLASS_OR_EXTENDS,
            GETTER_OR_SETTER,
            {
              match: /\$[(.]/
              // relevance booster for a pattern common to JS libs: `$(something)` and `$.something`
            }
          ]
        };
      }
      function typescript(hljs) {
        const regex = hljs.regex;
        const tsLanguage = javascript(hljs);
        const IDENT_RE$1 = IDENT_RE;
        const TYPES2 = [
          "any",
          "void",
          "number",
          "boolean",
          "string",
          "object",
          "never",
          "symbol",
          "bigint",
          "unknown"
        ];
        const NAMESPACE = {
          begin: [
            /namespace/,
            /\s+/,
            hljs.IDENT_RE
          ],
          beginScope: {
            1: "keyword",
            3: "title.class"
          }
        };
        const INTERFACE = {
          beginKeywords: "interface",
          end: /\{/,
          excludeEnd: true,
          keywords: {
            keyword: "interface extends",
            built_in: TYPES2
          },
          contains: [tsLanguage.exports.CLASS_REFERENCE]
        };
        const USE_STRICT = {
          scope: "meta",
          relevance: 10,
          // whitespace on the directive's own line only, never across a line break (#4582)
          match: /^[^\S\r\n\u2028\u2029]*['"]use strict['"]/
        };
        const TS_SPECIFIC_KEYWORDS = [
          "type",
          // "namespace",
          "interface",
          "public",
          "private",
          "protected",
          "implements",
          "declare",
          "abstract",
          "readonly",
          "enum",
          "override",
          "satisfies"
        ];
        const KEYWORDS$1 = {
          $pattern: IDENT_RE,
          keyword: KEYWORDS.concat(TS_SPECIFIC_KEYWORDS),
          literal: LITERALS,
          built_in: BUILT_INS.concat(TYPES2),
          "variable.language": BUILT_IN_VARIABLES
        };
        const DECORATOR = {
          className: "meta",
          begin: "@" + IDENT_RE$1
        };
        const swapMode = (mode, label, replacement) => {
          const indx = mode.contains.findIndex((m) => m.label === label);
          if (indx === -1) {
            throw new Error("can not find mode to replace");
          }
          mode.contains.splice(indx, 1, replacement);
        };
        Object.assign(tsLanguage.keywords, KEYWORDS$1);
        tsLanguage.exports.PARAMS_CONTAINS.push(DECORATOR);
        const ATTRIBUTE_HIGHLIGHT = tsLanguage.contains.find((c) => c.scope === "attr");
        const OPTIONAL_KEY_OR_ARGUMENT = Object.assign(
          {},
          ATTRIBUTE_HIGHLIGHT,
          { match: regex.concat(IDENT_RE$1, regex.lookahead(/\s*\?:/)) }
        );
        tsLanguage.exports.PARAMS_CONTAINS.push([
          tsLanguage.exports.CLASS_REFERENCE,
          // class reference for highlighting the params types
          ATTRIBUTE_HIGHLIGHT,
          // highlight the params key
          OPTIONAL_KEY_OR_ARGUMENT
          // Added for optional property assignment highlighting
        ]);
        tsLanguage.contains = tsLanguage.contains.concat([
          DECORATOR,
          NAMESPACE,
          INTERFACE,
          OPTIONAL_KEY_OR_ARGUMENT
          // Added for optional property assignment highlighting
        ]);
        swapMode(tsLanguage, "shebang", hljs.SHEBANG());
        swapMode(tsLanguage, "use_strict", USE_STRICT);
        const functionDeclaration = tsLanguage.contains.find((m) => m.label === "func.def");
        functionDeclaration.relevance = 0;
        const TYPE_PARAMETERS = {
          begin: /</,
          end: />/,
          keywords: KEYWORDS$1,
          contains: [
            // `=>` inside a function type must not close the list
            { match: /=>/ },
            // nor a `>` inside a string literal type
            hljs.APOS_STRING_MODE,
            hljs.QUOTE_STRING_MODE,
            tsLanguage.exports.TEMPLATE_STRING,
            tsLanguage.exports.CLASS_REFERENCE,
            "self"
          ]
        };
        functionDeclaration.variants.unshift({
          match: [
            /function/,
            /\s+/,
            IDENT_RE$1,
            /(?=\s*<)/
          ]
        });
        functionDeclaration.contains.unshift(TYPE_PARAMETERS);
        Object.assign(tsLanguage, {
          name: "TypeScript",
          aliases: [
            "ts",
            "tsx",
            "mts",
            "cts"
          ]
        });
        return tsLanguage;
      }
      module.exports = typescript;
    }
  });

  // node_modules/highlight.js/lib/languages/vbnet.js
  var require_vbnet = __commonJS({
    "node_modules/highlight.js/lib/languages/vbnet.js"(exports, module) {
      function vbnet(hljs) {
        const regex = hljs.regex;
        const CHARACTER = {
          className: "string",
          begin: /"(""|[^/n])"C\b/
        };
        const STRING = {
          className: "string",
          begin: /"/,
          end: /"/,
          illegal: /\n/,
          contains: [
            {
              // double quote escape
              begin: /""/
            }
          ]
        };
        const MM_DD_YYYY = /\d{1,2}\/\d{1,2}\/\d{4}/;
        const YYYY_MM_DD = /\d{4}-\d{1,2}-\d{1,2}/;
        const TIME_12H = /(\d|1[012])(:\d+){0,2} *(AM|PM)/;
        const TIME_24H = /\d{1,2}(:\d{1,2}){1,2}/;
        const DATE = {
          className: "literal",
          variants: [
            {
              // #YYYY-MM-DD# (ISO-Date) or #M/D/YYYY# (US-Date)
              begin: regex.concat(/# */, regex.either(YYYY_MM_DD, MM_DD_YYYY), / *#/)
            },
            {
              // #H:mm[:ss]# (24h Time)
              begin: regex.concat(/# */, TIME_24H, / *#/)
            },
            {
              // #h[:mm[:ss]] A# (12h Time)
              begin: regex.concat(/# */, TIME_12H, / *#/)
            },
            {
              // date plus time
              begin: regex.concat(
                /# */,
                regex.either(YYYY_MM_DD, MM_DD_YYYY),
                / +/,
                regex.either(TIME_12H, TIME_24H),
                / *#/
              )
            }
          ]
        };
        const NUMBER = {
          className: "number",
          relevance: 0,
          variants: [
            {
              // Float
              begin: /\b\d[\d_]*((\.[\d_]+(E[+-]?[\d_]+)?)|(E[+-]?[\d_]+))[RFD@!#]?/
            },
            {
              // Integer (base 10)
              begin: /\b\d[\d_]*((U?[SIL])|[%&])?/
            },
            {
              // Integer (base 16)
              begin: /&H[\dA-F_]+((U?[SIL])|[%&])?/
            },
            {
              // Integer (base 8)
              begin: /&O[0-7_]+((U?[SIL])|[%&])?/
            },
            {
              // Integer (base 2)
              begin: /&B[01_]+((U?[SIL])|[%&])?/
            }
          ]
        };
        const LABEL = {
          className: "label",
          begin: /^\w+:/
        };
        const DOC_COMMENT = hljs.COMMENT(/'''/, /$/, { contains: [
          {
            className: "doctag",
            begin: /<\/?/,
            end: />/
          }
        ] });
        const COMMENT = hljs.COMMENT(null, /$/, { variants: [
          { begin: /'/ },
          {
            // TODO: Use multi-class for leading spaces
            begin: /([\t ]|^)REM(?=\s)/
          }
        ] });
        const DIRECTIVES = {
          className: "meta",
          // TODO: Use multi-class for indentation once available
          begin: /[\t ]*#(const|disable|else|elseif|enable|end|externalsource|if|region)\b/,
          end: /$/,
          keywords: { keyword: "const disable else elseif enable end externalsource if region then" },
          contains: [COMMENT]
        };
        return {
          name: "Visual Basic .NET",
          aliases: ["vb"],
          case_insensitive: true,
          classNameAliases: { label: "symbol" },
          keywords: {
            keyword: "addhandler alias aggregate ansi as async assembly auto binary by byref byval call case catch class compare const continue custom declare default delegate dim distinct do each equals else elseif end enum erase error event exit explicit finally for friend from function get global goto group handles if implements imports in inherits interface into iterator join key let lib loop me mid module mustinherit mustoverride mybase myclass namespace narrowing new next notinheritable notoverridable of off on operator option optional order overloads overridable overrides paramarray partial preserve private property protected public raiseevent readonly redim removehandler resume return select set shadows shared skip static step stop structure strict sub synclock take text then throw to try unicode until using when where while widening with withevents writeonly yield",
            built_in: (
              // Operators https://docs.microsoft.com/dotnet/visual-basic/language-reference/operators
              "addressof and andalso await directcast gettype getxmlnamespace is isfalse isnot istrue like mod nameof new not or orelse trycast typeof xor cbool cbyte cchar cdate cdbl cdec cint clng cobj csbyte cshort csng cstr cuint culng cushort"
            ),
            type: (
              // Data types https://docs.microsoft.com/dotnet/visual-basic/language-reference/data-types
              "boolean byte char date decimal double integer long object sbyte short single string uinteger ulong ushort"
            ),
            literal: "true false nothing"
          },
          illegal: "//|\\{|\\}|endif|gosub|variant|wend|^\\$ ",
          contains: [
            CHARACTER,
            STRING,
            DATE,
            NUMBER,
            LABEL,
            DOC_COMMENT,
            COMMENT,
            DIRECTIVES
          ]
        };
      }
      module.exports = vbnet;
    }
  });

  // node_modules/highlight.js/lib/languages/wasm.js
  var require_wasm = __commonJS({
    "node_modules/highlight.js/lib/languages/wasm.js"(exports, module) {
      function wasm(hljs) {
        hljs.regex;
        const BLOCK_COMMENT = hljs.COMMENT(/\(;/, /;\)/);
        BLOCK_COMMENT.contains.push("self");
        const LINE_COMMENT = hljs.COMMENT(/;;/, /$/);
        const KWS = [
          "anyfunc",
          "block",
          "br",
          "br_if",
          "br_table",
          "call",
          "call_indirect",
          "data",
          "drop",
          "elem",
          "else",
          "end",
          "export",
          "func",
          "global.get",
          "global.set",
          "local.get",
          "local.set",
          "local.tee",
          "get_global",
          "get_local",
          "global",
          "if",
          "import",
          "local",
          "loop",
          "memory",
          "memory.grow",
          "memory.size",
          "module",
          "mut",
          "nop",
          "offset",
          "param",
          "result",
          "return",
          "select",
          "set_global",
          "set_local",
          "start",
          "table",
          "tee_local",
          "then",
          "type",
          "unreachable"
        ];
        const FUNCTION_REFERENCE = {
          begin: [
            /(?:func|call|call_indirect)/,
            /\s+/,
            /\$[^\s)]+/
          ],
          className: {
            1: "keyword",
            3: "title.function"
          }
        };
        const ARGUMENT = {
          className: "variable",
          begin: /\$[\w_]+/
        };
        const PARENS = {
          match: /(\((?!;)|\))+/,
          className: "punctuation",
          relevance: 0
        };
        const NUMBER = {
          className: "number",
          relevance: 0,
          // borrowed from Prism, TODO: split out into variants
          match: /[+-]?\b(?:\d(?:_?\d)*(?:\.\d(?:_?\d)*)?(?:[eE][+-]?\d(?:_?\d)*)?|0x[\da-fA-F](?:_?[\da-fA-F])*(?:\.[\da-fA-F](?:_?[\da-fA-D])*)?(?:[pP][+-]?\d(?:_?\d)*)?)\b|\binf\b|\bnan(?::0x[\da-fA-F](?:_?[\da-fA-D])*)?\b/
        };
        const TYPE = {
          // look-ahead prevents us from gobbling up opcodes
          match: /(i32|i64|f32|f64)(?!\.)/,
          className: "type"
        };
        const MATH_OPERATIONS = {
          className: "keyword",
          // borrowed from Prism, TODO: split out into variants
          match: /\b(f32|f64|i32|i64)(?:\.(?:abs|add|and|ceil|clz|const|convert_[su]\/i(?:32|64)|copysign|ctz|demote\/f64|div(?:_[su])?|eqz?|extend_[su]\/i32|floor|ge(?:_[su])?|gt(?:_[su])?|le(?:_[su])?|load(?:(?:8|16|32)_[su])?|lt(?:_[su])?|max|min|mul|nearest|neg?|or|popcnt|promote\/f32|reinterpret\/[fi](?:32|64)|rem_[su]|rot[lr]|shl|shr_[su]|store(?:8|16|32)?|sqrt|sub|trunc(?:_[su]\/f(?:32|64))?|wrap\/i64|xor))\b/
        };
        const OFFSET_ALIGN = {
          match: [
            /(?:offset|align)/,
            /\s*/,
            /=/
          ],
          className: {
            1: "keyword",
            3: "operator"
          }
        };
        return {
          name: "WebAssembly",
          keywords: {
            $pattern: /[\w.]+/,
            keyword: KWS
          },
          contains: [
            LINE_COMMENT,
            BLOCK_COMMENT,
            OFFSET_ALIGN,
            ARGUMENT,
            PARENS,
            FUNCTION_REFERENCE,
            hljs.QUOTE_STRING_MODE,
            TYPE,
            MATH_OPERATIONS,
            NUMBER
          ]
        };
      }
      module.exports = wasm;
    }
  });

  // node_modules/highlight.js/lib/common.js
  var require_common = __commonJS({
    "node_modules/highlight.js/lib/common.js"(exports, module) {
      var hljs = require_core();
      hljs.registerLanguage("xml", require_xml());
      hljs.registerLanguage("bash", require_bash());
      hljs.registerLanguage("c", require_c());
      hljs.registerLanguage("cpp", require_cpp());
      hljs.registerLanguage("csharp", require_csharp());
      hljs.registerLanguage("css", require_css());
      hljs.registerLanguage("markdown", require_markdown());
      hljs.registerLanguage("diff", require_diff());
      hljs.registerLanguage("ruby", require_ruby());
      hljs.registerLanguage("go", require_go());
      hljs.registerLanguage("graphql", require_graphql());
      hljs.registerLanguage("ini", require_ini());
      hljs.registerLanguage("java", require_java());
      hljs.registerLanguage("javascript", require_javascript());
      hljs.registerLanguage("json", require_json());
      hljs.registerLanguage("kotlin", require_kotlin());
      hljs.registerLanguage("less", require_less());
      hljs.registerLanguage("lua", require_lua());
      hljs.registerLanguage("makefile", require_makefile());
      hljs.registerLanguage("perl", require_perl());
      hljs.registerLanguage("objectivec", require_objectivec());
      hljs.registerLanguage("php", require_php());
      hljs.registerLanguage("php-template", require_php_template());
      hljs.registerLanguage("plaintext", require_plaintext());
      hljs.registerLanguage("python", require_python());
      hljs.registerLanguage("python-repl", require_python_repl());
      hljs.registerLanguage("r", require_r());
      hljs.registerLanguage("rust", require_rust());
      hljs.registerLanguage("scss", require_scss());
      hljs.registerLanguage("shell", require_shell());
      hljs.registerLanguage("sql", require_sql());
      hljs.registerLanguage("swift", require_swift());
      hljs.registerLanguage("yaml", require_yaml());
      hljs.registerLanguage("typescript", require_typescript());
      hljs.registerLanguage("vbnet", require_vbnet());
      hljs.registerLanguage("wasm", require_wasm());
      hljs.HighlightJS = hljs;
      hljs.default = hljs;
      module.exports = hljs;
    }
  });

  // src/client/react.js
  var implementation;
  function installReact(value) {
    implementation = value;
  }
  var React = new Proxy({}, {
    get(_target, property) {
      if (implementation === void 0) throw new Error("React has not been installed by the client entry");
      return Reflect.get(implementation, property);
    }
  });

  // src/client/constants.js
  var NS = "dshGit";
  var GIT_ID = "@local/dsh-git";
  var GIT_KIND = "git";
  var GIT_VIEW_ID = "git";
  var SETTINGS_ENTRY = "dsh-git";
  var SETTING_DEFAULTS = Object.freeze({
    conversationTab: false,
    sidebarWorkspace: true,
    defaultFullFile: true,
    defaultDiffMode: "split",
    defaultLayout: "tree",
    syntaxHighlight: true,
    autoRefresh: true,
    aiCommitPrompt: ""
  });

  // src/client/settings.js
  function makeSettingRefs(config) {
    const refs = {};
    for (const [key, fallback] of Object.entries(SETTING_DEFAULTS)) {
      const field = config && config[key];
      if (field && typeof field.get === "function" && typeof field.subscribe === "function") {
        refs[key] = {
          get: () => {
            const value = field.get();
            return value === void 0 || value === null ? fallback : value;
          },
          subscribe: (listener) => field.subscribe(listener)
        };
      } else {
        refs[key] = { get: () => fallback, subscribe: () => () => {
        } };
      }
    }
    return refs;
  }
  function whileEnabled(read, subscribe, register) {
    let dispose;
    const sync = () => {
      const enabled = read() === true;
      if (enabled === (dispose !== void 0)) return;
      if (enabled) {
        dispose = register();
        return;
      }
      const stop = dispose;
      dispose = void 0;
      if (typeof stop === "function") stop();
    };
    const unsubscribe = subscribe(sync);
    sync();
    return () => {
      unsubscribe();
      const stop = dispose;
      dispose = void 0;
      if (typeof stop === "function") stop();
    };
  }

  // src/client/styles.js
  var CSS = `
.dg-viewhost { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; width: 100%; max-width: 1280px; margin: 0 auto; overflow: hidden; }
.dg-viewhost > .dg-root { flex: 1 1 auto; height: auto; }
.dg-settings { display: flex; flex-direction: column; gap: 24px; max-width: 720px; color: var(--dsw-alias-label-primary); font-size: var(--dsh-content-font-size-secondary, 13px); line-height: 1.5; }
.dg-settings *, .dg-settings *::before, .dg-settings *::after { box-sizing: border-box; }
.dg-settings-head { display: flex; flex-direction: column; gap: 4px; }
.dg-settings-title { margin: 0; font-size: 16px; font-weight: 500; line-height: 24px; }
.dg-settings-intro { margin: 0; font-size: 14px; color: var(--dsw-alias-label-tertiary); line-height: 22px; }
.dg-settings-group { display: flex; flex-direction: column; }
.dg-settings-group-head { margin: 0 0 4px; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-tertiary); }
.dg-settings-row { display: flex; align-items: flex-start; gap: 20px; padding: 14px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.dg-settings-row:last-child { border-bottom: 0; padding-bottom: 0; }
.dg-settings-rowtext { flex: 1 1 auto; min-width: 0; }
.dg-settings-rowtitle { font-size: 14px; font-weight: 500; line-height: 22px; }
.dg-settings-rowhint { margin-top: 2px; font-size: 13px; color: var(--dsw-alias-label-tertiary); line-height: 20px; }
.dg-settings-control { flex: none; display: flex; align-items: center; min-height: 24px; }
.dg-settings-switch { display: inline-flex; align-items: center; flex: none; width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-border-l3); cursor: pointer; transition: background 0.15s ease; }
.dg-settings-switch-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; corner-shape: round; background: var(--dsw-alias-label-primary-foreground); transition: transform 0.12s ease; }
.dg-settings-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dg-settings-switch[aria-checked="true"] .dg-settings-switch-thumb { transform: translateX(16px); }
.dg-settings-switch[aria-checked="false"] .dg-settings-switch-thumb { background: var(--dsw-alias-switch-thumb); }
.dg-settings-switch:disabled { opacity: 0.45; cursor: default; }
.dg-settings-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dg-settings-note { margin: 0; font-size: 13px; color: var(--dsw-alias-label-tertiary); line-height: 20px; }
.dg-settings-error { margin: 0; font-size: 13px; color: var(--dsw-alias-state-error-primary); line-height: 20px; }
.dg-settings-row--prompt { flex-direction: column; align-items: stretch; gap: 8px; }
.dg-settings-textarea { display: block; width: 100%; min-height: 140px; padding: 8px 10px; resize: vertical; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace; font-size: 12px; line-height: 1.5; outline: none; }
.dg-settings-textarea::placeholder { color: var(--dsw-alias-label-tertiary); opacity: 0.78; }
.dg-settings-textarea:focus { border-color: var(--dsw-alias-brand-primary); }
.dg-settings-textarea:disabled { opacity: 0.55; cursor: default; }
.dg-settings-promptactions { display: flex; justify-content: flex-end; align-items: center; gap: 8px; }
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
.dg-btn-ai { border: 0.5px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-primary); }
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

.dg-workspace { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; overflow: hidden; }
.dg-listpane, .dg-detailpane { flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-hsplit, .dg-vsplit { flex: none; position: relative; z-index: 3; touch-action: none; }
.dg-hsplit { width: 5px; cursor: col-resize; }
.dg-vsplit { height: 5px; cursor: row-resize; }
.dg-hsplit::after, .dg-vsplit::after { content: ''; position: absolute; background: var(--dsw-alias-border-l1); transition: background 0.12s ease; }
.dg-hsplit::after { top: 0; bottom: 0; left: 2px; width: 1px; }
.dg-vsplit::after { left: 0; right: 0; top: 2px; height: 1px; }
.dg-hsplit:hover::after, .dg-vsplit:hover::after, .dg-hsplit:focus-visible::after, .dg-vsplit:focus-visible::after { background: var(--dsw-alias-brand-primary); }
.dg-hsplit:focus-visible, .dg-vsplit:focus-visible { outline: none; }
.dg-body { flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-pane { flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dg-pane--collapsed { flex: 0 0 auto; }
.dg-panehead { flex: none; display: flex; align-items: center; gap: 6px; padding: 5px 8px 4px 10px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; }
.dg-timelinepane { border-top: 0.5px solid var(--dsw-alias-border-l1); }
.dg-tl-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; }
.dg-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 2px 0 14px; }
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

.dg-tl-titlebtn { display: inline-flex; align-items: center; gap: 4px; border: 0; padding: 0; background: transparent; cursor: pointer; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dg-tl-titlebtn:hover { color: var(--dsw-alias-label-primary); }
.dg-tl-titlebtn .dg-chevron { width: 13px; height: 13px; transition: transform 0.12s ease; }
.dg-tl-titlechev--closed { transform: rotate(-90deg); }
.dg-tl-count { font-weight: 400; color: var(--dsw-alias-label-tertiary); font-variant-numeric: tabular-nums; }
.dg-tl-list { min-width: 0; }
.dg-tl-slot { position: relative; min-width: 0; }
.dg-tl-graph { position: absolute; left: 0; top: 0; pointer-events: none; overflow: visible; }
.dg-tl-commitslot:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dg-tl-commit {
  display: flex; flex-direction: column; justify-content: center; gap: 1px;
  width: 100%; height: 100%; padding: 3px 8px 3px var(--dg-tl-gutter, 26px);
  border: 0; background: transparent; text-align: left; cursor: pointer; min-width: 0;
}
.dg-tl-commit:focus-visible { outline: 1px solid var(--dsw-alias-brand-primary); outline-offset: -1px; }
.dg-tl-topline { display: flex; align-items: center; gap: 4px; min-width: 0; }
.dg-tl-subject { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dg-tl-chevron { width: 12px; height: 12px; flex: none; color: var(--dsw-alias-label-tertiary); transition: transform 0.12s ease; }
.dg-tl-chevron--open { transform: rotate(90deg); }
.dg-tl-meta { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11px; line-height: 1.3; color: var(--dsw-alias-label-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dg-tl-hash { flex: none; font-family: var(--dg-mono); }
.dg-tl-author { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.dg-tl-when { flex: none; }
.dg-tl-ref { flex: 0 1 auto; min-width: 0; max-width: 42%; display: inline-flex; align-items: center; gap: 2px; padding: 0 4px; height: 16px; border-radius: 999px; font-size: 10px; line-height: 1; white-space: nowrap; overflow: hidden; }
.dg-tl-ref .dg-svg { width: 10px; height: 10px; }
.dg-tl-refname { overflow: hidden; text-overflow: ellipsis; }
.dg-tl-ref--head { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); color: var(--dsw-alias-brand-primary); }
.dg-tl-ref--branch { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.dg-tl-ref--remote { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); }
.dg-tl-ref--detached { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.dg-tl-ref--tag { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); color: var(--dsw-alias-state-warn-label); }
.dg-tl-refmore { flex: none; font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.dg-tl-slot > .dg-row { height: 100%; }
.dg-tl-slot > .dg-row > .dg-row-main { height: 100%; }
.dg-tl-fileslot .dg-row-main { padding-top: 0; padding-bottom: 0; }
.dg-tl-note, .dg-tl-more { display: flex; align-items: center; gap: 6px; }
.dg-tl-notetext { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-tl-more { padding-left: 12px; }
.dg-tl-morebtn { font-weight: 500; }
.dg-tl-state { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 14px 12px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.dg-commit-context { display: flex; align-items: center; gap: 5px; min-width: 0; padding: 2px 0 0; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.dg-commit-context-label { flex: none; }
.dg-commit-context-hash { flex: none; font-family: var(--dg-mono); color: var(--dsw-alias-label-secondary); }
.dg-commit-context-subject { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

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

.dg-diffarea { flex: 1 1 auto; min-height: 0; min-width: 0; display: flex; align-items: stretch; overflow: hidden; }
.dg-diffarea > .dg-diffwrap { flex: 1 1 auto; min-width: 0; }
.dg-diffwrap { flex: 1 1 auto; min-height: 0; overflow: auto; }
.dg-minimap { flex: none; width: 18px; padding: 3px 3px 3px 0; display: flex; align-items: stretch; }
.dg-minimap-track { position: relative; flex: 1 1 auto; width: 100%; min-width: 0; padding: 0; border: 0; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 10%, transparent); cursor: pointer; overflow: hidden; }
.dg-minimap-track:hover { background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 17%, transparent); }
.dg-minimap-track:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }
.dg-minimap-mark { position: absolute; left: 2px; right: 2px; min-height: 2px; border-radius: 1px; pointer-events: none; }
.dg-minimap-add { background: var(--dsw-alias-file-diff-added-marker); }
.dg-minimap-del { background: var(--dsw-alias-file-diff-deleted-marker); }
.dg-minimap-mixed { background: linear-gradient(90deg, var(--dsw-alias-file-diff-deleted-marker) 0 50%, var(--dsw-alias-file-diff-added-marker) 50% 100%); }
.dg-minimap-view { position: absolute; left: 0; right: 0; min-height: 5px; border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent); background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); border-radius: 4px; pointer-events: none; }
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
.dg-root .hljs-comment, .dg-root .hljs-quote { color: var(--shiki-token-comment, #868e96); font-style: italic; }
.dg-root .hljs-keyword, .dg-root .hljs-doctag, .dg-root .hljs-selector-tag, .dg-root .hljs-template-tag,
.dg-root .hljs-template-variable, .dg-root .hljs-variable.language_, .dg-root .hljs-meta .hljs-keyword,
.dg-root .hljs-name, .dg-root .hljs-tag { color: var(--shiki-token-keyword, #d6336c); }
.dg-root .hljs-string, .dg-root .hljs-regexp, .dg-root .hljs-meta .hljs-string { color: var(--shiki-token-string, #2f9e44); }
.dg-root .hljs-number, .dg-root .hljs-literal, .dg-root .hljs-variable.constant_, .dg-root .hljs-type,
.dg-root .hljs-built_in, .dg-root .hljs-symbol, .dg-root .hljs-bullet { color: var(--shiki-token-constant, #1c7ed6); }
.dg-root .hljs-title, .dg-root .hljs-title.function_, .dg-root .hljs-title.class_, .dg-root .hljs-section { color: var(--shiki-token-function, #6741d9); }
.dg-root .hljs-attr, .dg-root .hljs-attribute, .dg-root .hljs-property, .dg-root .hljs-variable, .dg-root .hljs-params,
.dg-root .hljs-selector-attr, .dg-root .hljs-selector-class, .dg-root .hljs-selector-id { color: var(--shiki-token-parameter, #e8590c); }
.dg-root .hljs-operator, .dg-root .hljs-punctuation { color: var(--shiki-token-punctuation, #495057); }
.dg-root .hljs-link { color: var(--shiki-token-link, #1971c2); text-decoration: underline; }
.dg-root .hljs-meta { color: var(--shiki-token-comment, #868e96); }
.dg-root .hljs-addition { color: var(--shiki-token-string-expression, #2b8a3e); }
.dg-root .hljs-deletion { color: var(--dsw-alias-state-error-primary); }
.dg-root .hljs-emphasis { font-style: italic; }
.dg-root .hljs-strong { font-weight: 600; }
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

  // src/client/locales.js
  var zh = {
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
    unstagedChanges: "\u672A\u6682\u5B58\u7684\u66F4\u6539",
    conflicts: "\u5408\u5E76\u51B2\u7A81",
    resizePanes: "\u8C03\u6574\u66F4\u6539\u4E0E\u65F6\u95F4\u7EBF\u5360\u6BD4",
    resizeDetail: "\u8C03\u6574\u5217\u8868\u4E0E\u5DEE\u5F02\u8BE6\u60C5\u5360\u6BD4",
    stageAll: "\u5168\u90E8\u6682\u5B58",
    unstageAll: "\u5168\u90E8\u53D6\u6D88\u6682\u5B58",
    stageAction: "\u6682\u5B58",
    unstageAction: "\u53D6\u6D88\u6682\u5B58",
    stageBusy: "\u6B63\u5728\u6682\u5B58\u2026",
    unstageBusy: "\u6B63\u5728\u53D6\u6D88\u6682\u5B58\u2026",
    stageFolderAction: "\u6682\u5B58\u6B64\u6587\u4EF6\u5939\u4E2D\u7684\u5168\u90E8\u66F4\u6539",
    unstageFolderAction: "\u53D6\u6D88\u6682\u5B58\u6B64\u6587\u4EF6\u5939\u4E2D\u7684\u5168\u90E8\u66F4\u6539",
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
    aiCommitAction: "AI \u63D0\u4EA4",
    aiCommitTitle: "\u8BA9 AI \u68C0\u67E5\u5DF2\u6682\u5B58\u6539\u52A8\uFF0C\u751F\u6210\u89C4\u8303\u63D0\u4EA4\u4FE1\u606F\u5E76\u63D0\u4EA4",
    aiCommitBusy: "\u6B63\u5728\u53D1\u9001\u7ED9 AI\u2026",
    aiCommitSent: "\u5DF2\u53D1\u9001\u7ED9 AI\uFF0C\u7B49\u5F85\u5B83\u63D0\u4EA4\u5F53\u524D\u5DF2\u6682\u5B58\u7684\u5185\u5BB9\u3002",
    aiCommitUnavailable: "\u5F53\u524D\u4F1A\u8BDD\u6682\u65F6\u65E0\u6CD5\u63A5\u6536\u6D88\u606F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
    aiCommitPrompt: "\u8BF7\u5904\u7406\u5F53\u524D Git \u4ED3\u5E93\u7684\u63D0\u4EA4\uFF1A\u53EA\u4E3A\u5F53\u524D\u5DF2\u6682\u5B58\uFF08staged\uFF0C\u5171 {count} \u4E2A\u6587\u4EF6\uFF09\u7684\u6539\u52A8\u6267\u884C\u4E00\u6B21 commit\uFF0C\u5E76\u751F\u6210\u89C4\u8303\u7684\u63D0\u4EA4\u4FE1\u606F\u3002\n\n- \u5148\u67E5\u770B `git diff --cached --stat` \u548C `git diff --cached`\uFF0C\u786E\u8BA4\u6682\u5B58\u5185\u5BB9\u3002\n- \u63D0\u4EA4\u6807\u9898\u9075\u5FAA Conventional Commits\uFF08\u5982 feat:\u3001fix:\u3001refactor:\u3001docs:\u3001test:\u3001chore:\uFF09\uFF0C\u7B80\u6D01\u51C6\u786E\u5730\u6982\u62EC\u6539\u52A8\uFF0C\u5E76\u53C2\u8003\u4ED3\u5E93\u6700\u8FD1\u7684\u63D0\u4EA4\u98CE\u683C\uFF1B\u5FC5\u8981\u65F6\u5728\u6B63\u6587\u8BF4\u660E\u52A8\u673A\u4E0E\u5F71\u54CD\u3002\n- \u6267\u884C `git commit`\uFF0C\u4E0D\u8981\u4F7F\u7528 `git commit -a`\uFF0C\u4E0D\u8981\u6539\u52A8\u3001\u6682\u5B58\u6216\u63D0\u4EA4\u672A\u6682\u5B58\u7684\u5185\u5BB9\u3002\n- \u5982\u679C\u6682\u5B58\u533A\u4E3A\u7A7A\uFF0C\u4E0D\u8981\u521B\u5EFA\u7A7A\u63D0\u4EA4\uFF0C\u76F4\u63A5\u8BF4\u660E\u3002\n- \u4E0D\u8981 push\u3002\u5B8C\u6210\u540E\u62A5\u544A commit hash \u548C\u63D0\u4EA4\u4FE1\u606F\u3002",
    commitHintReady: "\u5DF2\u6682\u5B58\u66F4\u6539\uFF0C\u53EF\u4EE5\u63D0\u4EA4",
    commitHintNone: "\u8BF7\u5148\u6682\u5B58\u8981\u63D0\u4EA4\u7684\u6587\u4EF6",
    recent: "\u6700\u8FD1\u63D0\u4EA4",
    timeline: "\u65F6\u95F4\u7EBF",
    timelineLoading: "\u6B63\u5728\u8BFB\u53D6\u63D0\u4EA4\u65F6\u95F4\u7EBF\u2026",
    timelineFailed: "\u8BFB\u53D6\u63D0\u4EA4\u65F6\u95F4\u7EBF\u5931\u8D25",
    commitFilesLoading: "\u6B63\u5728\u8BFB\u53D6\u63D0\u4EA4\u7684\u6587\u4EF6\u2026",
    commitFilesFailed: "\u8BFB\u53D6\u63D0\u4EA4\u6587\u4EF6\u5931\u8D25",
    commitNoFiles: "\u8BE5\u63D0\u4EA4\u6CA1\u6709\u6587\u4EF6\u53D8\u66F4",
    loadMoreCommits: "\u52A0\u8F7D\u66F4\u65E9\u7684\u63D0\u4EA4",
    commitsLoading: "\u6B63\u5728\u52A0\u8F7D\u66F4\u65E9\u7684\u63D0\u4EA4\u2026",
    commitsMoreFailed: "\u52A0\u8F7D\u66F4\u65E9\u7684\u63D0\u4EA4\u5931\u8D25",
    viewingCommit: "\u67E5\u770B\u63D0\u4EA4",
    diffCommitOld: "\u7236\u63D0\u4EA4",
    diffCommitNew: "\u8BE5\u63D0\u4EA4",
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
    diffMinimap: "\u5DEE\u5F02\u5C0F\u5730\u56FE",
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
    previewOpenNative: "\u7528 DSH \u9884\u89C8\u6253\u5F00",
    settingsTitle: "Git \u5DE5\u4F5C\u533A",
    settingsIntro: "\u63A7\u5236 Git \u5DE5\u4F5C\u533A\u7684\u5165\u53E3\u3001\u9ED8\u8BA4\u663E\u793A\u65B9\u5F0F\u3001AI \u63D0\u4EA4\u63D0\u793A\u8BCD\u548C\u5237\u65B0\u884C\u4E3A\u3002\u8FD9\u4E9B\u504F\u597D\u4F1A\u540C\u6B65\u5230\u5F53\u524D DeepSeek Harness \u7528\u6237\u8BBE\u7F6E\u3002",
    settingsGroupEntry: "\u5165\u53E3",
    settingsGroupDisplay: "\u663E\u793A",
    settingsGroupBehavior: "\u884C\u4E3A",
    settingConversationTab: "\u4F1A\u8BDD\u9876\u90E8 Git \u9875\u7B7E",
    settingConversationTabHint: "\u5728\u300C\u5BF9\u8BDD / \u8F68\u8FF9\u300D\u65C1\u589E\u52A0 Git \u89C6\u56FE\u9875\u7B7E\u3002\u9ED8\u8BA4\u5173\u95ED\uFF1B\u5173\u95ED\u540E\u4ECD\u53EF\u4ECE\u53F3\u4FA7\u680F\u7684 Git \u5DE5\u4F5C\u533A\u6253\u5F00\u3002",
    settingSidebarWorkspace: "\u53F3\u4FA7\u680F Git \u5DE5\u4F5C\u533A",
    settingSidebarWorkspaceHint: "\u5728\u53F3\u4FA7\u680F\u300C\u5F00\u59CB\u300D\u9875\u663E\u793A Git \u5DE5\u4F5C\u533A\u5361\u7247\uFF0C\u5E76\u5141\u8BB8\u6253\u5F00 Git \u9875\u7B7E\u3002",
    settingDiffMode: "\u9ED8\u8BA4\u5DEE\u5F02\u89C6\u56FE",
    settingDiffModeHint: "\u6253\u5F00\u6587\u4EF6\u5DEE\u5F02\u65F6\u4F7F\u7528\u7684\u5448\u73B0\u65B9\u5F0F\u3002",
    settingFullFile: "\u9ED8\u8BA4\u663E\u793A\u5B8C\u6574\u6587\u4EF6",
    settingFullFileHint: "\u6253\u5F00\u6587\u4EF6\u65F6\u663E\u793A\u6574\u4E2A\u6587\u4EF6\uFF0C\u800C\u4E0D\u53EA\u662F\u6539\u52A8\u9644\u8FD1\u7684\u7247\u6BB5\u3002",
    settingSyntax: "\u8BED\u6CD5\u9AD8\u4EAE",
    settingSyntaxHint: "\u4E3A\u5DEE\u5F02\u3001\u6587\u4EF6\u9884\u89C8\u548C Markdown \u4EE3\u7801\u5757\u6309\u8BED\u8A00\u7740\u8272\u3002",
    settingLayout: "\u9ED8\u8BA4\u6587\u4EF6\u5217\u8868\u5E03\u5C40",
    settingLayoutHint: "\u6811\u5F62\u6309\u76EE\u5F55\u5206\u7EC4\uFF0C\u5E73\u94FA\u6309\u5B8C\u6574\u8DEF\u5F84\u76F4\u63A5\u5217\u51FA\u6587\u4EF6\u3002",
    settingAutoRefresh: "\u81EA\u52A8\u5237\u65B0",
    settingAutoRefreshHint: "Git \u9762\u677F\u53EF\u89C1\u65F6\u6BCF 7 \u79D2\u5237\u65B0\u4E00\u6B21\u4ED3\u5E93\u72B6\u6001\u3002",
    settingsGroupAiCommit: "AI \u63D0\u4EA4",
    settingAiCommitPrompt: "AI \u63D0\u4EA4\u63D0\u793A\u8BCD",
    settingAiCommitPromptHint: "\u70B9\u51FB\u300CAI \u63D0\u4EA4\u300D\u65F6\u53D1\u9001\u7ED9\u5F53\u524D\u4F1A\u8BDD AI \u7684\u6307\u4EE4\u3002\u652F\u6301 {count} \u5360\u4F4D\u7B26\uFF08\u5F53\u524D\u5DF2\u6682\u5B58\u6587\u4EF6\u6570\uFF09\uFF1B\u7559\u7A7A\u4F7F\u7528\u5185\u7F6E\u9ED8\u8BA4\u63D0\u793A\u8BCD\u3002",
    aiCommitPromptSave: "\u4FDD\u5B58\u63D0\u793A\u8BCD",
    aiCommitPromptSaving: "\u6B63\u5728\u4FDD\u5B58\u2026",
    aiCommitPromptReset: "\u6062\u590D\u9ED8\u8BA4",
    settingsLoading: "\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026",
    settingsUnavailable: "\u5F53\u524D\u65E0\u6CD5\u8BFB\u53D6\u8BE5\u63D2\u4EF6\u7684\u8BBE\u7F6E\u3002",
    settingsReadOnly: "\u5F53\u524D\u65E0\u6CD5\u5199\u5165\u8BBE\u7F6E\u3002",
    settingsWriteFailed: "\u8BBE\u7F6E\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002"
  };
  var en = {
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
    unstagedChanges: "Unstaged Changes",
    conflicts: "Merge Conflicts",
    resizePanes: "Resize changes and timeline",
    resizeDetail: "Resize list and diff details",
    stageAll: "Stage all",
    unstageAll: "Unstage all",
    stageAction: "Stage",
    unstageAction: "Unstage",
    stageBusy: "Staging\u2026",
    unstageBusy: "Unstaging\u2026",
    stageFolderAction: "Stage all changes in this folder",
    unstageFolderAction: "Unstage all changes in this folder",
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
    aiCommitAction: "AI commit",
    aiCommitTitle: "Ask the AI to review staged changes, write a proper commit message and commit them",
    aiCommitBusy: "Sending to AI\u2026",
    aiCommitSent: "Sent to the AI \u2014 it will commit the currently staged changes.",
    aiCommitUnavailable: "This session cannot receive a message right now. Try again in a moment.",
    aiCommitPrompt: "Commit the changes that are currently staged in this Git repository (staged at the time this message was sent: {count} files), and write a proper commit message.\n\n- First inspect `git diff --cached --stat` and `git diff --cached`.\n- Use a concise Conventional Commits title (e.g. feat:, fix:, refactor:, docs:, test:, chore:) that accurately summarizes the change, following the recent commit style of the repository; add a body when it helps explain motivation or impact.\n- Run `git commit`. Do not use `git commit -a`, and do not modify, stage or commit unstaged changes.\n- If nothing is staged, do not create an empty commit; just say so.\n- Do not push. Report the commit hash and message when done.",
    commitHintReady: "Staged changes are ready to commit",
    commitHintNone: "Stage files to commit first",
    recent: "Recent commits",
    timeline: "Timeline",
    timelineLoading: "Reading the commit timeline\u2026",
    timelineFailed: "Could not read the commit timeline",
    commitFilesLoading: "Reading files in this commit\u2026",
    commitFilesFailed: "Could not read the files in this commit",
    commitNoFiles: "This commit has no file changes",
    loadMoreCommits: "Load older commits",
    commitsLoading: "Loading older commits\u2026",
    commitsMoreFailed: "Could not load older commits",
    viewingCommit: "Commit",
    diffCommitOld: "Parent",
    diffCommitNew: "This commit",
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
    diffMinimap: "Diff minimap",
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
    previewOpenNative: "Open with DSH preview",
    settingsTitle: "Git workspace",
    settingsIntro: "Control the Git workspace entry points, default display, AI commit prompt and refresh behavior. These preferences are shared with the current DeepSeek Harness user settings.",
    settingsGroupEntry: "Entry points",
    settingsGroupDisplay: "Display",
    settingsGroupBehavior: "Behavior",
    settingConversationTab: "Git tab above the conversation",
    settingConversationTabHint: "Add a Git View tab beside Chat and Trajectory. Off by default; turning it off leaves the right-sidebar Git workspace available.",
    settingSidebarWorkspace: "Git workspace in the right sidebar",
    settingSidebarWorkspaceHint: "Show the Git workspace card on the right sidebar\u2019s Start page and allow opening the Git tab there.",
    settingDiffMode: "Default diff view",
    settingDiffModeHint: "How a file diff is presented when it opens.",
    settingFullFile: "Show the full file by default",
    settingFullFileHint: "Open files as a whole instead of only the hunks around changes.",
    settingSyntax: "Syntax highlighting",
    settingSyntaxHint: "Color diffs, file previews and Markdown code fences by language.",
    settingLayout: "Default file list layout",
    settingLayoutHint: "Tree groups files by directory; Flat lists full paths.",
    settingAutoRefresh: "Auto refresh",
    settingAutoRefreshHint: "Refresh repository status every 7 seconds while the Git panel is visible.",
    settingsGroupAiCommit: "AI commit",
    settingAiCommitPrompt: "AI commit prompt",
    settingAiCommitPromptHint: "Instruction sent to the current session AI when AI commit is clicked. Supports the {count} placeholder (currently staged files); leave empty to use the built-in default prompt.",
    aiCommitPromptSave: "Save prompt",
    aiCommitPromptSaving: "Saving\u2026",
    aiCommitPromptReset: "Reset to default",
    settingsLoading: "Reading settings\u2026",
    settingsUnavailable: "The settings for this plugin are not available right now.",
    settingsReadOnly: "Settings cannot be written right now.",
    settingsWriteFailed: "Could not save the setting. Try again."
  };

  // src/client/components/icons.jsx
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
  function TagIcon(props) {
    return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "M2.4 2.6v4l6.8 6.8a1 1 0 0 0 1.4 0l2.6-2.6a1 1 0 0 0 0-1.4L6.4 2.6Z" }), /* @__PURE__ */ React.createElement("circle", { cx: "5.2", cy: "5.2", r: ".8", fill: "currentColor", stroke: "none" }));
  }
  function SparklesIcon(props) {
    return /* @__PURE__ */ React.createElement(SvgIcon, { ...props }, /* @__PURE__ */ React.createElement("path", { d: "m7.3 2.2.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z" }), /* @__PURE__ */ React.createElement("path", { d: "m11.8 9.1.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z" }));
  }

  // src/client/path-utils.js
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
  var IMAGE_EXT = /* @__PURE__ */ new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".ico", ".avif", ".svg"]);
  var MD_EXT = /* @__PURE__ */ new Set([".md", ".markdown", ".mdx"]);
  function clampShare(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }
  function readShare(key, fallback) {
    try {
      const value = Number(localStorage.getItem(key));
      return Number.isFinite(value) && value > 0 && value < 1 ? value : fallback;
    } catch {
      return fallback;
    }
  }

  // src/client/file-tree.js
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
    if (file.status) return file.status;
    if (file.conflict) return "U";
    if (kind === "staged") return file.index !== "." ? file.index : "M";
    return file.worktree === "?" ? "U" : file.worktree !== "." ? file.worktree : "M";
  }
  function collectFilesUnder(node) {
    const files = node.files.map((item) => item.file);
    for (const child of node.dirs.values()) files.push(...collectFilesUnder(child));
    return files;
  }

  // src/client/timeline.js
  var TIMELINE_PAGE_SIZE = 30;
  var TL_COMMIT_HEIGHT = 48;
  var TL_FILE_HEIGHT = 26;
  var TL_DIR_HEIGHT = 24;
  var TL_NOTE_HEIGHT = 32;
  var TL_MORE_HEIGHT = 36;
  var TL_LANE_WIDTH = 12;
  var TL_LANE_OFFSET = 10;
  var TL_OVERSCAN_ROWS = 8;
  var LANE_COLORS = ["#4c8df6", "#d9a521", "#c75b9b", "#32a8a2", "#8e6dd8", "#d16a4f", "#5aa454", "#a37a52"];
  function laneColor(lane) {
    return LANE_COLORS[lane % LANE_COLORS.length];
  }
  function buildCommitGraph(commits) {
    const state = [];
    const graph = [];
    for (const commit of commits) {
      let lane = state.indexOf(commit.hash);
      if (lane < 0) {
        lane = state.indexOf(null);
        if (lane < 0) lane = state.length;
        state[lane] = commit.hash;
      }
      const before = state.slice();
      for (let index = 0; index < state.length; index += 1) {
        if (index !== lane && state[index] === commit.hash) state[index] = null;
      }
      state[lane] = null;
      const parentLanes = [];
      const parents = commit.parents || [];
      for (let index = 0; index < parents.length; index += 1) {
        const parent = parents[index];
        if (index === 0) {
          state[lane] = parent;
          parentLanes.push(lane);
        } else {
          const existing = state.indexOf(parent);
          if (existing >= 0 && existing !== lane) {
            parentLanes.push(existing);
          } else {
            let free = state.indexOf(null);
            if (free < 0) {
              free = state.length;
              state.push(null);
            }
            state[free] = parent;
            parentLanes.push(free);
          }
        }
      }
      while (state.length > 0 && state[state.length - 1] === null) state.pop();
      graph.push({ lane, before, after: state.slice(), parentLanes });
    }
    return graph;
  }
  function visibleIndexRange(offsets, viewTop, viewBottom, overscan = TL_OVERSCAN_ROWS) {
    const count = offsets.length - 1;
    if (count <= 0) return [0, 0];
    if (viewTop >= offsets[count]) return [count, count];
    const find = (value) => {
      let low = 0;
      let high = count;
      while (low < high) {
        const mid = low + high >> 1;
        if (offsets[mid + 1] <= value) low = mid + 1;
        else high = mid;
      }
      return low;
    };
    const start = Math.max(0, find(Math.max(0, viewTop)) - overscan);
    const end = Math.min(count, find(Math.max(0, viewBottom)) + 1 + overscan);
    return [start, Math.max(start, end)];
  }
  function flattenCommitFileRows(files, options = {}) {
    const layout = options.layout === "flat" ? "flat" : "tree";
    const collapsed = options.collapsed instanceof Set ? options.collapsed : /* @__PURE__ */ new Set();
    const prefix = options.prefix || "";
    if (layout === "flat") {
      return files.map((file) => ({
        kind: "file",
        key: `file-${prefix}${file.path}`,
        file,
        depth: 0,
        displayName: baseName(file.path)
      }));
    }
    const root = buildFileTree(files);
    const rows = [];
    const walk = (node, depth) => {
      const dirs = Array.from(node.dirs.values()).sort((a, b) => a.name.localeCompare(b.name));
      for (const dir of dirs) {
        if (dir.singleFile) {
          rows.push({
            kind: "file",
            key: `file-${prefix}${dir.singleFile.file.path}`,
            file: dir.singleFile.file,
            depth,
            displayName: `${dir.name}/${dir.singleFile.name}`
          });
          continue;
        }
        const dirKey = `${prefix}${dir.path}`;
        const open = !collapsed.has(dirKey);
        rows.push({ kind: "dir", key: `dir-${prefix}${dir.path}`, dirKey, path: dir.path, name: dir.name, depth, open });
        if (open) walk(dir, depth + 1);
      }
      const nodeFiles = node.files.slice().sort((a, b) => a.name.localeCompare(b.name));
      for (const item of nodeFiles) {
        rows.push({
          kind: "file",
          key: `file-${prefix}${item.file.path}`,
          file: item.file,
          depth,
          displayName: item.name
        });
      }
    };
    walk(root, 0);
    return rows;
  }
  function buildTimelineLaneCount(commitGraph) {
    return commitGraph.reduce((count, item) => {
      let next = Math.max(count, item.before.length, item.after.length);
      for (const target of item.parentLanes) next = Math.max(next, target + 1);
      return next;
    }, 1);
  }
  function buildTimelineRows({
    commits,
    commitGraph,
    expandedCommits,
    commitFiles,
    timelineCollapsed,
    layout,
    commitsHasMore,
    commitsLoadingMore,
    commitsMoreError
  }) {
    if (!commits.length) return [];
    const rows = [];
    for (let index = 0; index < commits.length; index += 1) {
      const commit = commits[index];
      const graph = commitGraph[index];
      const open = expandedCommits.has(commit.hash);
      rows.push({
        kind: "commit",
        key: `commit:${commit.hash}`,
        height: TL_COMMIT_HEIGHT,
        commit,
        graph,
        open,
        first: index === 0
      });
      if (!open) continue;
      const entry = commitFiles[commit.hash];
      if (!entry || entry.phase === "loading") {
        rows.push({
          kind: "note",
          key: `note:${commit.hash}:loading`,
          height: TL_NOTE_HEIGHT,
          rail: graph.after,
          note: "loading"
        });
        continue;
      }
      if (entry.phase === "error") {
        rows.push({
          kind: "error",
          key: `error:${commit.hash}`,
          height: TL_NOTE_HEIGHT,
          rail: graph.after,
          hash: commit.hash,
          message: entry.error
        });
        continue;
      }
      if (!entry.files || entry.files.length === 0) {
        rows.push({
          kind: "note",
          key: `note:${commit.hash}:empty`,
          height: TL_NOTE_HEIGHT,
          rail: graph.after,
          note: "empty"
        });
        continue;
      }
      const fileRows = flattenCommitFileRows(entry.files, {
        layout,
        collapsed: timelineCollapsed,
        prefix: `${commit.hash}:`
      });
      for (const item of fileRows) {
        if (item.kind === "dir") {
          rows.push({
            kind: "dir",
            key: item.key,
            height: TL_DIR_HEIGHT,
            rail: graph.after,
            dirKey: item.dirKey,
            name: item.name,
            depth: item.depth,
            open: item.open
          });
        } else {
          rows.push({
            kind: "file",
            key: item.key,
            height: TL_FILE_HEIGHT,
            rail: graph.after,
            commit,
            file: item.file,
            depth: item.depth,
            displayName: item.displayName
          });
        }
      }
    }
    if (commitsHasMore || commitsLoadingMore || commitsMoreError) {
      rows.push({ kind: "more", key: "timeline:more", height: TL_MORE_HEIGHT });
    }
    return rows;
  }

  // src/client/ai-commit.js
  function resolveAiCommitPrompt(customPrompt, fallbackPrompt, count) {
    const custom = typeof customPrompt === "string" ? customPrompt.trim() : "";
    return (custom || fallbackPrompt).replace(/\{count\}/g, String(count));
  }

  // src/client/components/timeline-view.jsx
  function CommitGraph({ graph, height, gutterWidth, head, merge, first }) {
    if (!graph) return null;
    const x = (lane2) => TL_LANE_OFFSET + lane2 * TL_LANE_WIDTH;
    const nodeY = Math.round(height / 2);
    const lane = graph.lane;
    const nodeHash = graph.before[lane];
    const mergeIns = [];
    for (let index = 0; index < graph.before.length; index += 1) {
      if (index !== lane && graph.before[index] !== null && graph.before[index] === nodeHash) mergeIns.push(index);
    }
    const parentTargets = Array.from(new Set(graph.parentLanes.filter((target) => target !== lane)));
    const shapes = [];
    for (let index = 0; index < graph.before.length; index += 1) {
      if (index === lane || graph.before[index] === null || mergeIns.includes(index)) continue;
      shapes.push(
        /* @__PURE__ */ React.createElement(
          "line",
          {
            key: `rail-${index}`,
            x1: x(index),
            x2: x(index),
            y1: "0",
            y2: height,
            stroke: laneColor(index),
            strokeWidth: "1.6"
          }
        )
      );
    }
    if (nodeHash != null && !first) {
      shapes.push(/* @__PURE__ */ React.createElement(
        "line",
        {
          key: "node-top",
          x1: x(lane),
          x2: x(lane),
          y1: "0",
          y2: nodeY,
          stroke: laneColor(lane),
          strokeWidth: "1.6"
        }
      ));
    }
    if (graph.after[lane] != null) {
      shapes.push(/* @__PURE__ */ React.createElement(
        "line",
        {
          key: "node-bottom",
          x1: x(lane),
          x2: x(lane),
          y1: nodeY,
          y2: height,
          stroke: laneColor(lane),
          strokeWidth: "1.6"
        }
      ));
    }
    for (const target of parentTargets) {
      if (graph.after[target] == null) continue;
      shapes.push(
        /* @__PURE__ */ React.createElement(
          "path",
          {
            key: `out-${target}`,
            d: `M ${x(lane)} ${nodeY} C ${x(lane)} ${height} ${x(target)} ${nodeY} ${x(target)} ${height}`,
            stroke: laneColor(target),
            strokeWidth: "1.6",
            fill: "none"
          }
        )
      );
    }
    for (const from of mergeIns) {
      shapes.push(
        /* @__PURE__ */ React.createElement(
          "path",
          {
            key: `in-${from}`,
            d: `M ${x(from)} 0 C ${x(from)} ${nodeY} ${x(lane)} 0 ${x(lane)} ${nodeY}`,
            stroke: laneColor(from),
            strokeWidth: "1.6",
            fill: "none"
          }
        )
      );
    }
    shapes.push(
      /* @__PURE__ */ React.createElement(
        "circle",
        {
          key: "node",
          cx: x(lane),
          cy: nodeY,
          r: "4.2",
          stroke: laneColor(lane),
          strokeWidth: "1.8",
          fill: head ? laneColor(lane) : "var(--dsw-alias-bg-base)"
        }
      )
    );
    if (merge && !head) {
      shapes.push(/* @__PURE__ */ React.createElement("circle", { key: "node-core", cx: x(lane), cy: nodeY, r: "1.4", fill: laneColor(lane) }));
    }
    return /* @__PURE__ */ React.createElement("svg", { className: "dg-tl-graph", width: gutterWidth, height, "aria-hidden": "true" }, shapes);
  }
  function LaneRails({ lanes, height, gutterWidth }) {
    if (!lanes || lanes.length === 0) return null;
    return /* @__PURE__ */ React.createElement("svg", { className: "dg-tl-graph", width: gutterWidth, height, "aria-hidden": "true" }, lanes.map((hash, lane) => hash ? /* @__PURE__ */ React.createElement(
      "line",
      {
        key: lane,
        x1: TL_LANE_OFFSET + lane * TL_LANE_WIDTH,
        x2: TL_LANE_OFFSET + lane * TL_LANE_WIDTH,
        y1: "0",
        y2: height,
        stroke: laneColor(lane),
        strokeWidth: "1.6"
      }
    ) : null));
  }
  function VirtualList({ rows, scrollRef, className, renderRow }) {
    const rootRef = React.useRef(null);
    const offsets = React.useMemo(() => {
      const next = new Array(rows.length + 1);
      next[0] = 0;
      for (let index = 0; index < rows.length; index += 1) next[index + 1] = next[index] + rows[index].height;
      return next;
    }, [rows]);
    const total = offsets[rows.length];
    const [range, setRange] = React.useState(() => [0, 0]);
    const rangeRef = React.useRef(range);
    const measure = React.useCallback(() => {
      const scrollEl = scrollRef && scrollRef.current;
      const root = rootRef.current;
      if (!scrollEl || !root) return;
      const top = scrollEl.getBoundingClientRect().top - root.getBoundingClientRect().top;
      const bottom = top + scrollEl.clientHeight;
      const [start2, end2] = visibleIndexRange(offsets, top, bottom, TL_OVERSCAN_ROWS);
      const previous = rangeRef.current;
      if (previous[0] !== start2 || previous[1] !== end2) {
        rangeRef.current = [start2, end2];
        setRange([start2, end2]);
      }
    }, [offsets, scrollRef]);
    React.useLayoutEffect(() => {
      measure();
    });
    React.useEffect(() => {
      const scrollEl = scrollRef && scrollRef.current;
      if (!scrollEl) return void 0;
      let frame = 0;
      const schedule = () => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
      };
      scrollEl.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
      let observer = null;
      if (typeof ResizeObserver === "function") {
        observer = new ResizeObserver(schedule);
        observer.observe(scrollEl);
      }
      measure();
      return () => {
        if (frame) window.cancelAnimationFrame(frame);
        scrollEl.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
        if (observer) observer.disconnect();
      };
    }, [scrollRef, measure]);
    const [start, end] = range;
    const slice = end > start ? rows.slice(start, end) : [];
    return /* @__PURE__ */ React.createElement("div", { ref: rootRef, className, style: { height: total, position: "relative" } }, start > 0 ? /* @__PURE__ */ React.createElement("div", { "aria-hidden": "true", style: { height: offsets[start] } }) : null, slice.map((row) => /* @__PURE__ */ React.createElement(React.Fragment, { key: row.key }, renderRow(row))));
  }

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

  // src/client/diff.js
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
  function buildDiffMinimap(parsed, mode = "split", rawText = "") {
    const marks = [];
    let total = 0;
    const mark = (kind) => {
      const last = marks[marks.length - 1];
      if (last && last.end === total && last.kind === kind) last.end += 1;
      else marks.push({ start: total, end: total + 1, kind });
    };
    if (mode === "raw") {
      for (const line of String(rawText || "").split("\n")) {
        if (line.startsWith("+") && !line.startsWith("+++")) mark("add");
        else if (line.startsWith("-") && !line.startsWith("---")) mark("del");
        total += 1;
      }
      return { total, marks };
    }
    if (mode === "inline") {
      for (const hunk of parsed.hunks) {
        total += 1;
        for (const line of hunk.lines) {
          if (line.kind === "add") mark("add");
          else if (line.kind === "del") mark("del");
          total += 1;
        }
      }
      return { total, marks };
    }
    total = 1;
    for (const hunk of splitDiffHunks(parsed.hunks)) {
      total += 1;
      for (const row of hunk.rows) {
        const add = row.left && row.left.kind === "add" || row.right && row.right.kind === "add";
        const del = row.left && row.left.kind === "del" || row.right && row.right.kind === "del";
        if (add && del) mark("mixed");
        else if (add) mark("add");
        else if (del) mark("del");
        total += 1;
      }
    }
    return { total, marks };
  }

  // node_modules/highlight.js/es/common.js
  var import_common = __toESM(require_common(), 1);
  var common_default = import_common.default;

  // node_modules/highlight.js/es/languages/dockerfile.js
  function dockerfile(hljs) {
    const KEYWORDS = [
      "from",
      "maintainer",
      "expose",
      "env",
      "arg",
      "user",
      "onbuild",
      "stopsignal"
    ];
    return {
      name: "Dockerfile",
      aliases: ["docker"],
      case_insensitive: true,
      keywords: KEYWORDS,
      contains: [
        hljs.HASH_COMMENT_MODE,
        hljs.APOS_STRING_MODE,
        hljs.QUOTE_STRING_MODE,
        hljs.NUMBER_MODE,
        {
          beginKeywords: "run cmd entrypoint volume add copy workdir label healthcheck shell",
          starts: {
            end: /[^\\]$/,
            subLanguage: "bash"
          }
        }
      ],
      illegal: "</"
    };
  }

  // node_modules/highlight.js/es/languages/properties.js
  function properties(hljs) {
    const WS0 = "[ \\t\\f]*";
    const WS1 = "[ \\t\\f]+";
    const EQUAL_DELIM = WS0 + "[:=]" + WS0;
    const WS_DELIM = WS1;
    const DELIM = "(" + EQUAL_DELIM + "|" + WS_DELIM + ")";
    const KEY = "([^\\\\:= \\t\\f\\n]|\\\\.)+";
    const DELIM_AND_VALUE = {
      // skip DELIM
      end: DELIM,
      relevance: 0,
      starts: {
        // value: everything until end of line (again, taking into account backslashes)
        className: "string",
        end: /$/,
        relevance: 0,
        contains: [
          { begin: "\\\\\\\\" },
          { begin: "\\\\\\n" }
        ]
      }
    };
    return {
      name: ".properties",
      disableAutodetect: true,
      case_insensitive: true,
      illegal: /\S/,
      contains: [
        hljs.COMMENT("^\\s*[!#]", "$"),
        // key: everything until whitespace or = or : (taking into account backslashes)
        // case of a key-value pair
        {
          returnBegin: true,
          variants: [
            { begin: KEY + EQUAL_DELIM },
            { begin: KEY + WS_DELIM }
          ],
          contains: [
            {
              className: "attr",
              begin: KEY,
              endsParent: true
            }
          ],
          starts: DELIM_AND_VALUE
        },
        // case of an empty key
        {
          className: "attr",
          begin: KEY + WS0 + "$"
        }
      ]
    };
  }

  // node_modules/highlight.js/es/languages/powershell.js
  function powershell(hljs) {
    const TYPES = [
      "string",
      "char",
      "byte",
      "int",
      "long",
      "bool",
      "decimal",
      "single",
      "double",
      "DateTime",
      "xml",
      "array",
      "hashtable",
      "void"
    ];
    const VALID_VERBS = "Add|Clear|Close|Copy|Enter|Exit|Find|Format|Get|Hide|Join|Lock|Move|New|Open|Optimize|Pop|Push|Redo|Remove|Rename|Reset|Resize|Search|Select|Set|Show|Skip|Split|Step|Switch|Undo|Unlock|Watch|Backup|Checkpoint|Compare|Compress|Convert|ConvertFrom|ConvertTo|Dismount|Edit|Expand|Export|Group|Import|Initialize|Limit|Merge|Mount|Out|Publish|Restore|Save|Sync|Unpublish|Update|Approve|Assert|Build|Complete|Confirm|Deny|Deploy|Disable|Enable|Install|Invoke|Register|Request|Restart|Resume|Start|Stop|Submit|Suspend|Uninstall|Unregister|Wait|Debug|Measure|Ping|Repair|Resolve|Test|Trace|Connect|Disconnect|Read|Receive|Send|Write|Block|Grant|Protect|Revoke|Unblock|Unprotect|Use|ForEach|Sort|Tee|Where";
    const COMPARISON_OPERATORS = "-and|-as|-band|-bnot|-bor|-bxor|-casesensitive|-ccontains|-ceq|-cge|-cgt|-cle|-clike|-clt|-cmatch|-cne|-cnotcontains|-cnotlike|-cnotmatch|-contains|-creplace|-csplit|-eq|-exact|-f|-file|-ge|-gt|-icontains|-ieq|-ige|-igt|-ile|-ilike|-ilt|-imatch|-in|-ine|-inotcontains|-inotlike|-inotmatch|-ireplace|-is|-isnot|-isplit|-join|-le|-like|-lt|-match|-ne|-not|-notcontains|-notin|-notlike|-notmatch|-or|-regex|-replace|-shl|-shr|-split|-wildcard|-xor";
    const KEYWORDS = {
      $pattern: /-?[A-z\.\-]+\b/,
      keyword: "if else foreach return do while until elseif begin for trap data dynamicparam end break throw param continue finally in switch exit filter try process catch hidden static parameter",
      // "echo" relevance has been set to 0 to avoid auto-detect conflicts with shell transcripts
      built_in: "ac asnp cat cd CFS chdir clc clear clhy cli clp cls clv cnsn compare copy cp cpi cpp curl cvpa dbp del diff dir dnsn ebp echo|0 epal epcsv epsn erase etsn exsn fc fhx fl ft fw gal gbp gc gcb gci gcm gcs gdr gerr ghy gi gin gjb gl gm gmo gp gps gpv group gsn gsnp gsv gtz gu gv gwmi h history icm iex ihy ii ipal ipcsv ipmo ipsn irm ise iwmi iwr kill lp ls man md measure mi mount move mp mv nal ndr ni nmo npssc nsn nv ogv oh popd ps pushd pwd r rbp rcjb rcsn rd rdr ren ri rjb rm rmdir rmo rni rnp rp rsn rsnp rujb rv rvpa rwmi sajb sal saps sasv sbp sc scb select set shcm si sl sleep sls sort sp spjb spps spsv start stz sujb sv swmi tee trcm type wget where wjb write"
      // TODO: 'validate[A-Z]+' can't work in keywords
    };
    const TITLE_NAME_RE = /\w[\w\d]*((-)[\w\d]+)*/;
    const BACKTICK_ESCAPE = {
      begin: "`[\\s\\S]",
      relevance: 0
    };
    const VAR = {
      className: "variable",
      variants: [
        { begin: /\$\B/ },
        {
          className: "keyword",
          begin: /\$this/
        },
        { begin: /\$[\w\d][\w\d_:]*/ }
      ]
    };
    const LITERAL = {
      className: "literal",
      begin: /\$(null|true|false)\b/
    };
    const QUOTE_STRING = {
      className: "string",
      variants: [
        {
          begin: /"/,
          end: /"/
        },
        {
          begin: /@"/,
          end: /^"@/
        }
      ],
      contains: [
        BACKTICK_ESCAPE,
        VAR,
        {
          className: "variable",
          begin: /\$[A-z]/,
          end: /[^A-z]/
        }
      ]
    };
    const APOS_STRING = {
      className: "string",
      variants: [
        {
          begin: /'/,
          end: /'/
        },
        {
          begin: /@'/,
          end: /^'@/
        }
      ]
    };
    const PS_HELPTAGS = {
      className: "doctag",
      variants: [
        /* no paramater help tags */
        { begin: /\.(synopsis|description|example|inputs|outputs|notes|link|component|role|functionality)/ },
        /* one parameter help tags */
        { begin: /\.(parameter|forwardhelptargetname|forwardhelpcategory|remotehelprunspace|externalhelp)\s+\S+/ }
      ]
    };
    const PS_COMMENT = hljs.inherit(
      hljs.COMMENT(null, null),
      {
        variants: [
          /* single-line comment */
          {
            begin: /#/,
            end: /$/
          },
          /* multi-line comment */
          {
            begin: /<#/,
            end: /#>/
          }
        ],
        contains: [PS_HELPTAGS]
      }
    );
    const CMDLETS = {
      className: "built_in",
      variants: [{ begin: "(".concat(VALID_VERBS, ")+(-)[\\w\\d]+") }]
    };
    const PS_CLASS = {
      className: "class",
      beginKeywords: "class enum",
      end: /\s*[{]/,
      excludeEnd: true,
      relevance: 0,
      contains: [hljs.TITLE_MODE]
    };
    const PS_FUNCTION = {
      className: "function",
      begin: /function\s+/,
      end: /\s*\{|$/,
      excludeEnd: true,
      returnBegin: true,
      relevance: 0,
      contains: [
        {
          begin: "function",
          relevance: 0,
          className: "keyword"
        },
        {
          className: "title",
          begin: TITLE_NAME_RE,
          relevance: 0
        },
        {
          begin: /\(/,
          end: /\)/,
          className: "params",
          relevance: 0,
          contains: [VAR]
        }
        // CMDLETS
      ]
    };
    const PS_USING = {
      begin: /using\s/,
      end: /$/,
      returnBegin: true,
      contains: [
        QUOTE_STRING,
        APOS_STRING,
        {
          className: "keyword",
          begin: /(using|assembly|command|module|namespace|type)/
        }
      ]
    };
    const PS_ARGUMENTS = { variants: [
      // PS literals are pretty verbose so it's a good idea to accent them a bit.
      {
        className: "operator",
        begin: "(".concat(COMPARISON_OPERATORS, ")\\b")
      },
      {
        className: "literal",
        begin: /(-){1,2}[\w\d-]+/,
        relevance: 0
      }
    ] };
    const HASH_SIGNS = {
      className: "selector-tag",
      begin: /@\B/,
      relevance: 0
    };
    const TYPE_ATOM = /[\w., \t+]/;
    const TYPE_INNER = hljs.regex.concat(/\[/, hljs.regex.anyNumberOfTimes(TYPE_ATOM), /\]/);
    const TYPE_NESTED = hljs.regex.concat(/\[/, hljs.regex.anyNumberOfTimes(hljs.regex.either(TYPE_ATOM, TYPE_INNER)), /\]/);
    const RETURN_TYPE = hljs.regex.concat(/\[/, hljs.regex.anyNumberOfTimes(hljs.regex.either(TYPE_ATOM, TYPE_NESTED)), /\]/);
    const PS_METHODS = {
      scope: "function",
      begin: hljs.regex.concat(RETURN_TYPE, /\s*\w+ ?\(/),
      end: /$/,
      returnBegin: true,
      contains: [
        {
          className: "keyword",
          begin: "(".concat(
            KEYWORDS.keyword.toString().replace(
              /\s/g,
              "|"
            ),
            ")\\b"
          ),
          endsParent: true,
          relevance: 0
        },
        hljs.inherit(hljs.TITLE_MODE, { endsParent: true })
      ]
    };
    const GENTLEMANS_SET = [
      // STATIC_MEMBER,
      PS_METHODS,
      PS_COMMENT,
      BACKTICK_ESCAPE,
      hljs.NUMBER_MODE,
      QUOTE_STRING,
      APOS_STRING,
      // PS_NEW_OBJECT_TYPE,
      CMDLETS,
      VAR,
      LITERAL,
      HASH_SIGNS
    ];
    const PS_TYPE = {
      begin: /\[/,
      end: /\]/,
      excludeBegin: true,
      excludeEnd: true,
      relevance: 0,
      contains: [].concat(
        "self",
        GENTLEMANS_SET,
        {
          begin: "(" + TYPES.join("|") + ")",
          className: "built_in",
          relevance: 0
        },
        {
          className: "type",
          begin: /[\.\w\d]+/,
          relevance: 0
        }
      )
    };
    PS_METHODS.contains.unshift(PS_TYPE);
    return {
      name: "PowerShell",
      aliases: [
        "pwsh",
        "ps",
        "ps1"
      ],
      case_insensitive: true,
      keywords: KEYWORDS,
      contains: GENTLEMANS_SET.concat(
        PS_CLASS,
        PS_FUNCTION,
        PS_USING,
        PS_ARGUMENTS,
        PS_TYPE
      )
    };
  }

  // src/client/highlight.js
  common_default.registerLanguage("dockerfile", dockerfile);
  common_default.registerLanguage("properties", properties);
  common_default.registerLanguage("powershell", powershell);
  var HIGHLIGHT_MAX_CHARS = 3e5;
  var LANGUAGE_BY_EXTENSION = {
    bash: "bash",
    sh: "bash",
    zsh: "bash",
    c: "c",
    h: "c",
    cc: "cpp",
    cpp: "cpp",
    cxx: "cpp",
    hpp: "cpp",
    hh: "cpp",
    hxx: "cpp",
    cs: "csharp",
    css: "css",
    scss: "scss",
    sass: "scss",
    less: "less",
    diff: "diff",
    patch: "diff",
    dockerfile: "dockerfile",
    go: "go",
    graphql: "graphql",
    gql: "graphql",
    ini: "ini",
    toml: "ini",
    properties: "properties",
    env: "properties",
    java: "java",
    js: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    jsx: "javascript",
    json: "json",
    jsonc: "json",
    kt: "kotlin",
    kts: "kotlin",
    lua: "lua",
    makefile: "makefile",
    mk: "makefile",
    md: "markdown",
    markdown: "markdown",
    mdx: "markdown",
    m: "objectivec",
    mm: "objectivec",
    pl: "perl",
    pm: "perl",
    php: "php",
    ps1: "powershell",
    ps: "powershell",
    py: "python",
    r: "r",
    rb: "ruby",
    rs: "rust",
    sql: "sql",
    swift: "swift",
    ts: "typescript",
    tsx: "typescript",
    mts: "typescript",
    cts: "typescript",
    vb: "vbnet",
    vbnet: "vbnet",
    xml: "xml",
    html: "xml",
    htm: "xml",
    svg: "xml",
    vue: "xml",
    yaml: "yaml",
    yml: "yaml",
    wasm: "wasm"
  };
  function languageForPath(filePath) {
    const name = baseName(String(filePath || "")).toLowerCase();
    if (name === "dockerfile" || name.startsWith("dockerfile.")) return "dockerfile";
    if (name === "makefile" || name.startsWith("makefile.")) return "makefile";
    return LANGUAGE_BY_EXTENSION[extName(name).slice(1)] || null;
  }
  function languageForHint(hint) {
    const token = String(hint || "").trim().toLowerCase().split(/\s+/)[0];
    if (!token) return null;
    if (LANGUAGE_BY_EXTENSION[token]) return LANGUAGE_BY_EXTENSION[token];
    if (common_default.getLanguage(token)) return token;
    return null;
  }
  function decodeHighlightEntities(value) {
    return value.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&#x2F;/g, "/").replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16))).replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&amp;/g, "&");
  }
  function parseHighlightedLines(html) {
    const lines = [[]];
    const stack = [];
    let index = 0;
    while (index < html.length) {
      if (html.startsWith("</span>", index)) {
        stack.pop();
        index += 7;
        continue;
      }
      if (html[index] === "<") {
        const end = html.indexOf(">", index);
        if (end < 0) break;
        const match = /class="([^"]*)"/.exec(html.slice(index, end + 1));
        if (match) stack.push(match[1]);
        index = end + 1;
        continue;
      }
      let next = html.indexOf("<", index);
      if (next < 0) next = html.length;
      const text = decodeHighlightEntities(html.slice(index, next));
      const parts = text.split("\n");
      for (let part = 0; part < parts.length; part += 1) {
        if (part > 0) lines.push([]);
        if (parts[part]) lines[lines.length - 1].push({ text: parts[part], cls: stack.join(" ") });
      }
      index = next;
    }
    return lines;
  }
  function highlightCodeLines(code, language) {
    if (!language || typeof code !== "string" || code.length === 0) return null;
    if (code.length > HIGHLIGHT_MAX_CHARS || !common_default.getLanguage(language)) return null;
    try {
      const value = common_default.highlight(code, { language, ignoreIllegals: true }).value;
      return parseHighlightedLines(value);
    } catch {
      return null;
    }
  }
  function highlightDiffLines(parsed, language) {
    if (!language) return null;
    const oldLines = [];
    const newLines = [];
    for (const hunk of parsed.hunks) {
      for (const line of hunk.lines) {
        if (line.kind !== "add") oldLines.push(line);
        if (line.kind !== "del") newLines.push(line);
      }
    }
    const marks = /* @__PURE__ */ new Map();
    if (oldLines.length > 0) {
      const tokens = highlightCodeLines(oldLines.map((line) => line.text).join("\n"), language);
      if (tokens) oldLines.forEach((line, index) => marks.set(line, tokens[index] || null));
    }
    if (newLines.length > 0) {
      const tokens = highlightCodeLines(newLines.map((line) => line.text).join("\n"), language);
      if (tokens) newLines.forEach((line, index) => marks.set(line, tokens[index] || null));
    }
    return marks.size > 0 ? marks : null;
  }
  function mergeHighlightSegments(text, syntax, changes) {
    const tokens = syntax && syntax.length > 0 && syntax.map((part) => part.text).join("") === text ? syntax : null;
    const changed = changes && changes.length > 0 && changes.map((part) => part.text).join("") === text ? changes : null;
    if (!tokens && !changed) return null;
    const boundaries = /* @__PURE__ */ new Set([0, text.length]);
    if (tokens) {
      let position = 0;
      for (const part of tokens) {
        position += part.text.length;
        boundaries.add(position);
      }
    }
    if (changed) {
      let position = 0;
      for (const part of changed) {
        position += part.text.length;
        boundaries.add(position);
      }
    }
    const points = Array.from(boundaries).filter((value) => value >= 0 && value <= text.length).sort((a, b) => a - b);
    const out = [];
    let tokenIndex = 0;
    let tokenStart = 0;
    let changeIndex = 0;
    let changeStart = 0;
    for (let index = 0; index < points.length - 1; index += 1) {
      const start = points[index];
      const end = points[index + 1];
      if (end <= start) continue;
      while (tokens && tokenIndex < tokens.length && tokenStart + tokens[tokenIndex].text.length <= start) {
        tokenStart += tokens[tokenIndex].text.length;
        tokenIndex += 1;
      }
      while (changed && changeIndex < changed.length && changeStart + changed[changeIndex].text.length <= start) {
        changeStart += changed[changeIndex].text.length;
        changeIndex += 1;
      }
      const cls = tokens && tokenIndex < tokens.length ? tokens[tokenIndex].cls : "";
      const isChanged = !!(changed && changeIndex < changed.length && changed[changeIndex].changed);
      const piece = text.slice(start, end);
      const previous = out[out.length - 1];
      if (previous && previous.cls === cls && previous.changed === isChanged) previous.text += piece;
      else out.push({ text: piece, cls, changed: isChanged });
    }
    return out;
  }

  // src/client/components/diff-view.jsx
  function SegmentedText({ text, segments, syntax, kind }) {
    if (text === "") return "\xA0";
    const merged = mergeHighlightSegments(text, syntax, segments);
    if (!merged) return text;
    return merged.map((segment, index) => {
      const classes = [];
      if (segment.cls) classes.push(segment.cls);
      if (segment.changed) classes.push("dg-word", `dg-word-${kind}`);
      if (classes.length === 0) return /* @__PURE__ */ React.createElement(React.Fragment, { key: index }, segment.text);
      return /* @__PURE__ */ React.createElement("span", { key: index, className: classes.join(" ") }, segment.text);
    });
  }
  function StatusBadge({ letter }) {
    return /* @__PURE__ */ React.createElement("span", { className: `dg-badge dg-b-${letter}`, "aria-label": letter }, letter);
  }
  function DiffCell({ cell, side, segments, syntax }) {
    if (!cell) {
      return /* @__PURE__ */ React.createElement("div", { className: "dg-side dg-side-empty" }, /* @__PURE__ */ React.createElement("span", { className: "dg-gutter" }), /* @__PURE__ */ React.createElement("code", { className: "dg-code" }));
    }
    const kindClass = cell.kind === "add" ? "dg-add" : cell.kind === "del" ? "dg-del" : "";
    return /* @__PURE__ */ React.createElement("div", { className: `dg-side ${kindClass}` }, /* @__PURE__ */ React.createElement("span", { className: "dg-gutter" }, side === "left" ? cell.oldNo : cell.newNo), /* @__PURE__ */ React.createElement("code", { className: "dg-code" }, /* @__PURE__ */ React.createElement(SegmentedText, { text: cell.text, segments, syntax, kind: cell.kind })));
  }
  function DiffMinimap({ scrollRef, marks, total, t }) {
    const [view, setView] = React.useState({ top: 0, size: 100 });
    React.useEffect(() => {
      const el = scrollRef && scrollRef.current;
      if (!el) return void 0;
      let frame = 0;
      const update = () => {
        frame = 0;
        const scrollHeight = Math.max(1, el.scrollHeight);
        const size = Math.min(100, Math.max(0, el.clientHeight / scrollHeight * 100));
        const top = Math.min(100, Math.max(0, el.scrollTop / scrollHeight * 100));
        setView((previous) => Math.abs(previous.top - top) < 0.05 && Math.abs(previous.size - size) < 0.05 ? previous : { top, size });
      };
      const schedule = () => {
        if (frame) return;
        frame = requestAnimationFrame(update);
      };
      update();
      el.addEventListener("scroll", schedule, { passive: true });
      const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(schedule);
      if (observer) observer.observe(el);
      return () => {
        el.removeEventListener("scroll", schedule);
        if (frame) cancelAnimationFrame(frame);
        if (observer) observer.disconnect();
      };
    }, [scrollRef, marks]);
    const jump = (event) => {
      const el = scrollRef && scrollRef.current;
      if (!el || event.currentTarget.getBoundingClientRect().height <= 0) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      el.scrollTop = Math.max(0, Math.min(max, Math.round(ratio * el.scrollHeight - el.clientHeight / 2)));
    };
    const denominator = Math.max(1, total);
    return /* @__PURE__ */ React.createElement("div", { className: "dg-minimap", "data-diff-minimap": "" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        className: "dg-minimap-track",
        "aria-label": t("diffMinimap"),
        title: t("diffMinimap"),
        onClick: jump
      },
      marks.map((mark, index) => /* @__PURE__ */ React.createElement(
        "span",
        {
          key: `${mark.start}-${index}`,
          "aria-hidden": "true",
          className: `dg-minimap-mark dg-minimap-${mark.kind}`,
          style: {
            top: `${mark.start / denominator * 100}%`,
            height: `${Math.max(0.4, (mark.end - mark.start) / denominator * 100)}%`
          }
        }
      )),
      /* @__PURE__ */ React.createElement(
        "span",
        {
          "aria-hidden": "true",
          className: "dg-minimap-view",
          style: { top: `${view.top}%`, height: `${view.size}%` }
        }
      )
    ));
  }
  function DiffView({ diff, mode, staged, t, scrollRef, commitMode, path, syntax = true }) {
    const parsed = React.useMemo(() => parseUnifiedDiff(diff.text), [diff.text]);
    const split = React.useMemo(() => splitDiffHunks(parsed.hunks), [parsed]);
    const syntaxMarks = React.useMemo(
      () => highlightDiffLines(parsed, syntax ? languageForPath(path) : null),
      [parsed, path, syntax]
    );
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
    const minimap = React.useMemo(
      () => buildDiffMinimap(parsed, mode === "raw" ? "raw" : mode, rawText),
      [parsed, mode, rawText]
    );
    if (diff.binary) {
      return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-empty dg-empty-inline" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, t("diffBinary"))));
    }
    if (!diff.text && !conflict) {
      return /* @__PURE__ */ React.createElement("div", { className: "dg-empty dg-empty-inline" }, /* @__PURE__ */ React.createElement("div", null, t("diffEmpty")));
    }
    if (mode === "raw" || parsed.hunks.length === 0) {
      return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-diffarea" }, /* @__PURE__ */ React.createElement("div", { className: "dg-diffwrap", "data-diff-mode": "raw", ref: scrollRef }, parsed.combined && !conflict ? /* @__PURE__ */ React.createElement("div", { className: "dg-conflict-note" }, t("diffCombined")) : null, /* @__PURE__ */ React.createElement("pre", { className: "dg-raw" }, rawText), diff.truncated ? /* @__PURE__ */ React.createElement("div", { className: "dg-truncated" }, t("diffTruncated")) : null), /* @__PURE__ */ React.createElement(DiffMinimap, { scrollRef, marks: minimap.marks, total: minimap.total, t })));
    }
    if (mode === "inline") {
      return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-diffarea" }, /* @__PURE__ */ React.createElement("div", { className: "dg-diffwrap", "data-diff-mode": "inline", "data-diff-conflict": conflict ? "true" : void 0, ref: scrollRef }, /* @__PURE__ */ React.createElement("div", { className: "dg-inline" }, parsed.hunks.map((hunk, hunkIndex) => /* @__PURE__ */ React.createElement(React.Fragment, { key: hunkIndex }, /* @__PURE__ */ React.createElement("div", { className: "dg-hunk-header" }, hunk.header), hunk.lines.map((line, lineIndex) => /* @__PURE__ */ React.createElement(
        "div",
        {
          key: `${hunkIndex}-${lineIndex}`,
          className: `dg-irow ${line.kind === "add" ? "dg-add" : line.kind === "del" ? "dg-del" : ""}`,
          "data-diff-change": inlineStarts.has(line) ? "true" : void 0
        },
        /* @__PURE__ */ React.createElement("span", { className: "dg-gutter dg-oldno" }, line.kind === "add" ? "" : line.oldNo),
        /* @__PURE__ */ React.createElement("span", { className: "dg-gutter dg-newno" }, line.kind === "del" ? "" : line.newNo),
        /* @__PURE__ */ React.createElement("span", { className: "dg-marker" }, line.kind === "add" ? "+" : line.kind === "del" ? "\u2212" : "\xA0"),
        /* @__PURE__ */ React.createElement("code", { className: "dg-code" }, /* @__PURE__ */ React.createElement(
          SegmentedText,
          {
            text: line.text,
            segments: charMarks.get(line),
            syntax: syntaxMarks && syntaxMarks.get(line),
            kind: line.kind
          }
        ))
      ))))), diff.truncated ? /* @__PURE__ */ React.createElement("div", { className: "dg-truncated" }, t("diffTruncated")) : null), /* @__PURE__ */ React.createElement(DiffMinimap, { scrollRef, marks: minimap.marks, total: minimap.total, t })));
    }
    const oldLabel = conflict ? t("diffOurs") : commitMode ? t("diffCommitOld") : staged ? t("diffStagedOld") : t("diffWorktreeOld");
    const newLabel = conflict ? t("diffTheirs") : commitMode ? t("diffCommitNew") : staged ? t("diffStagedNew") : t("diffWorktreeNew");
    return /* @__PURE__ */ React.createElement(React.Fragment, null, banner, /* @__PURE__ */ React.createElement("div", { className: "dg-diffarea" }, /* @__PURE__ */ React.createElement("div", { className: "dg-diffwrap", "data-diff-mode": "split", "data-diff-conflict": conflict ? "true" : void 0, ref: scrollRef }, /* @__PURE__ */ React.createElement("div", { className: "dg-split" }, /* @__PURE__ */ React.createElement("div", { className: "dg-split-head" }, /* @__PURE__ */ React.createElement("span", null, oldLabel), /* @__PURE__ */ React.createElement("span", null, newLabel)), split.map((hunk, hunkIndex) => /* @__PURE__ */ React.createElement(React.Fragment, { key: hunkIndex }, /* @__PURE__ */ React.createElement("div", { className: "dg-hunk-header" }, hunk.header), hunk.rows.map((row, rowIndex) => /* @__PURE__ */ React.createElement(
      "div",
      {
        key: `${hunkIndex}-${rowIndex}`,
        className: "dg-srow",
        "data-diff-change": splitStarts.has(`${hunkIndex}-${rowIndex}`) ? "true" : void 0
      },
      /* @__PURE__ */ React.createElement(
        DiffCell,
        {
          cell: row.left,
          side: "left",
          segments: row.left ? charMarks.get(row.left) : void 0,
          syntax: syntaxMarks && row.left ? syntaxMarks.get(row.left) : void 0
        }
      ),
      /* @__PURE__ */ React.createElement(
        DiffCell,
        {
          cell: row.right,
          side: "right",
          segments: row.right ? charMarks.get(row.right) : void 0,
          syntax: syntaxMarks && row.right ? syntaxMarks.get(row.right) : void 0
        }
      )
    ))))), diff.truncated ? /* @__PURE__ */ React.createElement("div", { className: "dg-truncated" }, t("diffTruncated")) : null), /* @__PURE__ */ React.createElement(DiffMinimap, { scrollRef, marks: minimap.marks, total: minimap.total, t })));
  }

  // src/client/markdown.jsx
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
  function renderMarkdown(text, syntax = true) {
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
        const codeText = code.join("\n");
        const tokens = syntax ? highlightCodeLines(codeText, languageForHint(fence[2])) : null;
        out.push(
          /* @__PURE__ */ React.createElement("pre", { key: `md-block-${key++}`, className: "dg-md-pre" }, /* @__PURE__ */ React.createElement("code", null, tokens ? highlightedLineNodes(tokens) : codeText))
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
          /* @__PURE__ */ React.createElement("blockquote", { key: `md-block-${key++}`, className: "dg-md-quote" }, renderMarkdown(quoted.join("\n"), syntax))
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
  function highlightedLineNodes(lines) {
    const nodes = [];
    lines.forEach((line, lineIndex) => {
      if (lineIndex > 0) nodes.push("\n");
      line.forEach((token, tokenIndex) => {
        nodes.push(token.cls ? /* @__PURE__ */ React.createElement("span", { key: `${lineIndex}-${tokenIndex}`, className: token.cls }, token.text) : /* @__PURE__ */ React.createElement(React.Fragment, { key: `${lineIndex}-${tokenIndex}` }, token.text));
      });
    });
    return nodes;
  }
  function HighlightedLines({ lines }) {
    return highlightedLineNodes(lines);
  }

  // src/client/components/file-preview.jsx
  function MarkdownView({ text, syntax = true }) {
    return /* @__PURE__ */ React.createElement("div", { className: "dg-md" }, renderMarkdown(text, syntax));
  }
  function CodePreview({ text, path, syntax = true }) {
    const language = React.useMemo(() => syntax ? languageForPath(path) : "", [path, syntax]);
    const lines = React.useMemo(() => highlightCodeLines(text, language), [text, language]);
    if (!lines) return /* @__PURE__ */ React.createElement("pre", { className: "dg-preview-text" }, text);
    return /* @__PURE__ */ React.createElement("pre", { className: "dg-preview-text" }, /* @__PURE__ */ React.createElement(HighlightedLines, { lines }));
  }

  // src/client/components/file-list.jsx
  function FileRow({ file, kind, selected, onOpen, onQuick, busy, depth, displayName, t, showAction = true }) {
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
    ), showAction ? /* @__PURE__ */ React.createElement("div", { className: "dg-row-actions" }, /* @__PURE__ */ React.createElement(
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
    )) : null);
  }
  function FileTree({ items, kind, collapsed, onToggleDir, rowProps, isSelected, onDirQuick }) {
    const root = React.useMemo(() => buildFileTree(items), [items]);
    const t = rowProps.t;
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
          ), onDirQuick ? /* @__PURE__ */ React.createElement("div", { className: "dg-row-actions" }, /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              className: "dg-iconbtn dg-row-action",
              title: kind === "staged" ? t("unstageFolderAction") : t("stageFolderAction"),
              "aria-label": kind === "staged" ? t("unstageFolderAction") : t("stageFolderAction"),
              disabled: !!rowProps.busy,
              onClick: (event) => {
                event.stopPropagation();
                onDirQuick(collectFilesUnder(dir), kind);
              }
            },
            kind === "staged" ? /* @__PURE__ */ React.createElement(MinusIcon, null) : /* @__PURE__ */ React.createElement(PlusIcon, null)
          )) : null)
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

  // src/client/components/git-panel-view.jsx
  function GitPanelView(model) {
    const {
      status,
      IMAGE_EXT: IMAGE_EXT2,
      MD_EXT: MD_EXT2,
      backToOverview,
      baseName: baseName2,
      beginHorizontalResize,
      beginVerticalResize,
      bodyRef,
      branch,
      branchOpen,
      branchWrapRef,
      branches,
      busy,
      canDiscard,
      changeSetting,
      changesOpen,
      collapsed,
      commitMessage,
      commits,
      commitsError,
      commitsHasMore,
      commitsLoaded,
      commitsLoading,
      commitsLoadingMore,
      commitsMoreError,
      confirmDiscard,
      conflictFiles,
      detailMode,
      detailShare,
      detailTab,
      detailVersion,
      diff,
      diffError,
      diffScrollRef,
      dirName: dirName2,
      doCommit,
      doDiscard,
      doFetch,
      doPull,
      doPush,
      ensureCommitFiles,
      extName: extName2,
      flash,
      folderFileAction,
      fullFile,
      horizontalSplitterKey,
      initializeRepo,
      jumpToChange,
      layout,
      letterOf: letterOf2,
      load,
      loadCommits,
      loadError,
      loadMoreCommits,
      newBranch,
      onCommitKeyDown,
      openBranchMenu,
      openCommitFile,
      openFile,
      openNativePreview,
      overviewScrollRef,
      preview,
      quickFileAction,
      refreshing,
      repo,
      requestAiCommit,
      selected,
      selectedEntry,
      sessionId,
      setChangesOpen,
      setCommitMessage,
      setConfirmDiscard,
      setDetailTab,
      setDetailVersion,
      setFlash,
      setNewBranch,
      setTimelineOpen,
      stageAll,
      stageSelected,
      stagedFiles,
      submitNewBranch,
      switchBranch,
      syntaxHighlight,
      t,
      timelineGutter,
      timelineOpen,
      timelineRows,
      timelineScrollRef,
      timelineShare,
      toggleCommit,
      toggleDir,
      toggleTimelineDir,
      totalChanged,
      unstageAll,
      unstagedFiles,
      verticalSplitterKey,
      workspaceRef
    } = model;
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
    function renderTimelineRow(row) {
      if (row.kind === "commit") {
        const commit = row.commit;
        const refs = commit.refs || [];
        const orderedRefs = refs.slice().sort((a, b) => {
          const rank = (ref) => ref.kind === "head" ? 0 : ref.kind === "tag" ? 1 : 2;
          return rank(a) - rank(b);
        });
        const shown = orderedRefs.slice(0, 1);
        const extra = refs.length - shown.length;
        const head = refs.some((ref) => ref.kind === "head");
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tl-slot dg-tl-commitslot", style: { height: row.height } }, /* @__PURE__ */ React.createElement(
          CommitGraph,
          {
            graph: row.graph,
            height: row.height,
            gutterWidth: timelineGutter,
            head,
            merge: (commit.parents || []).length > 1,
            first: row.first
          }
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "dg-tl-commit",
            "aria-expanded": row.open,
            "data-commit-hash": commit.hash,
            title: `${commit.shortHash} ${commit.subject}`,
            onClick: () => toggleCommit(commit.hash)
          },
          /* @__PURE__ */ React.createElement("span", { className: "dg-tl-topline" }, /* @__PURE__ */ React.createElement("span", { className: "dg-tl-subject" }, commit.subject || "\u2014"), shown.map((ref, index) => /* @__PURE__ */ React.createElement("span", { key: index, className: `dg-tl-ref dg-tl-ref--${ref.kind}`, title: ref.name }, ref.kind === "tag" ? /* @__PURE__ */ React.createElement(TagIcon, null) : /* @__PURE__ */ React.createElement(GitIcon, null), /* @__PURE__ */ React.createElement("span", { className: "dg-tl-refname" }, ref.name))), extra > 0 ? /* @__PURE__ */ React.createElement("span", { className: "dg-tl-refmore", title: orderedRefs.slice(1).map((ref) => ref.name).join(", ") }, "+", extra) : null, /* @__PURE__ */ React.createElement(ChevronRightIcon, { className: `dg-tl-chevron${row.open ? " dg-tl-chevron--open" : ""}` })),
          /* @__PURE__ */ React.createElement("span", { className: "dg-tl-meta" }, /* @__PURE__ */ React.createElement("span", { className: "dg-tl-hash" }, commit.shortHash), /* @__PURE__ */ React.createElement("span", { className: "dg-tl-author" }, commit.author), /* @__PURE__ */ React.createElement("span", { className: "dg-tl-when" }, commit.when))
        ));
      }
      if (row.kind === "file") {
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tl-slot dg-tl-fileslot", style: { height: row.height, paddingLeft: timelineGutter } }, /* @__PURE__ */ React.createElement(LaneRails, { lanes: row.rail, height: row.height, gutterWidth: timelineGutter }), /* @__PURE__ */ React.createElement(
          FileRow,
          {
            file: row.file,
            kind: "commit",
            selected: !!selected && !!selected.commit && selected.commit.hash === row.commit.hash && selected.path === row.file.path,
            onOpen: () => openCommitFile(row.commit, row.file),
            depth: row.depth,
            displayName: row.displayName,
            showAction: false,
            t
          }
        ));
      }
      if (row.kind === "dir") {
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tl-slot dg-tl-dirslot", style: { height: row.height, paddingLeft: timelineGutter } }, /* @__PURE__ */ React.createElement(LaneRails, { lanes: row.rail, height: row.height, gutterWidth: timelineGutter }), /* @__PURE__ */ React.createElement("div", { className: "dg-row dg-dirrow" }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "dg-row-main dg-dirbtn",
            style: { paddingLeft: 8 + row.depth * 14 },
            "aria-expanded": row.open,
            onClick: () => toggleTimelineDir(row.dirKey)
          },
          /* @__PURE__ */ React.createElement(ChevronRightIcon, { className: `dg-chevron${row.open ? " dg-chevron-open" : ""}` }),
          /* @__PURE__ */ React.createElement(FolderIcon, { className: "dg-foldericon" }),
          /* @__PURE__ */ React.createElement("span", { className: "dg-dirname" }, row.name)
        )));
      }
      if (row.kind === "error") {
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tl-slot dg-tl-note", style: { height: row.height, paddingLeft: timelineGutter + 10 } }, /* @__PURE__ */ React.createElement(LaneRails, { lanes: row.rail, height: row.height, gutterWidth: timelineGutter }), /* @__PURE__ */ React.createElement("span", { className: "dg-tl-notetext" }, t("commitFilesFailed"), row.message ? `\uFF1A${row.message}` : ""), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", onClick: () => ensureCommitFiles(row.hash) }, t("retry")));
      }
      if (row.kind === "note") {
        const text = row.note === "empty" ? t("commitNoFiles") : t("commitFilesLoading");
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tl-slot dg-tl-note", style: { height: row.height, paddingLeft: timelineGutter + 10 } }, /* @__PURE__ */ React.createElement(LaneRails, { lanes: row.rail, height: row.height, gutterWidth: timelineGutter }), /* @__PURE__ */ React.createElement("span", { className: "dg-tl-notetext" }, text));
      }
      if (row.kind === "more") {
        return /* @__PURE__ */ React.createElement("div", { className: "dg-tl-slot dg-tl-more", style: { height: row.height } }, commitsMoreError ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "dg-tl-notetext" }, t("commitsMoreFailed")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", onClick: loadMoreCommits }, t("retry"))) : commitsLoadingMore ? /* @__PURE__ */ React.createElement("span", { className: "dg-tl-notetext" }, t("commitsLoading")) : /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn dg-tl-morebtn", onClick: loadMoreCommits }, t("loadMoreCommits")));
      }
      return null;
    }
    const timelineVisible = commits.length > 0 || commitsLoading || commitsError !== null || !commitsLoaded;
    const stackResizable = changesOpen && timelineOpen && timelineVisible;
    const conflictSection = conflictFiles.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "dg-section", "aria-label": t("conflicts") }, /* @__PURE__ */ React.createElement("div", { className: "dg-section-head" }, /* @__PURE__ */ React.createElement("span", null, t("conflicts")), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, conflictFiles.length)), isFlat ? conflictFiles.map((file) => /* @__PURE__ */ React.createElement(
      FileRow,
      {
        key: `conflict-${file.path}`,
        file,
        kind: "conflict",
        selected: !!selected && !selected.commit && selected.path === file.path && !selected.staged,
        ...rowProps
      }
    )) : /* @__PURE__ */ React.createElement(
      FileTree,
      {
        items: conflictFiles,
        kind: "conflict",
        collapsed,
        onToggleDir: toggleDir,
        onDirQuick: folderFileAction,
        rowProps,
        isSelected: (file) => !!selected && !selected.commit && selected.path === file.path && !selected.staged
      }
    )) : null;
    const stagedSection = stagedFiles.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "dg-section", "data-section": "staged", "aria-label": t("stagedChanges") }, /* @__PURE__ */ React.createElement("div", { className: "dg-section-head" }, /* @__PURE__ */ React.createElement("span", null, t("stagedChanges")), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, stagedFiles.length), /* @__PURE__ */ React.createElement("div", { className: "dg-section-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", disabled: !!busy, onClick: unstageAll }, t("unstageAll")))), isFlat ? stagedFiles.map((file) => /* @__PURE__ */ React.createElement(
      FileRow,
      {
        key: `staged-${file.path}`,
        file,
        kind: "staged",
        selected: !!selected && !selected.commit && selected.path === file.path && selected.staged,
        ...rowProps
      }
    )) : /* @__PURE__ */ React.createElement(
      FileTree,
      {
        items: stagedFiles,
        kind: "staged",
        collapsed,
        onToggleDir: toggleDir,
        onDirQuick: folderFileAction,
        rowProps,
        isSelected: (file) => !!selected && !selected.commit && selected.path === file.path && selected.staged
      }
    )) : null;
    const unstagedSection = unstagedFiles.length > 0 ? /* @__PURE__ */ React.createElement("section", { className: "dg-section", "data-section": "unstaged", "aria-label": t("unstagedChanges") }, /* @__PURE__ */ React.createElement("div", { className: "dg-section-head" }, /* @__PURE__ */ React.createElement("span", null, t("unstagedChanges")), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, unstagedFiles.length), /* @__PURE__ */ React.createElement("div", { className: "dg-section-actions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", disabled: !!busy, onClick: stageAll }, t("stageAll")))), isFlat ? unstagedFiles.map((file) => /* @__PURE__ */ React.createElement(
      FileRow,
      {
        key: `unstaged-${file.path}`,
        file,
        kind: "unstaged",
        selected: !!selected && !selected.commit && selected.path === file.path && !selected.staged,
        ...rowProps
      }
    )) : /* @__PURE__ */ React.createElement(
      FileTree,
      {
        items: unstagedFiles,
        kind: "unstaged",
        collapsed,
        onToggleDir: toggleDir,
        onDirQuick: folderFileAction,
        rowProps,
        isSelected: (file) => !!selected && !selected.commit && selected.path === file.path && !selected.staged
      }
    )) : null;
    const changesPane = /* @__PURE__ */ React.createElement(
      "section",
      {
        className: `dg-pane dg-changespane${changesOpen ? "" : " dg-pane--collapsed"}`,
        "data-section": "changes",
        "aria-label": t("changes"),
        style: stackResizable ? { flexGrow: 1 - timelineShare } : void 0
      },
      /* @__PURE__ */ React.createElement("div", { className: "dg-panehead" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "dg-tl-titlebtn",
          "aria-expanded": changesOpen,
          onClick: () => setChangesOpen((value) => !value)
        },
        /* @__PURE__ */ React.createElement(ChevronDownIcon, { className: `dg-chevron dg-tl-titlechev${changesOpen ? "" : " dg-tl-titlechev--closed"}` }),
        /* @__PURE__ */ React.createElement("span", null, t("changes"))
      ), /* @__PURE__ */ React.createElement("span", { className: "dg-count" }, totalChanged), /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), totalChanged > 0 || commits.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("layout") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": isFlat, onClick: () => changeSetting("defaultLayout", "flat") }, t("flat")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": !isFlat, onClick: () => changeSetting("defaultLayout", "tree") }, t("tree"))) : null),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "dg-scroll",
          ref: overviewScrollRef,
          style: changesOpen ? void 0 : { display: "none" }
        },
        conflictSection,
        stagedSection,
        unstagedSection,
        totalChanged === 0 ? /* @__PURE__ */ React.createElement("div", { className: "dg-clean" }, /* @__PURE__ */ React.createElement(CheckIcon, { className: "dg-clean-icon" }), /* @__PURE__ */ React.createElement("div", null, t("clean"))) : null
      ),
      changesOpen ? /* @__PURE__ */ React.createElement("div", { className: "dg-commit" }, /* @__PURE__ */ React.createElement(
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
          className: "dg-btn dg-btn-ai",
          disabled: !!busy || stagedFiles.length === 0,
          title: t("aiCommitTitle"),
          "aria-label": t("aiCommitTitle"),
          onClick: requestAiCommit
        },
        /* @__PURE__ */ React.createElement(SparklesIcon, null),
        busy === t("aiCommitBusy") ? t("aiCommitBusy") : t("aiCommitAction")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "dg-btn dg-btn-primary",
          disabled: !!busy || stagedFiles.length === 0 || !commitMessage.trim(),
          onClick: doCommit
        },
        t("commitAction")
      ))) : null
    );
    const timelinePane = timelineVisible ? /* @__PURE__ */ React.createElement(
      "section",
      {
        className: `dg-pane dg-timelinepane${timelineOpen ? "" : " dg-pane--collapsed"}`,
        "data-section": "timeline",
        "aria-label": t("timeline"),
        style: { "--dg-tl-gutter": `${timelineGutter}px`, ...stackResizable ? { flexGrow: timelineShare } : null }
      },
      /* @__PURE__ */ React.createElement("div", { className: "dg-panehead" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "dg-tl-titlebtn",
          "aria-expanded": timelineOpen,
          onClick: () => setTimelineOpen((value) => !value)
        },
        /* @__PURE__ */ React.createElement(ChevronDownIcon, { className: `dg-chevron dg-tl-titlechev${timelineOpen ? "" : " dg-tl-titlechev--closed"}` }),
        /* @__PURE__ */ React.createElement("span", null, t("timeline"))
      ), commits.length > 0 ? /* @__PURE__ */ React.createElement("span", { className: "dg-tl-count" }, commits.length, commitsHasMore ? "+" : "") : null, /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" })),
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "dg-tl-scroll",
          ref: timelineScrollRef,
          style: timelineOpen ? void 0 : { display: "none" }
        },
        commits.length > 0 ? /* @__PURE__ */ React.createElement(
          VirtualList,
          {
            rows: timelineRows,
            scrollRef: timelineScrollRef,
            className: "dg-tl-list",
            renderRow: renderTimelineRow
          }
        ) : commitsError ? /* @__PURE__ */ React.createElement("div", { className: "dg-tl-state" }, /* @__PURE__ */ React.createElement("span", { className: "dg-tl-notetext" }, t("timelineFailed"), commitsError ? `\uFF1A${commitsError}` : ""), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-textbtn", onClick: () => void loadCommits(true) }, t("retry"))) : /* @__PURE__ */ React.createElement("div", { className: "dg-tl-state" }, t("timelineLoading"))
      )
    ) : null;
    const overview = /* @__PURE__ */ React.createElement("div", { className: "dg-body", ref: bodyRef }, changesPane, stackResizable ? /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "dg-vsplit",
        role: "separator",
        tabIndex: 0,
        "aria-orientation": "horizontal",
        "aria-label": t("resizePanes"),
        "aria-valuenow": Math.round(timelineShare * 100),
        onPointerDown: beginVerticalResize,
        onKeyDown: verticalSplitterKey
      }
    ) : null, timelinePane);
    let diffBody = null;
    if (selected) {
      if (diffError) {
        diffBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty" }, /* @__PURE__ */ React.createElement(WarningIcon, { className: "dg-empty-icon" }), /* @__PURE__ */ React.createElement("div", null, diffError), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => setDetailVersion((value) => value + 1) }, t("retry")));
      } else if (!diff) {
        diffBody = /* @__PURE__ */ React.createElement("div", { className: "dg-empty dg-empty-inline" }, /* @__PURE__ */ React.createElement("div", null, t("diffLoading")));
      } else {
        diffBody = /* @__PURE__ */ React.createElement(
          DiffView,
          {
            diff,
            mode: detailMode,
            staged: selected.staged,
            commitMode: !!selected.commit,
            t,
            scrollRef: diffScrollRef,
            path: selected.path,
            syntax: syntaxHighlight
          }
        );
      }
    }
    let previewBody = null;
    if (selected) {
      if (selected && IMAGE_EXT2.has(extName2(selected.path))) {
        previewBody = /* @__PURE__ */ React.createElement(
          ImagePreview,
          {
            sessionId,
            path: selected.path,
            version: detailVersion,
            alt: baseName2(selected.path),
            t
          }
        );
      } else if (preview.phase === "ready") {
        previewBody = /* @__PURE__ */ React.createElement("div", { className: "dg-preview-scroll" }, MD_EXT2.has(extName2(selected.path)) ? /* @__PURE__ */ React.createElement(MarkdownView, { text: preview.text, syntax: syntaxHighlight }) : /* @__PURE__ */ React.createElement(CodePreview, { text: preview.text, path: selected.path, syntax: syntaxHighlight }));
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
    const detail = selected ? /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "dg-detail",
        "data-detail-path": selected.path,
        "data-detail-staged": selected.staged ? "true" : "false",
        "data-detail-commit": selected.commit ? selected.commit.hash : void 0
      },
      /* @__PURE__ */ React.createElement("div", { className: "dg-detail-head" }, /* @__PURE__ */ React.createElement("div", { className: "dg-detail-top" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-iconbtn", "aria-label": t("back"), title: t("back"), onClick: backToOverview }, /* @__PURE__ */ React.createElement(BackIcon, null)), /* @__PURE__ */ React.createElement("span", { className: "dg-detail-path" }, /* @__PURE__ */ React.createElement("span", { className: "dg-detail-name", title: selected.path }, baseName2(selected.path)), dirName2(selected.path) ? /* @__PURE__ */ React.createElement("span", { className: "dg-detail-dir" }, dirName2(selected.path), "/") : null), /* @__PURE__ */ React.createElement(StatusBadge, { letter: selected.commit ? selected.status || "M" : letterOf2(selectedEntry || { index: "M", worktree: "M" }, selected.staged ? "staged" : "unstaged") }), /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), selected.commit ? null : /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => openNativePreview(selected.path, selectedEntry && selectedEntry.absPath) }, /* @__PURE__ */ React.createElement(EyeIcon, null), t("previewNative"))), selected.commit ? /* @__PURE__ */ React.createElement("div", { className: "dg-commit-context" }, /* @__PURE__ */ React.createElement("span", { className: "dg-commit-context-label" }, t("viewingCommit")), /* @__PURE__ */ React.createElement("span", { className: "dg-commit-context-hash" }, selected.commit.shortHash), /* @__PURE__ */ React.createElement("span", { className: "dg-commit-context-subject", title: selected.commit.subject }, selected.commit.subject)) : null, /* @__PURE__ */ React.createElement("div", { className: "dg-detail-tools" }, selected.commit ? null : /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("detailTabs") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailTab === "diff", onClick: () => setDetailTab("diff") }, t("diffTab")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailTab === "preview", onClick: () => setDetailTab("preview") }, t("previewTab"))), detailTab === "diff" ? /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("diffMode") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailMode === "split", onClick: () => changeSetting("defaultDiffMode", "split") }, t("split")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailMode === "inline", onClick: () => changeSetting("defaultDiffMode", "inline") }, t("inline")), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": detailMode === "raw", onClick: () => changeSetting("defaultDiffMode", "raw") }, t("raw"))) : null, detailTab === "diff" ? /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "dg-toggle",
          "aria-pressed": fullFile,
          title: t("fullFileHint"),
          onClick: () => changeSetting("defaultFullFile", !fullFile)
        },
        t("fullFile")
      ) : null, detailTab === "diff" && detailMode !== "raw" && diff && !diff.binary && /^@@ /m.test(diff.text) ? /* @__PURE__ */ React.createElement("div", { className: "dg-seg dg-nav", role: "group", "aria-label": t("diffNavigation") }, /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": t("previousDiff"), title: t("previousDiff"), onClick: () => jumpToChange(-1) }, /* @__PURE__ */ React.createElement(ArrowUpIcon, null)), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-label": t("nextDiff"), title: t("nextDiff"), onClick: () => jumpToChange(1) }, /* @__PURE__ */ React.createElement(ArrowDownIcon, null))) : null, detailTab === "diff" && diff && !diff.binary && diff.text ? /* @__PURE__ */ React.createElement("span", { className: "dg-diffstats" }, /* @__PURE__ */ React.createElement("span", { className: "dg-stat-add" }, "+", diff.additions), /* @__PURE__ */ React.createElement("span", { className: "dg-stat-del" }, "\u2212", diff.deletions)) : null, /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), selectedEntry ? /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", disabled: !!busy, onClick: stageSelected }, selected.staged ? t("unstageAction") : t("stageAction")) : null, canDiscard ? /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn dg-btn-danger", disabled: !!busy, onClick: () => setConfirmDiscard(true) }, /* @__PURE__ */ React.createElement(TrashIcon, null), t("discardAction")) : null), confirmDiscard ? /* @__PURE__ */ React.createElement("div", { className: "dg-confirm", role: "alertdialog", "aria-label": t("discardAction") }, /* @__PURE__ */ React.createElement("span", null, t("discardConfirmText")), /* @__PURE__ */ React.createElement("span", { className: "dg-spacer" }), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn", onClick: () => setConfirmDiscard(false) }, t("discardCancel")), /* @__PURE__ */ React.createElement("button", { type: "button", className: "dg-btn dg-btn-danger", disabled: !!busy, onClick: doDiscard }, t("discardConfirm"))) : null),
      detailTab === "diff" ? diffBody : previewBody
    ) : null;
    const workspace = /* @__PURE__ */ React.createElement("div", { className: "dg-workspace", ref: workspaceRef }, /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "dg-listpane",
        style: selected ? { flexGrow: 1 - detailShare } : void 0
      },
      overview
    ), detail ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "dg-hsplit",
        role: "separator",
        tabIndex: 0,
        "aria-orientation": "vertical",
        "aria-label": t("resizeDetail"),
        "aria-valuenow": Math.round(detailShare * 100),
        onPointerDown: beginHorizontalResize,
        onKeyDown: horizontalSplitterKey
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "dg-detailpane", style: { flexGrow: detailShare } }, detail)) : null);
    return /* @__PURE__ */ React.createElement("div", { className: "dg-root", "data-dsh-git-root": true, "data-dsh-git-state": "repo" }, header, flashView, workspace);
  }

  // src/client/components/git-body.jsx
  function createGitBody(ctx, settingRefs, settingsForm) {
    const t = ctx.locale.bind(NS);
    function useSettingValue(key) {
      const ref = settingRefs[key];
      const subscribe = React.useCallback((listener) => ref.subscribe(listener), [ref]);
      const getSnapshot = React.useCallback(() => ref.get(), [ref]);
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }
    function GitBody(props) {
      const info = props.useTabInfo();
      const sessionId = props.sessionId;
      const tabVisible = info.tab.visible;
      const configuredDiffMode = useSettingValue("defaultDiffMode");
      const configuredFullFile = useSettingValue("defaultFullFile");
      const configuredLayout = useSettingValue("defaultLayout");
      const syntaxHighlight = useSettingValue("syntaxHighlight");
      const autoRefresh = useSettingValue("autoRefresh");
      const [, setLocaleTick] = React.useState(0);
      React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick((value) => value + 1)), []);
      const [status, setStatus] = React.useState(null);
      const [loadError, setLoadError] = React.useState(null);
      const [refreshing, setRefreshing] = React.useState(false);
      const [flash, setFlash] = React.useState(null);
      const [busy, setBusy] = React.useState(null);
      const [selected, setSelected] = React.useState(null);
      const [detailTab, setDetailTab] = React.useState("diff");
      const [detailMode, setDetailMode] = React.useState(configuredDiffMode);
      const [fullFile, setFullFile] = React.useState(configuredFullFile);
      const [diff, setDiff] = React.useState(null);
      const [, setDiffLoading] = React.useState(false);
      const [diffError, setDiffError] = React.useState(null);
      const [preview, setPreview] = React.useState({ phase: "idle" });
      const [detailVersion, setDetailVersion] = React.useState(0);
      const [layout, setLayout] = React.useState(configuredLayout);
      const [collapsed, setCollapsed] = React.useState(() => /* @__PURE__ */ new Set());
      const [branchOpen, setBranchOpen] = React.useState(false);
      const [branches, setBranches] = React.useState(null);
      const [newBranch, setNewBranch] = React.useState("");
      const [commitMessage, setCommitMessage] = React.useState("");
      const [confirmDiscard, setConfirmDiscard] = React.useState(false);
      const [changesOpen, setChangesOpen] = React.useState(true);
      const [timelineOpen, setTimelineOpen] = React.useState(true);
      const [timelineShare, setTimelineShare] = React.useState(() => readShare("dsh-git.timelineShare2", 0.45));
      const [detailShare, setDetailShare] = React.useState(() => readShare("dsh-git.detailShare2", 0.58));
      const [commits, setCommits] = React.useState([]);
      const [commitsLoaded, setCommitsLoaded] = React.useState(false);
      const [commitsLoading, setCommitsLoading] = React.useState(false);
      const [commitsError, setCommitsError] = React.useState(null);
      const [commitsHasMore, setCommitsHasMore] = React.useState(false);
      const [commitsLoadingMore, setCommitsLoadingMore] = React.useState(false);
      const [commitsMoreError, setCommitsMoreError] = React.useState(null);
      const [expandedCommits, setExpandedCommits] = React.useState(() => /* @__PURE__ */ new Set());
      const [commitFiles, setCommitFiles] = React.useState({});
      const [timelineCollapsed, setTimelineCollapsed] = React.useState(() => /* @__PURE__ */ new Set());
      const busyRef = React.useRef(null);
      const selectedRef = React.useRef(null);
      const seqRef = React.useRef(0);
      const branchWrapRef = React.useRef(null);
      const diffScrollRef = React.useRef(null);
      const navIndexRef = React.useRef(-1);
      const commitsRef = React.useRef([]);
      const commitFilesRef = React.useRef({});
      const commitRequestsRef = React.useRef(/* @__PURE__ */ new Set());
      const commitsSeqRef = React.useRef(0);
      const loadingMoreRef = React.useRef(false);
      const activeSessionRef = React.useRef(sessionId);
      const overviewScrollRef = React.useRef(null);
      const timelineScrollRef = React.useRef(null);
      const bodyRef = React.useRef(null);
      const workspaceRef = React.useRef(null);
      activeSessionRef.current = sessionId;
      React.useEffect(() => {
        selectedRef.current = selected;
      }, [selected]);
      React.useEffect(() => {
        commitsRef.current = commits;
      }, [commits]);
      React.useEffect(() => {
        commitFilesRef.current = commitFiles;
      }, [commitFiles]);
      React.useEffect(() => {
        navIndexRef.current = -1;
      }, [diff, detailMode]);
      React.useEffect(() => {
        setDetailMode(configuredDiffMode);
      }, [configuredDiffMode]);
      React.useEffect(() => {
        setFullFile(configuredFullFile);
      }, [configuredFullFile]);
      React.useEffect(() => {
        setLayout(configuredLayout);
      }, [configuredLayout]);
      React.useEffect(() => {
        try {
          localStorage.setItem("dsh-git.timelineShare2", String(timelineShare));
        } catch {
        }
      }, [timelineShare]);
      React.useEffect(() => {
        try {
          localStorage.setItem("dsh-git.detailShare2", String(detailShare));
        } catch {
        }
      }, [detailShare]);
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
      async function loadCommits(reset = true) {
        if (!reset && loadingMoreRef.current) return;
        const seq = ++commitsSeqRef.current;
        if (reset) {
          setCommitsLoading(true);
          setCommitsError(null);
          setCommitsMoreError(null);
        } else {
          loadingMoreRef.current = true;
          setCommitsLoadingMore(true);
          setCommitsMoreError(null);
        }
        const skip = reset ? 0 : commitsRef.current.length;
        try {
          const data = await call("commits", { limit: TIMELINE_PAGE_SIZE, skip });
          if (seq !== commitsSeqRef.current) return;
          const list = Array.isArray(data.commits) ? data.commits : [];
          if (reset) setCommits(list);
          else {
            setCommits((previous) => {
              const seen = new Set(previous.map((commit) => commit.hash));
              return [...previous, ...list.filter((commit) => !seen.has(commit.hash))];
            });
          }
          setCommitsHasMore(data.hasMore === true);
          setCommitsLoaded(true);
        } catch (error) {
          if (seq !== commitsSeqRef.current) return;
          if (reset) setCommitsError(error.message || String(error));
          else setCommitsMoreError(error.message || String(error));
        } finally {
          if (!reset) {
            loadingMoreRef.current = false;
            setCommitsLoadingMore(false);
          }
          if (seq === commitsSeqRef.current && reset) setCommitsLoading(false);
        }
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
            commitsSeqRef.current += 1;
            commitsRef.current = [];
            setCommits([]);
            setCommitsLoaded(true);
            setCommitsHasMore(false);
            setCommitsLoading(false);
          } else {
            if (selectedRef.current && !selectedRef.current.commit) {
              const entry = data.files.find((file) => file.path === selectedRef.current.path);
              if (!entry) setSelected(null);
            }
            if (!silent || commitsRef.current.length <= TIMELINE_PAGE_SIZE) void loadCommits(true);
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
        commitsSeqRef.current += 1;
        commitsRef.current = [];
        commitFilesRef.current = {};
        commitRequestsRef.current.clear();
        loadingMoreRef.current = false;
        setCommits([]);
        setCommitsLoaded(false);
        setCommitsLoading(false);
        setCommitsError(null);
        setCommitsHasMore(false);
        setCommitsLoadingMore(false);
        setCommitsMoreError(null);
        setExpandedCommits(/* @__PURE__ */ new Set());
        setCommitFiles({});
        setTimelineCollapsed(/* @__PURE__ */ new Set());
        setChangesOpen(true);
        setTimelineOpen(true);
        void load();
      }, [sessionId]);
      React.useEffect(() => {
        if (!autoRefresh || !tabVisible || !status || !status.isRepo || selected) return void 0;
        const timer = window.setInterval(() => {
          if (!busyRef.current && !selectedRef.current) void load(true);
        }, 7e3);
        return () => window.clearInterval(timer);
      }, [autoRefresh, tabVisible, status && status.isRepo, selected]);
      React.useEffect(() => {
        if (!selected || detailTab !== "diff") return void 0;
        let cancelled = false;
        setDiffLoading(true);
        setDiffError(null);
        const request = selected.commit ? call("commit-diff", {
          hash: selected.commit.hash,
          path: selected.path,
          oldPath: selected.oldPath,
          full: fullFile
        }) : call("diff", { path: selected.path, staged: selected.staged, full: fullFile });
        request.then((data) => {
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
      }, [
        selected && selected.path,
        selected && selected.staged,
        selected && selected.commit && selected.commit.hash,
        detailTab,
        detailVersion,
        sessionId,
        fullFile
      ]);
      React.useEffect(() => {
        if (!selected || detailTab !== "preview" || selected.commit) return void 0;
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
        if (current.commit) return;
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
      function changeSetting(field, value) {
        if (!settingsForm || typeof settingsForm.set !== "function") {
          setFlash({ kind: "error", text: t("settingsWriteFailed") });
          return;
        }
        let pending;
        try {
          pending = settingsForm.set(field, value);
        } catch (error) {
          setFlash({ kind: "error", text: t("settingsWriteFailed") + " " + (error && error.message || String(error)) });
          return;
        }
        void Promise.resolve(pending).then((accepted) => {
          if (accepted !== true) setFlash({ kind: "error", text: t("settingsWriteFailed") });
        }, (error) => {
          setFlash({ kind: "error", text: t("settingsWriteFailed") + " " + (error && error.message || String(error)) });
        });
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
      function openCommitFile(commit, file) {
        setSelected({
          path: file.path,
          staged: false,
          commit: { hash: commit.hash, shortHash: commit.shortHash, subject: commit.subject },
          oldPath: file.origPath,
          status: file.status || "M"
        });
        setDetailTab("diff");
        setConfirmDiscard(false);
        setDiff(null);
        setDiffError(null);
        setPreview({ phase: "idle" });
        setDetailVersion((value) => value + 1);
      }
      function ensureCommitFiles(hash) {
        if (commitRequestsRef.current.has(hash)) return;
        const cached = commitFilesRef.current[hash];
        if (cached && cached.phase === "ready") return;
        commitRequestsRef.current.add(hash);
        const requestSession = sessionId;
        setCommitFiles((previous) => ({ ...previous, [hash]: { phase: "loading", files: [] } }));
        call("commit-files", { hash }).then((data) => {
          if (activeSessionRef.current !== requestSession) return;
          setCommitFiles((previous) => ({
            ...previous,
            [hash]: { phase: "ready", files: Array.isArray(data.files) ? data.files : [] }
          }));
        }).catch((error) => {
          if (activeSessionRef.current !== requestSession) return;
          setCommitFiles((previous) => ({
            ...previous,
            [hash]: { phase: "error", error: error.message || String(error), files: [] }
          }));
        }).finally(() => {
          commitRequestsRef.current.delete(hash);
        });
      }
      function toggleCommit(hash) {
        const opening = !expandedCommits.has(hash);
        setExpandedCommits((previous) => {
          const next = new Set(previous);
          if (next.has(hash)) next.delete(hash);
          else next.add(hash);
          return next;
        });
        if (opening) ensureCommitFiles(hash);
      }
      function toggleTimelineDir(dirKey) {
        setTimelineCollapsed((previous) => {
          const next = new Set(previous);
          if (next.has(dirKey)) next.delete(dirKey);
          else next.add(dirKey);
          return next;
        });
      }
      function loadMoreCommits() {
        if (!commitsHasMore || loadingMoreRef.current || commitsLoading) return;
        void loadCommits(false);
      }
      function startResize(event, kind) {
        if (event.button !== 0) return;
        const container = kind === "vertical" ? bodyRef.current : workspaceRef.current;
        const rect = container && container.getBoundingClientRect();
        if (!rect || (kind === "vertical" ? rect.height <= 0 : rect.width <= 0)) return;
        event.preventDefault();
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
        }
        const onMove = (moveEvent) => {
          if (kind === "vertical") {
            setTimelineShare(clampShare((rect.bottom - moveEvent.clientY) / rect.height, 0.18, 0.82));
          } else {
            setDetailShare(clampShare((rect.right - moveEvent.clientX) / rect.width, 0.34, 0.78));
          }
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          window.removeEventListener("blur", onUp);
          document.body.style.userSelect = "";
          document.body.style.cursor = "";
        };
        document.body.style.userSelect = "none";
        document.body.style.cursor = kind === "vertical" ? "row-resize" : "col-resize";
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
        window.addEventListener("blur", onUp);
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      }
      function beginVerticalResize(event) {
        startResize(event, "vertical");
      }
      function beginHorizontalResize(event) {
        startResize(event, "horizontal");
      }
      function verticalSplitterKey(event) {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        const delta = event.key === "ArrowUp" ? 0.05 : -0.05;
        setTimelineShare((value) => clampShare(value + delta, 0.18, 0.82));
      }
      function horizontalSplitterKey(event) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const delta = event.key === "ArrowLeft" ? 0.05 : -0.05;
        setDetailShare((value) => clampShare(value + delta, 0.34, 0.78));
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
      function folderFileAction(files, kind) {
        if (busyRef.current || !files.length) return;
        const staging = kind !== "staged";
        void runOperation(staging ? t("stageBusy") : t("unstageBusy"), async () => {
          const data = await call(staging ? "stage" : "unstage", { paths: files.map((file) => file.path) });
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
          void loadCommits(true);
          const output = clip(result.output);
          return { message: output ? t("commitDone") + "\n" + output : t("commitDone") };
        });
      }
      function requestAiCommit() {
        if (busyRef.current || stagedFiles.length === 0) return;
        const conversation = ctx.sessions && ctx.sessions.scope(sessionId)?.get("conversation");
        if (!conversation || typeof conversation.send !== "function") {
          setFlash({ kind: "error", text: t("aiCommitUnavailable") });
          return;
        }
        void runOperation(t("aiCommitBusy"), async () => {
          const prompt = resolveAiCommitPrompt(
            settingRefs.aiCommitPrompt.get(),
            t("aiCommitPrompt"),
            stagedFiles.length
          );
          await conversation.send(prompt);
          return { message: t("aiCommitSent") };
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
          void loadCommits(true);
          const output = clip(result.output);
          return { message: output ? t("fetchDone") + "\n" + output : t("fetchDone") };
        });
      }
      function doPull() {
        if (busyRef.current) return;
        void runOperation(t("pullBusy"), async () => {
          const result = await call("pull");
          applyStatus(result.status);
          void loadCommits(true);
          const output = clip(result.output);
          return { message: output ? t("pullDone") + "\n" + output : t("pullDone") };
        });
      }
      function doPush() {
        if (busyRef.current) return;
        void runOperation(t("pushBusy"), async () => {
          const result = await call("push");
          applyStatus(result.status);
          void loadCommits(true);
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
          void loadCommits(true);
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
          void loadCommits(true);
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
          void loadCommits(true);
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
      const selectedEntry = selected && !selected.commit && repo ? repo.files.find((file) => file.path === selected.path) : null;
      const canDiscard = !!(selected && !selected.staged && selectedEntry && selectedEntry.unstaged && !selectedEntry.conflict);
      const commitGraph = React.useMemo(() => buildCommitGraph(commits), [commits]);
      const timelineLaneCount = React.useMemo(() => buildTimelineLaneCount(commitGraph), [commitGraph]);
      const timelineGutter = 14 + timelineLaneCount * TL_LANE_WIDTH;
      const timelineRows = React.useMemo(() => buildTimelineRows({
        commits,
        commitGraph,
        expandedCommits,
        commitFiles,
        timelineCollapsed,
        layout,
        commitsHasMore,
        commitsLoadingMore,
        commitsMoreError
      }), [
        commits,
        commitGraph,
        expandedCommits,
        commitFiles,
        timelineCollapsed,
        layout,
        commitsHasMore,
        commitsLoadingMore,
        commitsMoreError
      ]);
      const model = {
        status,
        IMAGE_EXT,
        MD_EXT,
        backToOverview,
        baseName,
        beginHorizontalResize,
        beginVerticalResize,
        bodyRef,
        branch,
        branchOpen,
        branchWrapRef,
        branches,
        busy,
        canDiscard,
        changeSetting,
        changesOpen,
        collapsed,
        commitMessage,
        commits,
        commitsError,
        commitsHasMore,
        commitsLoaded,
        commitsLoading,
        commitsLoadingMore,
        commitsMoreError,
        confirmDiscard,
        conflictFiles,
        detailMode,
        detailShare,
        detailTab,
        detailVersion,
        diff,
        diffError,
        diffScrollRef,
        dirName,
        doCommit,
        doDiscard,
        doFetch,
        doPull,
        doPush,
        ensureCommitFiles,
        extName,
        flash,
        folderFileAction,
        fullFile,
        horizontalSplitterKey,
        initializeRepo,
        jumpToChange,
        layout,
        letterOf,
        load,
        loadCommits,
        loadError,
        loadMoreCommits,
        newBranch,
        onCommitKeyDown,
        openBranchMenu,
        openCommitFile,
        openFile,
        openNativePreview,
        overviewScrollRef,
        preview,
        quickFileAction,
        refreshing,
        repo,
        requestAiCommit,
        selected,
        selectedEntry,
        sessionId,
        setChangesOpen,
        setCommitMessage,
        setConfirmDiscard,
        setDetailTab,
        setDetailVersion,
        setFlash,
        setNewBranch,
        setTimelineOpen,
        stageAll,
        stageSelected,
        stagedFiles,
        submitNewBranch,
        switchBranch,
        syntaxHighlight,
        t,
        timelineGutter,
        timelineOpen,
        timelineRows,
        timelineScrollRef,
        timelineShare,
        toggleCommit,
        toggleDir,
        toggleTimelineDir,
        totalChanged,
        unstageAll,
        unstagedFiles,
        verticalSplitterKey,
        workspaceRef
      };
      return /* @__PURE__ */ React.createElement(GitPanelView, { ...model });
    }
    return GitBody;
  }

  // src/client/components/git-view.jsx
  function createGitView(ctx, GitBody) {
    function GitView(props) {
      const hostRef = React.useRef(null);
      const viewInfo = React.useMemo(() => ({
        tab: {
          visible: true,
          actions: {
            openResource: (address) => {
              ctx.sidebarRight.openResource(address);
            }
          }
        },
        panel: { id: "conversation-git" }
      }), []);
      const useTabInfo = React.useCallback(() => viewInfo, [viewInfo]);
      React.useLayoutEffect(() => {
        const host = hostRef.current;
        if (!host) return void 0;
        const scroller = host.closest("[data-conversation-scroll]");
        if (!scroller) return void 0;
        let frame = 0;
        const fit = () => {
          frame = 0;
          const seat2 = scroller.querySelector("[data-composer-seat]");
          const top = host.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
          const seatHeight = seat2 ? seat2.getBoundingClientRect().height : 0;
          const available = Math.max(240, Math.floor(scroller.clientHeight - top - seatHeight - 4));
          if (Math.abs(host.offsetHeight - available) > 1) host.style.height = available + "px";
        };
        const schedule = () => {
          if (frame) return;
          frame = window.requestAnimationFrame(fit);
        };
        scroller.scrollTop = 0;
        fit();
        schedule();
        const observer = new ResizeObserver(schedule);
        observer.observe(scroller);
        const seat = scroller.querySelector("[data-composer-seat]");
        if (seat) observer.observe(seat);
        window.addEventListener("resize", schedule);
        return () => {
          if (frame) window.cancelAnimationFrame(frame);
          observer.disconnect();
          window.removeEventListener("resize", schedule);
          host.style.height = "";
        };
      }, []);
      return /* @__PURE__ */ React.createElement("div", { ref: hostRef, className: "dg-viewhost", "data-dsh-git-view": "" }, /* @__PURE__ */ React.createElement(GitBody, { sessionId: props.sessionId, useTabInfo }));
    }
    return GitView;
  }

  // src/client/components/settings-section.jsx
  function createGitSettingsSection(ctx, settingsForm) {
    const t = ctx.locale.bind(NS);
    function SettingsRow({ title, hint, children }) {
      return /* @__PURE__ */ React.createElement("div", { className: "dg-settings-row" }, /* @__PURE__ */ React.createElement("div", { className: "dg-settings-rowtext" }, /* @__PURE__ */ React.createElement("div", { className: "dg-settings-rowtitle" }, title), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-rowhint" }, hint)), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-control" }, children));
    }
    function SettingsSwitch({ label, checked, disabled, onChange }) {
      return /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          role: "switch",
          "aria-label": label,
          "aria-checked": checked,
          className: "dg-settings-switch",
          disabled,
          onClick: () => onChange(!checked)
        },
        /* @__PURE__ */ React.createElement("span", { className: "dg-settings-switch-thumb", "aria-hidden": "true" })
      );
    }
    function GitSettingsSection() {
      const [, setLocaleTick] = React.useState(0);
      React.useEffect(() => ctx.locale.subscribe(() => setLocaleTick((value2) => value2 + 1)), []);
      const subscribe = React.useCallback((listener) => settingsForm.subscribe(listener), []);
      const snapshot = React.useSyncExternalStore(
        subscribe,
        () => settingsForm.getSnapshot(),
        () => settingsForm.getSnapshot()
      );
      const [writing, setWriting] = React.useState(null);
      const [writeError, setWriteError] = React.useState(null);
      const value = snapshot.value || {};
      const storedPrompt = typeof value.aiCommitPrompt === "string" ? value.aiCommitPrompt : "";
      const [promptDraft, setPromptDraft] = React.useState(storedPrompt);
      React.useEffect(() => {
        setPromptDraft(storedPrompt);
      }, [storedPrompt]);
      const writable = snapshot.status === "ready" && snapshot.writable === true;
      const disabled = !writable || writing !== null;
      const change = (field, next) => {
        setWriteError(null);
        setWriting(field);
        let pending;
        try {
          pending = settingsForm.set(field, next);
        } catch (error) {
          pending = Promise.reject(error);
        }
        void Promise.resolve(pending).then((accepted) => {
          if (accepted !== true) setWriteError(t("settingsWriteFailed"));
        }, (error) => {
          setWriteError(t("settingsWriteFailed") + " " + (error && error.message || String(error)));
        }).then(() => {
          setWriting((current) => current === field ? null : current);
        });
      };
      const promptDirty = promptDraft !== storedPrompt;
      const savePrompt = () => {
        if (disabled || !promptDirty) return;
        change("aiCommitPrompt", promptDraft);
      };
      const resetPrompt = () => {
        if (disabled) return;
        setPromptDraft("");
        if (storedPrompt !== "") change("aiCommitPrompt", "");
      };
      const header = /* @__PURE__ */ React.createElement("header", { className: "dg-settings-head" }, /* @__PURE__ */ React.createElement("h2", { className: "dg-settings-title" }, t("settingsTitle")), /* @__PURE__ */ React.createElement("p", { className: "dg-settings-intro" }, t("settingsIntro")));
      if (snapshot.status === "loading") {
        return /* @__PURE__ */ React.createElement("section", { className: "dg-settings" }, /* @__PURE__ */ React.createElement("header", { className: "dg-settings-head" }, /* @__PURE__ */ React.createElement("h2", { className: "dg-settings-title" }, t("settingsTitle"))), /* @__PURE__ */ React.createElement("p", { className: "dg-settings-note" }, t("settingsLoading")));
      }
      if (snapshot.status === "unavailable") {
        return /* @__PURE__ */ React.createElement("section", { className: "dg-settings" }, /* @__PURE__ */ React.createElement("header", { className: "dg-settings-head" }, /* @__PURE__ */ React.createElement("h2", { className: "dg-settings-title" }, t("settingsTitle"))), /* @__PURE__ */ React.createElement("p", { className: "dg-settings-error", role: "alert" }, t("settingsUnavailable")));
      }
      const currentDiffMode = value.defaultDiffMode === "inline" || value.defaultDiffMode === "raw" ? value.defaultDiffMode : "split";
      const currentLayout = value.defaultLayout === "flat" ? "flat" : "tree";
      return /* @__PURE__ */ React.createElement("section", { className: "dg-settings", "data-dsh-git-settings": true }, header, writeError ? /* @__PURE__ */ React.createElement("p", { className: "dg-settings-error", role: "alert" }, writeError) : null, !writable ? /* @__PURE__ */ React.createElement("p", { className: "dg-settings-note" }, t("settingsReadOnly")) : null, /* @__PURE__ */ React.createElement("div", { className: "dg-settings-group" }, /* @__PURE__ */ React.createElement("h3", { className: "dg-settings-group-head" }, t("settingsGroupEntry")), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingConversationTab"), hint: t("settingConversationTabHint") }, /* @__PURE__ */ React.createElement(
        SettingsSwitch,
        {
          label: t("settingConversationTab"),
          checked: value.conversationTab === true,
          disabled,
          onChange: (next) => change("conversationTab", next)
        }
      )), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingSidebarWorkspace"), hint: t("settingSidebarWorkspaceHint") }, /* @__PURE__ */ React.createElement(
        SettingsSwitch,
        {
          label: t("settingSidebarWorkspace"),
          checked: value.sidebarWorkspace !== false,
          disabled,
          onChange: (next) => change("sidebarWorkspace", next)
        }
      ))), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-group" }, /* @__PURE__ */ React.createElement("h3", { className: "dg-settings-group-head" }, t("settingsGroupDisplay")), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingDiffMode"), hint: t("settingDiffModeHint") }, /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("settingDiffMode") }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "aria-pressed": currentDiffMode === "split",
          disabled,
          onClick: () => change("defaultDiffMode", "split")
        },
        t("split")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "aria-pressed": currentDiffMode === "inline",
          disabled,
          onClick: () => change("defaultDiffMode", "inline")
        },
        t("inline")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "aria-pressed": currentDiffMode === "raw",
          disabled,
          onClick: () => change("defaultDiffMode", "raw")
        },
        t("raw")
      ))), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingFullFile"), hint: t("settingFullFileHint") }, /* @__PURE__ */ React.createElement(
        SettingsSwitch,
        {
          label: t("settingFullFile"),
          checked: value.defaultFullFile !== false,
          disabled,
          onChange: (next) => change("defaultFullFile", next)
        }
      )), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingSyntax"), hint: t("settingSyntaxHint") }, /* @__PURE__ */ React.createElement(
        SettingsSwitch,
        {
          label: t("settingSyntax"),
          checked: value.syntaxHighlight !== false,
          disabled,
          onChange: (next) => change("syntaxHighlight", next)
        }
      )), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingLayout"), hint: t("settingLayoutHint") }, /* @__PURE__ */ React.createElement("div", { className: "dg-seg", role: "group", "aria-label": t("settingLayout") }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "aria-pressed": currentLayout === "tree",
          disabled,
          onClick: () => change("defaultLayout", "tree")
        },
        t("tree")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "aria-pressed": currentLayout === "flat",
          disabled,
          onClick: () => change("defaultLayout", "flat")
        },
        t("flat")
      )))), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-group" }, /* @__PURE__ */ React.createElement("h3", { className: "dg-settings-group-head" }, t("settingsGroupBehavior")), /* @__PURE__ */ React.createElement(SettingsRow, { title: t("settingAutoRefresh"), hint: t("settingAutoRefreshHint") }, /* @__PURE__ */ React.createElement(
        SettingsSwitch,
        {
          label: t("settingAutoRefresh"),
          checked: value.autoRefresh !== false,
          disabled,
          onChange: (next) => change("autoRefresh", next)
        }
      ))), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-group" }, /* @__PURE__ */ React.createElement("h3", { className: "dg-settings-group-head" }, t("settingsGroupAiCommit")), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-row dg-settings-row--prompt" }, /* @__PURE__ */ React.createElement("div", { className: "dg-settings-rowtext" }, /* @__PURE__ */ React.createElement("div", { className: "dg-settings-rowtitle" }, t("settingAiCommitPrompt")), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-rowhint" }, t("settingAiCommitPromptHint"))), /* @__PURE__ */ React.createElement(
        "textarea",
        {
          className: "dg-settings-textarea",
          rows: 7,
          spellCheck: false,
          maxLength: 2e4,
          "aria-label": t("settingAiCommitPrompt"),
          placeholder: t("aiCommitPrompt"),
          value: promptDraft,
          disabled,
          onChange: (event) => setPromptDraft(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              savePrompt();
            }
          }
        }
      ), /* @__PURE__ */ React.createElement("div", { className: "dg-settings-promptactions" }, /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "dg-btn",
          disabled: disabled || !storedPrompt && !promptDraft,
          onClick: resetPrompt
        },
        t("aiCommitPromptReset")
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          className: "dg-btn dg-btn-primary",
          disabled: disabled || !promptDirty,
          onClick: savePrompt
        },
        writing === "aiCommitPrompt" ? t("aiCommitPromptSaving") : t("aiCommitPromptSave")
      )))));
    }
    return GitSettingsSection;
  }

  // src/client/apply.js
  var inject = ["slots", "locale", "sidebarRightTabs", "sidebarRight", "configForms", "sessions"];
  function apply(ctx, config) {
    const settingRefs = makeSettingRefs(config);
    const settingsForm = ctx.configForms.get(SETTINGS_ENTRY);
    const GitBody = createGitBody(ctx, settingRefs, settingsForm);
    const GitView = createGitView(ctx, GitBody);
    const GitSettingsSection = createGitSettingsSection(ctx, settingsForm);
    const t = ctx.locale.bind(NS);
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-git: dictionaries");
    ctx.effect(() => {
      const style = document.createElement("style");
      style.setAttribute("data-dsh-git", "");
      style.textContent = CSS;
      document.head.appendChild(style);
      return () => style.remove();
    }, "dsh-git: styles");
    const watch = (key, register) => whileEnabled(
      () => settingRefs[key].get() === true,
      settingRefs[key].subscribe,
      register
    );
    ctx.effect(() => watch("sidebarWorkspace", () => {
      const disposeType = ctx.sidebarRightTabs.register({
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
      });
      const disposeBody = ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
        name: "sidebar.right.pane.tab",
        key: GIT_ID,
        locale: NS
      }, GitBody));
      return () => {
        disposeBody();
        disposeType();
      };
    }), "dsh-git: sidebar workspace");
    ctx.effect(() => watch("conversationTab", () => ctx.slots.inject("conversation.view", () => ctx.slots.register({
      name: "conversation.view",
      id: GIT_VIEW_ID,
      order: 20,
      locale: NS,
      label: () => t("title")
    }, GitView))), "dsh-git: conversation view");
    ctx.effect(() => ctx.configForms.whileServed([SETTINGS_ENTRY], () => ctx.slots.inject("settings.section", () => ctx.slots.register({
      name: "settings.section",
      id: SETTINGS_ENTRY,
      order: 30,
      locale: NS,
      label: () => t("settingsTitle")
    }, GitSettingsSection))), "dsh-git: settings section");
    ctx.effect(() => ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
      name: "settings.section.icon",
      id: SETTINGS_ENTRY,
      locale: NS
    }, GitIcon)), "dsh-git: settings section icon");
  }

  // src/client.jsx
  window.__ModuleLoader__.load({
    id: "@local/dsh-git",
    factory(require2) {
      installReact(require2("react"));
      return {
        inject,
        apply,
        __test: {
          parseUnifiedDiff,
          splitDiffHunks,
          diffCharSegments,
          buildDiffMinimap,
          buildFileTree,
          collectFilesUnder,
          buildCommitGraph,
          flattenCommitFileRows,
          visibleIndexRange,
          languageForPath,
          languageForHint,
          highlightCodeLines,
          highlightDiffLines,
          mergeHighlightSegments,
          renderMarkdown,
          mdInline,
          letterOf,
          makeSettingRefs,
          whileEnabled,
          baseName,
          dirName,
          extName
        }
      };
    }
  });
})();
