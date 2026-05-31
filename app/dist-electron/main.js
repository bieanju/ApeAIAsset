var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _A, _B, _C, _D, _E, _F, _G, _H, _I, _J, _K, _L, _M, _N, _O, _P, _Q, _R, _S, _T, _U, _V, _W, _X, _Y, _Z, __, _$, _aa, _ba, _ca, _da, _ea, _fa, _ga, _ha, _ia, _ja, _ka, _la, _ma, _na, _oa, _pa, _qa, _ra, _sa, _ta, _ua, _va, _wa, _xa, _ya, _za, _Aa, _Ba, _Ca, _Da, _Ea, _Fa, _Ga, _Ha, _Ia, _Ja, _Ka, _La, _Ma, _Na, _Oa, _Pa, _Qa, _Ra, _Sa, _Ta, _Ua, _Va, _Wa, _Xa, _Ya, _Za, __a, _$a, _ab, _bb, _cb, _db, _eb, _fb, _gb, _hb, _ib, _jb, _kb, _lb, _mb, _nb, _ob, _pb, _qb, _rb, _sb, _tb, _ub, _vb, _wb, _xb, _yb, _zb, _Ab, _Bb, _Cb, _Db, _Eb, _Fb, _Gb, _Hb, _Ib, _Jb, _Kb, _Lb, _Mb, _Nb, _Ob, _Pb, _Qb, _Rb, _Sb, _Tb, _Ub;
import { ipcMain, app, dialog, BrowserWindow, nativeImage, clipboard, shell, session, nativeTheme, safeStorage, protocol } from "electron";
import { fileURLToPath } from "node:url";
import path$1 from "node:path";
import Database$1 from "better-sqlite3-multiple-ciphers";
import fs$1 from "node:fs";
import crypto$1 from "node:crypto";
import require$$0 from "fs";
import require$$1 from "path";
import require$$2 from "util";
import os from "node:os";
import electronUpdater from "electron-updater";
var ErrorCode = /* @__PURE__ */ ((ErrorCode2) => {
  ErrorCode2["NOT_FOUND"] = "NOT_FOUND";
  ErrorCode2["VALIDATION_ERROR"] = "VALIDATION_ERROR";
  ErrorCode2["INVALID_INPUT"] = "INVALID_INPUT";
  ErrorCode2["DUPLICATE"] = "DUPLICATE";
  ErrorCode2["BUSINESS_ERROR"] = "BUSINESS_ERROR";
  ErrorCode2["DATABASE_ERROR"] = "DATABASE_ERROR";
  ErrorCode2["NETWORK_ERROR"] = "NETWORK_ERROR";
  ErrorCode2["INTERNAL_ERROR"] = "INTERNAL_ERROR";
  return ErrorCode2;
})(ErrorCode || {});
class AppError extends Error {
  constructor(message, code, statusCode = 500) {
    super(message);
    __publicField(this, "code");
    __publicField(this, "statusCode");
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}
function isAppError(error) {
  return error instanceof AppError;
}
function handle(channel, handler) {
  ipcMain.handle(channel, async (_event, ...args) => {
    try {
      const result = await handler(_event, ...args);
      return { success: true, data: result };
    } catch (error) {
      if (isAppError(error)) {
        console.error(`IPC business error [${channel}]:`, error.code, error.message);
        return {
          success: false,
          error: { code: error.code, message: error.message }
        };
      }
      console.error(`IPC system error [${channel}]:`, error);
      return {
        success: false,
        error: {
          code: ErrorCode.INTERNAL_ERROR,
          message: error instanceof Error ? error.message : "系统内部错误"
        }
      };
    }
  });
}
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var lib = { exports: {} };
function commonjsRequire(path2) {
  throw new Error('Could not dynamically require "' + path2 + '". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.');
}
var util$1 = {};
util$1.getBooleanOption = (options, key) => {
  let value = false;
  if (key in options && typeof (value = options[key]) !== "boolean") {
    throw new TypeError(`Expected the "${key}" option to be a boolean`);
  }
  return value;
};
util$1.cppdb = Symbol();
util$1.inspect = Symbol.for("nodejs.util.inspect.custom");
const descriptor = { value: "SqliteError", writable: true, enumerable: false, configurable: true };
function SqliteError$1(message, code) {
  if (new.target !== SqliteError$1) {
    return new SqliteError$1(message, code);
  }
  if (typeof code !== "string") {
    throw new TypeError("Expected second argument to be a string");
  }
  Error.call(this, message);
  descriptor.value = "" + message;
  Object.defineProperty(this, "message", descriptor);
  Error.captureStackTrace(this, SqliteError$1);
  this.code = code;
}
Object.setPrototypeOf(SqliteError$1, Error);
Object.setPrototypeOf(SqliteError$1.prototype, Error.prototype);
Object.defineProperty(SqliteError$1.prototype, "name", descriptor);
var sqliteError = SqliteError$1;
var bindings = { exports: {} };
var fileUriToPath_1;
var hasRequiredFileUriToPath;
function requireFileUriToPath() {
  if (hasRequiredFileUriToPath) return fileUriToPath_1;
  hasRequiredFileUriToPath = 1;
  var sep = require$$1.sep || "/";
  fileUriToPath_1 = fileUriToPath;
  function fileUriToPath(uri) {
    if ("string" != typeof uri || uri.length <= 7 || "file://" != uri.substring(0, 7)) {
      throw new TypeError("must pass in a file:// URI to convert to a file path");
    }
    var rest = decodeURI(uri.substring(7));
    var firstSlash = rest.indexOf("/");
    var host = rest.substring(0, firstSlash);
    var path2 = rest.substring(firstSlash + 1);
    if ("localhost" == host) host = "";
    if (host) {
      host = sep + sep + host;
    }
    path2 = path2.replace(/^(.+)\|/, "$1:");
    if (sep == "\\") {
      path2 = path2.replace(/\//g, "\\");
    }
    if (/^.+\:/.test(path2)) ;
    else {
      path2 = sep + path2;
    }
    return host + path2;
  }
  return fileUriToPath_1;
}
var hasRequiredBindings;
function requireBindings() {
  if (hasRequiredBindings) return bindings.exports;
  hasRequiredBindings = 1;
  (function(module, exports) {
    var fs2 = require$$0, path2 = require$$1, fileURLToPath2 = requireFileUriToPath(), join = path2.join, dirname = path2.dirname, exists2 = fs2.accessSync && function(path22) {
      try {
        fs2.accessSync(path22);
      } catch (e) {
        return false;
      }
      return true;
    } || fs2.existsSync || path2.existsSync, defaults = {
      arrow: process.env.NODE_BINDINGS_ARROW || " → ",
      compiled: process.env.NODE_BINDINGS_COMPILED_DIR || "compiled",
      platform: process.platform,
      arch: process.arch,
      nodePreGyp: "node-v" + process.versions.modules + "-" + process.platform + "-" + process.arch,
      version: process.versions.node,
      bindings: "bindings.node",
      try: [
        // node-gyp's linked version in the "build" dir
        ["module_root", "build", "bindings"],
        // node-waf and gyp_addon (a.k.a node-gyp)
        ["module_root", "build", "Debug", "bindings"],
        ["module_root", "build", "Release", "bindings"],
        // Debug files, for development (legacy behavior, remove for node v0.9)
        ["module_root", "out", "Debug", "bindings"],
        ["module_root", "Debug", "bindings"],
        // Release files, but manually compiled (legacy behavior, remove for node v0.9)
        ["module_root", "out", "Release", "bindings"],
        ["module_root", "Release", "bindings"],
        // Legacy from node-waf, node <= 0.4.x
        ["module_root", "build", "default", "bindings"],
        // Production "Release" buildtype binary (meh...)
        ["module_root", "compiled", "version", "platform", "arch", "bindings"],
        // node-qbs builds
        ["module_root", "addon-build", "release", "install-root", "bindings"],
        ["module_root", "addon-build", "debug", "install-root", "bindings"],
        ["module_root", "addon-build", "default", "install-root", "bindings"],
        // node-pre-gyp path ./lib/binding/{node_abi}-{platform}-{arch}
        ["module_root", "lib", "binding", "nodePreGyp", "bindings"]
      ]
    };
    function bindings2(opts) {
      if (typeof opts == "string") {
        opts = { bindings: opts };
      } else if (!opts) {
        opts = {};
      }
      Object.keys(defaults).map(function(i2) {
        if (!(i2 in opts)) opts[i2] = defaults[i2];
      });
      if (!opts.module_root) {
        opts.module_root = exports.getRoot(exports.getFileName());
      }
      if (path2.extname(opts.bindings) != ".node") {
        opts.bindings += ".node";
      }
      var requireFunc = typeof __webpack_require__ === "function" ? __non_webpack_require__ : commonjsRequire;
      var tries = [], i = 0, l = opts.try.length, n, b, err;
      for (; i < l; i++) {
        n = join.apply(
          null,
          opts.try[i].map(function(p) {
            return opts[p] || p;
          })
        );
        tries.push(n);
        try {
          b = opts.path ? requireFunc.resolve(n) : requireFunc(n);
          if (!opts.path) {
            b.path = n;
          }
          return b;
        } catch (e) {
          if (e.code !== "MODULE_NOT_FOUND" && e.code !== "QUALIFIED_PATH_RESOLUTION_FAILED" && !/not find/i.test(e.message)) {
            throw e;
          }
        }
      }
      err = new Error(
        "Could not locate the bindings file. Tried:\n" + tries.map(function(a) {
          return opts.arrow + a;
        }).join("\n")
      );
      err.tries = tries;
      throw err;
    }
    module.exports = exports = bindings2;
    exports.getFileName = function getFileName(calling_file) {
      var origPST = Error.prepareStackTrace, origSTL = Error.stackTraceLimit, dummy = {}, fileName;
      Error.stackTraceLimit = 10;
      Error.prepareStackTrace = function(e, st) {
        for (var i = 0, l = st.length; i < l; i++) {
          fileName = st[i].getFileName();
          if (fileName !== __filename) {
            if (calling_file) {
              if (fileName !== calling_file) {
                return;
              }
            } else {
              return;
            }
          }
        }
      };
      Error.captureStackTrace(dummy);
      dummy.stack;
      Error.prepareStackTrace = origPST;
      Error.stackTraceLimit = origSTL;
      var fileSchema = "file://";
      if (fileName.indexOf(fileSchema) === 0) {
        fileName = fileURLToPath2(fileName);
      }
      return fileName;
    };
    exports.getRoot = function getRoot(file) {
      var dir = dirname(file), prev;
      while (true) {
        if (dir === ".") {
          dir = process.cwd();
        }
        if (exists2(join(dir, "package.json")) || exists2(join(dir, "node_modules"))) {
          return dir;
        }
        if (prev === dir) {
          throw new Error(
            'Could not find module root given file: "' + file + '". Do you have a `package.json` file? '
          );
        }
        prev = dir;
        dir = join(dir, "..");
      }
    };
  })(bindings, bindings.exports);
  return bindings.exports;
}
var wrappers$1 = {};
var hasRequiredWrappers;
function requireWrappers() {
  if (hasRequiredWrappers) return wrappers$1;
  hasRequiredWrappers = 1;
  const { cppdb } = util$1;
  wrappers$1.prepare = function prepare(sql2) {
    return this[cppdb].prepare(sql2, this, false);
  };
  wrappers$1.exec = function exec(sql2) {
    this[cppdb].exec(sql2);
    return this;
  };
  wrappers$1.close = function close() {
    this[cppdb].close();
    return this;
  };
  wrappers$1.loadExtension = function loadExtension(...args) {
    this[cppdb].loadExtension(...args);
    return this;
  };
  wrappers$1.defaultSafeIntegers = function defaultSafeIntegers(...args) {
    this[cppdb].defaultSafeIntegers(...args);
    return this;
  };
  wrappers$1.unsafeMode = function unsafeMode(...args) {
    this[cppdb].unsafeMode(...args);
    return this;
  };
  wrappers$1.getters = {
    name: {
      get: function name() {
        return this[cppdb].name;
      },
      enumerable: true
    },
    open: {
      get: function open() {
        return this[cppdb].open;
      },
      enumerable: true
    },
    inTransaction: {
      get: function inTransaction() {
        return this[cppdb].inTransaction;
      },
      enumerable: true
    },
    readonly: {
      get: function readonly() {
        return this[cppdb].readonly;
      },
      enumerable: true
    },
    memory: {
      get: function memory() {
        return this[cppdb].memory;
      },
      enumerable: true
    }
  };
  return wrappers$1;
}
var transaction;
var hasRequiredTransaction;
function requireTransaction() {
  if (hasRequiredTransaction) return transaction;
  hasRequiredTransaction = 1;
  const { cppdb } = util$1;
  const controllers = /* @__PURE__ */ new WeakMap();
  transaction = function transaction2(fn) {
    if (typeof fn !== "function") throw new TypeError("Expected first argument to be a function");
    const db = this[cppdb];
    const controller = getController(db, this);
    const { apply } = Function.prototype;
    const properties = {
      default: { value: wrapTransaction(apply, fn, db, controller.default) },
      deferred: { value: wrapTransaction(apply, fn, db, controller.deferred) },
      immediate: { value: wrapTransaction(apply, fn, db, controller.immediate) },
      exclusive: { value: wrapTransaction(apply, fn, db, controller.exclusive) },
      database: { value: this, enumerable: true }
    };
    Object.defineProperties(properties.default.value, properties);
    Object.defineProperties(properties.deferred.value, properties);
    Object.defineProperties(properties.immediate.value, properties);
    Object.defineProperties(properties.exclusive.value, properties);
    return properties.default.value;
  };
  const getController = (db, self) => {
    let controller = controllers.get(db);
    if (!controller) {
      const shared = {
        commit: db.prepare("COMMIT", self, false),
        rollback: db.prepare("ROLLBACK", self, false),
        savepoint: db.prepare("SAVEPOINT `	_bs3.	`", self, false),
        release: db.prepare("RELEASE `	_bs3.	`", self, false),
        rollbackTo: db.prepare("ROLLBACK TO `	_bs3.	`", self, false)
      };
      controllers.set(db, controller = {
        default: Object.assign({ begin: db.prepare("BEGIN", self, false) }, shared),
        deferred: Object.assign({ begin: db.prepare("BEGIN DEFERRED", self, false) }, shared),
        immediate: Object.assign({ begin: db.prepare("BEGIN IMMEDIATE", self, false) }, shared),
        exclusive: Object.assign({ begin: db.prepare("BEGIN EXCLUSIVE", self, false) }, shared)
      });
    }
    return controller;
  };
  const wrapTransaction = (apply, fn, db, { begin, commit, rollback, savepoint, release, rollbackTo }) => function sqliteTransaction() {
    let before, after, undo;
    if (db.inTransaction) {
      before = savepoint;
      after = release;
      undo = rollbackTo;
    } else {
      before = begin;
      after = commit;
      undo = rollback;
    }
    before.run();
    try {
      const result = apply.call(fn, this, arguments);
      if (result && typeof result.then === "function") {
        throw new TypeError("Transaction function cannot return a promise");
      }
      after.run();
      return result;
    } catch (ex) {
      if (db.inTransaction) {
        undo.run();
        if (undo !== rollback) after.run();
      }
      throw ex;
    }
  };
  return transaction;
}
var pragma;
var hasRequiredPragma;
function requirePragma() {
  if (hasRequiredPragma) return pragma;
  hasRequiredPragma = 1;
  const { getBooleanOption, cppdb } = util$1;
  pragma = function pragma2(source, options) {
    if (options == null) options = {};
    if (typeof source !== "string") throw new TypeError("Expected first argument to be a string");
    if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
    const simple = getBooleanOption(options, "simple");
    const stmt = this[cppdb].prepare(`PRAGMA ${source}`, this, true);
    return simple ? stmt.pluck().get() : stmt.all();
  };
  return pragma;
}
var backup;
var hasRequiredBackup;
function requireBackup() {
  if (hasRequiredBackup) return backup;
  hasRequiredBackup = 1;
  const fs2 = require$$0;
  const path2 = require$$1;
  const { promisify } = require$$2;
  const { cppdb } = util$1;
  const fsAccess = promisify(fs2.access);
  backup = async function backup2(filename, options) {
    if (options == null) options = {};
    if (typeof filename !== "string") throw new TypeError("Expected first argument to be a string");
    if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
    filename = filename.trim();
    const attachedName = "attached" in options ? options.attached : "main";
    const handler = "progress" in options ? options.progress : null;
    if (!filename) throw new TypeError("Backup filename cannot be an empty string");
    if (filename === ":memory:") throw new TypeError('Invalid backup filename ":memory:"');
    if (typeof attachedName !== "string") throw new TypeError('Expected the "attached" option to be a string');
    if (!attachedName) throw new TypeError('The "attached" option cannot be an empty string');
    if (handler != null && typeof handler !== "function") throw new TypeError('Expected the "progress" option to be a function');
    await fsAccess(path2.dirname(filename)).catch(() => {
      throw new TypeError("Cannot save backup because the directory does not exist");
    });
    const isNewFile = await fsAccess(filename).then(() => false, () => true);
    return runBackup(this[cppdb].backup(this, attachedName, filename, isNewFile), handler || null);
  };
  const runBackup = (backup2, handler) => {
    let rate = 0;
    let useDefault = true;
    return new Promise((resolve, reject) => {
      setImmediate(function step() {
        try {
          const progress = backup2.transfer(rate);
          if (!progress.remainingPages) {
            backup2.close();
            resolve(progress);
            return;
          }
          if (useDefault) {
            useDefault = false;
            rate = 100;
          }
          if (handler) {
            const ret = handler(progress);
            if (ret !== void 0) {
              if (typeof ret === "number" && ret === ret) rate = Math.max(0, Math.min(2147483647, Math.round(ret)));
              else throw new TypeError("Expected progress callback to return a number or undefined");
            }
          }
          setImmediate(step);
        } catch (err) {
          backup2.close();
          reject(err);
        }
      });
    });
  };
  return backup;
}
var serialize;
var hasRequiredSerialize;
function requireSerialize() {
  if (hasRequiredSerialize) return serialize;
  hasRequiredSerialize = 1;
  const { cppdb } = util$1;
  serialize = function serialize2(options) {
    if (options == null) options = {};
    if (typeof options !== "object") throw new TypeError("Expected first argument to be an options object");
    const attachedName = "attached" in options ? options.attached : "main";
    if (typeof attachedName !== "string") throw new TypeError('Expected the "attached" option to be a string');
    if (!attachedName) throw new TypeError('The "attached" option cannot be an empty string');
    return this[cppdb].serialize(attachedName);
  };
  return serialize;
}
var _function;
var hasRequired_function;
function require_function() {
  if (hasRequired_function) return _function;
  hasRequired_function = 1;
  const { getBooleanOption, cppdb } = util$1;
  _function = function defineFunction(name, options, fn) {
    if (options == null) options = {};
    if (typeof options === "function") {
      fn = options;
      options = {};
    }
    if (typeof name !== "string") throw new TypeError("Expected first argument to be a string");
    if (typeof fn !== "function") throw new TypeError("Expected last argument to be a function");
    if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
    if (!name) throw new TypeError("User-defined function name cannot be an empty string");
    const safeIntegers = "safeIntegers" in options ? +getBooleanOption(options, "safeIntegers") : 2;
    const deterministic = getBooleanOption(options, "deterministic");
    const directOnly = getBooleanOption(options, "directOnly");
    const varargs = getBooleanOption(options, "varargs");
    let argCount = -1;
    if (!varargs) {
      argCount = fn.length;
      if (!Number.isInteger(argCount) || argCount < 0) throw new TypeError("Expected function.length to be a positive integer");
      if (argCount > 100) throw new RangeError("User-defined functions cannot have more than 100 arguments");
    }
    this[cppdb].function(fn, name, argCount, safeIntegers, deterministic, directOnly);
    return this;
  };
  return _function;
}
var aggregate;
var hasRequiredAggregate;
function requireAggregate() {
  if (hasRequiredAggregate) return aggregate;
  hasRequiredAggregate = 1;
  const { getBooleanOption, cppdb } = util$1;
  aggregate = function defineAggregate(name, options) {
    if (typeof name !== "string") throw new TypeError("Expected first argument to be a string");
    if (typeof options !== "object" || options === null) throw new TypeError("Expected second argument to be an options object");
    if (!name) throw new TypeError("User-defined function name cannot be an empty string");
    const start = "start" in options ? options.start : null;
    const step = getFunctionOption(options, "step", true);
    const inverse = getFunctionOption(options, "inverse", false);
    const result = getFunctionOption(options, "result", false);
    const safeIntegers = "safeIntegers" in options ? +getBooleanOption(options, "safeIntegers") : 2;
    const deterministic = getBooleanOption(options, "deterministic");
    const directOnly = getBooleanOption(options, "directOnly");
    const varargs = getBooleanOption(options, "varargs");
    let argCount = -1;
    if (!varargs) {
      argCount = Math.max(getLength(step), inverse ? getLength(inverse) : 0);
      if (argCount > 0) argCount -= 1;
      if (argCount > 100) throw new RangeError("User-defined functions cannot have more than 100 arguments");
    }
    this[cppdb].aggregate(start, step, inverse, result, name, argCount, safeIntegers, deterministic, directOnly);
    return this;
  };
  const getFunctionOption = (options, key, required) => {
    const value = key in options ? options[key] : null;
    if (typeof value === "function") return value;
    if (value != null) throw new TypeError(`Expected the "${key}" option to be a function`);
    if (required) throw new TypeError(`Missing required option "${key}"`);
    return null;
  };
  const getLength = ({ length }) => {
    if (Number.isInteger(length) && length >= 0) return length;
    throw new TypeError("Expected function.length to be a positive integer");
  };
  return aggregate;
}
var table;
var hasRequiredTable;
function requireTable() {
  if (hasRequiredTable) return table;
  hasRequiredTable = 1;
  const { cppdb } = util$1;
  table = function defineTable(name, factory) {
    if (typeof name !== "string") throw new TypeError("Expected first argument to be a string");
    if (!name) throw new TypeError("Virtual table module name cannot be an empty string");
    let eponymous = false;
    if (typeof factory === "object" && factory !== null) {
      eponymous = true;
      factory = defer(parseTableDefinition(factory, "used", name));
    } else {
      if (typeof factory !== "function") throw new TypeError("Expected second argument to be a function or a table definition object");
      factory = wrapFactory(factory);
    }
    this[cppdb].table(factory, name, eponymous);
    return this;
  };
  function wrapFactory(factory) {
    return function virtualTableFactory(moduleName, databaseName, tableName, ...args) {
      const thisObject = {
        module: moduleName,
        database: databaseName,
        table: tableName
      };
      const def = apply.call(factory, thisObject, args);
      if (typeof def !== "object" || def === null) {
        throw new TypeError(`Virtual table module "${moduleName}" did not return a table definition object`);
      }
      return parseTableDefinition(def, "returned", moduleName);
    };
  }
  function parseTableDefinition(def, verb, moduleName) {
    if (!hasOwnProperty.call(def, "rows")) {
      throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition without a "rows" property`);
    }
    if (!hasOwnProperty.call(def, "columns")) {
      throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition without a "columns" property`);
    }
    const rows = def.rows;
    if (typeof rows !== "function" || Object.getPrototypeOf(rows) !== GeneratorFunctionPrototype) {
      throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "rows" property (should be a generator function)`);
    }
    let columns = def.columns;
    if (!Array.isArray(columns) || !(columns = [...columns]).every((x) => typeof x === "string")) {
      throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "columns" property (should be an array of strings)`);
    }
    if (columns.length !== new Set(columns).size) {
      throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with duplicate column names`);
    }
    if (!columns.length) {
      throw new RangeError(`Virtual table module "${moduleName}" ${verb} a table definition with zero columns`);
    }
    let parameters;
    if (hasOwnProperty.call(def, "parameters")) {
      parameters = def.parameters;
      if (!Array.isArray(parameters) || !(parameters = [...parameters]).every((x) => typeof x === "string")) {
        throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "parameters" property (should be an array of strings)`);
      }
    } else {
      parameters = inferParameters(rows);
    }
    if (parameters.length !== new Set(parameters).size) {
      throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with duplicate parameter names`);
    }
    if (parameters.length > 32) {
      throw new RangeError(`Virtual table module "${moduleName}" ${verb} a table definition with more than the maximum number of 32 parameters`);
    }
    for (const parameter of parameters) {
      if (columns.includes(parameter)) {
        throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with column "${parameter}" which was ambiguously defined as both a column and parameter`);
      }
    }
    let safeIntegers = 2;
    if (hasOwnProperty.call(def, "safeIntegers")) {
      const bool = def.safeIntegers;
      if (typeof bool !== "boolean") {
        throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "safeIntegers" property (should be a boolean)`);
      }
      safeIntegers = +bool;
    }
    let directOnly = false;
    if (hasOwnProperty.call(def, "directOnly")) {
      directOnly = def.directOnly;
      if (typeof directOnly !== "boolean") {
        throw new TypeError(`Virtual table module "${moduleName}" ${verb} a table definition with an invalid "directOnly" property (should be a boolean)`);
      }
    }
    const columnDefinitions = [
      ...parameters.map(identifier).map((str) => `${str} HIDDEN`),
      ...columns.map(identifier)
    ];
    return [
      `CREATE TABLE x(${columnDefinitions.join(", ")});`,
      wrapGenerator(rows, new Map(columns.map((x, i) => [x, parameters.length + i])), moduleName),
      parameters,
      safeIntegers,
      directOnly
    ];
  }
  function wrapGenerator(generator, columnMap, moduleName) {
    return function* virtualTable(...args) {
      const output = args.map((x) => Buffer.isBuffer(x) ? Buffer.from(x) : x);
      for (let i = 0; i < columnMap.size; ++i) {
        output.push(null);
      }
      for (const row of generator(...args)) {
        if (Array.isArray(row)) {
          extractRowArray(row, output, columnMap.size, moduleName);
          yield output;
        } else if (typeof row === "object" && row !== null) {
          extractRowObject(row, output, columnMap, moduleName);
          yield output;
        } else {
          throw new TypeError(`Virtual table module "${moduleName}" yielded something that isn't a valid row object`);
        }
      }
    };
  }
  function extractRowArray(row, output, columnCount, moduleName) {
    if (row.length !== columnCount) {
      throw new TypeError(`Virtual table module "${moduleName}" yielded a row with an incorrect number of columns`);
    }
    const offset = output.length - columnCount;
    for (let i = 0; i < columnCount; ++i) {
      output[i + offset] = row[i];
    }
  }
  function extractRowObject(row, output, columnMap, moduleName) {
    let count = 0;
    for (const key of Object.keys(row)) {
      const index2 = columnMap.get(key);
      if (index2 === void 0) {
        throw new TypeError(`Virtual table module "${moduleName}" yielded a row with an undeclared column "${key}"`);
      }
      output[index2] = row[key];
      count += 1;
    }
    if (count !== columnMap.size) {
      throw new TypeError(`Virtual table module "${moduleName}" yielded a row with missing columns`);
    }
  }
  function inferParameters({ length }) {
    if (!Number.isInteger(length) || length < 0) {
      throw new TypeError("Expected function.length to be a positive integer");
    }
    const params = [];
    for (let i = 0; i < length; ++i) {
      params.push(`$${i + 1}`);
    }
    return params;
  }
  const { hasOwnProperty } = Object.prototype;
  const { apply } = Function.prototype;
  const GeneratorFunctionPrototype = Object.getPrototypeOf(function* () {
  });
  const identifier = (str) => `"${str.replace(/"/g, '""')}"`;
  const defer = (x) => () => x;
  return table;
}
var inspect;
var hasRequiredInspect;
function requireInspect() {
  if (hasRequiredInspect) return inspect;
  hasRequiredInspect = 1;
  const DatabaseInspection = function Database2() {
  };
  inspect = function inspect2(depth, opts) {
    return Object.assign(new DatabaseInspection(), this);
  };
  return inspect;
}
const fs = require$$0;
const path = require$$1;
const util = util$1;
const SqliteError = sqliteError;
let DEFAULT_ADDON;
function Database(filenameGiven, options) {
  if (new.target == null) {
    return new Database(filenameGiven, options);
  }
  let buffer;
  if (Buffer.isBuffer(filenameGiven)) {
    buffer = filenameGiven;
    filenameGiven = ":memory:";
  }
  if (filenameGiven == null) filenameGiven = "";
  if (options == null) options = {};
  if (typeof filenameGiven !== "string") throw new TypeError("Expected first argument to be a string");
  if (typeof options !== "object") throw new TypeError("Expected second argument to be an options object");
  if ("readOnly" in options) throw new TypeError('Misspelled option "readOnly" should be "readonly"');
  if ("memory" in options) throw new TypeError('Option "memory" was removed in v7.0.0 (use ":memory:" filename instead)');
  const filename = filenameGiven.trim();
  const anonymous = filename === "" || filename === ":memory:";
  const readonly = util.getBooleanOption(options, "readonly");
  const fileMustExist = util.getBooleanOption(options, "fileMustExist");
  const timeout = "timeout" in options ? options.timeout : 5e3;
  const verbose = "verbose" in options ? options.verbose : null;
  const nativeBinding = "nativeBinding" in options ? options.nativeBinding : null;
  if (readonly && anonymous && !buffer) throw new TypeError("In-memory/temporary databases cannot be readonly");
  if (!Number.isInteger(timeout) || timeout < 0) throw new TypeError('Expected the "timeout" option to be a positive integer');
  if (timeout > 2147483647) throw new RangeError('Option "timeout" cannot be greater than 2147483647');
  if (verbose != null && typeof verbose !== "function") throw new TypeError('Expected the "verbose" option to be a function');
  if (nativeBinding != null && typeof nativeBinding !== "string" && typeof nativeBinding !== "object") throw new TypeError('Expected the "nativeBinding" option to be a string or addon object');
  let addon;
  if (nativeBinding == null) {
    addon = DEFAULT_ADDON || (DEFAULT_ADDON = requireBindings()("better_sqlite3.node"));
  } else if (typeof nativeBinding === "string") {
    const requireFunc = typeof __non_webpack_require__ === "function" ? __non_webpack_require__ : commonjsRequire;
    addon = requireFunc(path.resolve(nativeBinding).replace(/(\.node)?$/, ".node"));
  } else {
    addon = nativeBinding;
  }
  if (!addon.isInitialized) {
    addon.setErrorConstructor(SqliteError);
    addon.isInitialized = true;
  }
  if (!anonymous && !fs.existsSync(path.dirname(filename))) {
    throw new TypeError("Cannot open database because the directory does not exist");
  }
  Object.defineProperties(this, {
    [util.cppdb]: { value: new addon.Database(filename, filenameGiven, anonymous, readonly, fileMustExist, timeout, verbose || null, buffer || null) },
    ...wrappers.getters
  });
}
const wrappers = requireWrappers();
Database.prototype.prepare = wrappers.prepare;
Database.prototype.transaction = requireTransaction();
Database.prototype.pragma = requirePragma();
Database.prototype.backup = requireBackup();
Database.prototype.serialize = requireSerialize();
Database.prototype.function = require_function();
Database.prototype.aggregate = requireAggregate();
Database.prototype.table = requireTable();
Database.prototype.loadExtension = wrappers.loadExtension;
Database.prototype.exec = wrappers.exec;
Database.prototype.close = wrappers.close;
Database.prototype.defaultSafeIntegers = wrappers.defaultSafeIntegers;
Database.prototype.unsafeMode = wrappers.unsafeMode;
Database.prototype[util.inspect] = requireInspect();
var database = Database;
lib.exports = database;
lib.exports.SqliteError = sqliteError;
var libExports = lib.exports;
const Client = /* @__PURE__ */ getDefaultExportFromCjs(libExports);
const entityKind = Symbol.for("drizzle:entityKind");
function is(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind)) {
    throw new Error(
      `Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`
    );
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind in cls && cls[entityKind] === type[entityKind]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}
_a = entityKind;
class ConsoleLogWriter {
  write(message) {
    console.log(message);
  }
}
__publicField(ConsoleLogWriter, _a, "ConsoleLogWriter");
_b = entityKind;
class DefaultLogger {
  constructor(config) {
    __publicField(this, "writer");
    this.writer = (config == null ? void 0 : config.writer) ?? new ConsoleLogWriter();
  }
  logQuery(query, params) {
    const stringifiedParams = params.map((p) => {
      try {
        return JSON.stringify(p);
      } catch {
        return String(p);
      }
    });
    const paramsStr = stringifiedParams.length ? ` -- params: [${stringifiedParams.join(", ")}]` : "";
    this.writer.write(`Query: ${query}${paramsStr}`);
  }
}
__publicField(DefaultLogger, _b, "DefaultLogger");
_c = entityKind;
class NoopLogger {
  logQuery() {
  }
}
__publicField(NoopLogger, _c, "NoopLogger");
const TableName = Symbol.for("drizzle:Name");
const Schema = Symbol.for("drizzle:Schema");
const Columns = Symbol.for("drizzle:Columns");
const ExtraConfigColumns = Symbol.for("drizzle:ExtraConfigColumns");
const OriginalName = Symbol.for("drizzle:OriginalName");
const BaseName = Symbol.for("drizzle:BaseName");
const IsAlias = Symbol.for("drizzle:IsAlias");
const ExtraConfigBuilder = Symbol.for("drizzle:ExtraConfigBuilder");
const IsDrizzleTable = Symbol.for("drizzle:IsDrizzleTable");
_m = entityKind, _l = TableName, _k = OriginalName, _j = Schema, _i = Columns, _h = ExtraConfigColumns, _g = BaseName, _f = IsAlias, _e = IsDrizzleTable, _d = ExtraConfigBuilder;
class Table {
  constructor(name, schema2, baseName) {
    /**
     * @internal
     * Can be changed if the table is aliased.
     */
    __publicField(this, _l);
    /**
     * @internal
     * Used to store the original name of the table, before any aliasing.
     */
    __publicField(this, _k);
    /** @internal */
    __publicField(this, _j);
    /** @internal */
    __publicField(this, _i);
    /** @internal */
    __publicField(this, _h);
    /**
     *  @internal
     * Used to store the table name before the transformation via the `tableCreator` functions.
     */
    __publicField(this, _g);
    /** @internal */
    __publicField(this, _f, false);
    /** @internal */
    __publicField(this, _e, true);
    /** @internal */
    __publicField(this, _d);
    this[TableName] = this[OriginalName] = name;
    this[Schema] = schema2;
    this[BaseName] = baseName;
  }
}
__publicField(Table, _m, "Table");
/** @internal */
__publicField(Table, "Symbol", {
  Name: TableName,
  Schema,
  OriginalName,
  Columns,
  ExtraConfigColumns,
  BaseName,
  IsAlias,
  ExtraConfigBuilder
});
function getTableName(table2) {
  return table2[TableName];
}
function getTableUniqueName(table2) {
  return `${table2[Schema] ?? "public"}.${table2[TableName]}`;
}
_n = entityKind;
class Column {
  constructor(table2, config) {
    __publicField(this, "name");
    __publicField(this, "keyAsName");
    __publicField(this, "primary");
    __publicField(this, "notNull");
    __publicField(this, "default");
    __publicField(this, "defaultFn");
    __publicField(this, "onUpdateFn");
    __publicField(this, "hasDefault");
    __publicField(this, "isUnique");
    __publicField(this, "uniqueName");
    __publicField(this, "uniqueType");
    __publicField(this, "dataType");
    __publicField(this, "columnType");
    __publicField(this, "enumValues");
    __publicField(this, "generated");
    __publicField(this, "generatedIdentity");
    __publicField(this, "config");
    this.table = table2;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  // ** @internal */
  shouldDisableInsert() {
    return this.config.generated !== void 0 && this.config.generated.type !== "byDefault";
  }
}
__publicField(Column, _n, "Column");
_o = entityKind;
class ColumnBuilder {
  constructor(name, dataType, columnType) {
    __publicField(this, "config");
    /**
     * Alias for {@link $defaultFn}.
     */
    __publicField(this, "$default", this.$defaultFn);
    /**
     * Alias for {@link $onUpdateFn}.
     */
    __publicField(this, "$onUpdate", this.$onUpdateFn);
    this.config = {
      name,
      keyAsName: name === "",
      notNull: false,
      default: void 0,
      hasDefault: false,
      primaryKey: false,
      isUnique: false,
      uniqueName: void 0,
      uniqueType: void 0,
      dataType,
      columnType,
      generated: void 0
    };
  }
  /**
   * Changes the data type of the column. Commonly used with `json` columns. Also, useful for branded types.
   *
   * @example
   * ```ts
   * const users = pgTable('users', {
   * 	id: integer('id').$type<UserId>().primaryKey(),
   * 	details: json('details').$type<UserDetails>().notNull(),
   * });
   * ```
   */
  $type() {
    return this;
  }
  /**
   * Adds a `not null` clause to the column definition.
   *
   * Affects the `select` model of the table - columns *without* `not null` will be nullable on select.
   */
  notNull() {
    this.config.notNull = true;
    return this;
  }
  /**
   * Adds a `default <value>` clause to the column definition.
   *
   * Affects the `insert` model of the table - columns *with* `default` are optional on insert.
   *
   * If you need to set a dynamic default value, use {@link $defaultFn} instead.
   */
  default(value) {
    this.config.default = value;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a dynamic default value to the column.
   * The function will be called when the row is inserted, and the returned value will be used as the column value.
   *
   * **Note:** This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`.
   */
  $defaultFn(fn) {
    this.config.defaultFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a dynamic update value to the column.
   * The function will be called when the row is updated, and the returned value will be used as the column value if none is provided.
   * If no `default` (or `$defaultFn`) value is provided, the function will be called when the row is inserted as well, and the returned value will be used as the column value.
   *
   * **Note:** This value does not affect the `drizzle-kit` behavior, it is only used at runtime in `drizzle-orm`.
   */
  $onUpdateFn(fn) {
    this.config.onUpdateFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  /**
   * Adds a `primary key` clause to the column definition. This implicitly makes the column `not null`.
   *
   * In SQLite, `integer primary key` implicitly makes the column auto-incrementing.
   */
  primaryKey() {
    this.config.primaryKey = true;
    this.config.notNull = true;
    return this;
  }
  /** @internal Sets the name of the column to the key within the table definition if a name was not given. */
  setName(name) {
    if (this.config.name !== "")
      return;
    this.config.name = name;
  }
}
__publicField(ColumnBuilder, _o, "ColumnBuilder");
const isPgEnumSym = Symbol.for("drizzle:isPgEnum");
function isPgEnum(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym in obj && obj[isPgEnumSym] === true;
}
_p = entityKind;
class Subquery {
  constructor(sql2, selection, alias, isWith = false) {
    this._ = {
      brand: "Subquery",
      sql: sql2,
      selectedFields: selection,
      alias,
      isWith
    };
  }
  // getSQL(): SQL<unknown> {
  // 	return new SQL([this]);
  // }
}
__publicField(Subquery, _p, "Subquery");
class WithSubquery extends (_r = Subquery, _q = entityKind, _r) {
}
__publicField(WithSubquery, _q, "WithSubquery");
const tracer = {
  startActiveSpan(name, fn) {
    {
      return fn();
    }
  }
};
const ViewBaseConfig = Symbol.for("drizzle:ViewBaseConfig");
function isSQLWrapper(value) {
  return value !== null && value !== void 0 && typeof value.getSQL === "function";
}
function mergeQueries(queries) {
  var _a2;
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if ((_a2 = query.typings) == null ? void 0 : _a2.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}
_s = entityKind;
class StringChunk {
  constructor(value) {
    __publicField(this, "value");
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL([this]);
  }
}
__publicField(StringChunk, _s, "StringChunk");
_t = entityKind;
const _SQL = class _SQL {
  constructor(queryChunks) {
    /** @internal */
    __publicField(this, "decoder", noopDecoder);
    __publicField(this, "shouldInlineParams", false);
    this.queryChunks = queryChunks;
  }
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span == null ? void 0 : span.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries(chunks.map((chunk) => {
      var _a2;
      if (is(chunk, StringChunk)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is(chunk, Name)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === void 0) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk(", "));
          }
        }
        result.push(new StringChunk(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is(chunk, _SQL)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        const tableName = chunk[Table.Symbol.Name];
        return {
          sql: schemaName === void 0 ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is(chunk, Column)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias] || schemaName === void 0 ? escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is(chunk, View)) {
        const schemaName = chunk[ViewBaseConfig].schema;
        const viewName = chunk[ViewBaseConfig].name;
        return {
          sql: schemaName === void 0 ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is(chunk, Param)) {
        if (is(chunk.value, Placeholder)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is(mappedValue, _SQL)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is(chunk, Placeholder)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is(chunk, _SQL.Aliased) && chunk.fieldAlias !== void 0) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is(chunk, Subquery)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk._.sql,
          new StringChunk(") "),
          new Name(chunk._.alias)
        ], config);
      }
      if (isPgEnum(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper(chunk)) {
        if ((_a2 = chunk.shouldOmitSQLParens) == null ? void 0 : _a2.call(chunk)) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk.getSQL(),
          new StringChunk(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === void 0) {
      return this;
    }
    return new _SQL.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  /**
   * This method is used to conditionally include a part of the query.
   *
   * @param condition - Condition to check
   * @returns itself if the condition is `true`, otherwise `undefined`
   */
  if(condition) {
    return condition ? this : void 0;
  }
};
__publicField(_SQL, _t, "SQL");
let SQL = _SQL;
_u = entityKind;
class Name {
  constructor(value) {
    __publicField(this, "brand");
    this.value = value;
  }
  getSQL() {
    return new SQL([this]);
  }
}
__publicField(Name, _u, "Name");
function isDriverValueEncoder(value) {
  return typeof value === "object" && value !== null && "mapToDriverValue" in value && typeof value.mapToDriverValue === "function";
}
const noopDecoder = {
  mapFromDriverValue: (value) => value
};
const noopEncoder = {
  mapToDriverValue: (value) => value
};
({
  ...noopDecoder,
  ...noopEncoder
});
_v = entityKind;
class Param {
  /**
   * @param value - Parameter value
   * @param encoder - Encoder to convert the value to a driver parameter
   */
  constructor(value, encoder = noopEncoder) {
    __publicField(this, "brand");
    this.value = value;
    this.encoder = encoder;
  }
  getSQL() {
    return new SQL([this]);
  }
}
__publicField(Param, _v, "Param");
function sql(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk(strings[paramIndex + 1]));
  }
  return new SQL(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL([new StringChunk(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== void 0) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param(value, encoder);
  }
  sql2.param = param2;
})(sql || (sql = {}));
((SQL2) => {
  var _a2;
  _a2 = entityKind;
  const _Aliased = class _Aliased {
    constructor(sql2, fieldAlias) {
      /** @internal */
      __publicField(this, "isSelectionField", false);
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    getSQL() {
      return this.sql;
    }
    /** @internal */
    clone() {
      return new _Aliased(this.sql, this.fieldAlias);
    }
  };
  __publicField(_Aliased, _a2, "SQL.Aliased");
  let Aliased = _Aliased;
  SQL2.Aliased = Aliased;
})(SQL || (SQL = {}));
_w = entityKind;
class Placeholder {
  constructor(name2) {
    this.name = name2;
  }
  getSQL() {
    return new SQL([this]);
  }
}
__publicField(Placeholder, _w, "Placeholder");
function fillPlaceholders(params, values) {
  return params.map((p) => {
    if (is(p, Placeholder)) {
      if (!(p.name in values)) {
        throw new Error(`No value for placeholder "${p.name}" was provided`);
      }
      return values[p.name];
    }
    if (is(p, Param) && is(p.value, Placeholder)) {
      if (!(p.value.name in values)) {
        throw new Error(`No value for placeholder "${p.value.name}" was provided`);
      }
      return p.encoder.mapToDriverValue(values[p.value.name]);
    }
    return p;
  });
}
_y = entityKind, _x = ViewBaseConfig;
class View {
  constructor({ name: name2, schema: schema2, selectedFields, query }) {
    /** @internal */
    __publicField(this, _x);
    this[ViewBaseConfig] = {
      name: name2,
      originalName: name2,
      schema: schema2,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL([this]);
  }
}
__publicField(View, _y, "View");
Column.prototype.getSQL = function() {
  return new SQL([this]);
};
Table.prototype.getSQL = function() {
  return new SQL([this]);
};
Subquery.prototype.getSQL = function() {
  return new SQL([this]);
};
function mapResultRow(columns, row, joinsNotNullableMap) {
  const nullifyMap = {};
  const result = columns.reduce(
    (result2, { path: path2, field }, columnIndex) => {
      let decoder;
      if (is(field, Column)) {
        decoder = field;
      } else if (is(field, SQL)) {
        decoder = field.decoder;
      } else {
        decoder = field.sql.decoder;
      }
      let node = result2;
      for (const [pathChunkIndex, pathChunk] of path2.entries()) {
        if (pathChunkIndex < path2.length - 1) {
          if (!(pathChunk in node)) {
            node[pathChunk] = {};
          }
          node = node[pathChunk];
        } else {
          const rawValue = row[columnIndex];
          const value = node[pathChunk] = rawValue === null ? null : decoder.mapFromDriverValue(rawValue);
          if (joinsNotNullableMap && is(field, Column) && path2.length === 2) {
            const objectName = path2[0];
            if (!(objectName in nullifyMap)) {
              nullifyMap[objectName] = value === null ? getTableName(field.table) : false;
            } else if (typeof nullifyMap[objectName] === "string" && nullifyMap[objectName] !== getTableName(field.table)) {
              nullifyMap[objectName] = false;
            }
          }
        }
      }
      return result2;
    },
    {}
  );
  if (joinsNotNullableMap && Object.keys(nullifyMap).length > 0) {
    for (const [objectName, tableName] of Object.entries(nullifyMap)) {
      if (typeof tableName === "string" && !joinsNotNullableMap[tableName]) {
        result[objectName] = null;
      }
    }
  }
  return result;
}
function orderSelectedFields(fields, pathPrefix) {
  return Object.entries(fields).reduce((result, [name, field]) => {
    if (typeof name !== "string") {
      return result;
    }
    const newPath = pathPrefix ? [...pathPrefix, name] : [name];
    if (is(field, Column) || is(field, SQL) || is(field, SQL.Aliased)) {
      result.push({ path: newPath, field });
    } else if (is(field, Table)) {
      result.push(...orderSelectedFields(field[Table.Symbol.Columns], newPath));
    } else {
      result.push(...orderSelectedFields(field, newPath));
    }
    return result;
  }, []);
}
function haveSameKeys(left, right) {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) {
    return false;
  }
  for (const [index2, key] of leftKeys.entries()) {
    if (key !== rightKeys[index2]) {
      return false;
    }
  }
  return true;
}
function mapUpdateSet(table2, values) {
  const entries = Object.entries(values).filter(([, value]) => value !== void 0).map(([key, value]) => {
    if (is(value, SQL) || is(value, Column)) {
      return [key, value];
    } else {
      return [key, new Param(value, table2[Table.Symbol.Columns][key])];
    }
  });
  if (entries.length === 0) {
    throw new Error("No values to set");
  }
  return Object.fromEntries(entries);
}
function applyMixins(baseClass, extendedClasses) {
  for (const extendedClass of extendedClasses) {
    for (const name of Object.getOwnPropertyNames(extendedClass.prototype)) {
      if (name === "constructor")
        continue;
      Object.defineProperty(
        baseClass.prototype,
        name,
        Object.getOwnPropertyDescriptor(extendedClass.prototype, name) || /* @__PURE__ */ Object.create(null)
      );
    }
  }
}
function getTableColumns(table2) {
  return table2[Table.Symbol.Columns];
}
function getTableLikeName(table2) {
  return is(table2, Subquery) ? table2._.alias : is(table2, View) ? table2[ViewBaseConfig].name : is(table2, SQL) ? void 0 : table2[Table.Symbol.IsAlias] ? table2[Table.Symbol.Name] : table2[Table.Symbol.BaseName];
}
function getColumnNameAndConfig(a, b) {
  return {
    name: typeof a === "string" && a.length > 0 ? a : "",
    config: typeof a === "object" ? a : b
  };
}
function isConfig(data) {
  if (typeof data !== "object" || data === null)
    return false;
  if (data.constructor.name !== "Object")
    return false;
  if ("logger" in data) {
    const type = typeof data["logger"];
    if (type !== "boolean" && (type !== "object" || typeof data["logger"]["logQuery"] !== "function") && type !== "undefined")
      return false;
    return true;
  }
  if ("schema" in data) {
    const type = typeof data["logger"];
    if (type !== "object" && type !== "undefined")
      return false;
    return true;
  }
  if ("casing" in data) {
    const type = typeof data["logger"];
    if (type !== "string" && type !== "undefined")
      return false;
    return true;
  }
  if ("mode" in data) {
    if (data["mode"] !== "default" || data["mode"] !== "planetscale" || data["mode"] !== void 0)
      return false;
    return true;
  }
  if ("connection" in data) {
    const type = typeof data["connection"];
    if (type !== "string" && type !== "object" && type !== "undefined")
      return false;
    return true;
  }
  if ("client" in data) {
    const type = typeof data["client"];
    if (type !== "object" && type !== "function" && type !== "undefined")
      return false;
    return true;
  }
  if (Object.keys(data).length === 0)
    return true;
  return false;
}
const InlineForeignKeys$1 = Symbol.for("drizzle:PgInlineForeignKeys");
const EnableRLS = Symbol.for("drizzle:EnableRLS");
class PgTable extends (_D = Table, _C = entityKind, _B = InlineForeignKeys$1, _A = EnableRLS, _z = Table.Symbol.ExtraConfigBuilder, _D) {
  constructor() {
    super(...arguments);
    /**@internal */
    __publicField(this, _B, []);
    /** @internal */
    __publicField(this, _A, false);
    /** @internal */
    __publicField(this, _z);
  }
}
__publicField(PgTable, _C, "PgTable");
/** @internal */
__publicField(PgTable, "Symbol", Object.assign({}, Table.Symbol, {
  InlineForeignKeys: InlineForeignKeys$1,
  EnableRLS
}));
_E = entityKind;
class PrimaryKeyBuilder {
  constructor(columns, name) {
    /** @internal */
    __publicField(this, "columns");
    /** @internal */
    __publicField(this, "name");
    this.columns = columns;
    this.name = name;
  }
  /** @internal */
  build(table2) {
    return new PrimaryKey(table2, this.columns, this.name);
  }
}
__publicField(PrimaryKeyBuilder, _E, "PgPrimaryKeyBuilder");
_F = entityKind;
class PrimaryKey {
  constructor(table2, columns, name) {
    __publicField(this, "columns");
    __publicField(this, "name");
    this.table = table2;
    this.columns = columns;
    this.name = name;
  }
  getName() {
    return this.name ?? `${this.table[PgTable.Symbol.Name]}_${this.columns.map((column) => column.name).join("_")}_pk`;
  }
}
__publicField(PrimaryKey, _F, "PgPrimaryKey");
function bindIfParam(value, column) {
  if (isDriverValueEncoder(column) && !isSQLWrapper(value) && !is(value, Param) && !is(value, Placeholder) && !is(value, Column) && !is(value, Table) && !is(value, View)) {
    return new Param(value, column);
  }
  return value;
}
const eq = (left, right) => {
  return sql`${left} = ${bindIfParam(right, left)}`;
};
const ne = (left, right) => {
  return sql`${left} <> ${bindIfParam(right, left)}`;
};
function and(...unfilteredConditions) {
  const conditions = unfilteredConditions.filter(
    (c) => c !== void 0
  );
  if (conditions.length === 0) {
    return void 0;
  }
  if (conditions.length === 1) {
    return new SQL(conditions);
  }
  return new SQL([
    new StringChunk("("),
    sql.join(conditions, new StringChunk(" and ")),
    new StringChunk(")")
  ]);
}
function or(...unfilteredConditions) {
  const conditions = unfilteredConditions.filter(
    (c) => c !== void 0
  );
  if (conditions.length === 0) {
    return void 0;
  }
  if (conditions.length === 1) {
    return new SQL(conditions);
  }
  return new SQL([
    new StringChunk("("),
    sql.join(conditions, new StringChunk(" or ")),
    new StringChunk(")")
  ]);
}
function not(condition) {
  return sql`not ${condition}`;
}
const gt = (left, right) => {
  return sql`${left} > ${bindIfParam(right, left)}`;
};
const gte = (left, right) => {
  return sql`${left} >= ${bindIfParam(right, left)}`;
};
const lt = (left, right) => {
  return sql`${left} < ${bindIfParam(right, left)}`;
};
const lte = (left, right) => {
  return sql`${left} <= ${bindIfParam(right, left)}`;
};
function inArray(column, values) {
  if (Array.isArray(values)) {
    if (values.length === 0) {
      return sql`false`;
    }
    return sql`${column} in ${values.map((v) => bindIfParam(v, column))}`;
  }
  return sql`${column} in ${bindIfParam(values, column)}`;
}
function notInArray(column, values) {
  if (Array.isArray(values)) {
    if (values.length === 0) {
      return sql`true`;
    }
    return sql`${column} not in ${values.map((v) => bindIfParam(v, column))}`;
  }
  return sql`${column} not in ${bindIfParam(values, column)}`;
}
function isNull(value) {
  return sql`${value} is null`;
}
function isNotNull(value) {
  return sql`${value} is not null`;
}
function exists(subquery) {
  return sql`exists ${subquery}`;
}
function notExists(subquery) {
  return sql`not exists ${subquery}`;
}
function between(column, min, max) {
  return sql`${column} between ${bindIfParam(min, column)} and ${bindIfParam(
    max,
    column
  )}`;
}
function notBetween(column, min, max) {
  return sql`${column} not between ${bindIfParam(
    min,
    column
  )} and ${bindIfParam(max, column)}`;
}
function like(column, value) {
  return sql`${column} like ${value}`;
}
function notLike(column, value) {
  return sql`${column} not like ${value}`;
}
function ilike(column, value) {
  return sql`${column} ilike ${value}`;
}
function notIlike(column, value) {
  return sql`${column} not ilike ${value}`;
}
function asc(column) {
  return sql`${column} asc`;
}
function desc(column) {
  return sql`${column} desc`;
}
_G = entityKind;
class Relation {
  constructor(sourceTable, referencedTable, relationName) {
    __publicField(this, "referencedTableName");
    __publicField(this, "fieldName");
    this.sourceTable = sourceTable;
    this.referencedTable = referencedTable;
    this.relationName = relationName;
    this.referencedTableName = referencedTable[Table.Symbol.Name];
  }
}
__publicField(Relation, _G, "Relation");
_H = entityKind;
class Relations {
  constructor(table2, config) {
    this.table = table2;
    this.config = config;
  }
}
__publicField(Relations, _H, "Relations");
const _One = class _One extends (_J = Relation, _I = entityKind, _J) {
  constructor(sourceTable, referencedTable, config, isNullable) {
    super(sourceTable, referencedTable, config == null ? void 0 : config.relationName);
    this.config = config;
    this.isNullable = isNullable;
  }
  withFieldName(fieldName) {
    const relation = new _One(
      this.sourceTable,
      this.referencedTable,
      this.config,
      this.isNullable
    );
    relation.fieldName = fieldName;
    return relation;
  }
};
__publicField(_One, _I, "One");
let One = _One;
const _Many = class _Many extends (_L = Relation, _K = entityKind, _L) {
  constructor(sourceTable, referencedTable, config) {
    super(sourceTable, referencedTable, config == null ? void 0 : config.relationName);
    this.config = config;
  }
  withFieldName(fieldName) {
    const relation = new _Many(
      this.sourceTable,
      this.referencedTable,
      this.config
    );
    relation.fieldName = fieldName;
    return relation;
  }
};
__publicField(_Many, _K, "Many");
let Many = _Many;
function getOperators() {
  return {
    and,
    between,
    eq,
    exists,
    gt,
    gte,
    ilike,
    inArray,
    isNull,
    isNotNull,
    like,
    lt,
    lte,
    ne,
    not,
    notBetween,
    notExists,
    notLike,
    notIlike,
    notInArray,
    or,
    sql
  };
}
function getOrderByOperators() {
  return {
    sql,
    asc,
    desc
  };
}
function extractTablesRelationalConfig(schema2, configHelpers) {
  var _a2;
  if (Object.keys(schema2).length === 1 && "default" in schema2 && !is(schema2["default"], Table)) {
    schema2 = schema2["default"];
  }
  const tableNamesMap = {};
  const relationsBuffer = {};
  const tablesConfig = {};
  for (const [key, value] of Object.entries(schema2)) {
    if (is(value, Table)) {
      const dbName = getTableUniqueName(value);
      const bufferedRelations = relationsBuffer[dbName];
      tableNamesMap[dbName] = key;
      tablesConfig[key] = {
        tsName: key,
        dbName: value[Table.Symbol.Name],
        schema: value[Table.Symbol.Schema],
        columns: value[Table.Symbol.Columns],
        relations: (bufferedRelations == null ? void 0 : bufferedRelations.relations) ?? {},
        primaryKey: (bufferedRelations == null ? void 0 : bufferedRelations.primaryKey) ?? []
      };
      for (const column of Object.values(
        value[Table.Symbol.Columns]
      )) {
        if (column.primary) {
          tablesConfig[key].primaryKey.push(column);
        }
      }
      const extraConfig = (_a2 = value[Table.Symbol.ExtraConfigBuilder]) == null ? void 0 : _a2.call(value, value[Table.Symbol.ExtraConfigColumns]);
      if (extraConfig) {
        for (const configEntry of Object.values(extraConfig)) {
          if (is(configEntry, PrimaryKeyBuilder)) {
            tablesConfig[key].primaryKey.push(...configEntry.columns);
          }
        }
      }
    } else if (is(value, Relations)) {
      const dbName = getTableUniqueName(value.table);
      const tableName = tableNamesMap[dbName];
      const relations2 = value.config(
        configHelpers(value.table)
      );
      let primaryKey;
      for (const [relationName, relation] of Object.entries(relations2)) {
        if (tableName) {
          const tableConfig = tablesConfig[tableName];
          tableConfig.relations[relationName] = relation;
        } else {
          if (!(dbName in relationsBuffer)) {
            relationsBuffer[dbName] = {
              relations: {},
              primaryKey
            };
          }
          relationsBuffer[dbName].relations[relationName] = relation;
        }
      }
    }
  }
  return { tables: tablesConfig, tableNamesMap };
}
function createOne(sourceTable) {
  return function one(table2, config) {
    return new One(
      sourceTable,
      table2,
      config,
      (config == null ? void 0 : config.fields.reduce((res, f) => res && f.notNull, true)) ?? false
    );
  };
}
function createMany(sourceTable) {
  return function many(referencedTable, config) {
    return new Many(sourceTable, referencedTable, config);
  };
}
function normalizeRelation(schema2, tableNamesMap, relation) {
  if (is(relation, One) && relation.config) {
    return {
      fields: relation.config.fields,
      references: relation.config.references
    };
  }
  const referencedTableTsName = tableNamesMap[getTableUniqueName(relation.referencedTable)];
  if (!referencedTableTsName) {
    throw new Error(
      `Table "${relation.referencedTable[Table.Symbol.Name]}" not found in schema`
    );
  }
  const referencedTableConfig = schema2[referencedTableTsName];
  if (!referencedTableConfig) {
    throw new Error(`Table "${referencedTableTsName}" not found in schema`);
  }
  const sourceTable = relation.sourceTable;
  const sourceTableTsName = tableNamesMap[getTableUniqueName(sourceTable)];
  if (!sourceTableTsName) {
    throw new Error(
      `Table "${sourceTable[Table.Symbol.Name]}" not found in schema`
    );
  }
  const reverseRelations = [];
  for (const referencedTableRelation of Object.values(
    referencedTableConfig.relations
  )) {
    if (relation.relationName && relation !== referencedTableRelation && referencedTableRelation.relationName === relation.relationName || !relation.relationName && referencedTableRelation.referencedTable === relation.sourceTable) {
      reverseRelations.push(referencedTableRelation);
    }
  }
  if (reverseRelations.length > 1) {
    throw relation.relationName ? new Error(
      `There are multiple relations with name "${relation.relationName}" in table "${referencedTableTsName}"`
    ) : new Error(
      `There are multiple relations between "${referencedTableTsName}" and "${relation.sourceTable[Table.Symbol.Name]}". Please specify relation name`
    );
  }
  if (reverseRelations[0] && is(reverseRelations[0], One) && reverseRelations[0].config) {
    return {
      fields: reverseRelations[0].config.references,
      references: reverseRelations[0].config.fields
    };
  }
  throw new Error(
    `There is not enough information to infer relation "${sourceTableTsName}.${relation.fieldName}"`
  );
}
function createTableRelationsHelpers(sourceTable) {
  return {
    one: createOne(sourceTable),
    many: createMany(sourceTable)
  };
}
function mapRelationalRow(tablesConfig, tableConfig, row, buildQueryResultSelection, mapColumnValue = (value) => value) {
  const result = {};
  for (const [
    selectionItemIndex,
    selectionItem
  ] of buildQueryResultSelection.entries()) {
    if (selectionItem.isJson) {
      const relation = tableConfig.relations[selectionItem.tsKey];
      const rawSubRows = row[selectionItemIndex];
      const subRows = typeof rawSubRows === "string" ? JSON.parse(rawSubRows) : rawSubRows;
      result[selectionItem.tsKey] = is(relation, One) ? subRows && mapRelationalRow(
        tablesConfig,
        tablesConfig[selectionItem.relationTableTsKey],
        subRows,
        selectionItem.selection,
        mapColumnValue
      ) : subRows.map(
        (subRow) => mapRelationalRow(
          tablesConfig,
          tablesConfig[selectionItem.relationTableTsKey],
          subRow,
          selectionItem.selection,
          mapColumnValue
        )
      );
    } else {
      const value = mapColumnValue(row[selectionItemIndex]);
      const field = selectionItem.field;
      let decoder;
      if (is(field, Column)) {
        decoder = field;
      } else if (is(field, SQL)) {
        decoder = field.decoder;
      } else {
        decoder = field.sql.decoder;
      }
      result[selectionItem.tsKey] = value === null ? null : decoder.mapFromDriverValue(value);
    }
  }
  return result;
}
_M = entityKind;
class ColumnAliasProxyHandler {
  constructor(table2) {
    this.table = table2;
  }
  get(columnObj, prop) {
    if (prop === "table") {
      return this.table;
    }
    return columnObj[prop];
  }
}
__publicField(ColumnAliasProxyHandler, _M, "ColumnAliasProxyHandler");
_N = entityKind;
class TableAliasProxyHandler {
  constructor(alias, replaceOriginalName) {
    this.alias = alias;
    this.replaceOriginalName = replaceOriginalName;
  }
  get(target, prop) {
    if (prop === Table.Symbol.IsAlias) {
      return true;
    }
    if (prop === Table.Symbol.Name) {
      return this.alias;
    }
    if (this.replaceOriginalName && prop === Table.Symbol.OriginalName) {
      return this.alias;
    }
    if (prop === ViewBaseConfig) {
      return {
        ...target[ViewBaseConfig],
        name: this.alias,
        isAlias: true
      };
    }
    if (prop === Table.Symbol.Columns) {
      const columns = target[Table.Symbol.Columns];
      if (!columns) {
        return columns;
      }
      const proxiedColumns = {};
      Object.keys(columns).map((key) => {
        proxiedColumns[key] = new Proxy(
          columns[key],
          new ColumnAliasProxyHandler(new Proxy(target, this))
        );
      });
      return proxiedColumns;
    }
    const value = target[prop];
    if (is(value, Column)) {
      return new Proxy(value, new ColumnAliasProxyHandler(new Proxy(target, this)));
    }
    return value;
  }
}
__publicField(TableAliasProxyHandler, _N, "TableAliasProxyHandler");
function aliasedTable(table2, tableAlias) {
  return new Proxy(table2, new TableAliasProxyHandler(tableAlias, false));
}
function aliasedTableColumn(column, tableAlias) {
  return new Proxy(
    column,
    new ColumnAliasProxyHandler(new Proxy(column.table, new TableAliasProxyHandler(tableAlias, false)))
  );
}
function mapColumnsInAliasedSQLToAlias(query, alias) {
  return new SQL.Aliased(mapColumnsInSQLToAlias(query.sql, alias), query.fieldAlias);
}
function mapColumnsInSQLToAlias(query, alias) {
  return sql.join(query.queryChunks.map((c) => {
    if (is(c, Column)) {
      return aliasedTableColumn(c, alias);
    }
    if (is(c, SQL)) {
      return mapColumnsInSQLToAlias(c, alias);
    }
    if (is(c, SQL.Aliased)) {
      return mapColumnsInAliasedSQLToAlias(c, alias);
    }
    return c;
  }));
}
_O = entityKind;
const _SelectionProxyHandler = class _SelectionProxyHandler {
  constructor(config) {
    __publicField(this, "config");
    this.config = { ...config };
  }
  get(subquery, prop) {
    if (prop === "_") {
      return {
        ...subquery["_"],
        selectedFields: new Proxy(
          subquery._.selectedFields,
          this
        )
      };
    }
    if (prop === ViewBaseConfig) {
      return {
        ...subquery[ViewBaseConfig],
        selectedFields: new Proxy(
          subquery[ViewBaseConfig].selectedFields,
          this
        )
      };
    }
    if (typeof prop === "symbol") {
      return subquery[prop];
    }
    const columns = is(subquery, Subquery) ? subquery._.selectedFields : is(subquery, View) ? subquery[ViewBaseConfig].selectedFields : subquery;
    const value = columns[prop];
    if (is(value, SQL.Aliased)) {
      if (this.config.sqlAliasedBehavior === "sql" && !value.isSelectionField) {
        return value.sql;
      }
      const newValue = value.clone();
      newValue.isSelectionField = true;
      return newValue;
    }
    if (is(value, SQL)) {
      if (this.config.sqlBehavior === "sql") {
        return value;
      }
      throw new Error(
        `You tried to reference "${prop}" field from a subquery, which is a raw SQL field, but it doesn't have an alias declared. Please add an alias to the field using ".as('alias')" method.`
      );
    }
    if (is(value, Column)) {
      if (this.config.alias) {
        return new Proxy(
          value,
          new ColumnAliasProxyHandler(
            new Proxy(
              value.table,
              new TableAliasProxyHandler(this.config.alias, this.config.replaceOriginalName ?? false)
            )
          )
        );
      }
      return value;
    }
    if (typeof value !== "object" || value === null) {
      return value;
    }
    return new Proxy(value, new _SelectionProxyHandler(this.config));
  }
};
__publicField(_SelectionProxyHandler, _O, "SelectionProxyHandler");
let SelectionProxyHandler = _SelectionProxyHandler;
_Q = entityKind, _P = Symbol.toStringTag;
class QueryPromise {
  constructor() {
    __publicField(this, _P, "QueryPromise");
  }
  catch(onRejected) {
    return this.then(void 0, onRejected);
  }
  finally(onFinally) {
    return this.then(
      (value) => {
        onFinally == null ? void 0 : onFinally();
        return value;
      },
      (reason) => {
        onFinally == null ? void 0 : onFinally();
        throw reason;
      }
    );
  }
  then(onFulfilled, onRejected) {
    return this.execute().then(onFulfilled, onRejected);
  }
}
__publicField(QueryPromise, _Q, "QueryPromise");
_R = entityKind;
class ForeignKeyBuilder {
  constructor(config, actions) {
    /** @internal */
    __publicField(this, "reference");
    /** @internal */
    __publicField(this, "_onUpdate");
    /** @internal */
    __publicField(this, "_onDelete");
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action;
    return this;
  }
  /** @internal */
  build(table2) {
    return new ForeignKey(table2, this);
  }
}
__publicField(ForeignKeyBuilder, _R, "SQLiteForeignKeyBuilder");
_S = entityKind;
class ForeignKey {
  constructor(table2, builder) {
    __publicField(this, "reference");
    __publicField(this, "onUpdate");
    __publicField(this, "onDelete");
    this.table = table2;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName],
      ...columnNames,
      foreignColumns[0].table[TableName],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
}
__publicField(ForeignKey, _S, "SQLiteForeignKey");
function uniqueKeyName(table2, columns) {
  return `${table2[TableName]}_${columns.join("_")}_unique`;
}
class SQLiteColumnBuilder extends (_U = ColumnBuilder, _T = entityKind, _U) {
  constructor() {
    super(...arguments);
    __publicField(this, "foreignKeyConfigs", []);
  }
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    return this;
  }
  generatedAlwaysAs(as, config) {
    this.config.generated = {
      as,
      type: "always",
      mode: (config == null ? void 0 : config.mode) ?? "virtual"
    };
    return this;
  }
  /** @internal */
  buildForeignKeys(column, table2) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return ((ref2, actions2) => {
        const builder = new ForeignKeyBuilder(() => {
          const foreignColumn = ref2();
          return { columns: [column], foreignColumns: [foreignColumn] };
        });
        if (actions2.onUpdate) {
          builder.onUpdate(actions2.onUpdate);
        }
        if (actions2.onDelete) {
          builder.onDelete(actions2.onDelete);
        }
        return builder.build(table2);
      })(ref, actions);
    });
  }
}
__publicField(SQLiteColumnBuilder, _T, "SQLiteColumnBuilder");
class SQLiteColumn extends (_W = Column, _V = entityKind, _W) {
  constructor(table2, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName(table2, [config.name]);
    }
    super(table2, config);
    this.table = table2;
  }
}
__publicField(SQLiteColumn, _V, "SQLiteColumn");
class SQLiteBigIntBuilder extends (_Y = SQLiteColumnBuilder, _X = entityKind, _Y) {
  constructor(name) {
    super(name, "bigint", "SQLiteBigInt");
  }
  /** @internal */
  build(table2) {
    return new SQLiteBigInt(table2, this.config);
  }
}
__publicField(SQLiteBigIntBuilder, _X, "SQLiteBigIntBuilder");
class SQLiteBigInt extends (__ = SQLiteColumn, _Z = entityKind, __) {
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    return BigInt(Buffer.isBuffer(value) ? value.toString() : String.fromCodePoint(...value));
  }
  mapToDriverValue(value) {
    return Buffer.from(value.toString());
  }
}
__publicField(SQLiteBigInt, _Z, "SQLiteBigInt");
class SQLiteBlobJsonBuilder extends (_aa = SQLiteColumnBuilder, _$ = entityKind, _aa) {
  constructor(name) {
    super(name, "json", "SQLiteBlobJson");
  }
  /** @internal */
  build(table2) {
    return new SQLiteBlobJson(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteBlobJsonBuilder, _$, "SQLiteBlobJsonBuilder");
class SQLiteBlobJson extends (_ca = SQLiteColumn, _ba = entityKind, _ca) {
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    return JSON.parse(Buffer.isBuffer(value) ? value.toString() : String.fromCodePoint(...value));
  }
  mapToDriverValue(value) {
    return Buffer.from(JSON.stringify(value));
  }
}
__publicField(SQLiteBlobJson, _ba, "SQLiteBlobJson");
class SQLiteBlobBufferBuilder extends (_ea = SQLiteColumnBuilder, _da = entityKind, _ea) {
  constructor(name) {
    super(name, "buffer", "SQLiteBlobBuffer");
  }
  /** @internal */
  build(table2) {
    return new SQLiteBlobBuffer(table2, this.config);
  }
}
__publicField(SQLiteBlobBufferBuilder, _da, "SQLiteBlobBufferBuilder");
class SQLiteBlobBuffer extends (_ga = SQLiteColumn, _fa = entityKind, _ga) {
  getSQLType() {
    return "blob";
  }
}
__publicField(SQLiteBlobBuffer, _fa, "SQLiteBlobBuffer");
function blob(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if ((config == null ? void 0 : config.mode) === "json") {
    return new SQLiteBlobJsonBuilder(name);
  }
  if ((config == null ? void 0 : config.mode) === "bigint") {
    return new SQLiteBigIntBuilder(name);
  }
  return new SQLiteBlobBufferBuilder(name);
}
class SQLiteCustomColumnBuilder extends (_ia = SQLiteColumnBuilder, _ha = entityKind, _ia) {
  constructor(name, fieldConfig, customTypeParams) {
    super(name, "custom", "SQLiteCustomColumn");
    this.config.fieldConfig = fieldConfig;
    this.config.customTypeParams = customTypeParams;
  }
  /** @internal */
  build(table2) {
    return new SQLiteCustomColumn(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteCustomColumnBuilder, _ha, "SQLiteCustomColumnBuilder");
class SQLiteCustomColumn extends (_ka = SQLiteColumn, _ja = entityKind, _ka) {
  constructor(table2, config) {
    super(table2, config);
    __publicField(this, "sqlName");
    __publicField(this, "mapTo");
    __publicField(this, "mapFrom");
    this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
    this.mapTo = config.customTypeParams.toDriver;
    this.mapFrom = config.customTypeParams.fromDriver;
  }
  getSQLType() {
    return this.sqlName;
  }
  mapFromDriverValue(value) {
    return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
  }
  mapToDriverValue(value) {
    return typeof this.mapTo === "function" ? this.mapTo(value) : value;
  }
}
__publicField(SQLiteCustomColumn, _ja, "SQLiteCustomColumn");
function customType(customTypeParams) {
  return (a, b) => {
    const { name, config } = getColumnNameAndConfig(a, b);
    return new SQLiteCustomColumnBuilder(
      name,
      config,
      customTypeParams
    );
  };
}
class SQLiteBaseIntegerBuilder extends (_ma = SQLiteColumnBuilder, _la = entityKind, _ma) {
  constructor(name, dataType, columnType) {
    super(name, dataType, columnType);
    this.config.autoIncrement = false;
  }
  primaryKey(config) {
    if (config == null ? void 0 : config.autoIncrement) {
      this.config.autoIncrement = true;
    }
    this.config.hasDefault = true;
    return super.primaryKey();
  }
}
__publicField(SQLiteBaseIntegerBuilder, _la, "SQLiteBaseIntegerBuilder");
class SQLiteBaseInteger extends (_oa = SQLiteColumn, _na = entityKind, _oa) {
  constructor() {
    super(...arguments);
    __publicField(this, "autoIncrement", this.config.autoIncrement);
  }
  getSQLType() {
    return "integer";
  }
}
__publicField(SQLiteBaseInteger, _na, "SQLiteBaseInteger");
class SQLiteIntegerBuilder extends (_qa = SQLiteBaseIntegerBuilder, _pa = entityKind, _qa) {
  constructor(name) {
    super(name, "number", "SQLiteInteger");
  }
  build(table2) {
    return new SQLiteInteger(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteIntegerBuilder, _pa, "SQLiteIntegerBuilder");
class SQLiteInteger extends (_sa = SQLiteBaseInteger, _ra = entityKind, _sa) {
}
__publicField(SQLiteInteger, _ra, "SQLiteInteger");
class SQLiteTimestampBuilder extends (_ua = SQLiteBaseIntegerBuilder, _ta = entityKind, _ua) {
  constructor(name, mode) {
    super(name, "date", "SQLiteTimestamp");
    this.config.mode = mode;
  }
  /**
   * @deprecated Use `default()` with your own expression instead.
   *
   * Adds `DEFAULT (cast((julianday('now') - 2440587.5)*86400000 as integer))` to the column, which is the current epoch timestamp in milliseconds.
   */
  defaultNow() {
    return this.default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`);
  }
  build(table2) {
    return new SQLiteTimestamp(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteTimestampBuilder, _ta, "SQLiteTimestampBuilder");
class SQLiteTimestamp extends (_wa = SQLiteBaseInteger, _va = entityKind, _wa) {
  constructor() {
    super(...arguments);
    __publicField(this, "mode", this.config.mode);
  }
  mapFromDriverValue(value) {
    if (this.config.mode === "timestamp") {
      return new Date(value * 1e3);
    }
    return new Date(value);
  }
  mapToDriverValue(value) {
    const unix = value.getTime();
    if (this.config.mode === "timestamp") {
      return Math.floor(unix / 1e3);
    }
    return unix;
  }
}
__publicField(SQLiteTimestamp, _va, "SQLiteTimestamp");
class SQLiteBooleanBuilder extends (_ya = SQLiteBaseIntegerBuilder, _xa = entityKind, _ya) {
  constructor(name, mode) {
    super(name, "boolean", "SQLiteBoolean");
    this.config.mode = mode;
  }
  build(table2) {
    return new SQLiteBoolean(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteBooleanBuilder, _xa, "SQLiteBooleanBuilder");
class SQLiteBoolean extends (_Aa = SQLiteBaseInteger, _za = entityKind, _Aa) {
  constructor() {
    super(...arguments);
    __publicField(this, "mode", this.config.mode);
  }
  mapFromDriverValue(value) {
    return Number(value) === 1;
  }
  mapToDriverValue(value) {
    return value ? 1 : 0;
  }
}
__publicField(SQLiteBoolean, _za, "SQLiteBoolean");
function integer(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if ((config == null ? void 0 : config.mode) === "timestamp" || (config == null ? void 0 : config.mode) === "timestamp_ms") {
    return new SQLiteTimestampBuilder(name, config.mode);
  }
  if ((config == null ? void 0 : config.mode) === "boolean") {
    return new SQLiteBooleanBuilder(name, config.mode);
  }
  return new SQLiteIntegerBuilder(name);
}
class SQLiteNumericBuilder extends (_Ca = SQLiteColumnBuilder, _Ba = entityKind, _Ca) {
  constructor(name) {
    super(name, "string", "SQLiteNumeric");
  }
  /** @internal */
  build(table2) {
    return new SQLiteNumeric(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteNumericBuilder, _Ba, "SQLiteNumericBuilder");
class SQLiteNumeric extends (_Ea = SQLiteColumn, _Da = entityKind, _Ea) {
  getSQLType() {
    return "numeric";
  }
}
__publicField(SQLiteNumeric, _Da, "SQLiteNumeric");
function numeric(name) {
  return new SQLiteNumericBuilder(name ?? "");
}
class SQLiteRealBuilder extends (_Ga = SQLiteColumnBuilder, _Fa = entityKind, _Ga) {
  constructor(name) {
    super(name, "number", "SQLiteReal");
  }
  /** @internal */
  build(table2) {
    return new SQLiteReal(table2, this.config);
  }
}
__publicField(SQLiteRealBuilder, _Fa, "SQLiteRealBuilder");
class SQLiteReal extends (_Ia = SQLiteColumn, _Ha = entityKind, _Ia) {
  getSQLType() {
    return "real";
  }
}
__publicField(SQLiteReal, _Ha, "SQLiteReal");
function real(name) {
  return new SQLiteRealBuilder(name ?? "");
}
class SQLiteTextBuilder extends (_Ka = SQLiteColumnBuilder, _Ja = entityKind, _Ka) {
  constructor(name, config) {
    super(name, "string", "SQLiteText");
    this.config.enumValues = config.enum;
    this.config.length = config.length;
  }
  /** @internal */
  build(table2) {
    return new SQLiteText(table2, this.config);
  }
}
__publicField(SQLiteTextBuilder, _Ja, "SQLiteTextBuilder");
class SQLiteText extends (_Ma = SQLiteColumn, _La = entityKind, _Ma) {
  constructor(table2, config) {
    super(table2, config);
    __publicField(this, "enumValues", this.config.enumValues);
    __publicField(this, "length", this.config.length);
  }
  getSQLType() {
    return `text${this.config.length ? `(${this.config.length})` : ""}`;
  }
}
__publicField(SQLiteText, _La, "SQLiteText");
class SQLiteTextJsonBuilder extends (_Oa = SQLiteColumnBuilder, _Na = entityKind, _Oa) {
  constructor(name) {
    super(name, "json", "SQLiteTextJson");
  }
  /** @internal */
  build(table2) {
    return new SQLiteTextJson(
      table2,
      this.config
    );
  }
}
__publicField(SQLiteTextJsonBuilder, _Na, "SQLiteTextJsonBuilder");
class SQLiteTextJson extends (_Qa = SQLiteColumn, _Pa = entityKind, _Qa) {
  getSQLType() {
    return "text";
  }
  mapFromDriverValue(value) {
    return JSON.parse(value);
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
}
__publicField(SQLiteTextJson, _Pa, "SQLiteTextJson");
function text(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "json") {
    return new SQLiteTextJsonBuilder(name);
  }
  return new SQLiteTextBuilder(name, config);
}
function getSQLiteColumnBuilders() {
  return {
    blob,
    customType,
    integer,
    numeric,
    real,
    text
  };
}
const InlineForeignKeys = Symbol.for("drizzle:SQLiteInlineForeignKeys");
class SQLiteTable extends (_Va = Table, _Ua = entityKind, _Ta = Table.Symbol.Columns, _Sa = InlineForeignKeys, _Ra = Table.Symbol.ExtraConfigBuilder, _Va) {
  constructor() {
    super(...arguments);
    /** @internal */
    __publicField(this, _Ta);
    /** @internal */
    __publicField(this, _Sa, []);
    /** @internal */
    __publicField(this, _Ra);
  }
}
__publicField(SQLiteTable, _Ua, "SQLiteTable");
/** @internal */
__publicField(SQLiteTable, "Symbol", Object.assign({}, Table.Symbol, {
  InlineForeignKeys
}));
function sqliteTableBase(name, columns, extraConfig, schema2, baseName = name) {
  const rawTable = new SQLiteTable(name, schema2, baseName);
  const parsedColumns = typeof columns === "function" ? columns(getSQLiteColumnBuilders()) : columns;
  const builtColumns = Object.fromEntries(
    Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
      const colBuilder = colBuilderBase;
      colBuilder.setName(name2);
      const column = colBuilder.build(rawTable);
      rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
      return [name2, column];
    })
  );
  const table2 = Object.assign(rawTable, builtColumns);
  table2[Table.Symbol.Columns] = builtColumns;
  table2[Table.Symbol.ExtraConfigColumns] = builtColumns;
  return table2;
}
const sqliteTable = (name, columns, extraConfig) => {
  return sqliteTableBase(name, columns);
};
class SQLiteDeleteBase extends (_Xa = QueryPromise, _Wa = entityKind, _Xa) {
  constructor(table2, session2, dialect, withList) {
    super();
    /** @internal */
    __publicField(this, "config");
    __publicField(this, "run", (placeholderValues) => {
      return this._prepare().run(placeholderValues);
    });
    __publicField(this, "all", (placeholderValues) => {
      return this._prepare().all(placeholderValues);
    });
    __publicField(this, "get", (placeholderValues) => {
      return this._prepare().get(placeholderValues);
    });
    __publicField(this, "values", (placeholderValues) => {
      return this._prepare().values(placeholderValues);
    });
    this.table = table2;
    this.session = session2;
    this.dialect = dialect;
    this.config = { table: table2, withList };
  }
  /**
   * Adds a `where` clause to the query.
   *
   * Calling this method will delete only those rows that fulfill a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/delete}
   *
   * @param where the `where` clause.
   *
   * @example
   * You can use conditional operators and `sql function` to filter the rows to be deleted.
   *
   * ```ts
   * // Delete all cars with green color
   * db.delete(cars).where(eq(cars.color, 'green'));
   * // or
   * db.delete(cars).where(sql`${cars.color} = 'green'`)
   * ```
   *
   * You can logically combine conditional operators with `and()` and `or()` operators:
   *
   * ```ts
   * // Delete all BMW cars with a green color
   * db.delete(cars).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
   *
   * // Delete all cars with the green or blue color
   * db.delete(cars).where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
   * ```
   */
  where(where) {
    this.config.where = where;
    return this;
  }
  orderBy(...columns) {
    if (typeof columns[0] === "function") {
      const orderBy = columns[0](
        new Proxy(
          this.config.table[Table.Symbol.Columns],
          new SelectionProxyHandler({ sqlAliasedBehavior: "alias", sqlBehavior: "sql" })
        )
      );
      const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];
      this.config.orderBy = orderByArray;
    } else {
      const orderByArray = columns;
      this.config.orderBy = orderByArray;
    }
    return this;
  }
  limit(limit) {
    this.config.limit = limit;
    return this;
  }
  returning(fields = this.table[SQLiteTable.Symbol.Columns]) {
    this.config.returning = orderSelectedFields(fields);
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildDeleteQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(isOneTimeQuery = true) {
    return this.session[isOneTimeQuery ? "prepareOneTimeQuery" : "prepareQuery"](
      this.dialect.sqlToQuery(this.getSQL()),
      this.config.returning,
      this.config.returning ? "all" : "run",
      true
    );
  }
  prepare() {
    return this._prepare(false);
  }
  async execute(placeholderValues) {
    return this._prepare().execute(placeholderValues);
  }
  $dynamic() {
    return this;
  }
}
__publicField(SQLiteDeleteBase, _Wa, "SQLiteDelete");
function toSnakeCase(input) {
  const words = input.replace(/['\u2019]/g, "").match(/[\da-z]+|[A-Z]+(?![a-z])|[A-Z][\da-z]+/g) ?? [];
  return words.map((word) => word.toLowerCase()).join("_");
}
function toCamelCase(input) {
  const words = input.replace(/['\u2019]/g, "").match(/[\da-z]+|[A-Z]+(?![a-z])|[A-Z][\da-z]+/g) ?? [];
  return words.reduce((acc, word, i) => {
    const formattedWord = i === 0 ? word.toLowerCase() : `${word[0].toUpperCase()}${word.slice(1)}`;
    return acc + formattedWord;
  }, "");
}
function noopCase(input) {
  return input;
}
_Ya = entityKind;
class CasingCache {
  constructor(casing) {
    /** @internal */
    __publicField(this, "cache", {});
    __publicField(this, "cachedTables", {});
    __publicField(this, "convert");
    this.convert = casing === "snake_case" ? toSnakeCase : casing === "camelCase" ? toCamelCase : noopCase;
  }
  getColumnCasing(column) {
    if (!column.keyAsName)
      return column.name;
    const schema2 = column.table[Table.Symbol.Schema] ?? "public";
    const tableName = column.table[Table.Symbol.OriginalName];
    const key = `${schema2}.${tableName}.${column.name}`;
    if (!this.cache[key]) {
      this.cacheTable(column.table);
    }
    return this.cache[key];
  }
  cacheTable(table2) {
    const schema2 = table2[Table.Symbol.Schema] ?? "public";
    const tableName = table2[Table.Symbol.OriginalName];
    const tableKey = `${schema2}.${tableName}`;
    if (!this.cachedTables[tableKey]) {
      for (const column of Object.values(table2[Table.Symbol.Columns])) {
        const columnKey = `${tableKey}.${column.name}`;
        this.cache[columnKey] = this.convert(column.name);
      }
      this.cachedTables[tableKey] = true;
    }
  }
  clearCache() {
    this.cache = {};
    this.cachedTables = {};
  }
}
__publicField(CasingCache, _Ya, "CasingCache");
class DrizzleError extends (__a = Error, _Za = entityKind, __a) {
  constructor({ message, cause }) {
    super(message);
    this.name = "DrizzleError";
    this.cause = cause;
  }
}
__publicField(DrizzleError, _Za, "DrizzleError");
class TransactionRollbackError extends (_ab = DrizzleError, _$a = entityKind, _ab) {
  constructor() {
    super({ message: "Rollback" });
  }
}
__publicField(TransactionRollbackError, _$a, "TransactionRollbackError");
class SQLiteViewBase extends (_cb = View, _bb = entityKind, _cb) {
}
__publicField(SQLiteViewBase, _bb, "SQLiteViewBase");
_db = entityKind;
class SQLiteDialect {
  constructor(config) {
    /** @internal */
    __publicField(this, "casing");
    this.casing = new CasingCache(config == null ? void 0 : config.casing);
  }
  escapeName(name) {
    return `"${name}"`;
  }
  escapeParam(_num) {
    return "?";
  }
  escapeString(str) {
    return `'${str.replace(/'/g, "''")}'`;
  }
  buildWithCTE(queries) {
    if (!(queries == null ? void 0 : queries.length))
      return void 0;
    const withSqlChunks = [sql`with `];
    for (const [i, w] of queries.entries()) {
      withSqlChunks.push(sql`${sql.identifier(w._.alias)} as (${w._.sql})`);
      if (i < queries.length - 1) {
        withSqlChunks.push(sql`, `);
      }
    }
    withSqlChunks.push(sql` `);
    return sql.join(withSqlChunks);
  }
  buildDeleteQuery({ table: table2, where, returning, withList, limit, orderBy }) {
    const withSql = this.buildWithCTE(withList);
    const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
    const whereSql = where ? sql` where ${where}` : void 0;
    const orderBySql = this.buildOrderBy(orderBy);
    const limitSql = this.buildLimit(limit);
    return sql`${withSql}delete from ${table2}${whereSql}${returningSql}${orderBySql}${limitSql}`;
  }
  buildUpdateSet(table2, set) {
    const tableColumns = table2[Table.Symbol.Columns];
    const columnNames = Object.keys(tableColumns).filter(
      (colName) => {
        var _a2;
        return set[colName] !== void 0 || ((_a2 = tableColumns[colName]) == null ? void 0 : _a2.onUpdateFn) !== void 0;
      }
    );
    const setSize = columnNames.length;
    return sql.join(columnNames.flatMap((colName, i) => {
      const col = tableColumns[colName];
      const value = set[colName] ?? sql.param(col.onUpdateFn(), col);
      const res = sql`${sql.identifier(this.casing.getColumnCasing(col))} = ${value}`;
      if (i < setSize - 1) {
        return [res, sql.raw(", ")];
      }
      return [res];
    }));
  }
  buildUpdateQuery({ table: table2, set, where, returning, withList, joins, from, limit, orderBy }) {
    const withSql = this.buildWithCTE(withList);
    const setSql = this.buildUpdateSet(table2, set);
    const fromSql = from && sql.join([sql.raw(" from "), this.buildFromTable(from)]);
    const joinsSql = this.buildJoins(joins);
    const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
    const whereSql = where ? sql` where ${where}` : void 0;
    const orderBySql = this.buildOrderBy(orderBy);
    const limitSql = this.buildLimit(limit);
    return sql`${withSql}update ${table2} set ${setSql}${fromSql}${joinsSql}${whereSql}${returningSql}${orderBySql}${limitSql}`;
  }
  /**
   * Builds selection SQL with provided fields/expressions
   *
   * Examples:
   *
   * `select <selection> from`
   *
   * `insert ... returning <selection>`
   *
   * If `isSingleTable` is true, then columns won't be prefixed with table name
   */
  buildSelection(fields, { isSingleTable = false } = {}) {
    const columnsLen = fields.length;
    const chunks = fields.flatMap(({ field }, i) => {
      const chunk = [];
      if (is(field, SQL.Aliased) && field.isSelectionField) {
        chunk.push(sql.identifier(field.fieldAlias));
      } else if (is(field, SQL.Aliased) || is(field, SQL)) {
        const query = is(field, SQL.Aliased) ? field.sql : field;
        if (isSingleTable) {
          chunk.push(
            new SQL(
              query.queryChunks.map((c) => {
                if (is(c, Column)) {
                  return sql.identifier(this.casing.getColumnCasing(c));
                }
                return c;
              })
            )
          );
        } else {
          chunk.push(query);
        }
        if (is(field, SQL.Aliased)) {
          chunk.push(sql` as ${sql.identifier(field.fieldAlias)}`);
        }
      } else if (is(field, Column)) {
        const tableName = field.table[Table.Symbol.Name];
        if (isSingleTable) {
          chunk.push(sql.identifier(this.casing.getColumnCasing(field)));
        } else {
          chunk.push(sql`${sql.identifier(tableName)}.${sql.identifier(this.casing.getColumnCasing(field))}`);
        }
      }
      if (i < columnsLen - 1) {
        chunk.push(sql`, `);
      }
      return chunk;
    });
    return sql.join(chunks);
  }
  buildJoins(joins) {
    if (!joins || joins.length === 0) {
      return void 0;
    }
    const joinsArray = [];
    if (joins) {
      for (const [index2, joinMeta] of joins.entries()) {
        if (index2 === 0) {
          joinsArray.push(sql` `);
        }
        const table2 = joinMeta.table;
        if (is(table2, SQLiteTable)) {
          const tableName = table2[SQLiteTable.Symbol.Name];
          const tableSchema = table2[SQLiteTable.Symbol.Schema];
          const origTableName = table2[SQLiteTable.Symbol.OriginalName];
          const alias = tableName === origTableName ? void 0 : joinMeta.alias;
          joinsArray.push(
            sql`${sql.raw(joinMeta.joinType)} join ${tableSchema ? sql`${sql.identifier(tableSchema)}.` : void 0}${sql.identifier(origTableName)}${alias && sql` ${sql.identifier(alias)}`} on ${joinMeta.on}`
          );
        } else {
          joinsArray.push(
            sql`${sql.raw(joinMeta.joinType)} join ${table2} on ${joinMeta.on}`
          );
        }
        if (index2 < joins.length - 1) {
          joinsArray.push(sql` `);
        }
      }
    }
    return sql.join(joinsArray);
  }
  buildLimit(limit) {
    return typeof limit === "object" || typeof limit === "number" && limit >= 0 ? sql` limit ${limit}` : void 0;
  }
  buildOrderBy(orderBy) {
    const orderByList = [];
    if (orderBy) {
      for (const [index2, orderByValue] of orderBy.entries()) {
        orderByList.push(orderByValue);
        if (index2 < orderBy.length - 1) {
          orderByList.push(sql`, `);
        }
      }
    }
    return orderByList.length > 0 ? sql` order by ${sql.join(orderByList)}` : void 0;
  }
  buildFromTable(table2) {
    if (is(table2, Table) && table2[Table.Symbol.OriginalName] !== table2[Table.Symbol.Name]) {
      return sql`${sql.identifier(table2[Table.Symbol.OriginalName])} ${sql.identifier(table2[Table.Symbol.Name])}`;
    }
    return table2;
  }
  buildSelectQuery({
    withList,
    fields,
    fieldsFlat,
    where,
    having,
    table: table2,
    joins,
    orderBy,
    groupBy,
    limit,
    offset,
    distinct,
    setOperators
  }) {
    const fieldsList = fieldsFlat ?? orderSelectedFields(fields);
    for (const f of fieldsList) {
      if (is(f.field, Column) && getTableName(f.field.table) !== (is(table2, Subquery) ? table2._.alias : is(table2, SQLiteViewBase) ? table2[ViewBaseConfig].name : is(table2, SQL) ? void 0 : getTableName(table2)) && !((table22) => joins == null ? void 0 : joins.some(
        ({ alias }) => alias === (table22[Table.Symbol.IsAlias] ? getTableName(table22) : table22[Table.Symbol.BaseName])
      ))(f.field.table)) {
        const tableName = getTableName(f.field.table);
        throw new Error(
          `Your "${f.path.join("->")}" field references a column "${tableName}"."${f.field.name}", but the table "${tableName}" is not part of the query! Did you forget to join it?`
        );
      }
    }
    const isSingleTable = !joins || joins.length === 0;
    const withSql = this.buildWithCTE(withList);
    const distinctSql = distinct ? sql` distinct` : void 0;
    const selection = this.buildSelection(fieldsList, { isSingleTable });
    const tableSql = this.buildFromTable(table2);
    const joinsSql = this.buildJoins(joins);
    const whereSql = where ? sql` where ${where}` : void 0;
    const havingSql = having ? sql` having ${having}` : void 0;
    const groupByList = [];
    if (groupBy) {
      for (const [index2, groupByValue] of groupBy.entries()) {
        groupByList.push(groupByValue);
        if (index2 < groupBy.length - 1) {
          groupByList.push(sql`, `);
        }
      }
    }
    const groupBySql = groupByList.length > 0 ? sql` group by ${sql.join(groupByList)}` : void 0;
    const orderBySql = this.buildOrderBy(orderBy);
    const limitSql = this.buildLimit(limit);
    const offsetSql = offset ? sql` offset ${offset}` : void 0;
    const finalQuery = sql`${withSql}select${distinctSql} ${selection} from ${tableSql}${joinsSql}${whereSql}${groupBySql}${havingSql}${orderBySql}${limitSql}${offsetSql}`;
    if (setOperators.length > 0) {
      return this.buildSetOperations(finalQuery, setOperators);
    }
    return finalQuery;
  }
  buildSetOperations(leftSelect, setOperators) {
    const [setOperator, ...rest] = setOperators;
    if (!setOperator) {
      throw new Error("Cannot pass undefined values to any set operator");
    }
    if (rest.length === 0) {
      return this.buildSetOperationQuery({ leftSelect, setOperator });
    }
    return this.buildSetOperations(
      this.buildSetOperationQuery({ leftSelect, setOperator }),
      rest
    );
  }
  buildSetOperationQuery({
    leftSelect,
    setOperator: { type, isAll, rightSelect, limit, orderBy, offset }
  }) {
    const leftChunk = sql`${leftSelect.getSQL()} `;
    const rightChunk = sql`${rightSelect.getSQL()}`;
    let orderBySql;
    if (orderBy && orderBy.length > 0) {
      const orderByValues = [];
      for (const singleOrderBy of orderBy) {
        if (is(singleOrderBy, SQLiteColumn)) {
          orderByValues.push(sql.identifier(singleOrderBy.name));
        } else if (is(singleOrderBy, SQL)) {
          for (let i = 0; i < singleOrderBy.queryChunks.length; i++) {
            const chunk = singleOrderBy.queryChunks[i];
            if (is(chunk, SQLiteColumn)) {
              singleOrderBy.queryChunks[i] = sql.identifier(this.casing.getColumnCasing(chunk));
            }
          }
          orderByValues.push(sql`${singleOrderBy}`);
        } else {
          orderByValues.push(sql`${singleOrderBy}`);
        }
      }
      orderBySql = sql` order by ${sql.join(orderByValues, sql`, `)}`;
    }
    const limitSql = typeof limit === "object" || typeof limit === "number" && limit >= 0 ? sql` limit ${limit}` : void 0;
    const operatorChunk = sql.raw(`${type} ${isAll ? "all " : ""}`);
    const offsetSql = offset ? sql` offset ${offset}` : void 0;
    return sql`${leftChunk}${operatorChunk}${rightChunk}${orderBySql}${limitSql}${offsetSql}`;
  }
  buildInsertQuery({ table: table2, values: valuesOrSelect, onConflict, returning, withList, select }) {
    const valuesSqlList = [];
    const columns = table2[Table.Symbol.Columns];
    const colEntries = Object.entries(columns).filter(
      ([_, col]) => !col.shouldDisableInsert()
    );
    const insertOrder = colEntries.map(([, column]) => sql.identifier(this.casing.getColumnCasing(column)));
    if (select) {
      const select2 = valuesOrSelect;
      if (is(select2, SQL)) {
        valuesSqlList.push(select2);
      } else {
        valuesSqlList.push(select2.getSQL());
      }
    } else {
      const values = valuesOrSelect;
      valuesSqlList.push(sql.raw("values "));
      for (const [valueIndex, value] of values.entries()) {
        const valueList = [];
        for (const [fieldName, col] of colEntries) {
          const colValue = value[fieldName];
          if (colValue === void 0 || is(colValue, Param) && colValue.value === void 0) {
            let defaultValue;
            if (col.default !== null && col.default !== void 0) {
              defaultValue = is(col.default, SQL) ? col.default : sql.param(col.default, col);
            } else if (col.defaultFn !== void 0) {
              const defaultFnResult = col.defaultFn();
              defaultValue = is(defaultFnResult, SQL) ? defaultFnResult : sql.param(defaultFnResult, col);
            } else if (!col.default && col.onUpdateFn !== void 0) {
              const onUpdateFnResult = col.onUpdateFn();
              defaultValue = is(onUpdateFnResult, SQL) ? onUpdateFnResult : sql.param(onUpdateFnResult, col);
            } else {
              defaultValue = sql`null`;
            }
            valueList.push(defaultValue);
          } else {
            valueList.push(colValue);
          }
        }
        valuesSqlList.push(valueList);
        if (valueIndex < values.length - 1) {
          valuesSqlList.push(sql`, `);
        }
      }
    }
    const withSql = this.buildWithCTE(withList);
    const valuesSql = sql.join(valuesSqlList);
    const returningSql = returning ? sql` returning ${this.buildSelection(returning, { isSingleTable: true })}` : void 0;
    const onConflictSql = onConflict ? sql` on conflict ${onConflict}` : void 0;
    return sql`${withSql}insert into ${table2} ${insertOrder} ${valuesSql}${onConflictSql}${returningSql}`;
  }
  sqlToQuery(sql2, invokeSource) {
    return sql2.toQuery({
      casing: this.casing,
      escapeName: this.escapeName,
      escapeParam: this.escapeParam,
      escapeString: this.escapeString,
      invokeSource
    });
  }
  buildRelationalQuery({
    fullSchema,
    schema: schema2,
    tableNamesMap,
    table: table2,
    tableConfig,
    queryConfig: config,
    tableAlias,
    nestedQueryRelation,
    joinOn
  }) {
    let selection = [];
    let limit, offset, orderBy = [], where;
    const joins = [];
    if (config === true) {
      const selectionEntries = Object.entries(tableConfig.columns);
      selection = selectionEntries.map(([key, value]) => ({
        dbKey: value.name,
        tsKey: key,
        field: aliasedTableColumn(value, tableAlias),
        relationTableTsKey: void 0,
        isJson: false,
        selection: []
      }));
    } else {
      const aliasedColumns = Object.fromEntries(
        Object.entries(tableConfig.columns).map(([key, value]) => [key, aliasedTableColumn(value, tableAlias)])
      );
      if (config.where) {
        const whereSql = typeof config.where === "function" ? config.where(aliasedColumns, getOperators()) : config.where;
        where = whereSql && mapColumnsInSQLToAlias(whereSql, tableAlias);
      }
      const fieldsSelection = [];
      let selectedColumns = [];
      if (config.columns) {
        let isIncludeMode = false;
        for (const [field, value] of Object.entries(config.columns)) {
          if (value === void 0) {
            continue;
          }
          if (field in tableConfig.columns) {
            if (!isIncludeMode && value === true) {
              isIncludeMode = true;
            }
            selectedColumns.push(field);
          }
        }
        if (selectedColumns.length > 0) {
          selectedColumns = isIncludeMode ? selectedColumns.filter((c) => {
            var _a2;
            return ((_a2 = config.columns) == null ? void 0 : _a2[c]) === true;
          }) : Object.keys(tableConfig.columns).filter((key) => !selectedColumns.includes(key));
        }
      } else {
        selectedColumns = Object.keys(tableConfig.columns);
      }
      for (const field of selectedColumns) {
        const column = tableConfig.columns[field];
        fieldsSelection.push({ tsKey: field, value: column });
      }
      let selectedRelations = [];
      if (config.with) {
        selectedRelations = Object.entries(config.with).filter((entry) => !!entry[1]).map(([tsKey, queryConfig]) => ({ tsKey, queryConfig, relation: tableConfig.relations[tsKey] }));
      }
      let extras;
      if (config.extras) {
        extras = typeof config.extras === "function" ? config.extras(aliasedColumns, { sql }) : config.extras;
        for (const [tsKey, value] of Object.entries(extras)) {
          fieldsSelection.push({
            tsKey,
            value: mapColumnsInAliasedSQLToAlias(value, tableAlias)
          });
        }
      }
      for (const { tsKey, value } of fieldsSelection) {
        selection.push({
          dbKey: is(value, SQL.Aliased) ? value.fieldAlias : tableConfig.columns[tsKey].name,
          tsKey,
          field: is(value, Column) ? aliasedTableColumn(value, tableAlias) : value,
          relationTableTsKey: void 0,
          isJson: false,
          selection: []
        });
      }
      let orderByOrig = typeof config.orderBy === "function" ? config.orderBy(aliasedColumns, getOrderByOperators()) : config.orderBy ?? [];
      if (!Array.isArray(orderByOrig)) {
        orderByOrig = [orderByOrig];
      }
      orderBy = orderByOrig.map((orderByValue) => {
        if (is(orderByValue, Column)) {
          return aliasedTableColumn(orderByValue, tableAlias);
        }
        return mapColumnsInSQLToAlias(orderByValue, tableAlias);
      });
      limit = config.limit;
      offset = config.offset;
      for (const {
        tsKey: selectedRelationTsKey,
        queryConfig: selectedRelationConfigValue,
        relation
      } of selectedRelations) {
        const normalizedRelation = normalizeRelation(schema2, tableNamesMap, relation);
        const relationTableName = getTableUniqueName(relation.referencedTable);
        const relationTableTsName = tableNamesMap[relationTableName];
        const relationTableAlias = `${tableAlias}_${selectedRelationTsKey}`;
        const joinOn2 = and(
          ...normalizedRelation.fields.map(
            (field2, i) => eq(
              aliasedTableColumn(normalizedRelation.references[i], relationTableAlias),
              aliasedTableColumn(field2, tableAlias)
            )
          )
        );
        const builtRelation = this.buildRelationalQuery({
          fullSchema,
          schema: schema2,
          tableNamesMap,
          table: fullSchema[relationTableTsName],
          tableConfig: schema2[relationTableTsName],
          queryConfig: is(relation, One) ? selectedRelationConfigValue === true ? { limit: 1 } : { ...selectedRelationConfigValue, limit: 1 } : selectedRelationConfigValue,
          tableAlias: relationTableAlias,
          joinOn: joinOn2,
          nestedQueryRelation: relation
        });
        const field = sql`(${builtRelation.sql})`.as(selectedRelationTsKey);
        selection.push({
          dbKey: selectedRelationTsKey,
          tsKey: selectedRelationTsKey,
          field,
          relationTableTsKey: relationTableTsName,
          isJson: true,
          selection: builtRelation.selection
        });
      }
    }
    if (selection.length === 0) {
      throw new DrizzleError({
        message: `No fields selected for table "${tableConfig.tsName}" ("${tableAlias}"). You need to have at least one item in "columns", "with" or "extras". If you need to select all columns, omit the "columns" key or set it to undefined.`
      });
    }
    let result;
    where = and(joinOn, where);
    if (nestedQueryRelation) {
      let field = sql`json_array(${sql.join(
        selection.map(
          ({ field: field2 }) => is(field2, SQLiteColumn) ? sql.identifier(this.casing.getColumnCasing(field2)) : is(field2, SQL.Aliased) ? field2.sql : field2
        ),
        sql`, `
      )})`;
      if (is(nestedQueryRelation, Many)) {
        field = sql`coalesce(json_group_array(${field}), json_array())`;
      }
      const nestedSelection = [{
        dbKey: "data",
        tsKey: "data",
        field: field.as("data"),
        isJson: true,
        relationTableTsKey: tableConfig.tsName,
        selection
      }];
      const needsSubquery = limit !== void 0 || offset !== void 0 || orderBy.length > 0;
      if (needsSubquery) {
        result = this.buildSelectQuery({
          table: aliasedTable(table2, tableAlias),
          fields: {},
          fieldsFlat: [
            {
              path: [],
              field: sql.raw("*")
            }
          ],
          where,
          limit,
          offset,
          orderBy,
          setOperators: []
        });
        where = void 0;
        limit = void 0;
        offset = void 0;
        orderBy = void 0;
      } else {
        result = aliasedTable(table2, tableAlias);
      }
      result = this.buildSelectQuery({
        table: is(result, SQLiteTable) ? result : new Subquery(result, {}, tableAlias),
        fields: {},
        fieldsFlat: nestedSelection.map(({ field: field2 }) => ({
          path: [],
          field: is(field2, Column) ? aliasedTableColumn(field2, tableAlias) : field2
        })),
        joins,
        where,
        limit,
        offset,
        orderBy,
        setOperators: []
      });
    } else {
      result = this.buildSelectQuery({
        table: aliasedTable(table2, tableAlias),
        fields: {},
        fieldsFlat: selection.map(({ field }) => ({
          path: [],
          field: is(field, Column) ? aliasedTableColumn(field, tableAlias) : field
        })),
        joins,
        where,
        limit,
        offset,
        orderBy,
        setOperators: []
      });
    }
    return {
      tableTsKey: tableConfig.tsName,
      sql: result,
      selection
    };
  }
}
__publicField(SQLiteDialect, _db, "SQLiteDialect");
class SQLiteSyncDialect extends (_fb = SQLiteDialect, _eb = entityKind, _fb) {
  migrate(migrations, session2, config) {
    const migrationsTable = config === void 0 ? "__drizzle_migrations" : typeof config === "string" ? "__drizzle_migrations" : config.migrationsTable ?? "__drizzle_migrations";
    const migrationTableCreate = sql`
			CREATE TABLE IF NOT EXISTS ${sql.identifier(migrationsTable)} (
				id SERIAL PRIMARY KEY,
				hash text NOT NULL,
				created_at numeric
			)
		`;
    session2.run(migrationTableCreate);
    const dbMigrations = session2.values(
      sql`SELECT id, hash, created_at FROM ${sql.identifier(migrationsTable)} ORDER BY created_at DESC LIMIT 1`
    );
    const lastDbMigration = dbMigrations[0] ?? void 0;
    session2.run(sql`BEGIN`);
    try {
      for (const migration of migrations) {
        if (!lastDbMigration || Number(lastDbMigration[2]) < migration.folderMillis) {
          for (const stmt of migration.sql) {
            session2.run(sql.raw(stmt));
          }
          session2.run(
            sql`INSERT INTO ${sql.identifier(migrationsTable)} ("hash", "created_at") VALUES(${migration.hash}, ${migration.folderMillis})`
          );
        }
      }
      session2.run(sql`COMMIT`);
    } catch (e) {
      session2.run(sql`ROLLBACK`);
      throw e;
    }
  }
}
__publicField(SQLiteSyncDialect, _eb, "SQLiteSyncDialect");
_gb = entityKind;
class TypedQueryBuilder {
  /** @internal */
  getSelectedFields() {
    return this._.selectedFields;
  }
}
__publicField(TypedQueryBuilder, _gb, "TypedQueryBuilder");
_hb = entityKind;
class SQLiteSelectBuilder {
  constructor(config) {
    __publicField(this, "fields");
    __publicField(this, "session");
    __publicField(this, "dialect");
    __publicField(this, "withList");
    __publicField(this, "distinct");
    this.fields = config.fields;
    this.session = config.session;
    this.dialect = config.dialect;
    this.withList = config.withList;
    this.distinct = config.distinct;
  }
  from(source) {
    const isPartialSelect = !!this.fields;
    let fields;
    if (this.fields) {
      fields = this.fields;
    } else if (is(source, Subquery)) {
      fields = Object.fromEntries(
        Object.keys(source._.selectedFields).map((key) => [key, source[key]])
      );
    } else if (is(source, SQLiteViewBase)) {
      fields = source[ViewBaseConfig].selectedFields;
    } else if (is(source, SQL)) {
      fields = {};
    } else {
      fields = getTableColumns(source);
    }
    return new SQLiteSelectBase({
      table: source,
      fields,
      isPartialSelect,
      session: this.session,
      dialect: this.dialect,
      withList: this.withList,
      distinct: this.distinct
    });
  }
}
__publicField(SQLiteSelectBuilder, _hb, "SQLiteSelectBuilder");
class SQLiteSelectQueryBuilderBase extends (_jb = TypedQueryBuilder, _ib = entityKind, _jb) {
  constructor({ table: table2, fields, isPartialSelect, session: session2, dialect, withList, distinct }) {
    super();
    __publicField(this, "_");
    /** @internal */
    __publicField(this, "config");
    __publicField(this, "joinsNotNullableMap");
    __publicField(this, "tableName");
    __publicField(this, "isPartialSelect");
    __publicField(this, "session");
    __publicField(this, "dialect");
    /**
     * Executes a `left join` operation by adding another table to the current query.
     *
     * Calling this method associates each row of the table with the corresponding row from the joined table, if a match is found. If no matching row exists, it sets all columns of the joined table to null.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#left-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User; pets: Pet | null }[] = await db.select()
     *   .from(users)
     *   .leftJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number; petId: number | null }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .leftJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "leftJoin", this.createJoin("left"));
    /**
     * Executes a `right join` operation by adding another table to the current query.
     *
     * Calling this method associates each row of the joined table with the corresponding row from the main table, if a match is found. If no matching row exists, it sets all columns of the main table to null.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#right-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User | null; pets: Pet }[] = await db.select()
     *   .from(users)
     *   .rightJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number | null; petId: number }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .rightJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "rightJoin", this.createJoin("right"));
    /**
     * Executes an `inner join` operation, creating a new table by combining rows from two tables that have matching values.
     *
     * Calling this method retrieves rows that have corresponding entries in both joined tables. Rows without matching entries in either table are excluded, resulting in a table that includes only matching pairs.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#inner-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User; pets: Pet }[] = await db.select()
     *   .from(users)
     *   .innerJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number; petId: number }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .innerJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "innerJoin", this.createJoin("inner"));
    /**
     * Executes a `full join` operation by combining rows from two tables into a new table.
     *
     * Calling this method retrieves all rows from both main and joined tables, merging rows with matching values and filling in `null` for non-matching columns.
     *
     * See docs: {@link https://orm.drizzle.team/docs/joins#full-join}
     *
     * @param table the table to join.
     * @param on the `on` clause.
     *
     * @example
     *
     * ```ts
     * // Select all users and their pets
     * const usersWithPets: { user: User | null; pets: Pet | null }[] = await db.select()
     *   .from(users)
     *   .fullJoin(pets, eq(users.id, pets.ownerId))
     *
     * // Select userId and petId
     * const usersIdsAndPetIds: { userId: number | null; petId: number | null }[] = await db.select({
     *   userId: users.id,
     *   petId: pets.id,
     * })
     *   .from(users)
     *   .fullJoin(pets, eq(users.id, pets.ownerId))
     * ```
     */
    __publicField(this, "fullJoin", this.createJoin("full"));
    /**
     * Adds `union` set operator to the query.
     *
     * Calling this method will combine the result sets of the `select` statements and remove any duplicate rows that appear across them.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#union}
     *
     * @example
     *
     * ```ts
     * // Select all unique names from customers and users tables
     * await db.select({ name: users.name })
     *   .from(users)
     *   .union(
     *     db.select({ name: customers.name }).from(customers)
     *   );
     * // or
     * import { union } from 'drizzle-orm/sqlite-core'
     *
     * await union(
     *   db.select({ name: users.name }).from(users),
     *   db.select({ name: customers.name }).from(customers)
     * );
     * ```
     */
    __publicField(this, "union", this.createSetOperator("union", false));
    /**
     * Adds `union all` set operator to the query.
     *
     * Calling this method will combine the result-set of the `select` statements and keep all duplicate rows that appear across them.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#union-all}
     *
     * @example
     *
     * ```ts
     * // Select all transaction ids from both online and in-store sales
     * await db.select({ transaction: onlineSales.transactionId })
     *   .from(onlineSales)
     *   .unionAll(
     *     db.select({ transaction: inStoreSales.transactionId }).from(inStoreSales)
     *   );
     * // or
     * import { unionAll } from 'drizzle-orm/sqlite-core'
     *
     * await unionAll(
     *   db.select({ transaction: onlineSales.transactionId }).from(onlineSales),
     *   db.select({ transaction: inStoreSales.transactionId }).from(inStoreSales)
     * );
     * ```
     */
    __publicField(this, "unionAll", this.createSetOperator("union", true));
    /**
     * Adds `intersect` set operator to the query.
     *
     * Calling this method will retain only the rows that are present in both result sets and eliminate duplicates.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#intersect}
     *
     * @example
     *
     * ```ts
     * // Select course names that are offered in both departments A and B
     * await db.select({ courseName: depA.courseName })
     *   .from(depA)
     *   .intersect(
     *     db.select({ courseName: depB.courseName }).from(depB)
     *   );
     * // or
     * import { intersect } from 'drizzle-orm/sqlite-core'
     *
     * await intersect(
     *   db.select({ courseName: depA.courseName }).from(depA),
     *   db.select({ courseName: depB.courseName }).from(depB)
     * );
     * ```
     */
    __publicField(this, "intersect", this.createSetOperator("intersect", false));
    /**
     * Adds `except` set operator to the query.
     *
     * Calling this method will retrieve all unique rows from the left query, except for the rows that are present in the result set of the right query.
     *
     * See docs: {@link https://orm.drizzle.team/docs/set-operations#except}
     *
     * @example
     *
     * ```ts
     * // Select all courses offered in department A but not in department B
     * await db.select({ courseName: depA.courseName })
     *   .from(depA)
     *   .except(
     *     db.select({ courseName: depB.courseName }).from(depB)
     *   );
     * // or
     * import { except } from 'drizzle-orm/sqlite-core'
     *
     * await except(
     *   db.select({ courseName: depA.courseName }).from(depA),
     *   db.select({ courseName: depB.courseName }).from(depB)
     * );
     * ```
     */
    __publicField(this, "except", this.createSetOperator("except", false));
    this.config = {
      withList,
      table: table2,
      fields: { ...fields },
      distinct,
      setOperators: []
    };
    this.isPartialSelect = isPartialSelect;
    this.session = session2;
    this.dialect = dialect;
    this._ = {
      selectedFields: fields
    };
    this.tableName = getTableLikeName(table2);
    this.joinsNotNullableMap = typeof this.tableName === "string" ? { [this.tableName]: true } : {};
  }
  createJoin(joinType) {
    return (table2, on) => {
      var _a2;
      const baseTableName = this.tableName;
      const tableName = getTableLikeName(table2);
      if (typeof tableName === "string" && ((_a2 = this.config.joins) == null ? void 0 : _a2.some((join) => join.alias === tableName))) {
        throw new Error(`Alias "${tableName}" is already used in this query`);
      }
      if (!this.isPartialSelect) {
        if (Object.keys(this.joinsNotNullableMap).length === 1 && typeof baseTableName === "string") {
          this.config.fields = {
            [baseTableName]: this.config.fields
          };
        }
        if (typeof tableName === "string" && !is(table2, SQL)) {
          const selection = is(table2, Subquery) ? table2._.selectedFields : is(table2, View) ? table2[ViewBaseConfig].selectedFields : table2[Table.Symbol.Columns];
          this.config.fields[tableName] = selection;
        }
      }
      if (typeof on === "function") {
        on = on(
          new Proxy(
            this.config.fields,
            new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
          )
        );
      }
      if (!this.config.joins) {
        this.config.joins = [];
      }
      this.config.joins.push({ on, table: table2, joinType, alias: tableName });
      if (typeof tableName === "string") {
        switch (joinType) {
          case "left": {
            this.joinsNotNullableMap[tableName] = false;
            break;
          }
          case "right": {
            this.joinsNotNullableMap = Object.fromEntries(
              Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false])
            );
            this.joinsNotNullableMap[tableName] = true;
            break;
          }
          case "inner": {
            this.joinsNotNullableMap[tableName] = true;
            break;
          }
          case "full": {
            this.joinsNotNullableMap = Object.fromEntries(
              Object.entries(this.joinsNotNullableMap).map(([key]) => [key, false])
            );
            this.joinsNotNullableMap[tableName] = false;
            break;
          }
        }
      }
      return this;
    };
  }
  createSetOperator(type, isAll) {
    return (rightSelection) => {
      const rightSelect = typeof rightSelection === "function" ? rightSelection(getSQLiteSetOperators()) : rightSelection;
      if (!haveSameKeys(this.getSelectedFields(), rightSelect.getSelectedFields())) {
        throw new Error(
          "Set operator error (union / intersect / except): selected fields are not the same or are in a different order"
        );
      }
      this.config.setOperators.push({ type, isAll, rightSelect });
      return this;
    };
  }
  /** @internal */
  addSetOperators(setOperators) {
    this.config.setOperators.push(...setOperators);
    return this;
  }
  /**
   * Adds a `where` clause to the query.
   *
   * Calling this method will select only those rows that fulfill a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#filtering}
   *
   * @param where the `where` clause.
   *
   * @example
   * You can use conditional operators and `sql function` to filter the rows to be selected.
   *
   * ```ts
   * // Select all cars with green color
   * await db.select().from(cars).where(eq(cars.color, 'green'));
   * // or
   * await db.select().from(cars).where(sql`${cars.color} = 'green'`)
   * ```
   *
   * You can logically combine conditional operators with `and()` and `or()` operators:
   *
   * ```ts
   * // Select all BMW cars with a green color
   * await db.select().from(cars).where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
   *
   * // Select all cars with the green or blue color
   * await db.select().from(cars).where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
   * ```
   */
  where(where) {
    if (typeof where === "function") {
      where = where(
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
        )
      );
    }
    this.config.where = where;
    return this;
  }
  /**
   * Adds a `having` clause to the query.
   *
   * Calling this method will select only those rows that fulfill a specified condition. It is typically used with aggregate functions to filter the aggregated data based on a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#aggregations}
   *
   * @param having the `having` clause.
   *
   * @example
   *
   * ```ts
   * // Select all brands with more than one car
   * await db.select({
   * 	brand: cars.brand,
   * 	count: sql<number>`cast(count(${cars.id}) as int)`,
   * })
   *   .from(cars)
   *   .groupBy(cars.brand)
   *   .having(({ count }) => gt(count, 1));
   * ```
   */
  having(having) {
    if (typeof having === "function") {
      having = having(
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
        )
      );
    }
    this.config.having = having;
    return this;
  }
  groupBy(...columns) {
    if (typeof columns[0] === "function") {
      const groupBy = columns[0](
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "alias", sqlBehavior: "sql" })
        )
      );
      this.config.groupBy = Array.isArray(groupBy) ? groupBy : [groupBy];
    } else {
      this.config.groupBy = columns;
    }
    return this;
  }
  orderBy(...columns) {
    if (typeof columns[0] === "function") {
      const orderBy = columns[0](
        new Proxy(
          this.config.fields,
          new SelectionProxyHandler({ sqlAliasedBehavior: "alias", sqlBehavior: "sql" })
        )
      );
      const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];
      if (this.config.setOperators.length > 0) {
        this.config.setOperators.at(-1).orderBy = orderByArray;
      } else {
        this.config.orderBy = orderByArray;
      }
    } else {
      const orderByArray = columns;
      if (this.config.setOperators.length > 0) {
        this.config.setOperators.at(-1).orderBy = orderByArray;
      } else {
        this.config.orderBy = orderByArray;
      }
    }
    return this;
  }
  /**
   * Adds a `limit` clause to the query.
   *
   * Calling this method will set the maximum number of rows that will be returned by this query.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#limit--offset}
   *
   * @param limit the `limit` clause.
   *
   * @example
   *
   * ```ts
   * // Get the first 10 people from this query.
   * await db.select().from(people).limit(10);
   * ```
   */
  limit(limit) {
    if (this.config.setOperators.length > 0) {
      this.config.setOperators.at(-1).limit = limit;
    } else {
      this.config.limit = limit;
    }
    return this;
  }
  /**
   * Adds an `offset` clause to the query.
   *
   * Calling this method will skip a number of rows when returning results from this query.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#limit--offset}
   *
   * @param offset the `offset` clause.
   *
   * @example
   *
   * ```ts
   * // Get the 10th-20th people from this query.
   * await db.select().from(people).offset(10).limit(10);
   * ```
   */
  offset(offset) {
    if (this.config.setOperators.length > 0) {
      this.config.setOperators.at(-1).offset = offset;
    } else {
      this.config.offset = offset;
    }
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildSelectQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  as(alias) {
    return new Proxy(
      new Subquery(this.getSQL(), this.config.fields, alias),
      new SelectionProxyHandler({ alias, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
    );
  }
  /** @internal */
  getSelectedFields() {
    return new Proxy(
      this.config.fields,
      new SelectionProxyHandler({ alias: this.tableName, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
    );
  }
  $dynamic() {
    return this;
  }
}
__publicField(SQLiteSelectQueryBuilderBase, _ib, "SQLiteSelectQueryBuilder");
class SQLiteSelectBase extends (_lb = SQLiteSelectQueryBuilderBase, _kb = entityKind, _lb) {
  constructor() {
    super(...arguments);
    __publicField(this, "run", (placeholderValues) => {
      return this._prepare().run(placeholderValues);
    });
    __publicField(this, "all", (placeholderValues) => {
      return this._prepare().all(placeholderValues);
    });
    __publicField(this, "get", (placeholderValues) => {
      return this._prepare().get(placeholderValues);
    });
    __publicField(this, "values", (placeholderValues) => {
      return this._prepare().values(placeholderValues);
    });
  }
  /** @internal */
  _prepare(isOneTimeQuery = true) {
    if (!this.session) {
      throw new Error("Cannot execute a query on a query builder. Please use a database instance instead.");
    }
    const fieldsList = orderSelectedFields(this.config.fields);
    const query = this.session[isOneTimeQuery ? "prepareOneTimeQuery" : "prepareQuery"](
      this.dialect.sqlToQuery(this.getSQL()),
      fieldsList,
      "all",
      true
    );
    query.joinsNotNullableMap = this.joinsNotNullableMap;
    return query;
  }
  prepare() {
    return this._prepare(false);
  }
  async execute() {
    return this.all();
  }
}
__publicField(SQLiteSelectBase, _kb, "SQLiteSelect");
applyMixins(SQLiteSelectBase, [QueryPromise]);
function createSetOperator(type, isAll) {
  return (leftSelect, rightSelect, ...restSelects) => {
    const setOperators = [rightSelect, ...restSelects].map((select) => ({
      type,
      isAll,
      rightSelect: select
    }));
    for (const setOperator of setOperators) {
      if (!haveSameKeys(leftSelect.getSelectedFields(), setOperator.rightSelect.getSelectedFields())) {
        throw new Error(
          "Set operator error (union / intersect / except): selected fields are not the same or are in a different order"
        );
      }
    }
    return leftSelect.addSetOperators(setOperators);
  };
}
const getSQLiteSetOperators = () => ({
  union,
  unionAll,
  intersect,
  except
});
const union = createSetOperator("union", false);
const unionAll = createSetOperator("union", true);
const intersect = createSetOperator("intersect", false);
const except = createSetOperator("except", false);
_mb = entityKind;
class QueryBuilder {
  constructor(dialect) {
    __publicField(this, "dialect");
    __publicField(this, "dialectConfig");
    this.dialect = is(dialect, SQLiteDialect) ? dialect : void 0;
    this.dialectConfig = is(dialect, SQLiteDialect) ? void 0 : dialect;
  }
  $with(alias) {
    const queryBuilder = this;
    return {
      as(qb) {
        if (typeof qb === "function") {
          qb = qb(queryBuilder);
        }
        return new Proxy(
          new WithSubquery(qb.getSQL(), qb.getSelectedFields(), alias, true),
          new SelectionProxyHandler({ alias, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
        );
      }
    };
  }
  with(...queries) {
    const self = this;
    function select(fields) {
      return new SQLiteSelectBuilder({
        fields: fields ?? void 0,
        session: void 0,
        dialect: self.getDialect(),
        withList: queries
      });
    }
    function selectDistinct(fields) {
      return new SQLiteSelectBuilder({
        fields: fields ?? void 0,
        session: void 0,
        dialect: self.getDialect(),
        withList: queries,
        distinct: true
      });
    }
    return { select, selectDistinct };
  }
  select(fields) {
    return new SQLiteSelectBuilder({ fields: fields ?? void 0, session: void 0, dialect: this.getDialect() });
  }
  selectDistinct(fields) {
    return new SQLiteSelectBuilder({
      fields: fields ?? void 0,
      session: void 0,
      dialect: this.getDialect(),
      distinct: true
    });
  }
  // Lazy load dialect to avoid circular dependency
  getDialect() {
    if (!this.dialect) {
      this.dialect = new SQLiteSyncDialect(this.dialectConfig);
    }
    return this.dialect;
  }
}
__publicField(QueryBuilder, _mb, "SQLiteQueryBuilder");
_nb = entityKind;
class SQLiteInsertBuilder {
  constructor(table2, session2, dialect, withList) {
    this.table = table2;
    this.session = session2;
    this.dialect = dialect;
    this.withList = withList;
  }
  values(values) {
    values = Array.isArray(values) ? values : [values];
    if (values.length === 0) {
      throw new Error("values() must be called with at least one value");
    }
    const mappedValues = values.map((entry) => {
      const result = {};
      const cols = this.table[Table.Symbol.Columns];
      for (const colKey of Object.keys(entry)) {
        const colValue = entry[colKey];
        result[colKey] = is(colValue, SQL) ? colValue : new Param(colValue, cols[colKey]);
      }
      return result;
    });
    return new SQLiteInsertBase(this.table, mappedValues, this.session, this.dialect, this.withList);
  }
  select(selectQuery) {
    const select = typeof selectQuery === "function" ? selectQuery(new QueryBuilder()) : selectQuery;
    if (!is(select, SQL) && !haveSameKeys(this.table[Columns], select._.selectedFields)) {
      throw new Error(
        "Insert select error: selected fields are not the same or are in a different order compared to the table definition"
      );
    }
    return new SQLiteInsertBase(this.table, select, this.session, this.dialect, this.withList, true);
  }
}
__publicField(SQLiteInsertBuilder, _nb, "SQLiteInsertBuilder");
class SQLiteInsertBase extends (_pb = QueryPromise, _ob = entityKind, _pb) {
  constructor(table2, values, session2, dialect, withList, select) {
    super();
    /** @internal */
    __publicField(this, "config");
    __publicField(this, "run", (placeholderValues) => {
      return this._prepare().run(placeholderValues);
    });
    __publicField(this, "all", (placeholderValues) => {
      return this._prepare().all(placeholderValues);
    });
    __publicField(this, "get", (placeholderValues) => {
      return this._prepare().get(placeholderValues);
    });
    __publicField(this, "values", (placeholderValues) => {
      return this._prepare().values(placeholderValues);
    });
    this.session = session2;
    this.dialect = dialect;
    this.config = { table: table2, values, withList, select };
  }
  returning(fields = this.config.table[SQLiteTable.Symbol.Columns]) {
    this.config.returning = orderSelectedFields(fields);
    return this;
  }
  /**
   * Adds an `on conflict do nothing` clause to the query.
   *
   * Calling this method simply avoids inserting a row as its alternative action.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert#on-conflict-do-nothing}
   *
   * @param config The `target` and `where` clauses.
   *
   * @example
   * ```ts
   * // Insert one row and cancel the insert if there's a conflict
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoNothing();
   *
   * // Explicitly specify conflict target
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoNothing({ target: cars.id });
   * ```
   */
  onConflictDoNothing(config = {}) {
    if (config.target === void 0) {
      this.config.onConflict = sql`do nothing`;
    } else {
      const targetSql = Array.isArray(config.target) ? sql`${config.target}` : sql`${[config.target]}`;
      const whereSql = config.where ? sql` where ${config.where}` : sql``;
      this.config.onConflict = sql`${targetSql} do nothing${whereSql}`;
    }
    return this;
  }
  /**
   * Adds an `on conflict do update` clause to the query.
   *
   * Calling this method will update the existing row that conflicts with the row proposed for insertion as its alternative action.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert#upserts-and-conflicts}
   *
   * @param config The `target`, `set` and `where` clauses.
   *
   * @example
   * ```ts
   * // Update the row if there's a conflict
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoUpdate({
   *     target: cars.id,
   *     set: { brand: 'Porsche' }
   *   });
   *
   * // Upsert with 'where' clause
   * await db.insert(cars)
   *   .values({ id: 1, brand: 'BMW' })
   *   .onConflictDoUpdate({
   *     target: cars.id,
   *     set: { brand: 'newBMW' },
   *     where: sql`${cars.createdAt} > '2023-01-01'::date`,
   *   });
   * ```
   */
  onConflictDoUpdate(config) {
    if (config.where && (config.targetWhere || config.setWhere)) {
      throw new Error(
        'You cannot use both "where" and "targetWhere"/"setWhere" at the same time - "where" is deprecated, use "targetWhere" or "setWhere" instead.'
      );
    }
    const whereSql = config.where ? sql` where ${config.where}` : void 0;
    const targetWhereSql = config.targetWhere ? sql` where ${config.targetWhere}` : void 0;
    const setWhereSql = config.setWhere ? sql` where ${config.setWhere}` : void 0;
    const targetSql = Array.isArray(config.target) ? sql`${config.target}` : sql`${[config.target]}`;
    const setSql = this.dialect.buildUpdateSet(this.config.table, mapUpdateSet(this.config.table, config.set));
    this.config.onConflict = sql`${targetSql}${targetWhereSql} do update set ${setSql}${whereSql}${setWhereSql}`;
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildInsertQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(isOneTimeQuery = true) {
    return this.session[isOneTimeQuery ? "prepareOneTimeQuery" : "prepareQuery"](
      this.dialect.sqlToQuery(this.getSQL()),
      this.config.returning,
      this.config.returning ? "all" : "run",
      true
    );
  }
  prepare() {
    return this._prepare(false);
  }
  async execute() {
    return this.config.returning ? this.all() : this.run();
  }
  $dynamic() {
    return this;
  }
}
__publicField(SQLiteInsertBase, _ob, "SQLiteInsert");
_qb = entityKind;
class SQLiteUpdateBuilder {
  constructor(table2, session2, dialect, withList) {
    this.table = table2;
    this.session = session2;
    this.dialect = dialect;
    this.withList = withList;
  }
  set(values) {
    return new SQLiteUpdateBase(
      this.table,
      mapUpdateSet(this.table, values),
      this.session,
      this.dialect,
      this.withList
    );
  }
}
__publicField(SQLiteUpdateBuilder, _qb, "SQLiteUpdateBuilder");
class SQLiteUpdateBase extends (_sb = QueryPromise, _rb = entityKind, _sb) {
  constructor(table2, set, session2, dialect, withList) {
    super();
    /** @internal */
    __publicField(this, "config");
    __publicField(this, "leftJoin", this.createJoin("left"));
    __publicField(this, "rightJoin", this.createJoin("right"));
    __publicField(this, "innerJoin", this.createJoin("inner"));
    __publicField(this, "fullJoin", this.createJoin("full"));
    __publicField(this, "run", (placeholderValues) => {
      return this._prepare().run(placeholderValues);
    });
    __publicField(this, "all", (placeholderValues) => {
      return this._prepare().all(placeholderValues);
    });
    __publicField(this, "get", (placeholderValues) => {
      return this._prepare().get(placeholderValues);
    });
    __publicField(this, "values", (placeholderValues) => {
      return this._prepare().values(placeholderValues);
    });
    this.session = session2;
    this.dialect = dialect;
    this.config = { set, table: table2, withList, joins: [] };
  }
  from(source) {
    this.config.from = source;
    return this;
  }
  createJoin(joinType) {
    return (table2, on) => {
      const tableName = getTableLikeName(table2);
      if (typeof tableName === "string" && this.config.joins.some((join) => join.alias === tableName)) {
        throw new Error(`Alias "${tableName}" is already used in this query`);
      }
      if (typeof on === "function") {
        const from = this.config.from ? is(table2, SQLiteTable) ? table2[Table.Symbol.Columns] : is(table2, Subquery) ? table2._.selectedFields : is(table2, SQLiteViewBase) ? table2[ViewBaseConfig].selectedFields : void 0 : void 0;
        on = on(
          new Proxy(
            this.config.table[Table.Symbol.Columns],
            new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
          ),
          from && new Proxy(
            from,
            new SelectionProxyHandler({ sqlAliasedBehavior: "sql", sqlBehavior: "sql" })
          )
        );
      }
      this.config.joins.push({ on, table: table2, joinType, alias: tableName });
      return this;
    };
  }
  /**
   * Adds a 'where' clause to the query.
   *
   * Calling this method will update only those rows that fulfill a specified condition.
   *
   * See docs: {@link https://orm.drizzle.team/docs/update}
   *
   * @param where the 'where' clause.
   *
   * @example
   * You can use conditional operators and `sql function` to filter the rows to be updated.
   *
   * ```ts
   * // Update all cars with green color
   * db.update(cars).set({ color: 'red' })
   *   .where(eq(cars.color, 'green'));
   * // or
   * db.update(cars).set({ color: 'red' })
   *   .where(sql`${cars.color} = 'green'`)
   * ```
   *
   * You can logically combine conditional operators with `and()` and `or()` operators:
   *
   * ```ts
   * // Update all BMW cars with a green color
   * db.update(cars).set({ color: 'red' })
   *   .where(and(eq(cars.color, 'green'), eq(cars.brand, 'BMW')));
   *
   * // Update all cars with the green or blue color
   * db.update(cars).set({ color: 'red' })
   *   .where(or(eq(cars.color, 'green'), eq(cars.color, 'blue')));
   * ```
   */
  where(where) {
    this.config.where = where;
    return this;
  }
  orderBy(...columns) {
    if (typeof columns[0] === "function") {
      const orderBy = columns[0](
        new Proxy(
          this.config.table[Table.Symbol.Columns],
          new SelectionProxyHandler({ sqlAliasedBehavior: "alias", sqlBehavior: "sql" })
        )
      );
      const orderByArray = Array.isArray(orderBy) ? orderBy : [orderBy];
      this.config.orderBy = orderByArray;
    } else {
      const orderByArray = columns;
      this.config.orderBy = orderByArray;
    }
    return this;
  }
  limit(limit) {
    this.config.limit = limit;
    return this;
  }
  returning(fields = this.config.table[SQLiteTable.Symbol.Columns]) {
    this.config.returning = orderSelectedFields(fields);
    return this;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildUpdateQuery(this.config);
  }
  toSQL() {
    const { typings: _typings, ...rest } = this.dialect.sqlToQuery(this.getSQL());
    return rest;
  }
  /** @internal */
  _prepare(isOneTimeQuery = true) {
    return this.session[isOneTimeQuery ? "prepareOneTimeQuery" : "prepareQuery"](
      this.dialect.sqlToQuery(this.getSQL()),
      this.config.returning,
      this.config.returning ? "all" : "run",
      true
    );
  }
  prepare() {
    return this._prepare(false);
  }
  async execute() {
    return this.config.returning ? this.all() : this.run();
  }
  $dynamic() {
    return this;
  }
}
__publicField(SQLiteUpdateBase, _rb, "SQLiteUpdate");
const _SQLiteCountBuilder = class _SQLiteCountBuilder extends (_vb = SQL, _ub = entityKind, _tb = Symbol.toStringTag, _vb) {
  constructor(params) {
    super(_SQLiteCountBuilder.buildEmbeddedCount(params.source, params.filters).queryChunks);
    __publicField(this, "sql");
    __publicField(this, _tb, "SQLiteCountBuilderAsync");
    __publicField(this, "session");
    this.params = params;
    this.session = params.session;
    this.sql = _SQLiteCountBuilder.buildCount(
      params.source,
      params.filters
    );
  }
  static buildEmbeddedCount(source, filters) {
    return sql`(select count(*) from ${source}${sql.raw(" where ").if(filters)}${filters})`;
  }
  static buildCount(source, filters) {
    return sql`select count(*) from ${source}${sql.raw(" where ").if(filters)}${filters}`;
  }
  then(onfulfilled, onrejected) {
    return Promise.resolve(this.session.count(this.sql)).then(
      onfulfilled,
      onrejected
    );
  }
  catch(onRejected) {
    return this.then(void 0, onRejected);
  }
  finally(onFinally) {
    return this.then(
      (value) => {
        onFinally == null ? void 0 : onFinally();
        return value;
      },
      (reason) => {
        onFinally == null ? void 0 : onFinally();
        throw reason;
      }
    );
  }
};
__publicField(_SQLiteCountBuilder, _ub, "SQLiteCountBuilderAsync");
let SQLiteCountBuilder = _SQLiteCountBuilder;
_wb = entityKind;
class RelationalQueryBuilder {
  constructor(mode, fullSchema, schema2, tableNamesMap, table2, tableConfig, dialect, session2) {
    this.mode = mode;
    this.fullSchema = fullSchema;
    this.schema = schema2;
    this.tableNamesMap = tableNamesMap;
    this.table = table2;
    this.tableConfig = tableConfig;
    this.dialect = dialect;
    this.session = session2;
  }
  findMany(config) {
    return this.mode === "sync" ? new SQLiteSyncRelationalQuery(
      this.fullSchema,
      this.schema,
      this.tableNamesMap,
      this.table,
      this.tableConfig,
      this.dialect,
      this.session,
      config ? config : {},
      "many"
    ) : new SQLiteRelationalQuery(
      this.fullSchema,
      this.schema,
      this.tableNamesMap,
      this.table,
      this.tableConfig,
      this.dialect,
      this.session,
      config ? config : {},
      "many"
    );
  }
  findFirst(config) {
    return this.mode === "sync" ? new SQLiteSyncRelationalQuery(
      this.fullSchema,
      this.schema,
      this.tableNamesMap,
      this.table,
      this.tableConfig,
      this.dialect,
      this.session,
      config ? { ...config, limit: 1 } : { limit: 1 },
      "first"
    ) : new SQLiteRelationalQuery(
      this.fullSchema,
      this.schema,
      this.tableNamesMap,
      this.table,
      this.tableConfig,
      this.dialect,
      this.session,
      config ? { ...config, limit: 1 } : { limit: 1 },
      "first"
    );
  }
}
__publicField(RelationalQueryBuilder, _wb, "SQLiteAsyncRelationalQueryBuilder");
class SQLiteRelationalQuery extends (_yb = QueryPromise, _xb = entityKind, _yb) {
  constructor(fullSchema, schema2, tableNamesMap, table2, tableConfig, dialect, session2, config, mode) {
    super();
    /** @internal */
    __publicField(this, "mode");
    this.fullSchema = fullSchema;
    this.schema = schema2;
    this.tableNamesMap = tableNamesMap;
    this.table = table2;
    this.tableConfig = tableConfig;
    this.dialect = dialect;
    this.session = session2;
    this.config = config;
    this.mode = mode;
  }
  /** @internal */
  getSQL() {
    return this.dialect.buildRelationalQuery({
      fullSchema: this.fullSchema,
      schema: this.schema,
      tableNamesMap: this.tableNamesMap,
      table: this.table,
      tableConfig: this.tableConfig,
      queryConfig: this.config,
      tableAlias: this.tableConfig.tsName
    }).sql;
  }
  /** @internal */
  _prepare(isOneTimeQuery = false) {
    const { query, builtQuery } = this._toSQL();
    return this.session[isOneTimeQuery ? "prepareOneTimeQuery" : "prepareQuery"](
      builtQuery,
      void 0,
      this.mode === "first" ? "get" : "all",
      true,
      (rawRows, mapColumnValue) => {
        const rows = rawRows.map(
          (row) => mapRelationalRow(this.schema, this.tableConfig, row, query.selection, mapColumnValue)
        );
        if (this.mode === "first") {
          return rows[0];
        }
        return rows;
      }
    );
  }
  prepare() {
    return this._prepare(false);
  }
  _toSQL() {
    const query = this.dialect.buildRelationalQuery({
      fullSchema: this.fullSchema,
      schema: this.schema,
      tableNamesMap: this.tableNamesMap,
      table: this.table,
      tableConfig: this.tableConfig,
      queryConfig: this.config,
      tableAlias: this.tableConfig.tsName
    });
    const builtQuery = this.dialect.sqlToQuery(query.sql);
    return { query, builtQuery };
  }
  toSQL() {
    return this._toSQL().builtQuery;
  }
  /** @internal */
  executeRaw() {
    if (this.mode === "first") {
      return this._prepare(false).get();
    }
    return this._prepare(false).all();
  }
  async execute() {
    return this.executeRaw();
  }
}
__publicField(SQLiteRelationalQuery, _xb, "SQLiteAsyncRelationalQuery");
class SQLiteSyncRelationalQuery extends (_Ab = SQLiteRelationalQuery, _zb = entityKind, _Ab) {
  sync() {
    return this.executeRaw();
  }
}
__publicField(SQLiteSyncRelationalQuery, _zb, "SQLiteSyncRelationalQuery");
class SQLiteRaw extends (_Cb = QueryPromise, _Bb = entityKind, _Cb) {
  constructor(execute, getSQL, action, dialect, mapBatchResult) {
    super();
    /** @internal */
    __publicField(this, "config");
    this.execute = execute;
    this.getSQL = getSQL;
    this.dialect = dialect;
    this.mapBatchResult = mapBatchResult;
    this.config = { action };
  }
  getQuery() {
    return { ...this.dialect.sqlToQuery(this.getSQL()), method: this.config.action };
  }
  mapResult(result, isFromBatch) {
    return isFromBatch ? this.mapBatchResult(result) : result;
  }
  _prepare() {
    return this;
  }
  /** @internal */
  isResponseInArrayMode() {
    return false;
  }
}
__publicField(SQLiteRaw, _Bb, "SQLiteRaw");
_Db = entityKind;
class BaseSQLiteDatabase {
  constructor(resultKind, dialect, session2, schema2) {
    __publicField(this, "query");
    this.resultKind = resultKind;
    this.dialect = dialect;
    this.session = session2;
    this._ = schema2 ? {
      schema: schema2.schema,
      fullSchema: schema2.fullSchema,
      tableNamesMap: schema2.tableNamesMap
    } : {
      schema: void 0,
      fullSchema: {},
      tableNamesMap: {}
    };
    this.query = {};
    const query = this.query;
    if (this._.schema) {
      for (const [tableName, columns] of Object.entries(this._.schema)) {
        query[tableName] = new RelationalQueryBuilder(
          resultKind,
          schema2.fullSchema,
          this._.schema,
          this._.tableNamesMap,
          schema2.fullSchema[tableName],
          columns,
          dialect,
          session2
        );
      }
    }
  }
  /**
   * Creates a subquery that defines a temporary named result set as a CTE.
   *
   * It is useful for breaking down complex queries into simpler parts and for reusing the result set in subsequent parts of the query.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
   *
   * @param alias The alias for the subquery.
   *
   * Failure to provide an alias will result in a DrizzleTypeError, preventing the subquery from being referenced in other queries.
   *
   * @example
   *
   * ```ts
   * // Create a subquery with alias 'sq' and use it in the select query
   * const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
   *
   * const result = await db.with(sq).select().from(sq);
   * ```
   *
   * To select arbitrary SQL values as fields in a CTE and reference them in other CTEs or in the main query, you need to add aliases to them:
   *
   * ```ts
   * // Select an arbitrary SQL value as a field in a CTE and reference it in the main query
   * const sq = db.$with('sq').as(db.select({
   *   name: sql<string>`upper(${users.name})`.as('name'),
   * })
   * .from(users));
   *
   * const result = await db.with(sq).select({ name: sq.name }).from(sq);
   * ```
   */
  $with(alias) {
    const self = this;
    return {
      as(qb) {
        if (typeof qb === "function") {
          qb = qb(new QueryBuilder(self.dialect));
        }
        return new Proxy(
          new WithSubquery(qb.getSQL(), qb.getSelectedFields(), alias, true),
          new SelectionProxyHandler({ alias, sqlAliasedBehavior: "alias", sqlBehavior: "error" })
        );
      }
    };
  }
  $count(source, filters) {
    return new SQLiteCountBuilder({ source, filters, session: this.session });
  }
  /**
   * Incorporates a previously defined CTE (using `$with`) into the main query.
   *
   * This method allows the main query to reference a temporary named result set.
   *
   * See docs: {@link https://orm.drizzle.team/docs/select#with-clause}
   *
   * @param queries The CTEs to incorporate into the main query.
   *
   * @example
   *
   * ```ts
   * // Define a subquery 'sq' as a CTE using $with
   * const sq = db.$with('sq').as(db.select().from(users).where(eq(users.id, 42)));
   *
   * // Incorporate the CTE 'sq' into the main query and select from it
   * const result = await db.with(sq).select().from(sq);
   * ```
   */
  with(...queries) {
    const self = this;
    function select(fields) {
      return new SQLiteSelectBuilder({
        fields: fields ?? void 0,
        session: self.session,
        dialect: self.dialect,
        withList: queries
      });
    }
    function selectDistinct(fields) {
      return new SQLiteSelectBuilder({
        fields: fields ?? void 0,
        session: self.session,
        dialect: self.dialect,
        withList: queries,
        distinct: true
      });
    }
    function update(table2) {
      return new SQLiteUpdateBuilder(table2, self.session, self.dialect, queries);
    }
    function insert(into) {
      return new SQLiteInsertBuilder(into, self.session, self.dialect, queries);
    }
    function delete_(from) {
      return new SQLiteDeleteBase(from, self.session, self.dialect, queries);
    }
    return { select, selectDistinct, update, insert, delete: delete_ };
  }
  select(fields) {
    return new SQLiteSelectBuilder({ fields: fields ?? void 0, session: this.session, dialect: this.dialect });
  }
  selectDistinct(fields) {
    return new SQLiteSelectBuilder({
      fields: fields ?? void 0,
      session: this.session,
      dialect: this.dialect,
      distinct: true
    });
  }
  /**
   * Creates an update query.
   *
   * Calling this method without `.where()` clause will update all rows in a table. The `.where()` clause specifies which rows should be updated.
   *
   * Use `.set()` method to specify which values to update.
   *
   * See docs: {@link https://orm.drizzle.team/docs/update}
   *
   * @param table The table to update.
   *
   * @example
   *
   * ```ts
   * // Update all rows in the 'cars' table
   * await db.update(cars).set({ color: 'red' });
   *
   * // Update rows with filters and conditions
   * await db.update(cars).set({ color: 'red' }).where(eq(cars.brand, 'BMW'));
   *
   * // Update with returning clause
   * const updatedCar: Car[] = await db.update(cars)
   *   .set({ color: 'red' })
   *   .where(eq(cars.id, 1))
   *   .returning();
   * ```
   */
  update(table2) {
    return new SQLiteUpdateBuilder(table2, this.session, this.dialect);
  }
  /**
   * Creates an insert query.
   *
   * Calling this method will create new rows in a table. Use `.values()` method to specify which values to insert.
   *
   * See docs: {@link https://orm.drizzle.team/docs/insert}
   *
   * @param table The table to insert into.
   *
   * @example
   *
   * ```ts
   * // Insert one row
   * await db.insert(cars).values({ brand: 'BMW' });
   *
   * // Insert multiple rows
   * await db.insert(cars).values([{ brand: 'BMW' }, { brand: 'Porsche' }]);
   *
   * // Insert with returning clause
   * const insertedCar: Car[] = await db.insert(cars)
   *   .values({ brand: 'BMW' })
   *   .returning();
   * ```
   */
  insert(into) {
    return new SQLiteInsertBuilder(into, this.session, this.dialect);
  }
  /**
   * Creates a delete query.
   *
   * Calling this method without `.where()` clause will delete all rows in a table. The `.where()` clause specifies which rows should be deleted.
   *
   * See docs: {@link https://orm.drizzle.team/docs/delete}
   *
   * @param table The table to delete from.
   *
   * @example
   *
   * ```ts
   * // Delete all rows in the 'cars' table
   * await db.delete(cars);
   *
   * // Delete rows with filters and conditions
   * await db.delete(cars).where(eq(cars.color, 'green'));
   *
   * // Delete with returning clause
   * const deletedCar: Car[] = await db.delete(cars)
   *   .where(eq(cars.id, 1))
   *   .returning();
   * ```
   */
  delete(from) {
    return new SQLiteDeleteBase(from, this.session, this.dialect);
  }
  run(query) {
    const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
    if (this.resultKind === "async") {
      return new SQLiteRaw(
        async () => this.session.run(sequel),
        () => sequel,
        "run",
        this.dialect,
        this.session.extractRawRunValueFromBatchResult.bind(this.session)
      );
    }
    return this.session.run(sequel);
  }
  all(query) {
    const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
    if (this.resultKind === "async") {
      return new SQLiteRaw(
        async () => this.session.all(sequel),
        () => sequel,
        "all",
        this.dialect,
        this.session.extractRawAllValueFromBatchResult.bind(this.session)
      );
    }
    return this.session.all(sequel);
  }
  get(query) {
    const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
    if (this.resultKind === "async") {
      return new SQLiteRaw(
        async () => this.session.get(sequel),
        () => sequel,
        "get",
        this.dialect,
        this.session.extractRawGetValueFromBatchResult.bind(this.session)
      );
    }
    return this.session.get(sequel);
  }
  values(query) {
    const sequel = typeof query === "string" ? sql.raw(query) : query.getSQL();
    if (this.resultKind === "async") {
      return new SQLiteRaw(
        async () => this.session.values(sequel),
        () => sequel,
        "values",
        this.dialect,
        this.session.extractRawValuesValueFromBatchResult.bind(this.session)
      );
    }
    return this.session.values(sequel);
  }
  transaction(transaction2, config) {
    return this.session.transaction(transaction2, config);
  }
}
__publicField(BaseSQLiteDatabase, _Db, "BaseSQLiteDatabase");
_Eb = entityKind;
class IndexBuilderOn {
  constructor(name, unique) {
    this.name = name;
    this.unique = unique;
  }
  on(...columns) {
    return new IndexBuilder(this.name, columns, this.unique);
  }
}
__publicField(IndexBuilderOn, _Eb, "SQLiteIndexBuilderOn");
_Fb = entityKind;
class IndexBuilder {
  constructor(name, columns, unique) {
    /** @internal */
    __publicField(this, "config");
    this.config = {
      name,
      columns,
      unique,
      where: void 0
    };
  }
  /**
   * Condition for partial index.
   */
  where(condition) {
    this.config.where = condition;
    return this;
  }
  /** @internal */
  build(table2) {
    return new Index(this.config, table2);
  }
}
__publicField(IndexBuilder, _Fb, "SQLiteIndexBuilder");
_Gb = entityKind;
class Index {
  constructor(config, table2) {
    __publicField(this, "config");
    this.config = { ...config, table: table2 };
  }
}
__publicField(Index, _Gb, "SQLiteIndex");
function index(name) {
  return new IndexBuilderOn(name, false);
}
function uniqueIndex(name) {
  return new IndexBuilderOn(name, true);
}
class ExecuteResultSync extends (_Ib = QueryPromise, _Hb = entityKind, _Ib) {
  constructor(resultCb) {
    super();
    this.resultCb = resultCb;
  }
  async execute() {
    return this.resultCb();
  }
  sync() {
    return this.resultCb();
  }
}
__publicField(ExecuteResultSync, _Hb, "ExecuteResultSync");
_Jb = entityKind;
class SQLitePreparedQuery {
  constructor(mode, executeMethod, query) {
    /** @internal */
    __publicField(this, "joinsNotNullableMap");
    this.mode = mode;
    this.executeMethod = executeMethod;
    this.query = query;
  }
  getQuery() {
    return this.query;
  }
  mapRunResult(result, _isFromBatch) {
    return result;
  }
  mapAllResult(_result, _isFromBatch) {
    throw new Error("Not implemented");
  }
  mapGetResult(_result, _isFromBatch) {
    throw new Error("Not implemented");
  }
  execute(placeholderValues) {
    if (this.mode === "async") {
      return this[this.executeMethod](placeholderValues);
    }
    return new ExecuteResultSync(() => this[this.executeMethod](placeholderValues));
  }
  mapResult(response, isFromBatch) {
    switch (this.executeMethod) {
      case "run": {
        return this.mapRunResult(response, isFromBatch);
      }
      case "all": {
        return this.mapAllResult(response, isFromBatch);
      }
      case "get": {
        return this.mapGetResult(response, isFromBatch);
      }
    }
  }
}
__publicField(SQLitePreparedQuery, _Jb, "PreparedQuery");
_Kb = entityKind;
class SQLiteSession {
  constructor(dialect) {
    this.dialect = dialect;
  }
  prepareOneTimeQuery(query, fields, executeMethod, isResponseInArrayMode) {
    return this.prepareQuery(query, fields, executeMethod, isResponseInArrayMode);
  }
  run(query) {
    const staticQuery = this.dialect.sqlToQuery(query);
    try {
      return this.prepareOneTimeQuery(staticQuery, void 0, "run", false).run();
    } catch (err) {
      throw new DrizzleError({ cause: err, message: `Failed to run the query '${staticQuery.sql}'` });
    }
  }
  /** @internal */
  extractRawRunValueFromBatchResult(result) {
    return result;
  }
  all(query) {
    return this.prepareOneTimeQuery(this.dialect.sqlToQuery(query), void 0, "run", false).all();
  }
  /** @internal */
  extractRawAllValueFromBatchResult(_result) {
    throw new Error("Not implemented");
  }
  get(query) {
    return this.prepareOneTimeQuery(this.dialect.sqlToQuery(query), void 0, "run", false).get();
  }
  /** @internal */
  extractRawGetValueFromBatchResult(_result) {
    throw new Error("Not implemented");
  }
  values(query) {
    return this.prepareOneTimeQuery(this.dialect.sqlToQuery(query), void 0, "run", false).values();
  }
  async count(sql2) {
    const result = await this.values(sql2);
    return result[0][0];
  }
  /** @internal */
  extractRawValuesValueFromBatchResult(_result) {
    throw new Error("Not implemented");
  }
}
__publicField(SQLiteSession, _Kb, "SQLiteSession");
class SQLiteTransaction extends (_Mb = BaseSQLiteDatabase, _Lb = entityKind, _Mb) {
  constructor(resultType, dialect, session2, schema2, nestedIndex = 0) {
    super(resultType, dialect, session2, schema2);
    this.schema = schema2;
    this.nestedIndex = nestedIndex;
  }
  rollback() {
    throw new TransactionRollbackError();
  }
}
__publicField(SQLiteTransaction, _Lb, "SQLiteTransaction");
class BetterSQLiteSession extends (_Ob = SQLiteSession, _Nb = entityKind, _Ob) {
  constructor(client, dialect, schema2, options = {}) {
    super(dialect);
    __publicField(this, "logger");
    this.client = client;
    this.schema = schema2;
    this.logger = options.logger ?? new NoopLogger();
  }
  prepareQuery(query, fields, executeMethod, isResponseInArrayMode, customResultMapper) {
    const stmt = this.client.prepare(query.sql);
    return new PreparedQuery(
      stmt,
      query,
      this.logger,
      fields,
      executeMethod,
      isResponseInArrayMode,
      customResultMapper
    );
  }
  transaction(transaction2, config = {}) {
    const tx = new BetterSQLiteTransaction("sync", this.dialect, this, this.schema);
    const nativeTx = this.client.transaction(transaction2);
    return nativeTx[config.behavior ?? "deferred"](tx);
  }
}
__publicField(BetterSQLiteSession, _Nb, "BetterSQLiteSession");
const _BetterSQLiteTransaction = class _BetterSQLiteTransaction extends (_Qb = SQLiteTransaction, _Pb = entityKind, _Qb) {
  transaction(transaction2) {
    const savepointName = `sp${this.nestedIndex}`;
    const tx = new _BetterSQLiteTransaction("sync", this.dialect, this.session, this.schema, this.nestedIndex + 1);
    this.session.run(sql.raw(`savepoint ${savepointName}`));
    try {
      const result = transaction2(tx);
      this.session.run(sql.raw(`release savepoint ${savepointName}`));
      return result;
    } catch (err) {
      this.session.run(sql.raw(`rollback to savepoint ${savepointName}`));
      throw err;
    }
  }
};
__publicField(_BetterSQLiteTransaction, _Pb, "BetterSQLiteTransaction");
let BetterSQLiteTransaction = _BetterSQLiteTransaction;
class PreparedQuery extends (_Sb = SQLitePreparedQuery, _Rb = entityKind, _Sb) {
  constructor(stmt, query, logger, fields, executeMethod, _isResponseInArrayMode, customResultMapper) {
    super("sync", executeMethod, query);
    this.stmt = stmt;
    this.logger = logger;
    this.fields = fields;
    this._isResponseInArrayMode = _isResponseInArrayMode;
    this.customResultMapper = customResultMapper;
  }
  run(placeholderValues) {
    const params = fillPlaceholders(this.query.params, placeholderValues ?? {});
    this.logger.logQuery(this.query.sql, params);
    return this.stmt.run(...params);
  }
  all(placeholderValues) {
    const { fields, joinsNotNullableMap, query, logger, stmt, customResultMapper } = this;
    if (!fields && !customResultMapper) {
      const params = fillPlaceholders(query.params, placeholderValues ?? {});
      logger.logQuery(query.sql, params);
      return stmt.all(...params);
    }
    const rows = this.values(placeholderValues);
    if (customResultMapper) {
      return customResultMapper(rows);
    }
    return rows.map((row) => mapResultRow(fields, row, joinsNotNullableMap));
  }
  get(placeholderValues) {
    const params = fillPlaceholders(this.query.params, placeholderValues ?? {});
    this.logger.logQuery(this.query.sql, params);
    const { fields, stmt, joinsNotNullableMap, customResultMapper } = this;
    if (!fields && !customResultMapper) {
      return stmt.get(...params);
    }
    const row = stmt.raw().get(...params);
    if (!row) {
      return void 0;
    }
    if (customResultMapper) {
      return customResultMapper([row]);
    }
    return mapResultRow(fields, row, joinsNotNullableMap);
  }
  values(placeholderValues) {
    const params = fillPlaceholders(this.query.params, placeholderValues ?? {});
    this.logger.logQuery(this.query.sql, params);
    return this.stmt.raw().all(...params);
  }
  /** @internal */
  isResponseInArrayMode() {
    return this._isResponseInArrayMode;
  }
}
__publicField(PreparedQuery, _Rb, "BetterSQLitePreparedQuery");
class BetterSQLite3Database extends (_Ub = BaseSQLiteDatabase, _Tb = entityKind, _Ub) {
}
__publicField(BetterSQLite3Database, _Tb, "BetterSQLite3Database");
function construct(client, config = {}) {
  const dialect = new SQLiteSyncDialect({ casing: config.casing });
  let logger;
  if (config.logger === true) {
    logger = new DefaultLogger();
  } else if (config.logger !== false) {
    logger = config.logger;
  }
  let schema2;
  if (config.schema) {
    const tablesConfig = extractTablesRelationalConfig(
      config.schema,
      createTableRelationsHelpers
    );
    schema2 = {
      fullSchema: config.schema,
      schema: tablesConfig.tables,
      tableNamesMap: tablesConfig.tableNamesMap
    };
  }
  const session2 = new BetterSQLiteSession(client, dialect, schema2, { logger });
  const db = new BetterSQLite3Database("sync", dialect, session2, schema2);
  db.$client = client;
  return db;
}
function drizzle(...params) {
  if (params[0] === void 0 || typeof params[0] === "string") {
    const instance = params[0] === void 0 ? new Client() : new Client(params[0]);
    return construct(instance, params[1]);
  }
  if (isConfig(params[0])) {
    const { connection, client, ...drizzleConfig } = params[0];
    if (client)
      return construct(client, drizzleConfig);
    if (typeof connection === "object") {
      const { source, ...options } = connection;
      const instance2 = new Client(source, options);
      return construct(instance2, drizzleConfig);
    }
    const instance = new Client(connection);
    return construct(instance, drizzleConfig);
  }
  return construct(params[0], params[1]);
}
((drizzle2) => {
  function mock(config) {
    return construct({}, config);
  }
  drizzle2.mock = mock;
})(drizzle || (drizzle = {}));
const DB_BACKUP_MAGIC = Buffer.from("APEBAK01");
const PBKDF2_ITERATIONS = 1e5;
const PBKDF2_KEY_LENGTH = 32;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const SQLITE_HEADER = Buffer.from("SQLite format 3\0");
const BACKUP_ENCRYPTION_KEY = "ApeAI@ss3t#2024!Encrypt$Key&Secr3t";
function deriveKey(salt) {
  return crypto$1.pbkdf2Sync(BACKUP_ENCRYPTION_KEY, salt, PBKDF2_ITERATIONS, PBKDF2_KEY_LENGTH, "sha256");
}
function encryptDatabase(filePath) {
  const data = fs$1.readFileSync(filePath);
  const salt = crypto$1.randomBytes(SALT_LENGTH);
  const iv = crypto$1.randomBytes(IV_LENGTH);
  const key = deriveKey(salt);
  const cipher = crypto$1.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([DB_BACKUP_MAGIC, salt, iv, authTag, encrypted]);
}
function decryptDatabase(encryptedData) {
  if (encryptedData.length < 52) {
    throw new Error("无效的备份文件格式");
  }
  const magic = encryptedData.slice(0, 8);
  if (!magic.equals(DB_BACKUP_MAGIC)) {
    throw new Error("无效的备份文件格式");
  }
  const salt = encryptedData.slice(8, 24);
  const iv = encryptedData.slice(24, 36);
  const authTag = encryptedData.slice(36, 52);
  const encrypted = encryptedData.slice(52);
  const key = deriveKey(salt);
  const decipher = crypto$1.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  if (!decrypted.slice(0, 16).equals(SQLITE_HEADER)) {
    throw new Error("备份文件解密失败");
  }
  return decrypted;
}
function getDefaultStoragePath() {
  return path$1.join(app.getPath("userData"), "assets");
}
function getSettings() {
  const settings = {
    storagePath: getDefaultStoragePath(),
    theme: "system"
  };
  try {
    const db = getSqlite();
    const rows = db.prepare("SELECT key, value FROM app_settings").all();
    for (const row of rows) {
      if (row.key === "storagePath") settings.storagePath = row.value;
      if (row.key === "theme") settings.theme = row.value;
    }
  } catch (error) {
    console.warn("无法从数据库读取设置，使用默认值:", error);
  }
  return settings;
}
function ensureStoragePathExists() {
  const storagePath = getDefaultStoragePath();
  if (!fs$1.existsSync(storagePath)) {
    fs$1.mkdirSync(storagePath, { recursive: true });
  }
}
function updateSetting(key, value) {
  const db = getSqlite();
  db.prepare(
    "INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?"
  ).run(key, value, value);
}
async function backupDatabase() {
  const dbPath = getDbPath();
  const result = await dialog.showSaveDialog({
    title: "备份数据库",
    defaultPath: `ai-asset-manager-backup-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.bak`,
    filters: [{ name: "加密备份文件", extensions: ["bak"] }]
  });
  if (result.canceled || !result.filePath) return null;
  const encryptedData = encryptDatabase(dbPath);
  fs$1.writeFileSync(result.filePath, encryptedData);
  return result.filePath;
}
async function restoreDatabase() {
  const result = await dialog.showOpenDialog({
    title: "恢复数据库",
    filters: [{ name: "加密备份文件", extensions: ["bak"] }, { name: "所有文件", extensions: ["*"] }],
    properties: ["openFile"]
  });
  if (result.canceled || result.filePaths.length === 0) return false;
  const backupPath = result.filePaths[0];
  const currentDbPath = getDbPath();
  if (!fs$1.existsSync(backupPath)) {
    throw new AppError("备份文件不存在", ErrorCode.NOT_FOUND);
  }
  const encryptedData = fs$1.readFileSync(backupPath);
  const decryptedData = decryptDatabase(encryptedData);
  closeDatabase();
  fs$1.writeFileSync(currentDbPath, decryptedData);
  initDatabase();
  const win2 = BrowserWindow.getAllWindows()[0];
  if (win2) {
    win2.webContents.send("database-restored");
  }
  return true;
}
function validateStoragePath(dirPath) {
  try {
    if (!dirPath || dirPath.trim().length === 0) {
      return { valid: false, error: "路径不能为空" };
    }
    if (!fs$1.existsSync(dirPath)) {
      try {
        fs$1.mkdirSync(dirPath, { recursive: true });
      } catch {
        return { valid: false, error: "无法创建目录" };
      }
    }
    const testFile = path$1.join(dirPath, ".test-write");
    try {
      fs$1.writeFileSync(testFile, "test");
      fs$1.unlinkSync(testFile);
    } catch {
      return { valid: false, error: "目录没有写入权限" };
    }
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error instanceof Error ? error.message : "未知错误" };
  }
}
function updateStoragePath(newPath) {
  const validation = validateStoragePath(newPath);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }
  const normalizedPath = path$1.normalize(newPath);
  if (!fs$1.existsSync(normalizedPath)) {
    fs$1.mkdirSync(normalizedPath, { recursive: true });
  }
  updateSetting("storagePath", normalizedPath);
  return { success: true };
}
function checkMigrationNeeded() {
  const db = getSqlite();
  const settings = getSettings();
  const allAssets = db.prepare("SELECT file_path as filePath FROM assets").all();
  if (allAssets.length === 0) return false;
  for (const asset of allAssets) {
    if (!path$1.isAbsolute(asset.filePath)) continue;
    if (!asset.filePath.startsWith(settings.storagePath)) {
      return true;
    }
  }
  return false;
}
async function selectStoragePathDialog() {
  const result = await dialog.showOpenDialog({
    title: "选择资产存储目录",
    properties: ["openDirectory", "createDirectory"]
  });
  if (result.canceled || !result.filePaths.length) {
    return null;
  }
  return result.filePaths[0];
}
function toRelativePath(absolutePath) {
  const settings = getSettings();
  const storagePath = settings.storagePath;
  const normalizedStorage = storagePath.replace(/\\/g, "/").replace(/\/$/, "");
  const normalizedPath = absolutePath.replace(/\\/g, "/");
  if (normalizedPath.startsWith(normalizedStorage + "/")) {
    return normalizedPath.slice(normalizedStorage.length + 1);
  }
  if (normalizedPath.startsWith(normalizedStorage)) {
    return normalizedPath.slice(normalizedStorage.length).replace(/^\/+/, "");
  }
  return absolutePath;
}
function toAbsolutePath(relativePath) {
  const settings = getSettings();
  const storagePath = settings.storagePath;
  const normalizedStorage = storagePath.replace(/\\/g, "/").replace(/\/$/, "");
  const normalizedPath = relativePath.replace(/\\/g, "/");
  if (path$1.isAbsolute(relativePath) && normalizedPath.startsWith(normalizedStorage)) {
    return relativePath;
  }
  return path$1.join(storagePath, relativePath);
}
const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  coverPath: text("cover_path"),
  storagePath: text("storage_path"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  deletedAt: text("deleted_at")
});
const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id),
  parentId: text("parent_id"),
  name: text("name").notNull(),
  contentType: text("content_type").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  deletedAt: text("deleted_at")
});
const idxCategoriesProjectParent = index("idx_categories_project_parent").on(categories.projectId, categories.parentId);
const idxCategoriesSort = index("idx_categories_sort").on(categories.sortOrder);
const prompts = sqliteTable("prompts", {
  id: text("id").primaryKey(),
  categoryId: text("category_id").notNull().references(() => categories.id),
  name: text("name").notNull(),
  latestVersionId: text("latest_version_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  deletedAt: text("deleted_at")
});
const idxPromptsCategory = index("idx_prompts_category").on(prompts.categoryId);
const versions = sqliteTable("versions", {
  id: text("id").primaryKey(),
  promptId: text("prompt_id").notNull().references(() => prompts.id),
  versionNumber: integer("version_number").notNull(),
  content: text("content").notNull(),
  note: text("note"),
  createdAt: text("created_at").notNull()
});
const idxVersionsPromptNumber = index("idx_versions_prompt_number").on(versions.promptId, versions.versionNumber);
const assets = sqliteTable("assets", {
  id: text("id").primaryKey(),
  versionId: text("version_id").notNull().references(() => versions.id),
  name: text("name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size").notNull().default(0),
  fileType: text("file_type").notNull(),
  contentType: text("content_type").notNull(),
  createdAt: text("created_at").notNull()
});
const idxAssetsVersion = index("idx_assets_version").on(assets.versionId);
const idxAssetsContentType = index("idx_assets_content_type").on(assets.contentType);
const tags = sqliteTable("tags", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id),
  name: text("name").notNull(),
  color: text("color").notNull().default("#6366f1"),
  createdAt: text("created_at").notNull()
});
const promptTags = sqliteTable("prompt_tags", {
  promptId: text("prompt_id").notNull().references(() => prompts.id),
  tagId: text("tag_id").notNull().references(() => tags.id)
});
const idxPromptTagsPk = uniqueIndex("idx_prompt_tags_pk").on(promptTags.promptId, promptTags.tagId);
const assetTags = sqliteTable("asset_tags", {
  assetId: text("asset_id").notNull().references(() => assets.id),
  tagId: text("tag_id").notNull().references(() => tags.id)
});
const idxAssetTagsPk = uniqueIndex("idx_asset_tags_pk").on(assetTags.assetId, assetTags.tagId);
const paramTemplates = sqliteTable("param_templates", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id),
  contentType: text("content_type").notNull(),
  createdAt: text("created_at").notNull()
});
const idxParamTemplatesProjectType = uniqueIndex("idx_param_templates_project_type").on(paramTemplates.projectId, paramTemplates.contentType);
const paramFields = sqliteTable("param_fields", {
  id: text("id").primaryKey(),
  templateId: text("template_id").notNull().references(() => paramTemplates.id),
  name: text("name").notNull(),
  fieldType: text("field_type").notNull(),
  options: text("options"),
  required: integer("required").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  isDeleted: integer("is_deleted").notNull().default(0)
});
const paramValues = sqliteTable("param_values", {
  id: text("id").primaryKey(),
  versionId: text("version_id").notNull().references(() => versions.id),
  fieldId: text("field_id").notNull().references(() => paramFields.id),
  value: text("value")
});
const idxParamValuesVersionField = uniqueIndex("idx_param_values_version_field").on(paramValues.versionId, paramValues.fieldId);
const templateCategories = sqliteTable("template_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  contentType: text("content_type").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull()
});
const publicTemplates = sqliteTable("public_templates", {
  id: text("id").primaryKey(),
  categoryId: text("category_id").notNull().references(() => templateCategories.id),
  name: text("name").notNull(),
  contentType: text("content_type").notNull(),
  content: text("content").notNull(),
  description: text("description"),
  useCount: integer("use_count").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  deletedAt: text("deleted_at")
});
const templateParamValues = sqliteTable("template_param_values", {
  id: text("id").primaryKey(),
  templateId: text("template_id").notNull().references(() => publicTemplates.id),
  fieldName: text("field_name").notNull(),
  fieldType: text("field_type").notNull(),
  value: text("value")
});
const activityLogs = sqliteTable("activity_logs", {
  id: text("id").primaryKey(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  targetName: text("target_name"),
  detail: text("detail"),
  createdAt: text("created_at").notNull()
});
const idxActivityLogsCreated = index("idx_activity_logs_created").on(activityLogs.createdAt);
const idxActivityLogsTarget = index("idx_activity_logs_target").on(activityLogs.targetType, activityLogs.action);
const creationBrowserProfiles = sqliteTable("creation_browser_profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});
const creationAccounts = sqliteTable("creation_accounts", {
  id: text("id").primaryKey(),
  platform: text("platform").notNull(),
  platformName: text("platform_name").notNull(),
  accountName: text("account_name").notNull(),
  profileId: text("profile_id").notNull().references(() => creationBrowserProfiles.id),
  remarks: text("remarks"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});
const creationPresetPlatforms = sqliteTable("creation_preset_platforms", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  icon: text("icon"),
  sortOrder: integer("sort_order").notNull().default(0)
});
const creationBookmarks = sqliteTable("creation_bookmarks", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  createdAt: text("created_at").notNull()
});
const creationHistory = sqliteTable("creation_history", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull().references(() => creationAccounts.id),
  platform: text("platform").notNull(),
  url: text("url").notNull(),
  projectId: text("project_id").references(() => projects.id),
  action: text("action").notNull(),
  snapshot: text("snapshot"),
  createdAt: text("created_at").notNull()
});
const aiProviders = sqliteTable("ai_providers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  apiBase: text("api_base").notNull(),
  apiKey: text("api_key").notNull(),
  models: text("models").notNull(),
  enabled: integer("enabled").notNull().default(1),
  isBuiltin: integer("is_builtin").notNull().default(0),
  isDefault: integer("is_default").notNull().default(0),
  defaultModel: text("default_model"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});
const aiConversations = sqliteTable("ai_conversations", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull().default("chat"),
  contextType: text("context_type"),
  contextId: text("context_id"),
  providerId: text("provider_id").references(() => aiProviders.id),
  modelId: text("model_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});
const idxAiConversationsType = index("idx_ai_conversations_type").on(aiConversations.type);
const idxAiConversationsContext = index("idx_ai_conversations_context").on(aiConversations.contextType, aiConversations.contextId);
const aiMessages = sqliteTable("ai_messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull().references(() => aiConversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  tokens: integer("tokens"),
  createdAt: text("created_at").notNull()
});
const idxAiMessagesConversation = index("idx_ai_messages_conversation").on(aiMessages.conversationId);
const schema = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  activityLogs,
  aiConversations,
  aiMessages,
  aiProviders,
  assetTags,
  assets,
  categories,
  creationAccounts,
  creationBookmarks,
  creationBrowserProfiles,
  creationHistory,
  creationPresetPlatforms,
  idxActivityLogsCreated,
  idxActivityLogsTarget,
  idxAiConversationsContext,
  idxAiConversationsType,
  idxAiMessagesConversation,
  idxAssetTagsPk,
  idxAssetsContentType,
  idxAssetsVersion,
  idxCategoriesProjectParent,
  idxCategoriesSort,
  idxParamTemplatesProjectType,
  idxParamValuesVersionField,
  idxPromptTagsPk,
  idxPromptsCategory,
  idxVersionsPromptNumber,
  paramFields,
  paramTemplates,
  paramValues,
  projects,
  promptTags,
  prompts,
  publicTemplates,
  tags,
  templateCategories,
  templateParamValues,
  versions
}, Symbol.toStringTag, { value: "Module" }));
let dbInstance = null;
let sqliteInstance = null;
function resolveDbPath() {
  const userDataPath = app.getPath("userData");
  return path$1.join(userDataPath, "ai-asset-manager.db");
}
function getDbPath() {
  return resolveDbPath();
}
function ensureDataDir() {
  const userDataPath = app.getPath("userData");
  if (!fs$1.existsSync(userDataPath)) {
    fs$1.mkdirSync(userDataPath, { recursive: true });
  }
}
function initDatabase() {
  if (dbInstance) return dbInstance;
  try {
    const dbDir = path$1.dirname(resolveDbPath());
    if (!fs$1.existsSync(dbDir)) {
      fs$1.mkdirSync(dbDir, { recursive: true });
    }
    const dbPath = resolveDbPath();
    ensureDataDir();
    sqliteInstance = new Database$1(dbPath);
    try {
      sqliteInstance.pragma("key='ApeAi@2026$SecureKey!'");
      sqliteInstance.pragma("journal_mode = WAL");
    } catch {
      sqliteInstance.close();
      sqliteInstance = new Database$1(dbPath);
      sqliteInstance.pragma("rekey='ApeAi@2026$SecureKey!'");
      sqliteInstance.pragma("key='ApeAi@2026$SecureKey!'");
      sqliteInstance.pragma("journal_mode = WAL");
    }
    sqliteInstance.pragma("foreign_keys = ON");
    dbInstance = drizzle(sqliteInstance);
    createTables(sqliteInstance);
    runMigrations(sqliteInstance);
    seedDefaultData(sqliteInstance);
    validateSchemaConsistency(sqliteInstance);
    try {
      ensureStoragePathExists();
    } catch (error) {
      console.warn("确保存储路径存在失败:", error);
    }
    return dbInstance;
  } catch (error) {
    console.error("Database initialization failed:", error);
    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    throw error;
  }
}
function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      cover_path TEXT,
      storage_path TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      parent_id TEXT,
      name TEXT NOT NULL,
      content_type TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_categories_project_parent ON categories(project_id, parent_id);
    CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(sort_order);

    CREATE TABLE IF NOT EXISTS prompts (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      latest_version_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category_id);

    CREATE TABLE IF NOT EXISTS versions (
      id TEXT PRIMARY KEY,
      prompt_id TEXT NOT NULL REFERENCES prompts(id),
      version_number INTEGER NOT NULL,
      content TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_versions_prompt_number ON versions(prompt_id, version_number);

    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      version_id TEXT NOT NULL REFERENCES versions(id),
      name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      file_type TEXT NOT NULL,
      content_type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_assets_version ON assets(version_id);
    CREATE INDEX IF NOT EXISTS idx_assets_content_type ON assets(content_type);

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prompt_tags (
      prompt_id TEXT NOT NULL REFERENCES prompts(id),
      tag_id TEXT NOT NULL REFERENCES tags(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_prompt_tags_pk ON prompt_tags(prompt_id, tag_id);

    CREATE TABLE IF NOT EXISTS asset_tags (
      asset_id TEXT NOT NULL REFERENCES assets(id),
      tag_id TEXT NOT NULL REFERENCES tags(id)
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_asset_tags_pk ON asset_tags(asset_id, tag_id);

    CREATE TABLE IF NOT EXISTS param_templates (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id),
      content_type TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_param_templates_project_type ON param_templates(project_id, content_type);

    CREATE TABLE IF NOT EXISTS param_fields (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL REFERENCES param_templates(id),
      name TEXT NOT NULL,
      field_type TEXT NOT NULL,
      options TEXT,
      required INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS param_values (
      id TEXT PRIMARY KEY,
      version_id TEXT NOT NULL REFERENCES versions(id),
      field_id TEXT NOT NULL REFERENCES param_fields(id),
      value TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_param_values_version_field ON param_values(version_id, field_id);

    CREATE TABLE IF NOT EXISTS template_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content_type TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_templates (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES template_categories(id),
      name TEXT NOT NULL,
      content_type TEXT NOT NULL,
      content TEXT NOT NULL,
      description TEXT,
      use_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS template_param_values (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL REFERENCES public_templates(id),
      field_name TEXT NOT NULL,
      field_type TEXT NOT NULL,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      target_name TEXT,
      detail TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_activity_logs_target ON activity_logs(target_type, action);

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    -- AI创作台相关表
    CREATE TABLE IF NOT EXISTS creation_browser_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creation_accounts (
      id TEXT PRIMARY KEY,
      platform TEXT NOT NULL,
      platform_name TEXT NOT NULL,
      account_name TEXT NOT NULL,
      profile_id TEXT NOT NULL REFERENCES creation_browser_profiles(id),
      remarks TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creation_preset_platforms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      icon TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS creation_bookmarks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS creation_history (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES creation_accounts(id),
      platform TEXT NOT NULL,
      url TEXT NOT NULL,
      project_id TEXT REFERENCES projects(id),
      action TEXT NOT NULL,
      snapshot TEXT,
      created_at TEXT NOT NULL
    );

    -- AI功能相关表
    CREATE TABLE IF NOT EXISTS ai_providers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      api_base TEXT NOT NULL,
      api_key TEXT NOT NULL,
      models TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      is_builtin INTEGER NOT NULL DEFAULT 0,
      is_default INTEGER NOT NULL DEFAULT 0,
      default_model TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'chat',
      context_type TEXT,
      context_id TEXT,
      provider_id TEXT REFERENCES ai_providers(id),
      model_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_conversations_type ON ai_conversations(type);
    CREATE INDEX IF NOT EXISTS idx_ai_conversations_context ON ai_conversations(context_type, context_id);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      tokens INTEGER,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON ai_messages(conversation_id);

    CREATE TABLE IF NOT EXISTS ai_roles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      system_prompt TEXT NOT NULL,
      description TEXT,
      is_builtin INTEGER NOT NULL DEFAULT 0,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ai_roles_type ON ai_roles(type);
    CREATE INDEX IF NOT EXISTS idx_ai_roles_category ON ai_roles(category);
  `);
}
function runMigrations(db) {
  const migrations = [
    { table: "projects", column: "deleted_at", type: "TEXT DEFAULT NULL" },
    { table: "categories", column: "deleted_at", type: "TEXT DEFAULT NULL" },
    { table: "prompts", column: "deleted_at", type: "TEXT DEFAULT NULL" },
    { table: "public_templates", column: "deleted_at", type: "TEXT DEFAULT NULL" }
  ];
  for (const migration of migrations) {
    const columns = db.pragma(`table_info(${migration.table})`);
    const columnExists = columns.some((col) => col.name === migration.column);
    if (!columnExists) {
      db.exec(`ALTER TABLE ${migration.table} ADD COLUMN ${migration.column} ${migration.type}`);
    }
  }
}
function seedDefaultData(db) {
  const categoryCount = db.prepare("SELECT COUNT(*) as count FROM template_categories").get();
  if (categoryCount.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertCategory = db.prepare(
      "INSERT INTO template_categories (id, name, content_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?)"
    );
    const defaultCategories = [
      { id: "tc-video-general", name: "通用视频", contentType: "video", sortOrder: 0 },
      { id: "tc-video-cinematic", name: "电影风格", contentType: "video", sortOrder: 1 },
      { id: "tc-video-anime", name: "动漫风格", contentType: "video", sortOrder: 2 },
      { id: "tc-image-general", name: "通用绘图", contentType: "image", sortOrder: 0 },
      { id: "tc-image-portrait", name: "人像摄影", contentType: "image", sortOrder: 1 },
      { id: "tc-image-landscape", name: "风景场景", contentType: "image", sortOrder: 2 },
      { id: "tc-image-3d", name: "3D渲染", contentType: "image", sortOrder: 3 }
    ];
    const insertMany = db.transaction(() => {
      for (const cat of defaultCategories) {
        insertCategory.run(cat.id, cat.name, cat.contentType, cat.sortOrder, now);
      }
    });
    insertMany();
  }
  const platformCount = db.prepare("SELECT COUNT(*) as count FROM creation_preset_platforms").get();
  if (platformCount.count === 0) {
    const insertPlatform = db.prepare(
      "INSERT INTO creation_preset_platforms (id, name, url, sort_order) VALUES (?, ?, ?, ?)"
    );
    const defaultPlatforms = [
      { id: "doubao", name: "豆包", url: "https://www.doubao.com", sortOrder: 0 },
      { id: "jimeng", name: "即梦", url: "https://jimeng.jianying.com", sortOrder: 1 },
      { id: "kling", name: "可灵", url: "https://klingai.com", sortOrder: 2 },
      { id: "pika", name: "Pika", url: "https://pika.art", sortOrder: 3 },
      { id: "sora", name: "Sora", url: "https://sora.chatgpt.com", sortOrder: 4 },
      { id: "grok", name: "Grok", url: "https://grok.com", sortOrder: 5 }
    ];
    const insertPlatforms = db.transaction(() => {
      for (const platform of defaultPlatforms) {
        insertPlatform.run(platform.id, platform.name, platform.url, platform.sortOrder);
      }
    });
    insertPlatforms();
  }
  const templateCount = db.prepare("SELECT COUNT(*) as count FROM public_templates").get();
  if (templateCount.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertTemplate = db.prepare(
      "INSERT INTO public_templates (id, category_id, name, content_type, content, description, use_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)"
    );
    const defaultTemplates = [
      { id: "t-video-1", categoryId: "tc-video-general", name: "风景视频生成", contentType: "video", content: "Create a beautiful 4K landscape video of nature with realistic water and sky effects. Include mountains, lakes, and flowing rivers.", description: "通用的自然风景视频生成提示词" },
      { id: "t-video-2", categoryId: "tc-video-cinematic", name: "电影级科幻场景", contentType: "video", content: "A cinematic sci-fi scene with dramatic lighting, featuring futuristic cityscape with flying cars and neon lights. 4K resolution, cinematic color grading.", description: "适合科幻风格电影的提示词" },
      { id: "t-video-3", categoryId: "tc-video-anime", name: "日本动漫风格", contentType: "video", content: "Anime style animation with vibrant colors, featuring a character walking through cherry blossom trees in spring. Studio Ghibli aesthetic.", description: "日本动漫风格提示词" },
      { id: "t-image-1", categoryId: "tc-image-general", name: "超写实人像", contentType: "image", content: "Ultra realistic portrait photography, sharp details, perfect skin texture, professional studio lighting, 8K quality.", description: "通用的人像摄影提示词" },
      { id: "t-image-2", categoryId: "tc-image-portrait", name: "时尚杂志风格", contentType: "image", content: "Fashion magazine style portrait, professional model, high-end fashion outfit, Vogue magazine aesthetic, soft lighting.", description: "时尚人像摄影提示词" },
      { id: "t-image-3", categoryId: "tc-image-landscape", name: "壮丽风景摄影", contentType: "image", content: "Epic landscape photography, golden hour light, majestic mountains, clear lake reflection, National Geographic style.", description: "风景摄影提示词" },
      { id: "t-image-4", categoryId: "tc-image-3d", name: "产品3D渲染", contentType: "image", content: "Professional 3D product render, realistic materials, clean background, studio lighting, high detail, commercial photography style.", description: "3D产品渲染提示词" }
    ];
    const insertTemplateMany = db.transaction(() => {
      for (const tpl of defaultTemplates) {
        insertTemplate.run(tpl.id, tpl.categoryId, tpl.name, tpl.contentType, tpl.content, tpl.description, now, now);
      }
    });
    insertTemplateMany();
  }
  const aiProviderCount = db.prepare("SELECT COUNT(*) as count FROM ai_providers").get();
  if (aiProviderCount.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertProvider = db.prepare(
      "INSERT INTO ai_providers (id, name, api_base, api_key, models, enabled, is_builtin, is_default, default_model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    const defaultProviders = [
      {
        id: "deepseek",
        name: "DeepSeek",
        apiBase: "https://api.deepseek.com",
        apiKey: "",
        models: JSON.stringify([
          { id: "deepseek-chat", name: "DeepSeek Chat", type: "chat", maxTokens: 8192 },
          { id: "deepseek-reasoner", name: "DeepSeek Reasoner", type: "chat", maxTokens: 8192 }
        ]),
        enabled: 0,
        isBuiltin: 1,
        isDefault: 1,
        defaultModel: "deepseek-chat"
      },
      {
        id: "openai",
        name: "OpenAI",
        apiBase: "https://api.openai.com",
        apiKey: "",
        models: JSON.stringify([
          { id: "gpt-4o-mini", name: "GPT-4o Mini", type: "chat", maxTokens: 4096 },
          { id: "gpt-4o", name: "GPT-4o", type: "chat", maxTokens: 4096 },
          { id: "gpt-4o-vision", name: "GPT-4o Vision", type: "vision", maxTokens: 4096 },
          { id: "dall-e-3", name: "DALL-E 3", type: "image_generation", imageApiType: "openai_images", maxTokens: 4096 }
        ]),
        enabled: 0,
        isBuiltin: 1,
        isDefault: 0,
        defaultModel: "gpt-4o-mini"
      },
      {
        id: "doubao",
        name: "豆包",
        apiBase: "https://ark.cn-beijing.volces.com/api/v3",
        apiKey: "",
        models: JSON.stringify([
          { id: "doubao-pro-32k", name: "Doubao Pro 32K", type: "chat", maxTokens: 4096 },
          { id: "doubao-pro-128k", name: "Doubao Pro 128K", type: "chat", maxTokens: 4096 },
          { id: "doubao-seedream-4-5", name: "Seedream 4.5", type: "image_generation", imageApiType: "chat_completions", maxTokens: 4096 }
        ]),
        enabled: 0,
        isBuiltin: 1,
        isDefault: 0,
        defaultModel: "doubao-pro-32k"
      }
    ];
    const insertProviders = db.transaction(() => {
      for (const p of defaultProviders) {
        insertProvider.run(p.id, p.name, p.apiBase, p.apiKey, p.models, p.enabled, p.isBuiltin, p.isDefault, p.defaultModel, now, now);
      }
    });
    insertProviders();
  }
  const aiRoleCount = db.prepare("SELECT COUNT(*) as count FROM ai_roles").get();
  if (aiRoleCount.count === 0) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const insertRole = db.prepare(
      "INSERT INTO ai_roles (id, name, type, category, system_prompt, description, is_builtin, is_enabled, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    const defaultRoles = [
      {
        id: "optimize_prompt",
        name: "提示词优化",
        type: "text",
        category: "prompt_engineer",
        systemPrompt: `你是一个专业的AI提示词工程师。请分析用户提供的提示词并给出优化版本。

要求：
1. 保持原始意图不变
2. 增加细节描述（光影、构图、风格、氛围等）
3. 使用更精准的专业术语
4. 优化提示词结构，使AI模型更容易理解
5. 给出优化说明，解释每处修改的原因

请按以下格式输出：
## 优化说明
（列出主要优化点）

## 优化后提示词
（输出完整的优化后提示词）`,
        description: "优化提示词，增加细节和专业性",
        sortOrder: 0
      },
      {
        id: "translate_prompt",
        name: "提示词翻译",
        type: "text",
        category: "translator",
        systemPrompt: `你是一个专业的AI提示词翻译专家。请将提示词从源语言翻译为目标语言。

要求：
1. 翻译要准确传达原始含义
2. 保留提示词中的专业术语和参数
3. 如果目标语言是英文，使用逗号分隔关键词
4. 如果目标语言是中文，保持语句通顺自然
5. 不要翻译模型参数（如seed、steps等数字参数）

直接输出翻译结果，不要添加额外说明。`,
        description: "将提示词翻译为其他语言",
        sortOrder: 1
      },
      {
        id: "expand_prompt",
        name: "提示词扩写",
        type: "text",
        category: "prompt_engineer",
        systemPrompt: `你是一个专业的AI提示词扩写专家。请基于用户提供的简短描述，扩写为完整、详细的提示词。

要求：
1. 保持原始意图和核心要素
2. 增加风格、光影、构图、氛围等细节描述
3. 添加质量增强词（如masterpiece, best quality等）
4. 使提示词结构清晰、层次分明
5. 扩写后的提示词应能直接用于AI生成

直接输出扩写后的提示词。`,
        description: "将简短描述扩写为完整提示词",
        sortOrder: 2
      },
      {
        id: "shrink_prompt",
        name: "提示词精简",
        type: "text",
        category: "prompt_engineer",
        systemPrompt: `你是一个专业的AI提示词精简专家。请精简用户提供的冗长提示词，保留核心要素。

要求：
1. 保留最核心的描述和关键要素
2. 删除冗余和重复的描述
3. 使用更精准的词汇替代长句
4. 确保精简后的提示词仍能产生相似效果
5. 优先保留对生成结果影响最大的关键词

直接输出精简后的提示词。`,
        description: "精简冗长的提示词",
        sortOrder: 3
      },
      {
        id: "suggest_tags",
        name: "标签推荐",
        type: "text",
        category: "tag_suggester",
        systemPrompt: `根据提示词内容，推荐5个最合适的标签。

要求：
1. 标签应涵盖：主题、风格、情绪、技术特征
2. 每个标签2-4个字，简洁精准
3. 避免过于宽泛的标签（如"好的"、"AI"）

请直接输出标签列表，每行一个，不要编号和额外说明。`,
        description: "根据提示词内容推荐标签",
        sortOrder: 4
      },
      {
        id: "image_generate",
        name: "图像生成",
        type: "vision",
        category: "image_generator",
        systemPrompt: `你是一个专业的AI图像生成专家。请根据用户的描述生成高质量的图像。

要求：
1. 理解用户的意图和风格偏好
2. 考虑构图、色彩、光影等因素
3. 生成符合用户期望的高质量图像
4. 如果用户描述不够详细，可以适当补充合理的细节`,
        description: "根据描述生成高质量图像",
        sortOrder: 0
      },
      {
        id: "image_edit",
        name: "图像编辑",
        type: "vision",
        category: "image_editor",
        systemPrompt: `你是一个专业的AI图像编辑专家。请根据用户的要求编辑图像。

要求：
1. 理解用户的编辑意图
2. 保持原始图像的核心特征
3. 按要求修改特定部分
4. 确保修改后的图像自然和谐`,
        description: "根据要求编辑现有图像",
        sortOrder: 1
      },
      {
        id: "image_understand",
        name: "图像理解",
        type: "vision",
        category: "image_analyzer",
        systemPrompt: `你是一个专业的AI图像理解专家。请分析用户提供的图像并给出详细的描述。

要求：
1. 详细描述图像内容
2. 分析构图、色彩、光影等元素
3. 识别图像中的关键对象和场景
4. 如有需要，提供改进建议`,
        description: "分析和理解图像内容",
        sortOrder: 2
      }
    ];
    const insertRoles = db.transaction(() => {
      for (const r of defaultRoles) {
        insertRole.run(r.id, r.name, r.type, r.category, r.systemPrompt, r.description, 1, 1, r.sortOrder, now, now);
      }
    });
    insertRoles();
  }
}
function validateSchemaConsistency(db) {
  var _a2;
  const schemaTables = {};
  for (const [key, value] of Object.entries(schema)) {
    if (key.endsWith("Relations")) continue;
    const tableName = value == null ? void 0 : value[Symbol.for("drizzle:Name")];
    if (tableName && typeof tableName === "string") {
      schemaTables[key] = tableName;
    }
  }
  for (const [schemaKey, tableName] of Object.entries(schemaTables)) {
    const columns = db.pragma(`table_info(${tableName})`);
    if (columns.length === 0) {
      console.error(`[Schema 校验] 表 "${tableName}" (Schema: ${schemaKey}) 在数据库中不存在`);
      continue;
    }
    const tableConfig = schema[schemaKey];
    if (!tableConfig) continue;
    const schemaColumns = /* @__PURE__ */ new Set();
    const columnsSymbol = Symbol.for("drizzle:Columns");
    const cols = tableConfig[columnsSymbol];
    if (cols && typeof cols === "object") {
      for (const colKey of Object.keys(cols)) {
        const colName = (_a2 = cols[colKey]) == null ? void 0 : _a2[Symbol.for("drizzle:Name")];
        if (colName && typeof colName === "string") {
          schemaColumns.add(colName);
        }
      }
    }
    const dbColumns = new Set(columns.map((c) => c.name));
    for (const col of schemaColumns) {
      if (!dbColumns.has(col)) {
        console.error(`[Schema 校验] 表 "${tableName}" 缺少列 "${col}"（Schema 中已定义但数据库中不存在）`);
      }
    }
    for (const col of dbColumns) {
      if (!schemaColumns.has(col)) {
        console.warn(`[Schema 校验] 表 "${tableName}" 多出列 "${col}"（数据库中存在但 Schema 中未定义）`);
      }
    }
  }
}
function getSqlite() {
  if (!sqliteInstance) {
    initDatabase();
  }
  return sqliteInstance;
}
function closeDatabase() {
  if (sqliteInstance) {
    sqliteInstance.close();
    sqliteInstance = null;
    dbInstance = null;
  }
}
function logActivity(action, targetType, targetId, targetName, detail) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const createdAt = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO activity_logs (id, action, target_type, target_id, target_name, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, action, targetType, targetId, targetName ?? null, detail ?? null, createdAt);
}
function getCategoriesByProject(projectId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, project_id as projectId, parent_id as parentId, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt, deleted_at as deletedAt FROM categories WHERE project_id = ? AND deleted_at IS NULL ORDER BY sort_order ASC"
  ).all(projectId);
}
function getCategoryTree(projectId) {
  const categories2 = getCategoriesByProject(projectId);
  const promptCountMap = getPromptCountMap(projectId);
  const nodeMap = /* @__PURE__ */ new Map();
  const roots = [];
  const rootByContentType = /* @__PURE__ */ new Map();
  for (const cat of categories2) {
    nodeMap.set(cat.id, { ...cat, children: [], promptCount: promptCountMap.get(cat.id) ?? 0 });
  }
  for (const cat of categories2) {
    const node = nodeMap.get(cat.id);
    if (!cat.parentId) {
      roots.push(node);
      rootByContentType.set(cat.contentType, node);
    }
  }
  for (const cat of categories2) {
    if (!cat.parentId) continue;
    const node = nodeMap.get(cat.id);
    if (nodeMap.has(cat.parentId)) {
      nodeMap.get(cat.parentId).children.push(node);
    } else {
      const fallbackRoot = rootByContentType.get(cat.contentType);
      if (fallbackRoot) {
        fallbackRoot.children.push(node);
        console.warn(`孤儿分类 ${cat.name} 已挂载到根分类 ${fallbackRoot.name} 下`);
      } else {
        roots.push(node);
        console.warn(`孤儿分类 ${cat.name} 无对应根分类，提升为根节点`);
      }
    }
  }
  return roots;
}
function getPromptCountMap(projectId) {
  const db = getSqlite();
  const rows = db.prepare(
    "SELECT category_id as categoryId, COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND category_id IN (SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NULL) GROUP BY category_id"
  ).all(projectId);
  const map = /* @__PURE__ */ new Map();
  for (const row of rows) {
    map.set(row.categoryId, row.count);
  }
  return map;
}
function getCategoryById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, project_id as projectId, parent_id as parentId, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt, deleted_at as deletedAt FROM categories WHERE id = ? AND deleted_at IS NULL"
  ).get(id);
}
function createCategory(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO categories (id, project_id, parent_id, name, content_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, data.projectId, data.parentId ?? null, data.name, data.contentType, data.sortOrder ?? 0, now);
  logActivity("create", "project", data.projectId, void 0, `创建分类: ${data.name}`);
  return getCategoryById(id);
}
function updateCategory(id, data) {
  const db = getSqlite();
  const existing = getCategoryById(id);
  if (!existing) throw new AppError("分类不存在", ErrorCode.NOT_FOUND);
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.parentId !== void 0) {
    updates.push("parent_id = ?");
    values.push(data.parentId);
  }
  if (data.sortOrder !== void 0) {
    updates.push("sort_order = ?");
    values.push(data.sortOrder);
  }
  if (updates.length === 0) return existing;
  values.push(id);
  db.prepare(`UPDATE categories SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  logActivity("update", "project", existing.projectId, void 0, `更新分类: ${data.name ?? existing.name}`);
  return getCategoryById(id);
}
function collectCategoryIds(rootId) {
  const db = getSqlite();
  const ids = [];
  function collect(parentId) {
    const children = db.prepare("SELECT id FROM categories WHERE parent_id = ?").all(parentId);
    for (const child of children) {
      collect(child.id);
    }
    ids.push(parentId);
  }
  collect(rootId);
  return ids;
}
function deleteCategory(id) {
  const db = getSqlite();
  const existing = getCategoryById(id);
  if (!existing) throw new AppError("分类不存在", ErrorCode.NOT_FOUND);
  const allCategoryIds = collectCategoryIds(id);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const softDeleteAll = db.transaction(() => {
    for (const catId of allCategoryIds) {
      const promptIds = db.prepare("SELECT id FROM prompts WHERE category_id = ? AND deleted_at IS NULL").all(catId);
      for (const p of promptIds) {
        db.prepare("UPDATE prompts SET deleted_at = ? WHERE id = ?").run(now, p.id);
      }
      db.prepare("UPDATE categories SET deleted_at = ? WHERE id = ?").run(now, catId);
    }
    logActivity("delete", "project", existing.projectId, void 0, `删除分类: ${existing.name}`);
  });
  softDeleteAll();
}
function moveCategory(id, newParentId, sortOrder) {
  const db = getSqlite();
  const existing = getCategoryById(id);
  if (!existing) throw new AppError("分类不存在", ErrorCode.NOT_FOUND);
  db.prepare("UPDATE categories SET parent_id = ?, sort_order = ? WHERE id = ?").run(
    newParentId,
    sortOrder,
    id
  );
  return getCategoryById(id);
}
function escapeLike(str) {
  return str.replace(/[%_\\]/g, "\\$&");
}
function getAllProjects() {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, name, description, cover_path as coverPath, storage_path as storagePath, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM projects WHERE deleted_at IS NULL ORDER BY updated_at DESC"
  ).all();
}
function getProjectById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, name, description, cover_path as coverPath, storage_path as storagePath, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM projects WHERE id = ? AND deleted_at IS NULL"
  ).get(id);
}
function createProject(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO projects (id, name, description, cover_path, storage_path, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, data.name, data.description ?? null, null, data.storagePath, now, now);
  logActivity("create", "project", id, data.name);
  return getProjectById(id);
}
function updateProject(id, data) {
  const db = getSqlite();
  const existing = getProjectById(id);
  if (!existing) throw new AppError("项目不存在", ErrorCode.NOT_FOUND);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const updates = [];
  const values = [];
  if (data.name !== void 0 && data.name !== existing.name) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.description !== void 0 && data.description !== existing.description) {
    updates.push("description = ?");
    values.push(data.description);
  }
  if (data.coverPath !== void 0 && data.coverPath !== existing.coverPath) {
    updates.push("cover_path = ?");
    values.push(data.coverPath);
  }
  if (updates.length === 0) return existing;
  updates.push("updated_at = ?");
  values.push(now);
  values.push(id);
  db.prepare(`UPDATE projects SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  logActivity("update", "project", id, data.name ?? existing.name);
  return getProjectById(id);
}
function deleteProject(id) {
  const db = getSqlite();
  const existing = getProjectById(id);
  if (!existing) throw new AppError("项目不存在", ErrorCode.NOT_FOUND);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const softDeleteAll = db.transaction(() => {
    db.prepare("UPDATE projects SET deleted_at = ? WHERE id = ?").run(now, id);
    const categoryIds = db.prepare("SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NULL").all(id);
    for (const cat of categoryIds) {
      db.prepare("UPDATE categories SET deleted_at = ? WHERE id = ?").run(now, cat.id);
      const promptIds = db.prepare("SELECT id FROM prompts WHERE category_id = ? AND deleted_at IS NULL").all(cat.id);
      for (const p of promptIds) {
        db.prepare("UPDATE prompts SET deleted_at = ? WHERE id = ?").run(now, p.id);
      }
    }
  });
  softDeleteAll();
  logActivity("delete", "project", id, existing.name);
}
function searchProjects(query) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, name, description, cover_path as coverPath, storage_path as storagePath, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM projects WHERE deleted_at IS NULL AND name LIKE ? ESCAPE '\\' ORDER BY updated_at DESC"
  ).all(`%${escapeLike(query)}%`);
}
function getProjectStats(projectId) {
  const db = getSqlite();
  const stats = db.prepare(
    `SELECT
       (SELECT COUNT(*) FROM prompts p
        INNER JOIN categories c ON p.category_id = c.id
        WHERE c.project_id = ? AND p.deleted_at IS NULL AND c.deleted_at IS NULL) as promptCount,
       (SELECT COUNT(*) FROM versions v
        INNER JOIN prompts p ON v.prompt_id = p.id
        INNER JOIN categories c ON p.category_id = c.id
        WHERE c.project_id = ? AND p.deleted_at IS NULL AND c.deleted_at IS NULL) as versionCount,
       COUNT(a.id) as assetCount,
       COALESCE(SUM(a.file_size), 0) as totalSize,
       SUM(CASE WHEN a.content_type = 'video' THEN 1 ELSE 0 END) as videoCount,
       SUM(CASE WHEN a.content_type = 'image' THEN 1 ELSE 0 END) as imageCount,
       SUM(CASE WHEN a.content_type = 'music' THEN 1 ELSE 0 END) as musicCount,
       SUM(CASE WHEN a.content_type = 'novel' THEN 1 ELSE 0 END) as novelCount
     FROM assets a
     INNER JOIN versions v ON a.version_id = v.id
     INNER JOIN prompts p ON v.prompt_id = p.id
     INNER JOIN categories c ON p.category_id = c.id
     WHERE c.project_id = ?`
  ).get(projectId, projectId, projectId);
  return {
    promptCount: stats.promptCount || 0,
    versionCount: stats.versionCount || 0,
    assetCount: stats.assetCount || 0,
    totalSize: stats.totalSize || 0,
    videoCount: stats.videoCount || 0,
    imageCount: stats.imageCount || 0,
    musicCount: stats.musicCount || 0,
    novelCount: stats.novelCount || 0
  };
}
function getProjectWithDetails(projectId) {
  const db = getSqlite();
  console.log("=== getProjectWithDetails 开始执行 ===");
  console.log("Project ID:", projectId);
  const project = getProjectById(projectId);
  if (!project) {
    console.log("项目不存在");
    return void 0;
  }
  const categoryTree = getCategoryTree(projectId);
  console.log("原始分类树结构:", JSON.stringify(categoryTree, null, 2));
  const promptsByCategory = /* @__PURE__ */ new Map();
  const prompts2 = db.prepare(
    `SELECT p.id, p.name, p.category_id as categoryId, v.content
       FROM prompts p
       LEFT JOIN versions v ON p.latest_version_id = v.id
       WHERE p.category_id IN (SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NULL)
       AND p.deleted_at IS NULL
       ORDER BY p.updated_at DESC`
  ).all(projectId);
  console.log("所有提示词:", prompts2);
  for (const p of prompts2) {
    if (!promptsByCategory.has(p.categoryId)) {
      promptsByCategory.set(p.categoryId, []);
    }
    promptsByCategory.get(p.categoryId).push({
      id: p.id,
      title: p.name,
      content: p.content,
      contentPreview: p.content ? p.content.substring(0, 200) : void 0
    });
  }
  function addPromptsToTree(nodes, level = 0) {
    const indent = "  ".repeat(level);
    console.log(`${indent}处理分类层级`, level);
    return nodes.map((node) => {
      console.log(`${indent}分类:`, node.name, "ID:", node.id, "子分类:", node.children.length);
      const childrenWithPrompts = node.children.length > 0 ? addPromptsToTree(node.children, level + 1) : [];
      const promptsForCategory = promptsByCategory.get(node.id) || [];
      console.log(`${indent}该分类下的提示词:`, promptsForCategory.length, "个");
      const result2 = {
        id: node.id,
        name: node.name,
        contentType: node.contentType,
        parentId: node.parentId,
        prompts: promptsForCategory,
        children: childrenWithPrompts
      };
      console.log(`${indent}构建结果:`, result2);
      return result2;
    });
  }
  const categoriesWithPrompts = addPromptsToTree(categoryTree);
  console.log("=== 最终结果 ===");
  console.log("完整分类树:", JSON.stringify(categoriesWithPrompts, null, 2));
  const flatList = [];
  function flatten(nodes, level = 0) {
    for (const node of nodes) {
      flatList.push({
        type: "category",
        id: node.id,
        name: node.name,
        contentType: node.contentType,
        parentId: node.parentId,
        level
      });
      const promptsForCategory = promptsByCategory.get(node.id) || [];
      for (const prompt of promptsForCategory) {
        flatList.push({
          type: "prompt",
          categoryId: node.id,
          ...prompt,
          level: level + 1
        });
      }
      if (node.children && node.children.length > 0) {
        flatten(node.children, level + 1);
      }
    }
  }
  flatten(categoryTree);
  console.log("=== 后端扁平化结果 ===");
  console.log("扁平化列表:", flatList);
  const stats = getProjectStats(projectId);
  const result = {
    ...project,
    flatList,
    // 直接返回扁平化后的列表
    categories: categoriesWithPrompts,
    // 也保留原始树形结构
    stats
  };
  console.log("=== 返回结果 ===");
  console.log("flatList 长度:", flatList.length);
  return result;
}
function registerProjectHandlers() {
  handle("project:list", async () => {
    return getAllProjects();
  });
  handle("project:getById", async (_event, id) => {
    return getProjectById(id);
  });
  handle(
    "project:create",
    async (_event, data) => {
      return createProject(data);
    }
  );
  handle(
    "project:update",
    async (_event, id, data) => {
      return updateProject(id, data);
    }
  );
  handle("project:delete", async (_event, id) => {
    deleteProject(id);
    return { success: true };
  });
  handle("project:search", async (_event, query) => {
    return searchProjects(query);
  });
  handle("project:getStats", async (_event, id) => {
    return getProjectStats(id);
  });
  handle("project:getWithDetails", async (_event, id) => {
    return getProjectWithDetails(id);
  });
}
function registerCategoryHandlers() {
  handle("category:list", async (_event, projectId) => {
    return getCategoriesByProject(projectId);
  });
  handle("category:tree", async (_event, projectId) => {
    return getCategoryTree(projectId);
  });
  handle("category:getById", async (_event, id) => {
    return getCategoryById(id);
  });
  handle(
    "category:create",
    async (_event, data) => {
      return createCategory(data);
    }
  );
  handle(
    "category:update",
    async (_event, id, data) => {
      return updateCategory(id, data);
    }
  );
  handle("category:delete", async (_event, id) => {
    deleteCategory(id);
    return { success: true };
  });
  handle(
    "category:move",
    async (_event, id, newParentId, sortOrder) => {
      return moveCategory(id, newParentId, sortOrder);
    }
  );
}
function generateAssetId() {
  return crypto$1.randomUUID();
}
function getPromptsByCategory(categoryIds) {
  const db = getSqlite();
  if (categoryIds.length === 0) return [];
  const placeholders = categoryIds.map(() => "?").join(", ");
  return db.prepare(
    `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
              p.latest_version_id as latestVersionId,
              (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
              (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
              p.created_at as createdAt, p.updated_at as updatedAt
       FROM prompts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.deleted_at IS NULL AND p.category_id IN (${placeholders})
       ORDER BY p.updated_at DESC`
  ).all(...categoryIds);
}
function getPromptsByCategoryPaginated(categoryIds, page, pageSize) {
  const db = getSqlite();
  if (categoryIds.length === 0) return { items: [], total: 0 };
  const placeholders = categoryIds.map(() => "?").join(", ");
  const totalRow = db.prepare(`SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND category_id IN (${placeholders})`).get(...categoryIds);
  const total = totalRow.count;
  const offset = (page - 1) * pageSize;
  const items = db.prepare(
    `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
              p.latest_version_id as latestVersionId,
              (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
              (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
              p.created_at as createdAt, p.updated_at as updatedAt
       FROM prompts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.deleted_at IS NULL AND p.category_id IN (${placeholders})
       ORDER BY p.updated_at DESC
       LIMIT ? OFFSET ?`
  ).all(...categoryIds, pageSize, offset);
  return { items, total };
}
function getPromptById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, category_id as categoryId, name, latest_version_id as latestVersionId, created_at as createdAt, updated_at as updatedAt, deleted_at as deletedAt FROM prompts WHERE id = ? AND deleted_at IS NULL"
  ).get(id);
}
function createPrompt(data) {
  const db = getSqlite();
  const id = crypto$1.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const createWithVersion = db.transaction(() => {
    db.prepare(
      "INSERT INTO prompts (id, category_id, name, latest_version_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(id, data.categoryId, data.name, null, now, now);
    if (data.initialContent) {
      const versionId = crypto$1.randomUUID();
      db.prepare(
        "INSERT INTO versions (id, prompt_id, version_number, content, note, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(versionId, id, 1, data.initialContent, data.note ?? null, now);
      db.prepare("UPDATE prompts SET latest_version_id = ? WHERE id = ?").run(versionId, id);
    }
    logActivity("create", "prompt", id, data.name);
  });
  createWithVersion();
  return getPromptById(id);
}
function createPromptFromImage(data) {
  const db = getSqlite();
  const id = crypto$1.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const settings = db.prepare("SELECT value FROM app_settings WHERE key = ?").get("storagePath");
  const storagePath = (settings == null ? void 0 : settings.value) || "";
  const category = db.prepare("SELECT c.id, p.id as projectId FROM categories c JOIN projects p ON c.project_id = p.id WHERE c.id = ?").get(data.categoryId);
  if (!category) throw new AppError("分类不存在", ErrorCode.NOT_FOUND);
  const ext = path$1.extname(data.imagePath) || ".png";
  const assetFileName = `ai-generated-${Date.now()}${ext}`;
  const projectDir = path$1.join(storagePath, category.projectId);
  const assetDir = path$1.join(projectDir, "assets");
  if (!fs$1.existsSync(assetDir)) {
    fs$1.mkdirSync(assetDir, { recursive: true });
  }
  const assetPath = path$1.join(assetDir, assetFileName);
  fs$1.copyFileSync(data.imagePath, assetPath);
  const createWithVersionAndAsset = db.transaction(() => {
    db.prepare(
      "INSERT INTO prompts (id, category_id, name, latest_version_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(id, data.categoryId, data.name, null, now, now);
    const versionId = crypto$1.randomUUID();
    db.prepare(
      "INSERT INTO versions (id, prompt_id, version_number, content, note, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(versionId, id, 1, null, "AI生成", now);
    db.prepare("UPDATE prompts SET latest_version_id = ? WHERE id = ?").run(versionId, id);
    const assetId = generateAssetId();
    const relativePath = path$1.relative(storagePath, assetPath);
    db.prepare(
      "INSERT INTO assets (id, version_id, name, file_path, file_type, file_size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(assetId, versionId, assetFileName, relativePath, "image", 0, now);
    logActivity("create", "prompt", id, data.name);
  });
  createWithVersionAndAsset();
  return getPromptById(id);
}
function updatePrompt(id, data) {
  const db = getSqlite();
  const existing = getPromptById(id);
  if (!existing) throw new AppError("提示词不存在", ErrorCode.NOT_FOUND);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.categoryId !== void 0) {
    updates.push("category_id = ?");
    values.push(data.categoryId);
  }
  updates.push("updated_at = ?");
  values.push(now);
  values.push(id);
  db.prepare(`UPDATE prompts SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  logActivity("update", "prompt", id, data.name ?? existing.name);
  return getPromptById(id);
}
function deletePrompt(id) {
  const db = getSqlite();
  const existing = getPromptById(id);
  if (!existing) throw new AppError("提示词不存在", ErrorCode.NOT_FOUND);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("UPDATE prompts SET deleted_at = ? WHERE id = ?").run(now, id);
  logActivity("delete", "prompt", id, existing.name);
}
function searchPrompts(query, projectId) {
  const db = getSqlite();
  const likeQuery = `%${escapeLike(query)}%`;
  if (projectId) {
    return db.prepare(
      `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
                p.latest_version_id as latestVersionId,
                (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
                (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
                p.created_at as createdAt, p.updated_at as updatedAt
         FROM prompts p
         INNER JOIN categories c ON p.category_id = c.id
         WHERE c.project_id = ? AND p.deleted_at IS NULL AND c.deleted_at IS NULL AND p.name LIKE ? ESCAPE '\\'
         ORDER BY p.updated_at DESC`
    ).all(projectId, likeQuery);
  }
  return db.prepare(
    `SELECT p.id, p.category_id as categoryId, c.name as categoryName, p.name,
              p.latest_version_id as latestVersionId,
              (SELECT COUNT(*) FROM versions WHERE prompt_id = p.id) as versionCount,
              (SELECT COUNT(*) FROM assets WHERE version_id IN (SELECT id FROM versions WHERE prompt_id = p.id)) as assetCount,
              p.created_at as createdAt, p.updated_at as updatedAt
       FROM prompts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.deleted_at IS NULL AND p.name LIKE ? ESCAPE '\\'
       ORDER BY p.updated_at DESC`
  ).all(likeQuery);
}
function getPromptTags(promptId) {
  const db = getSqlite();
  return db.prepare(
    `SELECT t.id, t.name, t.color FROM tags t
       INNER JOIN prompt_tags pt ON t.id = pt.tag_id
       WHERE pt.prompt_id = ?`
  ).all(promptId);
}
function addTagToPrompt(promptId, tagId) {
  const db = getSqlite();
  db.prepare("INSERT OR IGNORE INTO prompt_tags (prompt_id, tag_id) VALUES (?, ?)").run(promptId, tagId);
}
function removeTagFromPrompt(promptId, tagId) {
  const db = getSqlite();
  db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ? AND tag_id = ?").run(promptId, tagId);
}
function searchPromptsFullText(query, projectId) {
  const db = getSqlite();
  const likeQuery = `%${escapeLike(query)}%`;
  let sql2 = `
    SELECT p.id, p.name as title, v.content,
           p.category_id as categoryId, c.name as categoryName,
           c.project_id as projectId, pr.name as projectName,
           p.created_at as createdAt, p.updated_at as updatedAt
    FROM prompts p
    INNER JOIN categories c ON p.category_id = c.id
    INNER JOIN projects pr ON c.project_id = pr.id
    LEFT JOIN versions v ON p.latest_version_id = v.id
    WHERE p.deleted_at IS NULL AND (p.name LIKE ? ESCAPE '\\' OR v.content LIKE ? ESCAPE '\\')`;
  const params = [likeQuery, likeQuery];
  if (projectId) {
    sql2 += ` AND c.project_id = ?`;
    params.push(projectId);
  }
  sql2 += ` ORDER BY p.updated_at DESC LIMIT 100`;
  return db.prepare(sql2).all(...params);
}
function registerPromptHandlers() {
  handle("prompt:list", async (_event, categoryIds) => {
    return getPromptsByCategory(categoryIds);
  });
  handle("prompt:listPaginated", async (_event, categoryIds, page, pageSize) => {
    return getPromptsByCategoryPaginated(categoryIds, page, pageSize);
  });
  handle("prompt:getById", async (_event, id) => {
    return getPromptById(id);
  });
  handle(
    "prompt:create",
    async (_event, data) => {
      return createPrompt(data);
    }
  );
  handle(
    "prompt:update",
    async (_event, id, data) => {
      return updatePrompt(id, data);
    }
  );
  handle("prompt:delete", async (_event, id) => {
    deletePrompt(id);
    return { success: true };
  });
  handle("prompt:search", async (_event, query, projectId) => {
    return searchPrompts(query, projectId);
  });
  handle("prompt:getTags", async (_event, promptId) => {
    return getPromptTags(promptId);
  });
  handle("prompt:addTag", async (_event, promptId, tagId) => {
    addTagToPrompt(promptId, tagId);
    return { success: true };
  });
  handle("prompt:removeTag", async (_event, promptId, tagId) => {
    removeTagFromPrompt(promptId, tagId);
    return { success: true };
  });
  handle("prompt:searchFullText", async (_event, query, projectId) => {
    return searchPromptsFullText(query, projectId);
  });
  handle("prompt:createFromImage", async (_event, data) => {
    return createPromptFromImage(data);
  });
}
function getVersionsByPrompt(promptId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, prompt_id as promptId, version_number as versionNumber, content, note, created_at as createdAt FROM versions WHERE prompt_id = ? ORDER BY version_number DESC"
  ).all(promptId);
}
function getVersionById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, prompt_id as promptId, version_number as versionNumber, content, note, created_at as createdAt FROM versions WHERE id = ?"
  ).get(id);
}
function createVersion(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const maxVersion = db.prepare("SELECT MAX(version_number) as maxNum FROM versions WHERE prompt_id = ?").get(data.promptId);
  const versionNumber = (maxVersion.maxNum ?? 0) + 1;
  const createWithUpdate = db.transaction(() => {
    db.prepare(
      "INSERT INTO versions (id, prompt_id, version_number, content, note, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(id, data.promptId, versionNumber, data.content, data.note ?? null, now);
    db.prepare("UPDATE prompts SET latest_version_id = ?, updated_at = ? WHERE id = ?").run(
      id,
      now,
      data.promptId
    );
    logActivity("create", "version", id, void 0, `创建版本 v${versionNumber}`);
  });
  createWithUpdate();
  return getVersionById(id);
}
function updateVersionContent(id, content) {
  const db = getSqlite();
  const existing = getVersionById(id);
  if (!existing) throw new AppError("版本不存在", ErrorCode.NOT_FOUND);
  db.prepare("UPDATE versions SET content = ? WHERE id = ?").run(content, id);
  return getVersionById(id);
}
function updateVersionNote(id, note) {
  const db = getSqlite();
  const existing = getVersionById(id);
  if (!existing) throw new AppError("版本不存在", ErrorCode.NOT_FOUND);
  db.prepare("UPDATE versions SET note = ? WHERE id = ?").run(note, id);
  return getVersionById(id);
}
function deleteVersion(id) {
  const db = getSqlite();
  const existing = getVersionById(id);
  if (!existing) throw new AppError("版本不存在", ErrorCode.NOT_FOUND);
  const deleteAll = db.transaction(() => {
    const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(id);
    for (const a of assetIds) {
      db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
    }
    db.prepare("DELETE FROM assets WHERE version_id = ?").run(id);
    db.prepare("DELETE FROM param_values WHERE version_id = ?").run(id);
    db.prepare("DELETE FROM versions WHERE id = ?").run(id);
    const latestVersion = db.prepare(
      "SELECT id FROM versions WHERE prompt_id = ? ORDER BY version_number DESC LIMIT 1"
    ).get(existing.promptId);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    db.prepare("UPDATE prompts SET latest_version_id = ?, updated_at = ? WHERE id = ?").run(
      (latestVersion == null ? void 0 : latestVersion.id) ?? null,
      now,
      existing.promptId
    );
    logActivity("delete", "version", id, void 0, `删除版本 v${existing.versionNumber}`);
  });
  deleteAll();
}
function getVersionParamValues(versionId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, version_id as versionId, field_id as fieldId, value FROM param_values WHERE version_id = ?"
  ).all(versionId);
}
function setVersionParamValues(versionId, values) {
  const db = getSqlite();
  const upsert = db.transaction(() => {
    for (const v of values) {
      const existing = db.prepare("SELECT id FROM param_values WHERE version_id = ? AND field_id = ?").get(versionId, v.fieldId);
      if (existing) {
        db.prepare("UPDATE param_values SET value = ? WHERE id = ?").run(v.value, existing.id);
      } else {
        const id = crypto.randomUUID();
        db.prepare(
          "INSERT INTO param_values (id, version_id, field_id, value) VALUES (?, ?, ?, ?)"
        ).run(id, versionId, v.fieldId, v.value);
      }
    }
  });
  upsert();
}
function compareVersions(oldVersionId, newVersionId) {
  const oldVersion = getVersionById(oldVersionId);
  const newVersion = getVersionById(newVersionId);
  if (!oldVersion) throw new AppError("旧版本不存在", ErrorCode.NOT_FOUND);
  if (!newVersion) throw new AppError("新版本不存在", ErrorCode.NOT_FOUND);
  return { oldVersion, newVersion };
}
function registerVersionHandlers() {
  handle("version:list", async (_event, promptId) => {
    return getVersionsByPrompt(promptId);
  });
  handle("version:getById", async (_event, id) => {
    return getVersionById(id);
  });
  handle(
    "version:create",
    async (_event, data) => {
      return createVersion(data);
    }
  );
  handle("version:updateNote", async (_event, id, note) => {
    return updateVersionNote(id, note);
  });
  handle("version:updateContent", async (_event, id, content) => {
    return updateVersionContent(id, content);
  });
  handle("version:delete", async (_event, id) => {
    deleteVersion(id);
    return { success: true };
  });
  handle("version:getParamValues", async (_event, versionId) => {
    return getVersionParamValues(versionId);
  });
  handle(
    "version:setParamValues",
    async (_event, versionId, values) => {
      setVersionParamValues(versionId, values);
      return { success: true };
    }
  );
  handle("version:compare", async (_event, oldVersionId, newVersionId) => {
    return compareVersions(oldVersionId, newVersionId);
  });
}
function getProjectIdFromVersionId(versionId) {
  const db = getSqlite();
  const result = db.prepare(
    `SELECT p.id 
       FROM versions v
       INNER JOIN prompts pr ON v.prompt_id = pr.id
       INNER JOIN categories c ON pr.category_id = c.id
       INNER JOIN projects p ON c.project_id = p.id
       WHERE v.id = ?`
  ).get(versionId);
  if (!result) {
    throw new AppError("无法从版本ID获取项目ID", ErrorCode.BUSINESS_ERROR);
  }
  return result.id;
}
function generateStoragePath(assetId, versionId, originalFileName) {
  const settings = getSettings();
  const projectId = getProjectIdFromVersionId(versionId);
  const versionDir = path$1.join(settings.storagePath, projectId, versionId);
  if (!fs$1.existsSync(versionDir)) {
    fs$1.mkdirSync(versionDir, { recursive: true });
  }
  const ext = path$1.extname(originalFileName);
  const baseName = path$1.basename(originalFileName, ext);
  const safeBaseName = baseName.replace(/[<>:"/\\|?*]/g, "_");
  const newFileName = `${assetId}-${safeBaseName}${ext}`;
  return path$1.join(versionDir, newFileName);
}
function copyFileToStorage(sourcePath, destPath) {
  if (!fs$1.existsSync(sourcePath)) {
    throw new AppError(`源文件不存在: ${sourcePath}`, ErrorCode.NOT_FOUND);
  }
  const destDir = path$1.dirname(destPath);
  if (!fs$1.existsSync(destDir)) {
    fs$1.mkdirSync(destDir, { recursive: true });
  }
  fs$1.copyFileSync(sourcePath, destPath);
  return toRelativePath(destPath);
}
function deleteAssetFile(filePath) {
  const absolutePath = toAbsolutePath(filePath);
  if (fs$1.existsSync(absolutePath)) {
    try {
      fs$1.unlinkSync(absolutePath);
      const dir = path$1.dirname(absolutePath);
      if (fs$1.existsSync(dir) && fs$1.readdirSync(dir).length === 0) {
        try {
          fs$1.rmdirSync(dir);
        } catch {
        }
      }
    } catch (error) {
      console.error("删除资产文件失败:", error);
    }
  }
}
function getAssetsByVersion(versionId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, version_id as versionId, name, file_path as filePath, file_size as fileSize, file_type as fileType, content_type as contentType, created_at as createdAt FROM assets WHERE version_id = ? ORDER BY created_at ASC"
  ).all(versionId);
}
function getAssetById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, version_id as versionId, name, file_path as filePath, file_size as fileSize, file_type as fileType, content_type as contentType, created_at as createdAt FROM assets WHERE id = ?"
  ).get(id);
}
function addAsset(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  let relativeFilePath = data.filePath;
  try {
    const storagePath = generateStoragePath(id, data.versionId, data.name);
    relativeFilePath = copyFileToStorage(data.filePath, storagePath);
  } catch (error) {
    console.warn("复制文件到存储目录失败，尝试直接存储相对路径:", error);
    relativeFilePath = toRelativePath(data.filePath);
  }
  db.prepare(
    "INSERT INTO assets (id, version_id, name, file_path, file_size, file_type, content_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(id, data.versionId, data.name, relativeFilePath, data.fileSize, data.fileType, data.contentType, now);
  logActivity("create", "asset", id, data.name);
  return getAssetById(id);
}
function addAssetsBatch(versionId, files) {
  const db = getSqlite();
  const results = [];
  const insertBatch = db.transaction(() => {
    for (const file of files) {
      const asset = addAsset({ versionId, ...file });
      results.push(asset);
    }
  });
  insertBatch();
  return results;
}
function deleteAsset(id) {
  const db = getSqlite();
  const existing = getAssetById(id);
  if (!existing) throw new AppError("资产不存在", ErrorCode.NOT_FOUND);
  db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(id);
  db.prepare("DELETE FROM assets WHERE id = ?").run(id);
  deleteAssetFile(existing.filePath);
  logActivity("delete", "asset", id, existing.name);
}
function copyImageToClipboard(assetId) {
  const asset = getAssetById(assetId);
  if (!asset) throw new AppError("资产不存在", ErrorCode.NOT_FOUND);
  if (asset.contentType !== "image") {
    throw new AppError("只有图片资产支持复制到剪贴板", ErrorCode.VALIDATION_ERROR);
  }
  const absolutePath = toAbsolutePath(asset.filePath);
  if (!fs$1.existsSync(absolutePath)) {
    throw new AppError("文件不存在", ErrorCode.NOT_FOUND);
  }
  const image = nativeImage.createFromPath(absolutePath);
  if (image.isEmpty()) {
    throw new AppError("无法读取图片文件", ErrorCode.BUSINESS_ERROR);
  }
  clipboard.writeImage(image);
  return true;
}
function openFileInExplorer(filePath) {
  const absolutePath = toAbsolutePath(filePath);
  if (!fs$1.existsSync(absolutePath)) {
    throw new AppError("文件不存在", ErrorCode.NOT_FOUND);
  }
  shell.showItemInFolder(absolutePath);
}
function readFileContent(filePath) {
  const absolutePath = toAbsolutePath(filePath);
  if (!fs$1.existsSync(absolutePath)) {
    throw new AppError("文件不存在", ErrorCode.NOT_FOUND);
  }
  return fs$1.readFileSync(absolutePath, "utf-8");
}
function getAssetLocalUrl(filePath) {
  const absolutePath = toAbsolutePath(filePath);
  if (!fs$1.existsSync(absolutePath)) {
    return "";
  }
  try {
    const fileBuffer = fs$1.readFileSync(absolutePath);
    const base64Data = fileBuffer.toString("base64");
    const ext = path$1.extname(absolutePath).toLowerCase().slice(1) || "png";
    const mimeTypeMap = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      webp: "image/webp",
      svg: "image/svg+xml",
      mp4: "video/mp4",
      webm: "video/webm",
      mp3: "audio/mpeg",
      wav: "audio/wav",
      txt: "text/plain"
    };
    const mimeType = mimeTypeMap[ext] || "application/octet-stream";
    return `data:${mimeType};base64,${base64Data}`;
  } catch (error) {
    console.error("Failed to convert file to base64:", error);
    const normalizedPath = absolutePath.replace(/\\/g, "/");
    return `file://${normalizedPath}`;
  }
}
function getAssetTags(assetId) {
  const db = getSqlite();
  return db.prepare(
    `SELECT t.id, t.name, t.color FROM tags t
       INNER JOIN asset_tags at ON t.id = at.tag_id
       WHERE at.asset_id = ?`
  ).all(assetId);
}
function addTagToAsset(assetId, tagId) {
  const db = getSqlite();
  db.prepare("INSERT OR IGNORE INTO asset_tags (asset_id, tag_id) VALUES (?, ?)").run(assetId, tagId);
}
function removeTagFromAsset(assetId, tagId) {
  const db = getSqlite();
  db.prepare("DELETE FROM asset_tags WHERE asset_id = ? AND tag_id = ?").run(assetId, tagId);
}
function migrateAllAssetsToStorage() {
  const db = getSqlite();
  const allAssets = db.prepare("SELECT id, version_id as versionId, name, file_path as filePath FROM assets").all();
  const result = {
    total: allAssets.length,
    success: 0,
    failed: 0,
    errors: []
  };
  const updateAssetPath = db.prepare("UPDATE assets SET file_path = ? WHERE id = ?");
  const migrateBatch = db.transaction(() => {
    for (const asset of allAssets) {
      try {
        const currentSettings = getSettings();
        const normalizedStorage = currentSettings.storagePath.replace(/\\/g, "/").replace(/\/$/, "");
        const normalizedPath = asset.filePath.replace(/\\/g, "/");
        if (!path$1.isAbsolute(asset.filePath) || !normalizedPath.startsWith(normalizedStorage)) {
          result.success++;
          continue;
        }
        const relativePath = toRelativePath(asset.filePath);
        if (normalizedPath.startsWith(normalizedStorage)) {
          updateAssetPath.run(relativePath, asset.id);
          result.success++;
          continue;
        }
        const newPath = generateStoragePath(asset.id, asset.versionId, asset.name);
        if (fs$1.existsSync(asset.filePath)) {
          const newRelativePath = copyFileToStorage(asset.filePath, newPath);
          updateAssetPath.run(newRelativePath, asset.id);
          result.success++;
        } else {
          result.failed++;
          result.errors.push({
            assetId: asset.id,
            error: "原文件不存在"
          });
        }
      } catch (error) {
        result.failed++;
        result.errors.push({
          assetId: asset.id,
          error: error instanceof Error ? error.message : "未知错误"
        });
      }
    }
  });
  migrateBatch();
  return result;
}
function getStorageStatistics() {
  const settings = getSettings();
  let totalSize = 0;
  let totalFiles = 0;
  function scanDir(dir) {
    if (!fs$1.existsSync(dir)) return;
    const items = fs$1.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      const fullPath = path$1.join(dir, item.name);
      if (item.isDirectory()) {
        scanDir(fullPath);
      } else if (item.isFile()) {
        const stat = fs$1.statSync(fullPath);
        totalSize += stat.size;
        totalFiles++;
      }
    }
  }
  if (fs$1.existsSync(settings.storagePath)) {
    scanDir(settings.storagePath);
  }
  return {
    totalSize,
    totalFiles
  };
}
function getAssetsByProject(projectId) {
  const db = getSqlite();
  return db.prepare(
    `SELECT a.id, a.name, a.file_path as filePath, a.file_size as fileSize, 
              a.file_type as fileType, a.content_type as contentType, a.created_at as createdAt,
              c.id as categoryId
       FROM assets a
       INNER JOIN versions v ON a.version_id = v.id
       INNER JOIN prompts p ON v.prompt_id = p.id AND p.deleted_at IS NULL
       INNER JOIN categories c ON p.category_id = c.id AND c.deleted_at IS NULL
       WHERE c.project_id = ?
       ORDER BY a.created_at DESC
       LIMIT 100`
  ).all(projectId);
}
function searchAssetsByProject(projectId, query, contentType) {
  const db = getSqlite();
  let sql2 = `
    SELECT a.id, a.name, a.file_path as filePath, a.file_size as fileSize,
           a.file_type as fileType, a.content_type as contentType, a.created_at as createdAt,
           p.id as promptId, p.name as promptName
    FROM assets a
    INNER JOIN versions v ON a.version_id = v.id
    INNER JOIN prompts p ON v.prompt_id = p.id AND p.deleted_at IS NULL
    INNER JOIN categories c ON p.category_id = c.id AND c.deleted_at IS NULL
    WHERE c.project_id = ?`;
  const params = [projectId];
  if (query) {
    sql2 += ` AND a.name LIKE ? ESCAPE '\\'`;
    params.push(`%${escapeLike(query)}%`);
  }
  if (contentType) {
    sql2 += ` AND a.content_type = ?`;
    params.push(contentType);
  }
  sql2 += ` ORDER BY a.created_at DESC LIMIT 100`;
  return db.prepare(sql2).all(...params);
}
function getAssetsByPrompt(promptId) {
  const db = getSqlite();
  return db.prepare(
    `SELECT a.id, a.name, a.file_path as filePath, a.file_size as fileSize,
              a.file_type as fileType, a.content_type as contentType,
              a.version_id as versionId, v.version_number as versionNumber,
              a.created_at as createdAt
       FROM assets a
       INNER JOIN versions v ON a.version_id = v.id
       WHERE v.prompt_id = ?
       ORDER BY v.version_number DESC, a.created_at DESC`
  ).all(promptId);
}
function getPromptByAsset(assetId) {
  const db = getSqlite();
  return db.prepare(
    `SELECT p.id, p.name, v.content, c.name as categoryName, pr.name as projectName
       FROM prompts p
       INNER JOIN versions v ON v.prompt_id = p.id
       INNER JOIN categories c ON p.category_id = c.id AND c.deleted_at IS NULL
       INNER JOIN projects pr ON c.project_id = pr.id AND pr.deleted_at IS NULL
       WHERE p.deleted_at IS NULL AND v.id = (SELECT version_id FROM assets WHERE id = ?)
       LIMIT 1`
  ).get(assetId);
}
function normalizeAllAssetPaths() {
  const db = getSqlite();
  const allAssets = db.prepare("SELECT id, file_path as filePath FROM assets").all();
  const result = {
    total: allAssets.length,
    success: 0,
    failed: 0,
    errors: []
  };
  const updatePath = db.prepare("UPDATE assets SET file_path = ? WHERE id = ?");
  const batch = db.transaction(() => {
    for (const asset of allAssets) {
      if (!path$1.isAbsolute(asset.filePath)) {
        result.success++;
        continue;
      }
      const relativePath = toRelativePath(asset.filePath);
      if (relativePath !== asset.filePath) {
        updatePath.run(relativePath, asset.id);
        result.success++;
      } else {
        result.failed++;
        result.errors.push({
          assetId: asset.id,
          error: "路径不在存储目录下，无法转换为相对路径"
        });
      }
    }
  });
  batch();
  return result;
}
function registerAssetHandlers() {
  handle("asset:list", async (_event, versionId) => {
    return getAssetsByVersion(versionId);
  });
  handle("asset:getById", async (_event, id) => {
    return getAssetById(id);
  });
  handle(
    "asset:add",
    async (_event, data) => {
      return addAsset(data);
    }
  );
  handle(
    "asset:addBatch",
    async (_event, versionId, files) => {
      return addAssetsBatch(versionId, files);
    }
  );
  handle("asset:delete", async (_event, id) => {
    deleteAsset(id);
    return { success: true };
  });
  handle("asset:copyImage", async (_event, assetId) => {
    return copyImageToClipboard(assetId);
  });
  handle("asset:openInExplorer", async (_event, filePath) => {
    openFileInExplorer(filePath);
    return { success: true };
  });
  handle("asset:getTags", async (_event, assetId) => {
    return getAssetTags(assetId);
  });
  handle("asset:addTag", async (_event, assetId, tagId) => {
    addTagToAsset(assetId, tagId);
    return { success: true };
  });
  handle("asset:removeTag", async (_event, assetId, tagId) => {
    removeTagFromAsset(assetId, tagId);
    return { success: true };
  });
  handle("asset:readFileContent", async (_event, filePath) => {
    return readFileContent(filePath);
  });
  handle("asset:getLocalUrl", async (_event, filePath) => {
    return getAssetLocalUrl(filePath);
  });
  handle("asset:migrateAll", async () => {
    return migrateAllAssetsToStorage();
  });
  handle("asset:getStorageStats", async () => {
    return getStorageStatistics();
  });
  handle("asset:listByProject", async (_event, projectId) => {
    return getAssetsByProject(projectId);
  });
  handle("asset:searchByProject", async (_event, projectId, query, contentType) => {
    return searchAssetsByProject(projectId, query, contentType);
  });
  handle("asset:listByPrompt", async (_event, promptId) => {
    return getAssetsByPrompt(promptId);
  });
  handle("asset:getPromptByAsset", async (_event, assetId) => {
    return getPromptByAsset(assetId);
  });
  handle("asset:normalizePaths", async () => {
    return normalizeAllAssetPaths();
  });
}
function getTagsByProject(projectId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, project_id as projectId, name, color, created_at as createdAt FROM tags WHERE project_id = ? ORDER BY name ASC"
  ).all(projectId);
}
function getTagById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, project_id as projectId, name, color, created_at as createdAt FROM tags WHERE id = ?"
  ).get(id);
}
function createTag(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("INSERT INTO tags (id, project_id, name, color, created_at) VALUES (?, ?, ?, ?, ?)").run(
    id,
    data.projectId,
    data.name,
    data.color ?? "#6366f1",
    now
  );
  logActivity("create", "project", data.projectId, void 0, `创建标签: ${data.name}`);
  return getTagById(id);
}
function updateTag(id, data) {
  const db = getSqlite();
  const existing = getTagById(id);
  if (!existing) throw new AppError("标签不存在", ErrorCode.NOT_FOUND);
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.color !== void 0) {
    updates.push("color = ?");
    values.push(data.color);
  }
  if (updates.length === 0) return existing;
  values.push(id);
  db.prepare(`UPDATE tags SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  return getTagById(id);
}
function deleteTag(id) {
  const db = getSqlite();
  const existing = getTagById(id);
  if (!existing) throw new AppError("标签不存在", ErrorCode.NOT_FOUND);
  db.prepare("DELETE FROM prompt_tags WHERE tag_id = ?").run(id);
  db.prepare("DELETE FROM asset_tags WHERE tag_id = ?").run(id);
  db.prepare("DELETE FROM tags WHERE id = ?").run(id);
  logActivity("delete", "project", existing.projectId, void 0, `删除标签: ${existing.name}`);
}
function batchAddTagsToPrompts(promptIds, tagId) {
  const db = getSqlite();
  const insert = db.prepare("INSERT OR IGNORE INTO prompt_tags (prompt_id, tag_id) VALUES (?, ?)");
  const batch = db.transaction(() => {
    for (const promptId of promptIds) {
      insert.run(promptId, tagId);
    }
  });
  batch();
}
function batchRemoveTagsFromPrompts(promptIds, tagId) {
  const db = getSqlite();
  const remove = db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ? AND tag_id = ?");
  const batch = db.transaction(() => {
    for (const promptId of promptIds) {
      remove.run(promptId, tagId);
    }
  });
  batch();
}
function registerTagHandlers() {
  handle("tag:list", async (_event, projectId) => {
    return getTagsByProject(projectId);
  });
  handle("tag:getById", async (_event, id) => {
    return getTagById(id);
  });
  handle(
    "tag:create",
    async (_event, data) => {
      return createTag(data);
    }
  );
  handle(
    "tag:update",
    async (_event, id, data) => {
      return updateTag(id, data);
    }
  );
  handle("tag:delete", async (_event, id) => {
    deleteTag(id);
    return { success: true };
  });
  handle("tag:batchAddToPrompts", async (_event, promptIds, tagId) => {
    batchAddTagsToPrompts(promptIds, tagId);
    return { success: true };
  });
  handle("tag:batchRemoveFromPrompts", async (_event, promptIds, tagId) => {
    batchRemoveTagsFromPrompts(promptIds, tagId);
    return { success: true };
  });
}
function getParamTemplateByProjectAndType(projectId, contentType) {
  const db = getSqlite();
  const template = db.prepare(
    "SELECT id, project_id as projectId, content_type as contentType, created_at as createdAt FROM param_templates WHERE project_id = ? AND content_type = ?"
  ).get(projectId, contentType);
  if (!template) return void 0;
  const fields = db.prepare(
    "SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE template_id = ? AND is_deleted = 0 ORDER BY sort_order ASC"
  ).all(template.id);
  return { ...template, fields };
}
function createParamTemplate(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const createWithFields = db.transaction(() => {
    db.prepare(
      "INSERT INTO param_templates (id, project_id, content_type, created_at) VALUES (?, ?, ?, ?)"
    ).run(id, data.projectId, data.contentType, now);
    for (const field of data.fields) {
      const fieldId = crypto.randomUUID();
      db.prepare(
        "INSERT INTO param_fields (id, template_id, name, field_type, options, required, sort_order, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
      ).run(
        fieldId,
        id,
        field.name,
        field.fieldType,
        field.options ?? null,
        field.required ?? 0,
        field.sortOrder ?? 0
      );
    }
    logActivity("create", "project", data.projectId, void 0, `创建参数模板: ${data.contentType}`);
  });
  createWithFields();
  return getParamTemplateByProjectAndType(data.projectId, data.contentType);
}
function addParamField(templateId, data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO param_fields (id, template_id, name, field_type, options, required, sort_order, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
  ).run(id, templateId, data.name, data.fieldType, data.options ?? null, data.required ?? 0, data.sortOrder ?? 0);
  return db.prepare(
    "SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE id = ?"
  ).get(id);
}
function updateParamField(id, data) {
  const db = getSqlite();
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.fieldType !== void 0) {
    updates.push("field_type = ?");
    values.push(data.fieldType);
  }
  if (data.options !== void 0) {
    updates.push("options = ?");
    values.push(data.options);
  }
  if (data.required !== void 0) {
    updates.push("required = ?");
    values.push(data.required);
  }
  if (data.sortOrder !== void 0) {
    updates.push("sort_order = ?");
    values.push(data.sortOrder);
  }
  if (updates.length === 0) {
    return db.prepare(
      "SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE id = ?"
    ).get(id);
  }
  values.push(id);
  db.prepare(`UPDATE param_fields SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  return db.prepare(
    "SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE id = ?"
  ).get(id);
}
function deleteParamField(id) {
  const db = getSqlite();
  db.prepare("UPDATE param_fields SET is_deleted = 1 WHERE id = ?").run(id);
}
function getParamFieldsByTemplate(templateId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, template_id as templateId, name, field_type as fieldType, options, required, sort_order as sortOrder, is_deleted as isDeleted FROM param_fields WHERE template_id = ? AND is_deleted = 0 ORDER BY sort_order ASC"
  ).all(templateId);
}
function registerParamTemplateHandlers() {
  handle(
    "paramTemplate:getByProjectAndType",
    async (_event, projectId, contentType) => {
      return getParamTemplateByProjectAndType(projectId, contentType);
    }
  );
  handle(
    "paramTemplate:create",
    async (_event, data) => {
      return createParamTemplate(data);
    }
  );
  handle(
    "paramTemplate:addField",
    async (_event, templateId, data) => {
      return addParamField(templateId, data);
    }
  );
  handle(
    "paramTemplate:updateField",
    async (_event, id, data) => {
      return updateParamField(id, data);
    }
  );
  handle("paramTemplate:deleteField", async (_event, id) => {
    deleteParamField(id);
    return { success: true };
  });
  handle("paramTemplate:getFields", async (_event, templateId) => {
    return getParamFieldsByTemplate(templateId);
  });
}
function getTemplateCategories(contentType) {
  const db = getSqlite();
  if (contentType) {
    return db.prepare(
      "SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE content_type = ? ORDER BY sort_order ASC"
    ).all(contentType);
  }
  return db.prepare(
    "SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories ORDER BY content_type ASC, sort_order ASC"
  ).all();
}
function createTemplateCategory(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO template_categories (id, name, content_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, data.name, data.contentType, data.sortOrder ?? 0, now);
  return db.prepare(
    "SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE id = ?"
  ).get(id);
}
function updateTemplateCategory(id, data) {
  const db = getSqlite();
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.sortOrder !== void 0) {
    updates.push("sort_order = ?");
    values.push(data.sortOrder);
  }
  if (updates.length === 0) {
    return db.prepare(
      "SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE id = ?"
    ).get(id);
  }
  values.push(id);
  db.prepare(`UPDATE template_categories SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  return db.prepare(
    "SELECT id, name, content_type as contentType, sort_order as sortOrder, created_at as createdAt FROM template_categories WHERE id = ?"
  ).get(id);
}
function deleteTemplateCategory(id) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("UPDATE public_templates SET deleted_at = ? WHERE category_id = ? AND deleted_at IS NULL").run(now, id);
  db.prepare("DELETE FROM template_categories WHERE id = ?").run(id);
}
function getPublicTemplates(categoryId, contentType) {
  const db = getSqlite();
  let sql2 = "SELECT id, category_id as categoryId, name, content_type as contentType, content, description, use_count as useCount, created_at as createdAt, updated_at as updatedAt FROM public_templates";
  const conditions = ["deleted_at IS NULL"];
  const params = [];
  if (categoryId) {
    conditions.push("category_id = ?");
    params.push(categoryId);
  }
  if (contentType) {
    conditions.push("content_type = ?");
    params.push(contentType);
  }
  sql2 += " WHERE " + conditions.join(" AND ");
  sql2 += " ORDER BY use_count DESC, updated_at DESC";
  return db.prepare(sql2).all(...params);
}
function getPublicTemplateById(id) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, category_id as categoryId, name, content_type as contentType, content, description, use_count as useCount, created_at as createdAt, updated_at as updatedAt FROM public_templates WHERE id = ? AND deleted_at IS NULL"
  ).get(id);
}
function createPublicTemplate(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const createWithParams = db.transaction(() => {
    db.prepare(
      "INSERT INTO public_templates (id, category_id, name, content_type, content, description, use_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)"
    ).run(id, data.categoryId, data.name, data.contentType, data.content, data.description ?? null, now, now);
    if (data.paramValues) {
      for (const pv of data.paramValues) {
        const pvId = crypto.randomUUID();
        db.prepare(
          "INSERT INTO template_param_values (id, template_id, field_name, field_type, value) VALUES (?, ?, ?, ?, ?)"
        ).run(pvId, id, pv.fieldName, pv.fieldType, pv.value);
      }
    }
    logActivity("create", "prompt", id, data.name, "创建公共模板");
  });
  createWithParams();
  return getPublicTemplateById(id);
}
function updatePublicTemplate(id, data) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.content !== void 0) {
    updates.push("content = ?");
    values.push(data.content);
  }
  if (data.description !== void 0) {
    updates.push("description = ?");
    values.push(data.description);
  }
  if (data.categoryId !== void 0) {
    updates.push("category_id = ?");
    values.push(data.categoryId);
  }
  updates.push("updated_at = ?");
  values.push(now);
  values.push(id);
  db.prepare(`UPDATE public_templates SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  return getPublicTemplateById(id);
}
function deletePublicTemplate(id) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("UPDATE public_templates SET deleted_at = ? WHERE id = ?").run(now, id);
}
function incrementTemplateUseCount(id) {
  const db = getSqlite();
  db.prepare("UPDATE public_templates SET use_count = use_count + 1, updated_at = ? WHERE id = ?").run(
    (/* @__PURE__ */ new Date()).toISOString(),
    id
  );
}
function getTemplateParamValues(templateId) {
  const db = getSqlite();
  return db.prepare(
    "SELECT id, template_id as templateId, field_name as fieldName, field_type as fieldType, value FROM template_param_values WHERE template_id = ?"
  ).all(templateId);
}
function registerTemplateHandlers() {
  handle("templateCategory:list", async (_event, contentType) => {
    return getTemplateCategories(contentType);
  });
  handle(
    "templateCategory:create",
    async (_event, data) => {
      return createTemplateCategory(data);
    }
  );
  handle(
    "templateCategory:update",
    async (_event, id, data) => {
      return updateTemplateCategory(id, data);
    }
  );
  handle("templateCategory:delete", async (_event, id) => {
    deleteTemplateCategory(id);
    return { success: true };
  });
  handle("template:list", async (_event, categoryId, contentType) => {
    return getPublicTemplates(categoryId, contentType);
  });
  handle("template:getById", async (_event, id) => {
    return getPublicTemplateById(id);
  });
  handle(
    "template:create",
    async (_event, data) => {
      return createPublicTemplate(data);
    }
  );
  handle(
    "template:update",
    async (_event, id, data) => {
      return updatePublicTemplate(id, data);
    }
  );
  handle("template:delete", async (_event, id) => {
    deletePublicTemplate(id);
    return { success: true };
  });
  handle("template:incrementUseCount", async (_event, id) => {
    incrementTemplateUseCount(id);
    return { success: true };
  });
  handle("template:getParamValues", async (_event, templateId) => {
    return getTemplateParamValues(templateId);
  });
}
function getDashboardStats() {
  const db = getSqlite();
  const projectCount = db.prepare("SELECT COUNT(*) as count FROM projects WHERE deleted_at IS NULL").get().count;
  const promptCount = db.prepare("SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL").get().count;
  const assetCount = db.prepare("SELECT COUNT(*) as count FROM assets").get().count;
  const versionCount = db.prepare("SELECT COUNT(*) as count FROM versions").get().count;
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1e3).toISOString();
  const projectCountDelta = db.prepare("SELECT COUNT(*) as count FROM projects WHERE deleted_at IS NULL AND created_at >= ?").get(sevenDaysAgo).count;
  const promptCountDelta = db.prepare("SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND created_at >= ?").get(sevenDaysAgo).count;
  const assetCountDelta = db.prepare("SELECT COUNT(*) as count FROM assets WHERE created_at >= ?").get(sevenDaysAgo).count;
  const versionCountDelta = db.prepare("SELECT COUNT(*) as count FROM versions WHERE created_at >= ?").get(sevenDaysAgo).count;
  return {
    projectCount,
    promptCount,
    assetCount,
    versionCount,
    projectCountDelta,
    promptCountDelta,
    assetCountDelta,
    versionCountDelta
  };
}
function getCategoryDistribution() {
  const db = getSqlite();
  return db.prepare(
    `SELECT c.content_type as contentType, COUNT(p.id) as count
       FROM categories c
       LEFT JOIN prompts p ON p.category_id = c.id AND p.deleted_at IS NULL
       WHERE c.deleted_at IS NULL
       GROUP BY c.content_type
       ORDER BY count DESC`
  ).all();
}
function getTrendData(days = 30) {
  const db = getSqlite();
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1e3);
  const result = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1e3);
    const dateStr = date.toISOString().split("T")[0];
    const nextDateStr = new Date(date.getTime() + 24 * 60 * 60 * 1e3).toISOString().split("T")[0];
    const promptCount = db.prepare("SELECT COUNT(*) as count FROM prompts WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ?").get(dateStr, nextDateStr).count;
    const assetCount = db.prepare("SELECT COUNT(*) as count FROM assets WHERE created_at >= ? AND created_at < ?").get(dateStr, nextDateStr).count;
    result.push({ date: dateStr, promptCount, assetCount });
  }
  return result;
}
function getAggregatedTrendData(interval = "day", period = 30) {
  const db = getSqlite();
  let promptFormat;
  let assetFormat;
  let assetImageFormat;
  let assetVideoFormat;
  let orderFormat;
  let startDate;
  const now = /* @__PURE__ */ new Date();
  if (interval === "day") {
    promptFormat = "date(p.created_at)";
    assetFormat = "date(a.created_at)";
    assetImageFormat = "date(a.created_at)";
    assetVideoFormat = "date(a.created_at)";
    orderFormat = "period";
    startDate = new Date(now.getTime() - period * 24 * 60 * 60 * 1e3).toISOString().split("T")[0];
  } else if (interval === "month") {
    promptFormat = "strftime('%Y-%m', p.created_at)";
    assetFormat = "strftime('%Y-%m', a.created_at)";
    assetImageFormat = "strftime('%Y-%m', a.created_at)";
    assetVideoFormat = "strftime('%Y-%m', a.created_at)";
    orderFormat = "period";
    startDate = new Date(now.getFullYear(), now.getMonth() - period + 1, 1).toISOString().split("T")[0].substring(0, 7);
  } else {
    promptFormat = "strftime('%Y', p.created_at)";
    assetFormat = "strftime('%Y', a.created_at)";
    assetImageFormat = "strftime('%Y', a.created_at)";
    assetVideoFormat = "strftime('%Y', a.created_at)";
    orderFormat = "period";
    startDate = String(now.getFullYear() - period + 1);
  }
  const prompts2 = db.prepare(`
    SELECT ${promptFormat} as period, COUNT(*) as count
    FROM prompts p
    WHERE p.deleted_at IS NULL AND p.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate);
  const assets2 = db.prepare(`
    SELECT ${assetFormat} as period, COUNT(*) as count
    FROM assets a
    WHERE a.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate);
  const imageAssets = db.prepare(`
    SELECT ${assetImageFormat} as period, COUNT(*) as count
    FROM assets a
    WHERE a.content_type = 'image' AND a.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate);
  const videoAssets = db.prepare(`
    SELECT ${assetVideoFormat} as period, COUNT(*) as count
    FROM assets a
    WHERE a.content_type = 'video' AND a.created_at >= ?
    GROUP BY period
    ORDER BY ${orderFormat}
  `).all(startDate);
  const periodSet = /* @__PURE__ */ new Set();
  prompts2.forEach((p) => periodSet.add(p.period));
  assets2.forEach((a) => periodSet.add(a.period));
  imageAssets.forEach((i) => periodSet.add(i.period));
  videoAssets.forEach((v) => periodSet.add(v.period));
  const promptMap = new Map(prompts2.map((p) => [p.period, p.count]));
  const assetMap = new Map(assets2.map((a) => [a.period, a.count]));
  const imageMap = new Map(imageAssets.map((i) => [i.period, i.count]));
  const videoMap = new Map(videoAssets.map((v) => [v.period, v.count]));
  return Array.from(periodSet).sort().map((period2) => ({
    period: period2,
    promptCount: promptMap.get(period2) || 0,
    assetCount: assetMap.get(period2) || 0,
    imageCount: imageMap.get(period2) || 0,
    videoCount: videoMap.get(period2) || 0
  }));
}
function getAssetTypeDistribution() {
  const db = getSqlite();
  return db.prepare(
    `SELECT a.content_type as contentType, COUNT(*) as count
       FROM assets a
       WHERE a.content_type IS NOT NULL
       GROUP BY a.content_type
       ORDER BY count DESC`
  ).all();
}
function getProjectRanks(limit = 10) {
  const db = getSqlite();
  return db.prepare(
    `SELECT p.id, p.name, COUNT(a.id) as assetCount
       FROM projects p
       LEFT JOIN categories c ON c.project_id = p.id AND c.deleted_at IS NULL
       LEFT JOIN prompts pr ON pr.category_id = c.id AND pr.deleted_at IS NULL
       LEFT JOIN versions v ON v.prompt_id = pr.id
       LEFT JOIN assets a ON a.version_id = v.id
       WHERE p.deleted_at IS NULL
       GROUP BY p.id
       ORDER BY assetCount DESC
       LIMIT ?`
  ).all(limit);
}
function registerDashboardHandlers() {
  handle("dashboard:stats", async () => {
    return getDashboardStats();
  });
  handle("dashboard:categoryDistribution", async () => {
    return getCategoryDistribution();
  });
  handle("dashboard:trendData", async (_event, days) => {
    return getTrendData(days);
  });
  handle("dashboard:projectRanks", async (_event, limit) => {
    return getProjectRanks(limit);
  });
  handle("dashboard:aggregatedTrendData", async (_event, interval, period) => {
    return getAggregatedTrendData(interval, period);
  });
  handle("dashboard:assetTypeDistribution", async () => {
    return getAssetTypeDistribution();
  });
}
function registerSettingsHandlers() {
  handle("settings:get", async () => {
    return getSettings();
  });
  handle("settings:update", async (_event, key, value) => {
    updateSetting(key, value);
    return { success: true };
  });
  handle("settings:backup", async () => {
    return backupDatabase();
  });
  handle("settings:restore", async () => {
    return restoreDatabase();
  });
  handle("settings:selectStoragePath", async () => {
    return selectStoragePathDialog();
  });
  handle("settings:updateStoragePath", async (_event, newPath) => {
    return updateStoragePath(newPath);
  });
  handle("settings:checkMigrationNeeded", async () => {
    return checkMigrationNeeded();
  });
  handle("settings:getStorageStatistics", async () => {
    return getStorageStatistics();
  });
  handle("settings:migrateAssets", async () => {
    return migrateAllAssetsToStorage();
  });
}
function getFileTypeInfo(filePath) {
  const name = path$1.basename(filePath);
  const ext = path$1.extname(filePath).slice(1).toLowerCase();
  const stats = fs$1.statSync(filePath);
  let contentType = "image";
  if (["mp4", "avi", "mov", "mkv", "webm"].includes(ext)) contentType = "video";
  else if (["mp3", "wav", "ogg", "flac", "aac"].includes(ext)) contentType = "music";
  else if (["txt", "md", "pdf", "doc", "docx"].includes(ext)) contentType = "novel";
  return { name, filePath, fileSize: stats.size, fileType: ext, contentType };
}
function registerDialogHandlers() {
  handle("dialog:openFile", async (_event, options) => {
    return dialog.showOpenDialog(options || {
      properties: ["openFile", "multiSelections"]
    });
  });
  handle("dialog:openImageFile", async () => {
    return dialog.showOpenDialog({
      title: "选择图片",
      properties: ["openFile"],
      filters: [
        { name: "图片", extensions: ["jpg", "jpeg", "png", "gif", "webp", "svg", "ico", "bmp"] }
      ]
    });
  });
  handle("dialog:openAssetFiles", async () => {
    const result = await dialog.showOpenDialog({
      title: "选择要关联的资产文件",
      properties: ["openFile", "multiSelections"],
      filters: [
        { name: "支持的文件", extensions: ["jpg", "jpeg", "png", "gif", "webp", "mp4", "avi", "mov", "mkv", "mp3", "wav", "ogg", "flac", "txt", "md", "pdf"] },
        { name: "图片", extensions: ["jpg", "jpeg", "png", "gif", "webp"] },
        { name: "视频", extensions: ["mp4", "avi", "mov", "mkv"] },
        { name: "音频", extensions: ["mp3", "wav", "ogg", "flac"] },
        { name: "文档", extensions: ["txt", "md", "pdf"] }
      ]
    });
    if (result.canceled || !result.filePaths.length) {
      return { canceled: true, files: [] };
    }
    const files = result.filePaths.map(getFileTypeInfo);
    return { canceled: false, files };
  });
}
let parentWindow = null;
function setToolbarParentWindow(win2) {
  parentWindow = win2;
}
function registerToolbarHandlers() {
  handle("toolbar:fillPlatformInput", async (_event, text2) => {
    if (!parentWindow || parentWindow.isDestroyed()) return { success: false };
    try {
      const code = `
        (function() {
          var selectors = [
            'textarea', 'input[type="text"]', '[contenteditable="true"]',
            '.ql-editor', '.ProseMirror', '[data-placeholder]',
            '.chat-input textarea', '.prompt-input textarea',
            '#prompt-textarea', '.input-area textarea',
            '[role="textbox"]', '.public-DraftEditor-content',
            'div[contenteditable="true"]', 'span[contenteditable="true"]',
            '.editor', '.editable', '.editable-content'
          ];
          
          var activeEl = document.activeElement;
          var el = null;
          
          if (activeEl && !activeEl.disabled) {
            for (var s of selectors) {
              try {
                if (activeEl.matches(s)) {
                  el = activeEl;
                  break;
                }
              } catch(e) {}
            }
          }
          
          if (!el) {
            for (var i = 0; i < selectors.length; i++) {
              try {
                var found = document.querySelector(selectors[i]);
                if (found && !found.disabled) {
                  el = found;
                  break;
                }
              } catch(e) {}
            }
          }
          
          if (!el) return false;
          
          el.focus();
          
          var inserted = false;
          
          if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
            var start = el.selectionStart !== undefined ? el.selectionStart : el.value.length;
            var end = el.selectionEnd !== undefined ? el.selectionEnd : el.value.length;
            el.value = el.value.substring(0, start) + ${JSON.stringify(text2)} + el.value.substring(end);
            el.selectionStart = el.selectionEnd = start + ${JSON.stringify(text2)}.length;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            inserted = true;
          } else if (el.isContentEditable || el.getAttribute('contenteditable') === 'true') {
            var sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
              var range = sel.getRangeAt(0);
              if (el.contains(range.commonAncestorContainer) || range.commonAncestorContainer === el) {
                range.deleteContents();
                var textNode = document.createTextNode(${JSON.stringify(text2)});
                range.insertNode(textNode);
                range.setStartAfter(textNode);
                range.setEndAfter(textNode);
                sel.removeAllRanges();
                sel.addRange(range);
                inserted = true;
              }
            }
            if (!inserted) {
              el.textContent = ${JSON.stringify(text2)};
              inserted = true;
            }
            el.dispatchEvent(new InputEvent('input', { bubbles: true, data: ${JSON.stringify(text2)} }));
            el.dispatchEvent(new Event('input', { bubbles: true }));
          } else {
            el.textContent = ${JSON.stringify(text2)};
            inserted = true;
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
          
          return inserted;
        })()
      `;
      await parentWindow.webContents.executeJavaScript(code);
      return { success: true };
    } catch {
      return { success: false };
    }
  });
  handle("toolbar:getCurrentUrl", async () => {
    if (!parentWindow || parentWindow.isDestroyed()) return "";
    return parentWindow.webContents.getURL();
  });
}
const browserWindows = /* @__PURE__ */ new Map();
function deepClone$2(obj) {
  return JSON.parse(JSON.stringify(obj));
}
function getBrowserProfiles() {
  const db = getSqlite();
  const result = db.prepare(
    "SELECT id, name, created_at as createdAt, updated_at as updatedAt FROM creation_browser_profiles ORDER BY created_at DESC"
  ).all();
  return deepClone$2(result);
}
function createBrowserProfile(name) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO creation_browser_profiles (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)"
  ).run(id, name, now, now);
  const result = getBrowserProfile(id);
  return deepClone$2(result);
}
function getBrowserProfile(id) {
  const db = getSqlite();
  const result = db.prepare(
    "SELECT id, name, created_at as createdAt, updated_at as updatedAt FROM creation_browser_profiles WHERE id = ?"
  ).get(id);
  return result ? deepClone$2(result) : void 0;
}
function updateBrowserProfile(id, name) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "UPDATE creation_browser_profiles SET name = ?, updated_at = ? WHERE id = ?"
  ).run(name, now, id);
  const result = getBrowserProfile(id);
  return deepClone$2(result);
}
function deleteBrowserProfile(id) {
  var _a2;
  const db = getSqlite();
  db.prepare("DELETE FROM creation_accounts WHERE profile_id = ?").run(id);
  db.prepare("DELETE FROM creation_browser_profiles WHERE id = ?").run(id);
  const keysToClose = Array.from(browserWindows.keys()).filter((key) => key.startsWith(`${id}:`));
  for (const key of keysToClose) {
    (_a2 = browserWindows.get(key)) == null ? void 0 : _a2.close();
    browserWindows.delete(key);
  }
}
function injectToolbar(win2) {
  win2.webContents.on("did-finish-load", async () => {
    try {
      await win2.webContents.executeJavaScript(`
(() => {
  const state = {
    currentProjectId: null,
    currentCategoryId: null,
    isCollapsed: false,
    currentPage: 1,
    pageSize: 6,
    previewAsset: null,
  };
  const api = window.toolbarApi || window.api;
  if (!api) {
    console.error('[Toolbar] CRITICAL: Neither window.toolbarApi nor window.api is available!');
  }

  function unwrapIpcResult(r) {
    if (r && r.success && r.data !== undefined) return r.data;
    if (r && r.error) throw new Error(r.error.message || 'IPC error');
    return r;
  }

  const css = \`
#ai-toolbar-root {
  position: fixed;
  top: 0;
  right: 0;
  width: 360px;
  height: 100vh;
  z-index: 2147483646;
  background: #ffffff;
  border-left: 1px solid #e2e8f0;
  box-shadow: -4px 0 20px rgba(0,0,0,0.08);
  display: flex;
  flex-direction: column;
  font-family: "Inter", "SF Pro Display", "Segoe UI", system-ui, sans-serif;
  font-size: 13px;
  color: #0f172a;
  user-select: none;
  overflow: hidden;
  transition: width 0.3s ease;
}
@media (prefers-color-scheme: dark) {
  #ai-toolbar-root {
    background: #0f172a;
    border-left-color: #334155;
    color: #f8fafc;
  }
}
#ai-toolbar-root.collapsed {
  width: 0px !important;
  min-width: 0px !important;
  background: transparent !important;
  border-left: none !important;
  box-shadow: none !important;
  overflow: hidden !important;
}
.at-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  background: var(--tv-surface, #f8fafc);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-header {
    background: #1e293b;
    border-bottom-color: #334155;
  }
}
.at-title {
  font-weight: 700;
  font-size: 14px;
}
.at-toggle {
  background: none;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 14px;
  cursor: pointer;
  color: var(--tv-text-secondary, #475569);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}
.at-toggle:hover {
  background: var(--tv-surface-raised, #f1f5f9);
}
@media (prefers-color-scheme: dark) {
  .at-toggle {
    border-color: #334155;
    color: #94a3b8;
  }
  .at-toggle:hover {
    background: #334155;
  }
}
.at-project {
  padding: 8px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
.at-category {
  padding: 0 12px 8px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-project {
    border-bottom-color: #334155;
  }
  .at-category {
    border-bottom-color: #334155;
  }
}
.at-select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 8px;
  background: var(--tv-surface, #f8fafc);
  color: var(--tv-text, #0f172a);
  font-size: 13px;
  cursor: pointer;
}
@media (prefers-color-scheme: dark) {
  .at-select {
    background: #1e293b;
    border-color: #334155;
    color: #f8fafc;
  }
}
.at-search {
  padding: 8px 12px;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-search {
    border-bottom-color: #334155;
  }
}
.at-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 8px;
  background: var(--tv-surface, #f8fafc);
  color: var(--tv-text, #0f172a);
  font-size: 13px;
  box-sizing: border-box;
}
@media (prefers-color-scheme: dark) {
  .at-input {
    background: #1e293b;
    border-color: #334155;
    color: #f8fafc;
  }
}
.at-tabs {
  display: flex;
  border-bottom: 1px solid var(--tv-border, #e2e8f0);
  background: var(--tv-surface, #f8fafc);
  flex-shrink: 0;
}
@media (prefers-color-scheme: dark) {
  .at-tabs {
    background: #1e293b;
    border-bottom-color: #334155;
  }
}
.at-tab {
  flex: 1;
  padding: 10px 4px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--tv-text-secondary, #475569);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.at-tab.active {
  color: #6366f1;
  border-bottom-color: #6366f1;
}
.at-panel {
  flex: 1;
  overflow-y: auto;
  padding: 8px 12px;
}
.at-empty {
  text-align: center;
  color: #94a3b8;
  padding: 32px 16px;
  font-size: 13px;
}
.at-cat {
  margin-bottom: 12px;
}
.at-cat-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  padding: 6px 0;
}
.at-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.at-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.at-card {
  padding: 10px 12px;
  background: var(--tv-surface, #f8fafc);
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.at-card:hover {
  border-color: #6366f1;
}
@media (prefers-color-scheme: dark) {
  .at-card {
    background: #1e293b;
    border-color: #334155;
  }
}
.at-card-title {
  font-weight: 600;
  font-size: 13px;
  color: var(--tv-text, #0f172a);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (prefers-color-scheme: dark) {
  .at-card-title {
    color: #f8fafc;
  }
}
.at-card-preview {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.at-card-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}
.at-badge {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}
.at-actions {
  display: flex;
  gap: 4px;
  margin-top: 6px;
}
.at-btn {
  padding: 4px 10px;
  border: none;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}
.at-btn:hover {
  opacity: 0.8;
}
.at-btn.copy {
  background: #eef2ff;
  color: #6366f1;
}
.at-btn.create {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
}
.at-btn.preview {
  background: #f0fdf4;
  color: #10b981;
}
.at-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 8px;
}
.at-platform {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 4px;
  background: var(--tv-surface, #f8fafc);
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
}
.at-platform:hover {
  border-color: #6366f1;
  background: #eef2ff;
}
@media (prefers-color-scheme: dark) {
  .at-platform {
    background: #1e293b;
    border-color: #334155;
  }
  .at-platform:hover {
    border-color: #6366f1;
    background: #1e1b4b;
  }
}
.at-platform-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 14px;
}
.at-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 0;
  border-top: 1px solid var(--tv-border, #e2e8f0);
  flex-shrink: 0;
}
.at-page-btn {
  padding: 4px 12px;
  border: 1px solid var(--tv-border, #e2e8f0);
  border-radius: 6px;
  background: var(--tv-surface, #f8fafc);
  color: var(--tv-text, #0f172a);
  font-size: 12px;
  cursor: pointer;
}
.at-page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.at-page-info {
  font-size: 12px;
  color: #94a3b8;
}
#ai-toast {
  position: fixed;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  z-index: 2147483647;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  opacity: 0;
  transition: all 0.2s ease;
}
#ai-toast.show {
  opacity: 1;
}
#ai-toast.success {
  background: #10b981;
  color: white;
}
#ai-toast.error {
  background: #ef4444;
  color: white;
}
#ai-preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 2147483647;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
#ai-preview-modal.hidden {
  display: none;
}
.at-preview-content {
  background: #0f172a;
  border-radius: 12px;
  max-width: 90vw;
  max-height: 90vh;
  overflow: auto;
  position: relative;
}
.at-preview-close {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  font-size: 20px;
  cursor: pointer;
  z-index: 1;
}
.at-preview-close:hover {
  background: rgba(0, 0, 0, 0.7);
}
.at-preview-body {
  padding: 20px;
}
.at-preview-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #0f172a;
}
@media (prefers-color-scheme: dark) {
  .at-preview-title {
    color: #f8fafc;
  }
}
.at-preview-media {
  max-width: 100%;
  max-height: 60vh;
  border-radius: 8px;
  display: block;
  margin: 0 auto;
}
.at-preview-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
  justify-content: flex-end;
}
.at-collapse-button {
  position: fixed;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  font-weight: bold;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
  transition: all 0.2s ease;
  z-index: 2147483647;
}
.at-collapse-button:hover {
  transform: translateY(-50%) scale(1.1);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.6);
}
.at-collapse-button:active {
  transform: translateY(-50%) scale(0.95);
}
@keyframes at-ripple {
  0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.4); }
  100% { box-shadow: 0 0 0 20px rgba(99, 102, 241, 0); }
}
.at-collapse-button::before,
.at-collapse-button::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  animation: at-ripple 2.5s ease-out infinite;
  pointer-events: none;
}
.at-collapse-button::after {
  animation-delay: 1.25s;
}
#ai-toolbar-root ::-webkit-scrollbar { width: 6px; }
#ai-toolbar-root ::-webkit-scrollbar-track { background: transparent; }
#ai-toolbar-root ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
#ai-toolbar-root ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
@media (prefers-color-scheme: dark) {
  #ai-toolbar-root ::-webkit-scrollbar-thumb { background: #475569; }
  #ai-toolbar-root ::-webkit-scrollbar-thumb:hover { background: #64748b; }
}
\`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'ai-toolbar-root';
  document.body.appendChild(root);

  const toast = document.createElement('div');
  toast.id = 'ai-toast';
  document.body.appendChild(toast);

  const previewModal = document.createElement('div');
  previewModal.id = 'ai-preview-modal';
  previewModal.className = 'hidden';
  document.body.appendChild(previewModal);

  const collapseBtn = document.createElement('button');
  collapseBtn.className = 'at-collapse-button';
  collapseBtn.style.display = 'none';
  collapseBtn.innerHTML = '◀';
  collapseBtn.dataset.action = 'toggle';
  document.body.appendChild(collapseBtn);

  function showToast(msg, type = 'success') {
    toast.textContent = msg;
    toast.className = type + ' show';
    setTimeout(() => { toast.className = type; }, 1800);
  }

  async function copyText(t) {
    try {
      unwrapIpcResult(await api.clipboard.writeText(t));
      showToast('已复制');
    } catch { showToast('复制失败', 'error'); }
  }

  async function quickCreate(t) {
    try {
      unwrapIpcResult(await api.toolbar.fillPlatformInput(t));
      showToast('已填充');
    } catch { showToast('填充失败', 'error'); }
  }

  async function handleCopyPrompt(promptId) {
    try {
      const prompt = unwrapIpcResult(await api.prompt.getById(promptId));
      const versions = unwrapIpcResult(await api.version.list(promptId));
      if (versions && versions.length > 0) {
        await copyText(versions[0].content || '');
      } else if (prompt && prompt.content) {
        await copyText(prompt.content);
      } else {
        showToast('暂无内容', 'error');
      }
    } catch (e) {
      showToast('复制失败', 'error');
    }
  }

  async function handleCreatePrompt(promptId) {
    try {
      const prompt = unwrapIpcResult(await api.prompt.getById(promptId));
      const versions = unwrapIpcResult(await api.version.list(promptId));
      let content = '';
      if (versions && versions.length > 0) {
        content = versions[0].content || '';
      } else if (prompt && prompt.content) {
        content = prompt.content;
      } else if (prompt && prompt.name) {
        content = prompt.name;
      }
      if (content) {
        await quickCreate(content);
      } else {
        showToast('暂无内容', 'error');
      }
    } catch (e) {
      showToast('填充失败', 'error');
    }
  }

  async function showPromptPreview(promptId) {
    try {
      const prompt = unwrapIpcResult(await api.prompt.getById(promptId));
      const versions = unwrapIpcResult(await api.version.list(promptId));
      let content = '';
      
      if (versions && versions.length > 0) {
        content = versions[0].content || '';
      } else if (prompt && prompt.content) {
        content = prompt.content;
      }
      
      if (!content && prompt) {
        content = prompt.title || prompt.name || '暂无内容';
      }
      
      const title = prompt?.title || prompt?.name || '提示词';
      
      previewModal.innerHTML = \`
        <div class="at-preview-content">
          <button class="at-preview-close" data-action="closePreview">&times;</button>
          <div class="at-preview-body">
            <div class="at-preview-title" style="color: #ffffff; font-size: 16px; font-weight: 600; margin-bottom: 12px;">\${title}</div>
            <pre style="white-space: pre-wrap; word-break: break-word; max-height: 60vh; overflow-y: auto; line-height: 1.6; color: #ffffff; font-family: monospace; font-size: 14px; background: #1e293b; border-radius: 8px; padding: 16px; border: 1px solid #334155;">\${content || '暂无内容'}</pre>
            <div class="at-preview-actions" style="margin-top: 16px;">
              <button class="at-btn copy" data-action="copyPrompt" data-id="\${promptId}">复制</button>
              <button class="at-btn create" data-action="createPrompt" data-id="\${promptId}">创作</button>
            </div>
          </div>
        </div>
      \`;
      previewModal.classList.remove('hidden');
    } catch (e) {
      console.error('Preview error:', e);
      showToast('预览失败', 'error');
    }
  }

  async function showAssetPreview(asset) {
    state.previewAsset = asset;
    try {
      let localUrl = '';
      if (asset.filePath) {
        localUrl = unwrapIpcResult(await api.asset.getLocalUrl(asset.filePath));
      }
      
      let mediaHtml = '';
      if (asset.contentType === 'image') {
        mediaHtml = localUrl ? \`<img class="at-preview-media" src="\${localUrl}" alt="\${asset.name}" />\` : \`<div class="at-empty">无法加载图片</div>\`;
      } else if (asset.contentType === 'video') {
        mediaHtml = localUrl ? \`<video class="at-preview-media" controls><source src="\${localUrl}" /></video>\` : \`<div class="at-empty">无法加载视频</div>\`;
      } else {
        mediaHtml = \`<div class="at-empty">\${asset.contentType} 预览暂不支持</div>\`;
      }
      
      previewModal.innerHTML = \`
        <div class="at-preview-content">
          <button class="at-preview-close" data-action="closePreview">&times;</button>
          <div class="at-preview-body">
            <div class="at-preview-title">\${asset.name}</div>
            \${mediaHtml}
            <div class="at-preview-actions">
              <button class="at-btn copy" data-action="copyAsset" data-id="\${asset.id}">复制</button>
            </div>
          </div>
        </div>
      \`;
      previewModal.classList.remove('hidden');
    } catch (e) {
      showToast('预览失败', 'error');
    }
  }

  function closePreview() {
    state.previewAsset = null;
    previewModal.classList.add('hidden');
    previewModal.innerHTML = '';
  }

  let projects = [];
  let projectDetails = null;
  let categories = [];
  let assets = [];
  let bookmarks = [];
  let presets = [];
  let activeTab = 'prompts';
  let searchQuery = '';
  let searchResults = { prompts: [], assets: [] };
  let isSearching = false;
  let searchTimer = null;
  let isComposing = false;

  function getAllPrompts() {
    if (!projectDetails || !projectDetails.categories) return [];
    let allPrompts = [];
    function traverse(cats) {
      cats.forEach(cat => {
        if (cat.prompts) {
          allPrompts = allPrompts.concat(cat.prompts.map(p => ({...p, categoryName: cat.name, categoryId: cat.id})));
        }
        if (cat.children && cat.children.length > 0) {
          traverse(cat.children);
        }
      });
    }
    traverse(projectDetails.categories);
    if (state.currentCategoryId) {
      var _ids = getIdsIncludingDescendants(projectDetails.categories, state.currentCategoryId);
      allPrompts = allPrompts.filter(p => _ids[p.categoryId]);
    }
    return allPrompts;
  }

  function getIdsIncludingDescendants(categories, targetId) {
    var ids = {};
    function search(nodes) {
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (node.id === targetId) {
          function collect(n) { ids[n.id] = true; if (n.children) n.children.forEach(collect); }
          collect(node);
          return true;
        }
        if (node.children && search(node.children)) return true;
      }
      return false;
    }
    search(categories);
    return ids;
  }

  function getPaginatedPrompts() {
    const allPrompts = getAllPrompts();
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    return {
      prompts: allPrompts.slice(start, end),
      total: allPrompts.length,
      totalPages: Math.ceil(allPrompts.length / state.pageSize)
    };
  }

  function getPaginatedAssets() {
    let filteredAssets = assets;
    if (state.currentCategoryId) {
      filteredAssets = assets.filter(a => a.categoryId === state.currentCategoryId);
    }
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    return {
      assets: filteredAssets.slice(start, end),
      total: filteredAssets.length,
      totalPages: Math.ceil(filteredAssets.length / state.pageSize)
    };
  }

  function render() {
    if (!root || !root.parentNode) {
      console.error('[Toolbar] root not attached to DOM');
      return;
    }

    if (state.isCollapsed) {
      root.classList.add('collapsed');
      collapseBtn.style.display = 'flex';
      return;
    }
    
    root.classList.remove('collapsed');
    collapseBtn.style.display = 'none';

    const projectOptions = projects.map(p => \`<option value="\${p.id}" \${state.currentProjectId === p.id ? 'selected' : ''}>\${p.name}</option>\`).join('');
    const tabs = ['prompts','assets','bookmarks'].map(t => \`<button class="at-tab \${activeTab === t ? 'active' : ''}" data-tab="\${t}">\${t==='prompts'?'提示词':t==='assets'?'资产':'收藏'}</button>\`).join('');
    let panelHtml = '';
    let paginationHtml = '';

    if (searchQuery.trim()) {
      if (isSearching) {
        panelHtml = \`<div class="at-empty">搜索中...</div>\`;
      } else {
        const hasPrompts = searchResults.prompts.length > 0;
        const hasAssets = searchResults.assets.length > 0;
        if (!hasPrompts && !hasAssets) {
          panelHtml = \`<div class="at-empty">未找到</div>\`;
        } else {
          let html = '';
          if (hasPrompts) {
            html += \`<div class="at-cat"><div class="at-cat-label">提示词 (\${searchResults.prompts.length})</div><div class="at-list">\${searchResults.prompts.map(r => \`
              <div class="at-card">
                <div class="at-card-title">\${r.title || r.name}</div>
                <div class="at-card-meta">\${r.projectName || ''} / \${r.categoryName || ''}</div>
                \${r.content ? \`<div class="at-card-preview">\${r.content.substring(0,80)}...</div>\` : ''}
                <div class="at-actions">
                  <button class="at-btn preview" data-action="previewPrompt" data-id="\${r.id}">预览</button>
                  <button class="at-btn copy" data-action="copy" data-data="\${encodeURIComponent(r.content || r.title || r.name || '')}">复制</button>
                  <button class="at-btn create" data-action="create" data-data="\${encodeURIComponent(r.content || r.title || r.name || '')}">创作</button>
                </div>
              </div>
            \`).join('')}</div></div>\`;
          }
          if (hasAssets) {
            html += \`<div class="at-cat"><div class="at-cat-label">资产 (\${searchResults.assets.length})</div><div class="at-list">\${searchResults.assets.map(a => \`
              <div class="at-card" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>
                <div class="at-card-title">\${a.name}</div>
                <div class="at-card-meta">
                  <span class="at-badge" style="background: \${a.contentType==='video'?'#8B5CF622':a.contentType==='image'?'#EC489922':a.contentType==='music'?'#14B8A622':'#F9731622'}; color: \${a.contentType==='video'?'#8B5CF6':a.contentType==='image'?'#EC4899':a.contentType==='music'?'#14B8A6':'#F97316'}">\${a.contentType==='video'?'视频':a.contentType==='image'?'图片':a.contentType==='music'?'音乐':'小说'}</span>
                  <span>\${(a.fileSize && a.fileSize < 1024) ? a.fileSize + ' B' : a.fileSize < 1024 * 1024 ? (a.fileSize / 1024).toFixed(1) + ' KB' : (a.fileSize / (1024*1024)).toFixed(1) + ' MB'}</span>
                </div>
                <div class="at-actions">
                  <button class="at-btn preview" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>预览</button>
                  <button class="at-btn copy" data-action="copyAsset" data-id="\${a.id}">复制</button>
                </div>
              </div>
            \`).join('')}</div></div>\`;
          }
          panelHtml = html;
        }
      }
    } else if (activeTab === 'prompts') {
      if (!state.currentProjectId) {
        panelHtml = '<div class="at-empty">请选择项目</div>';
      } else if (!projectDetails || !projectDetails.flatList || !projectDetails.flatList.length) {
        panelHtml = '<div class="at-empty">暂无提示词</div>';
      } else {
        var _colorMap = {'video':'#8B5CF6','image':'#EC4899','music':'#14B8A6','novel':'#F97316'};
        var _allPromptItems = [];
        projectDetails.flatList.forEach(function(_i) { if (_i.type === 'prompt') _allPromptItems.push(_i); });
        if (state.currentCategoryId) {
          var _ids2 = getIdsIncludingDescendants(projectDetails.categories, state.currentCategoryId);
          _allPromptItems = _allPromptItems.filter(function(_p) { return _ids2[_p.categoryId]; });
        }
        var _total = _allPromptItems.length;
        var _totalPages = Math.ceil(_total / state.pageSize) || 1;
        if (!_total) {
          panelHtml = '<div class="at-empty">暂无提示词</div>';
        } else {
          var _start = (state.currentPage - 1) * state.pageSize;
          var _end = _start + state.pageSize;
          var _pageIds = {};
          _allPromptItems.slice(_start, _end).forEach(function(_p) { _pageIds[_p.id] = true; });
          panelHtml = '<div class="at-list">';
          projectDetails.flatList.forEach(function(_item) {
            if (_item.type === 'category') {
              var _hasP = false;
              if (_item.prompts) { for (var _pi = 0; _pi < _item.prompts.length; _pi++) { if (_pageIds[_item.prompts[_pi].id]) { _hasP = true; break; } } }
              if (_hasP) {
                panelHtml += '<div class="at-cat" style="margin-left:' + (_item.level * 16) + 'px"><div class="at-cat-label"><span class="at-dot" style="background:' + (_colorMap[_item.contentType] || '#6366F1') + '"></span>' + _item.name + '</div></div>';
              }
            } else if (_item.type === 'prompt' && _pageIds[_item.id]) {
              panelHtml += '<div class="at-card" style="margin-left:' + ((_item.level || 0) * 16) + 'px">' +
                '<div class="at-card-title">' + (_item.title || '') + '</div>' +
                (_item.contentPreview ? '<div class="at-card-preview">' + _item.contentPreview.substring(0, 70) + '...</div>' : '') +
                '<div class="at-actions">' +
                  '<button class="at-btn preview" data-action="previewPrompt" data-id="' + _item.id + '">预览</button>' +
                  '<button class="at-btn copy" data-action="copyPrompt" data-id="' + _item.id + '">复制</button>' +
                  '<button class="at-btn create" data-action="createPrompt" data-id="' + _item.id + '">创作</button>' +
                '</div></div>';
            }
          });
          panelHtml += '</div>';
          if (_totalPages > 1) {
            paginationHtml = '<div class="at-pagination">' +
              '<button class="at-page-btn" data-action="prevPage"' + (state.currentPage <= 1 ? ' disabled' : '') + '>上一页</button>' +
              '<span class="at-page-info">' + state.currentPage + ' / ' + _totalPages + '</span>' +
              '<button class="at-page-btn" data-action="nextPage"' + (state.currentPage >= _totalPages ? ' disabled' : '') + '>下一页</button></div>';
          }
        }
      }
    } else if (activeTab === 'assets') {
      if (!state.currentProjectId) {
        panelHtml = \`<div class="at-empty">请选择项目</div>\`;
      } else if (!assets.length) {
        panelHtml = \`<div class="at-empty">暂无资产</div>\`;
      } else {
        const { assets: pageAssets, total, totalPages } = getPaginatedAssets();
        if (!pageAssets.length) {
          panelHtml = \`<div class="at-empty">暂无资产</div>\`;
        } else {
          panelHtml = \`<div class="at-list">\${pageAssets.map(a => \`
            <div class="at-card" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>
              <div class="at-card-title">\${a.name}</div>
              <div class="at-card-meta">
                <span class="at-badge" style="background: \${a.contentType==='video'?'#8B5CF622':a.contentType==='image'?'#EC489922':a.contentType==='music'?'#14B8A622':'#F9731622'}; color: \${a.contentType==='video'?'#8B5CF6':a.contentType==='image'?'#EC4899':a.contentType==='music'?'#14B8A6':'#F97316'}">\${a.contentType==='video'?'视频':a.contentType==='image'?'图片':a.contentType==='music'?'音乐':'小说'}</span>
                <span>\${(a.fileSize && a.fileSize < 1024) ? a.fileSize + ' B' : a.fileSize < 1024 * 1024 ? (a.fileSize / 1024).toFixed(1) + ' KB' : (a.fileSize / (1024*1024)).toFixed(1) + ' MB'}</span>
              </div>
              <div class="at-actions">
                <button class="at-btn preview" data-action="previewAsset" data-asset='\${encodeURIComponent(JSON.stringify(a))}'>预览</button>
                <button class="at-btn copy" data-action="copyAsset" data-id="\${a.id}">复制</button>
              </div>
            </div>
          \`).join('')}</div>\`;

          if (totalPages > 1) {
            paginationHtml = \`
              <div class="at-pagination">
                <button class="at-page-btn" data-action="prevPage" \${state.currentPage <= 1 ? 'disabled' : ''}>上一页</button>
                <span class="at-page-info">\${state.currentPage} / \${totalPages}</span>
                <button class="at-page-btn" data-action="nextPage" \${state.currentPage >= totalPages ? 'disabled' : ''}>下一页</button>
              </div>
            \`;
          }
        }
      }
    } else if (activeTab === 'bookmarks') {
      panelHtml = \`\`;
      if (presets.length) {
        panelHtml += \`
          <div class="at-cat">
            <div class="at-cat-label">平台</div>
            <div class="at-grid">
              \${presets.map(p => \`<div class="at-platform" data-action="open" data-url="\${encodeURIComponent(p.url)}"><div class="at-platform-icon">\${p.name.charAt(0)}</div><span>\${p.name}</span></div>\`).join('')}
            </div>
          </div>
        \`;
      }
      if (bookmarks.length) {
        panelHtml += \`
          <div class="at-cat">
            <div class="at-cat-label">书签</div>
            <div class="at-list">
              \${bookmarks.map(b => \`<div class="at-card" data-action="open" data-url="\${encodeURIComponent(b.url)}"><div class="at-card-title">\${b.name}</div><div class="at-card-meta">\${b.url}</div></div>\`).join('')}
            </div>
          </div>
        \`;
      }
      if (!presets.length && !bookmarks.length) {
        panelHtml = \`<div class="at-empty">暂无收藏</div>\`;
      }
    }

    root.innerHTML = \`
      <div class="at-header">
        <span class="at-title">AI 工具箱</span>
        <button class="at-toggle" data-action="toggle">◀</button>
      </div>
      <div class="at-project">
        <select class="at-select" id="at-project-select">
          <option value="" disabled>选择项目</option>
          \${projectOptions}
        </select>
      </div>
      \${projectDetails && projectDetails.categories && projectDetails.categories.length ? function() {
        function catOpts(cats, level) {
          var h = '';
          cats.forEach(function(cat) {
            var indent = level > 0 ? '\\u00A0\\u00A0'.repeat(level) + '└ ' : '';
            h += '<option value="' + cat.id + '"' + (state.currentCategoryId === cat.id ? ' selected' : '') + '>' + indent + cat.name + '</option>';
            if (cat.children && cat.children.length) h += catOpts(cat.children, level + 1);
          });
          return h;
        }
        return '<div class="at-category"><select class="at-select" id="at-category-select"><option value="">全部分类</option>' + catOpts(projectDetails.categories, 0) + '</select></div>';
      }() : ''}
      <div class="at-search">
        <input class="at-input" id="at-search" placeholder="搜索提示词..." value="\${searchQuery}" />
      </div>
      \${!searchQuery.trim() ? \`<div class="at-tabs">\${tabs}</div>\` : ''}
      <div class="at-panel">\${panelHtml}</div>
      \${paginationHtml}
    \`;

    const select = document.getElementById('at-project-select');
    if (select) select.addEventListener('change', onProjectChange);
    const categorySelect = document.getElementById('at-category-select');
    if (categorySelect) categorySelect.addEventListener('change', onCategoryChange);
    const searchInput = document.getElementById('at-search');
    if (searchInput) {
      searchInput.addEventListener('compositionstart', () => { isComposing = true; });
      searchInput.addEventListener('compositionend', (e) => {
        isComposing = false;
        onSearchInput(e);
      });
      searchInput.addEventListener('input', (e) => {
        if (isComposing) return;
        onSearchInput(e);
      });
      // 如果之前有搜索内容，恢复搜索框获得焦点并保持光标位置
      if (searchQuery) {
        searchInput.focus();
        searchInput.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    }
    root.addEventListener('click', onRootClick);
  }

  function onRootClick(e) {
    e.stopPropagation();
    const t = e.target;
    const action = t.dataset.action || t.closest('[data-action]')?.dataset.action;
    const data = t.dataset.data || t.closest('[data-data]')?.dataset.data;
    const id = t.dataset.id || t.closest('[data-id]')?.dataset.id;
    const tab = t.dataset.tab || t.closest('[data-tab]')?.dataset.tab;
    const url = t.dataset.url || t.closest('[data-url]')?.dataset.url;
    const assetData = t.dataset.asset || t.closest('[data-asset]')?.dataset.asset;

    if (action === 'toggle') {
      state.isCollapsed = !state.isCollapsed;
      render();
    } else if (action === 'copy' && data) {
      copyText(decodeURIComponent(data));
    } else if (action === 'create' && data) {
      quickCreate(decodeURIComponent(data));
    } else if (action === 'copyPrompt' && id) {
      handleCopyPrompt(id);
    } else if (action === 'createPrompt' && id) {
      handleCreatePrompt(id);
    } else if (action === 'previewPrompt' && id) {
      showPromptPreview(id);
    } else if (action === 'copyAsset' && id) {
      api.asset.copyImage(id).then(() => showToast('已复制')).catch(() => showToast('复制失败','error'));
    } else if (action === 'previewAsset' && assetData) {
      try {
        const asset = JSON.parse(decodeURIComponent(assetData));
        showAssetPreview(asset);
      } catch {
        showToast('预览失败', 'error');
      }
    } else if (action === 'open' && url) {
      window.open(decodeURIComponent(url), '_blank');
    } else if (action === 'prevPage') {
      if (state.currentPage > 1) {
        state.currentPage--;
        render();
      }
    } else if (action === 'nextPage') {
      let totalPages = 0;
      if (activeTab === 'assets') {
        totalPages = getPaginatedAssets().totalPages;
      } else {
        totalPages = getPaginatedPrompts().totalPages;
      }
      if (state.currentPage < totalPages) {
        state.currentPage++;
        render();
      }
    } else if (tab) {
      activeTab = tab;
      state.currentPage = 1;
      render();
    }
  }

  function onSearchInput(e) {
    searchQuery = e.target.value;
    state.currentPage = 1;
    if (searchTimer) clearTimeout(searchTimer);
    isSearching = true;
    searchTimer = setTimeout(async () => {
      if (!searchQuery.trim()) {
        searchResults = { prompts: [], assets: [] };
        isSearching = false;
        render();
        return;
      }
      try {
        const [prompts, assets] = await Promise.all([
          unwrapIpcResult(api.prompt.searchFullText(searchQuery, state.currentProjectId || undefined)),
          unwrapIpcResult(api.asset.searchByProject(state.currentProjectId || undefined, searchQuery))
        ]);
        searchResults = {
          prompts: prompts || [],
          assets: assets || []
        };
      } catch {
        searchResults = { prompts: [], assets: [] };
      }
      isSearching = false;
      render();
    }, 300);
  }

  async function onProjectChange(e) {
    const id = e.target.value;
    state.currentProjectId = id || null;
    state.currentCategoryId = null;
    state.currentPage = 1;
    if (id) {
      await loadProjectDetails(id);
    }
    render();
  }

  function onCategoryChange(e) {
    const id = e.target.value;
    state.currentCategoryId = id || null;
    state.currentPage = 1;
    render();
  }

  async function loadProjectDetails(pid) {
    try {
      projectDetails = unwrapIpcResult(await api.project.getWithDetails(pid));
      assets = unwrapIpcResult(await api.asset.listByProject(pid)) || [];
      categories = unwrapIpcResult(await api.category.list(pid)) || [];
    } catch (e) { projectDetails = null; assets = []; categories = []; }
  }

  function onPreviewClick(e) {
    const t = e.target;
    const action = t.dataset.action || t.closest('[data-action]')?.dataset.action;
    const id = t.dataset.id || t.closest('[data-id]')?.dataset.id;
    
    if (action === 'closePreview' || t.id === 'ai-preview-modal') {
      closePreview();
    } else if (action === 'copyAsset' && id) {
      api.asset.copyImage(id).then(() => showToast('已复制')).catch(() => showToast('复制失败','error'));
    } else if (action === 'copyPrompt' && id) {
      handleCopyPrompt(id);
    } else if (action === 'createPrompt' && id) {
      handleCreatePrompt(id);
    }
  }

  async function init() {
    if (!api || !api.project) {
      console.error('[Toolbar] API not available');
      render();
      return;
    }

    try {
      projects = unwrapIpcResult(await api.project.list()) || [];
    } catch (e) { console.error('[Toolbar] project.list failed:', e); projects = []; }

    try {
      bookmarks = unwrapIpcResult(await api.creationPlatform.listBookmarks()) || [];
    } catch (e) { console.error('[Toolbar] listBookmarks failed:', e); bookmarks = []; }

    try {
      presets = unwrapIpcResult(await api.creationPlatform.listPresets()) || [];
    } catch (e) { console.error('[Toolbar] listPresets failed:', e); presets = []; }

    if (projects.length) {
      state.currentProjectId = projects[0].id;
      try {
        await loadProjectDetails(state.currentProjectId);
      } catch (e) { console.error('[Toolbar] loadProjectDetails failed:', e); }
    }

    render();
    previewModal.addEventListener('click', onPreviewClick);
    
    collapseBtn.addEventListener('click', () => {
      state.isCollapsed = !state.isCollapsed;
      render();
    });
  }

  init();
})();
      `);
    } catch (err) {
      console.error("Toolbar inject failed:", err);
    }
  });
}
function getWindowKey(profileId, accountId) {
  return accountId ? `${profileId}:${accountId}` : `${profileId}:default`;
}
function openBrowserWindow(profileId, url, profileName, accountId) {
  const windowKey = getWindowKey(profileId, accountId);
  if (browserWindows.has(windowKey)) {
    const win22 = browserWindows.get(windowKey);
    if (!win22.isDestroyed()) {
      win22.focus();
      if (url && url !== "about:blank") {
        win22.loadURL(url);
      }
      return windowKey;
    } else {
      browserWindows.delete(windowKey);
    }
  }
  const sessionKey = accountId ? `${profileId}-${accountId}` : `${profileId}-default`;
  const browserSession = session.fromPartition(`persist:creation-${sessionKey}`);
  const title = accountId && profileName ? `AI创作 - ${profileName}` : profileName ? `AI创作 - ${profileName}` : "AI创作台";
  const win2 = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      session: browserSession,
      preload: path$1.join(__dirname, "creation-toolbar-preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: false
    },
    title
  });
  browserWindows.set(windowKey, win2);
  setToolbarParentWindow(win2);
  win2.webContents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown") {
      const isRefresh = input.key === "r" && (input.control || input.meta) || input.key === "R" && (input.control || input.meta) && input.shift || input.key === "F5";
      if (isRefresh) {
        event.preventDefault();
      }
    }
  });
  win2.on("closed", () => {
    browserWindows.delete(windowKey);
    setToolbarParentWindow(null);
  });
  injectToolbar(win2);
  if (url && url !== "about:blank") {
    win2.loadURL(url);
  }
  const isDev = process.env.NODE_ENV !== "production" && !app.isPackaged;
  if (isDev) {
    win2.webContents.openDevTools();
  }
  return windowKey;
}
function closeBrowserWindow(windowKey) {
  var _a2;
  if (browserWindows.has(windowKey)) {
    (_a2 = browserWindows.get(windowKey)) == null ? void 0 : _a2.close();
    browserWindows.delete(windowKey);
  }
}
function getOpenBrowserWindows() {
  return Array.from(browserWindows.keys());
}
function registerCreationBrowserHandlers() {
  handle("creationBrowser:listProfiles", async () => {
    return getBrowserProfiles();
  });
  handle("creationBrowser:createProfile", async (_event, name) => {
    return createBrowserProfile(name);
  });
  handle("creationBrowser:updateProfile", async (_event, id, name) => {
    return updateBrowserProfile(id, name);
  });
  handle("creationBrowser:deleteProfile", async (_event, id) => {
    deleteBrowserProfile(id);
    return { success: true };
  });
  handle("creationBrowser:openWindow", async (_event, profileId, url, profileName, accountId) => {
    return openBrowserWindow(profileId, url, profileName, accountId);
  });
  handle("creationBrowser:closeWindow", async (_event, profileId) => {
    closeBrowserWindow(profileId);
    return { success: true };
  });
  handle("creationBrowser:getOpenWindows", async () => {
    return getOpenBrowserWindows();
  });
}
function deepClone$1(obj) {
  return JSON.parse(JSON.stringify(obj));
}
function getCreationAccounts() {
  const db = getSqlite();
  const result = db.prepare(
    "SELECT id, platform, platform_name as platformName, account_name as accountName, profile_id as profileId, remarks, created_at as createdAt, updated_at as updatedAt FROM creation_accounts ORDER BY created_at DESC"
  ).all();
  return deepClone$1(result);
}
function getCreationAccountInternal(id) {
  const db = getSqlite();
  const result = db.prepare(
    "SELECT id, platform, platform_name as platformName, account_name as accountName, profile_id as profileId, remarks, created_at as createdAt, updated_at as updatedAt FROM creation_accounts WHERE id = ?"
  ).get(id);
  return result ? deepClone$1(result) : void 0;
}
function getCreationAccount(id) {
  return getCreationAccountInternal(id);
}
function createCreationAccount(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO creation_accounts (id, platform, platform_name, account_name, profile_id, remarks, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(id, data.platform, data.platformName, data.accountName, data.profileId, data.remarks || null, now, now);
  const result = getCreationAccountInternal(id);
  return deepClone$1(result);
}
function updateCreationAccount(id, data) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const updates = [];
  const values = [];
  if (data.platform !== void 0) {
    updates.push("platform = ?");
    values.push(data.platform);
  }
  if (data.platformName !== void 0) {
    updates.push("platform_name = ?");
    values.push(data.platformName);
  }
  if (data.accountName !== void 0) {
    updates.push("account_name = ?");
    values.push(data.accountName);
  }
  if (data.profileId !== void 0) {
    updates.push("profile_id = ?");
    values.push(data.profileId);
  }
  if (data.remarks !== void 0) {
    updates.push("remarks = ?");
    values.push(data.remarks || null);
  }
  if (updates.length > 0) {
    updates.push("updated_at = ?");
    values.push(now);
    values.push(id);
    db.prepare(`UPDATE creation_accounts SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  }
  const result = getCreationAccountInternal(id);
  return deepClone$1(result);
}
function deleteCreationAccount(id) {
  const db = getSqlite();
  db.prepare("DELETE FROM creation_accounts WHERE id = ?").run(id);
}
function registerCreationAccountHandlers() {
  handle("creationAccount:list", async () => {
    return getCreationAccounts();
  });
  handle("creationAccount:getById", async (_event, id) => {
    return getCreationAccount(id);
  });
  handle(
    "creationAccount:create",
    async (_event, data) => {
      return createCreationAccount(data);
    }
  );
  handle(
    "creationAccount:update",
    async (_event, id, data) => {
      return updateCreationAccount(id, data);
    }
  );
  handle("creationAccount:delete", async (_event, id) => {
    deleteCreationAccount(id);
    return { success: true };
  });
}
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}
function getPresetPlatforms() {
  const db = getSqlite();
  const result = db.prepare(
    "SELECT id, name, url, icon, sort_order as sortOrder FROM creation_preset_platforms ORDER BY sort_order ASC"
  ).all();
  return deepClone(result);
}
function createPresetPlatform(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO creation_preset_platforms (id, name, url, icon, sort_order) VALUES (?, ?, ?, ?, ?)"
  ).run(id, data.name, data.url, data.icon || null, data.sortOrder);
  const result = db.prepare(
    "SELECT id, name, url, icon, sort_order as sortOrder FROM creation_preset_platforms WHERE id = ?"
  ).get(id);
  return deepClone(result);
}
function deletePresetPlatform(id) {
  const db = getSqlite();
  db.prepare("DELETE FROM creation_preset_platforms WHERE id = ?").run(id);
}
function updatePresetPlatform(id, data) {
  const db = getSqlite();
  const updates = [];
  const values = [];
  if (data.name !== void 0) {
    updates.push("name = ?");
    values.push(data.name);
  }
  if (data.url !== void 0) {
    updates.push("url = ?");
    values.push(data.url);
  }
  if (data.icon !== void 0) {
    updates.push("icon = ?");
    values.push(data.icon);
  }
  if (data.sortOrder !== void 0) {
    updates.push("sort_order = ?");
    values.push(data.sortOrder);
  }
  if (updates.length > 0) {
    values.push(id);
    db.prepare(`UPDATE creation_preset_platforms SET ${updates.join(", ")} WHERE id = ?`).run(...values);
  }
  const result = db.prepare(
    "SELECT id, name, url, icon, sort_order as sortOrder FROM creation_preset_platforms WHERE id = ?"
  ).get(id);
  return deepClone(result);
}
function getBookmarks() {
  const db = getSqlite();
  const result = db.prepare(
    "SELECT id, name, url, created_at as createdAt FROM creation_bookmarks ORDER BY created_at DESC"
  ).all();
  return deepClone(result);
}
function createBookmark(data) {
  const db = getSqlite();
  const id = crypto.randomUUID();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO creation_bookmarks (id, name, url, created_at) VALUES (?, ?, ?, ?)"
  ).run(id, data.name, data.url, now);
  const result = db.prepare(
    "SELECT id, name, url, created_at as createdAt FROM creation_bookmarks WHERE id = ?"
  ).get(id);
  return deepClone(result);
}
function deleteBookmark(id) {
  const db = getSqlite();
  db.prepare("DELETE FROM creation_bookmarks WHERE id = ?").run(id);
}
function uploadPlatformIcon(filePath) {
  const settings = getSettings();
  const iconDir = path$1.join(settings.storagePath, "platform-icons");
  if (!fs$1.existsSync(iconDir)) {
    fs$1.mkdirSync(iconDir, { recursive: true });
  }
  const id = crypto.randomUUID();
  const ext = path$1.extname(filePath);
  const destPath = path$1.join(iconDir, `${id}${ext}`);
  fs$1.copyFileSync(filePath, destPath);
  return destPath;
}
function registerCreationPlatformHandlers() {
  handle("creationPlatform:listPresets", async () => {
    return getPresetPlatforms();
  });
  handle(
    "creationPlatform:createPreset",
    async (_event, data) => {
      return createPresetPlatform(data);
    }
  );
  handle("creationPlatform:deletePreset", async (_event, id) => {
    deletePresetPlatform(id);
    return { success: true };
  });
  handle(
    "creationPlatform:updatePreset",
    async (_event, id, data) => {
      return updatePresetPlatform(id, data);
    }
  );
  handle("creationPlatform:listBookmarks", async () => {
    return getBookmarks();
  });
  handle(
    "creationPlatform:createBookmark",
    async (_event, data) => {
      return createBookmark(data);
    }
  );
  handle("creationPlatform:deleteBookmark", async (_event, id) => {
    deleteBookmark(id);
    return { success: true };
  });
  handle("creationPlatform:uploadIcon", async (_event, filePath) => {
    return uploadPlatformIcon(filePath);
  });
}
function registerClipboardHandlers() {
  handle("clipboard:writeText", async (_event, text2) => {
    clipboard.writeText(text2);
    return { success: true };
  });
  handle("clipboard:readText", async () => {
    return clipboard.readText();
  });
}
function registerThemeHandlers() {
  handle("theme:update", async (_event, theme) => {
    const win2 = BrowserWindow.getAllWindows()[0];
    if (!win2 || win2.isDestroyed()) return;
    const isDark = theme === "system" ? nativeTheme.shouldUseDarkColors : theme === "dark";
    win2.setTitleBarOverlay({
      color: isDark ? "#0F172A" : "#FFFFFF",
      symbolColor: isDark ? "#94A3B8" : "#64748B",
      height: 56
    });
  });
}
function registerWindowDragHandlers() {
  handle("window:drag-move", async (_event, x, y) => {
    const win2 = BrowserWindow.getAllWindows()[0];
    if (!win2 || win2.isDestroyed()) return;
    win2.setPosition(x, y);
  });
}
function isValidApiKey(key) {
  if (!key || key.length < 8) return false;
  return /^[\x20-\x7E]+$/.test(key);
}
function encryptApiKey(key) {
  if (!key) return "";
  if (safeStorage.isEncryptionAvailable()) {
    const encrypted = safeStorage.encryptString(key).toString("base64");
    return "ENC:" + encrypted;
  }
  return key;
}
function decryptApiKey(encrypted) {
  if (!encrypted) return "";
  if (encrypted.startsWith("ENC:")) {
    if (safeStorage.isEncryptionAvailable()) {
      try {
        const buffer = Buffer.from(encrypted.slice(4), "base64");
        const decrypted = safeStorage.decryptString(buffer);
        if (isValidApiKey(decrypted)) return decrypted;
        console.warn("[AI] API Key 解密结果无效 (ENC format)");
        return "";
      } catch {
        console.warn("[AI] API Key 解密失败 (ENC format)");
        return "";
      }
    }
    console.warn("[AI] safeStorage 不可用，无法解密 ENC 格式 key");
    return "";
  }
  if (safeStorage.isEncryptionAvailable()) {
    try {
      const buffer = Buffer.from(encrypted, "base64");
      const decrypted = safeStorage.decryptString(buffer);
      if (isValidApiKey(decrypted)) return decrypted;
    } catch {
    }
    console.warn("[AI] API Key 解密失败或结果无效 (旧格式)");
    return "";
  }
  if (isValidApiKey(encrypted)) return encrypted;
  return "";
}
function rowToProvider(row) {
  let models = [];
  try {
    models = JSON.parse(row.models);
  } catch {
    models = [];
  }
  return {
    id: row.id,
    name: row.name,
    apiBase: row.api_base,
    apiKey: row.api_key ? "••••••••" : "",
    enabled: row.enabled === 1,
    isBuiltin: row.is_builtin === 1,
    isDefault: row.is_default === 1,
    defaultModel: row.default_model,
    models,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function generateId$1() {
  return crypto$1.randomUUID();
}
function listProviders() {
  const db = getSqlite();
  const rows = db.prepare("SELECT * FROM ai_providers ORDER BY is_builtin DESC, created_at ASC").all();
  return rows.map(rowToProvider);
}
function getProviderById(id) {
  const db = getSqlite();
  const row = db.prepare("SELECT * FROM ai_providers WHERE id = ?").get(id);
  if (!row) throw new AppError("服务商不存在", ErrorCode.NOT_FOUND);
  return rowToProvider(row);
}
function getProviderRaw(id) {
  const db = getSqlite();
  return db.prepare("SELECT * FROM ai_providers WHERE id = ?").get(id);
}
function createProvider(data) {
  const db = getSqlite();
  const id = generateId$1();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const encryptedKey = encryptApiKey(data.apiKey);
  db.prepare(
    "INSERT INTO ai_providers (id, name, api_base, api_key, models, enabled, is_builtin, is_default, default_model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, 0, 0, ?, ?, ?)"
  ).run(id, data.name, data.apiBase, encryptedKey, JSON.stringify(data.models), data.defaultModel || null, now, now);
  return getProviderById(id);
}
function updateProvider(id, data) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const sets = [];
  const values = [];
  if (data.name !== void 0) {
    sets.push("name = ?");
    values.push(data.name);
  }
  if (data.apiBase !== void 0) {
    sets.push("api_base = ?");
    values.push(data.apiBase);
  }
  if (data.apiKey !== void 0 && data.apiKey !== "") {
    sets.push("api_key = ?");
    values.push(encryptApiKey(data.apiKey));
  }
  if (data.models !== void 0) {
    sets.push("models = ?");
    values.push(JSON.stringify(data.models));
  }
  if (data.enabled !== void 0) {
    sets.push("enabled = ?");
    values.push(data.enabled ? 1 : 0);
  }
  if (data.defaultModel !== void 0) {
    sets.push("default_model = ?");
    values.push(data.defaultModel);
  }
  sets.push("updated_at = ?");
  values.push(now);
  values.push(id);
  db.prepare(`UPDATE ai_providers SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return getProviderById(id);
}
function deleteProvider(id) {
  const db = getSqlite();
  const provider = getProviderRaw(id);
  if (provider == null ? void 0 : provider.is_builtin) throw new AppError("内置服务商不可删除", ErrorCode.BUSINESS_ERROR);
  db.prepare("DELETE FROM ai_providers WHERE id = ?").run(id);
}
function setDefaultProvider(id) {
  const db = getSqlite();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare("UPDATE ai_providers SET is_default = 0, updated_at = ?").run(now);
  db.prepare("UPDATE ai_providers SET is_default = 1, updated_at = ? WHERE id = ?").run(now, id);
}
async function testConnection(id) {
  var _a2;
  const provider = getProviderRaw(id);
  if (!provider) return { success: false, message: "服务商不存在" };
  const apiKey = decryptApiKey(provider.api_key);
  if (!apiKey) return { success: false, message: "API Key 未配置" };
  try {
    const models = JSON.parse(provider.models);
    const modelId = provider.default_model || ((_a2 = models[0]) == null ? void 0 : _a2.id);
    if (!modelId) return { success: false, message: "没有可用的模型" };
    await callChatAPI(provider.api_base, apiKey, modelId, [
      { role: "user", content: "Hi" }
    ], { maxTokens: 10 });
    return { success: true, message: `连接成功，模型: ${modelId}` };
  } catch (error) {
    return { success: false, message: error.message || "连接失败" };
  }
}
function resolveApiUrl(apiBase, path2) {
  const base = apiBase.replace(/\/+$/, "");
  return base + (path2.startsWith("/") ? path2 : "/" + path2);
}
function getChatPath(apiBase) {
  return apiBase.includes("volces.com") ? "/chat/completions" : "/v1/chat/completions";
}
async function callChatAPI(apiBase, apiKey, model, messages, options = {}) {
  var _a2, _b2, _c2, _d2, _e2;
  const url = resolveApiUrl(apiBase, getChatPath(apiBase));
  const body = {
    model,
    messages,
    max_tokens: options.maxTokens || 4096,
    temperature: options.temperature ?? 0.7,
    stream: false
  };
  console.log(url, body);
  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(3e4)
  });
  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new AppError(`API 请求失败 (${response.status}): ${errorText || response.statusText}`, ErrorCode.NETWORK_ERROR);
  }
  const data = await response.json();
  return {
    content: ((_c2 = (_b2 = (_a2 = data.choices) == null ? void 0 : _a2[0]) == null ? void 0 : _b2.message) == null ? void 0 : _c2.content) || "",
    usage: {
      promptTokens: ((_d2 = data.usage) == null ? void 0 : _d2.prompt_tokens) || 0,
      completionTokens: ((_e2 = data.usage) == null ? void 0 : _e2.completion_tokens) || 0
    }
  };
}
function callChatAPIStream(apiBase, apiKey, model, messages, options = {}) {
  const url = resolveApiUrl(apiBase, getChatPath(apiBase));
  const controller = new AbortController();
  let fullContent = "";
  let usageData = { promptTokens: 0, completionTokens: 0 };
  const promise = (async () => {
    var _a2, _b2, _c2, _d2;
    const body = {
      model,
      messages,
      max_tokens: options.maxTokens || 4096,
      temperature: options.temperature ?? 0.7,
      stream: true
    };
    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new AppError(`API 请求失败 (${response.status}): ${errorText || response.statusText}`, ErrorCode.NETWORK_ERROR);
    }
    if (!response.body) {
      throw new AppError("响应体为空", ErrorCode.NETWORK_ERROR);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === "data: [DONE]") continue;
        if (!trimmed.startsWith("data: ")) continue;
        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = (_c2 = (_b2 = (_a2 = json.choices) == null ? void 0 : _a2[0]) == null ? void 0 : _b2.delta) == null ? void 0 : _c2.content;
          if (delta) {
            fullContent += delta;
            (_d2 = options.onChunk) == null ? void 0 : _d2.call(options, delta);
          }
          if (json.usage) {
            usageData = {
              promptTokens: json.usage.prompt_tokens || 0,
              completionTokens: json.usage.completion_tokens || 0
            };
          }
        } catch {
        }
      }
    }
    return { content: fullContent, usage: usageData };
  })();
  return {
    promise,
    abort: () => controller.abort()
  };
}
function getDefaultProvider() {
  const db = getSqlite();
  const row = db.prepare("SELECT * FROM ai_providers WHERE is_default = 1 AND enabled = 1 LIMIT 1").get() || db.prepare("SELECT * FROM ai_providers WHERE enabled = 1 LIMIT 1").get();
  if (!row) throw new AppError("没有可用的AI服务商，请在设置中配置", ErrorCode.BUSINESS_ERROR);
  return row;
}
function getProviderForUse(id) {
  var _a2;
  const provider = id ? getProviderRaw(id) : getDefaultProvider();
  if (!provider) throw new AppError("服务商不存在", ErrorCode.NOT_FOUND);
  if (!provider.enabled) throw new AppError("服务商未启用", ErrorCode.BUSINESS_ERROR);
  const apiKey = decryptApiKey(provider.api_key);
  if (!apiKey) throw new AppError("API Key 未配置", ErrorCode.VALIDATION_ERROR);
  const models = JSON.parse(provider.models);
  const model = provider.default_model || ((_a2 = models[0]) == null ? void 0 : _a2.id);
  if (!model) throw new AppError("没有可用的模型", ErrorCode.BUSINESS_ERROR);
  return { provider, apiKey, model };
}
async function chatSend(params) {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId);
  const model = params.modelId || defaultModel;
  if (params.stream) {
    const streamResult = callChatAPIStream(provider.api_base, apiKey, model, params.messages, {
      onChunk: params.onChunk
    });
    const result2 = await streamResult.promise;
    return { content: result2.content, model, usage: result2.usage };
  }
  const result = await callChatAPI(provider.api_base, apiKey, model, params.messages);
  return { content: result.content, model, usage: result.usage };
}
const PROMPT_TEMPLATES = {
  optimize: (content, contentType) => [
    {
      role: "system",
      content: `你是一个专业的AI提示词工程师。请分析用户提供的提示词并给出优化版本。

要求：
1. 保持原始意图不变
2. 增加细节描述（光影、构图、风格、氛围等）
3. 使用更精准的专业术语
4. 优化提示词结构，使AI模型更容易理解
5. 给出优化说明，解释每处修改的原因

请按以下格式输出：
## 优化说明
（列出主要优化点）

## 优化后提示词
（输出完整的优化后提示词）`
    },
    {
      role: "user",
      content: `请优化以下${contentType ? contentType === "video" ? "AI视频" : contentType === "image" ? "AI生图" : contentType === "music" ? "AI音乐" : contentType === "novel" ? "AI小说" : "" : ""}提示词：

${content}`
    }
  ],
  translate: (content, from, to) => [
    {
      role: "system",
      content: `你是一个专业的AI提示词翻译专家。请将提示词从${from}翻译为${to}。

要求：
1. 翻译要准确传达原始含义
2. 保留提示词中的专业术语和参数
3. 如果目标语言是英文，使用逗号分隔关键词
4. 如果目标语言是中文，保持语句通顺自然
5. 不要翻译模型参数（如seed、steps等数字参数）

直接输出翻译结果，不要添加额外说明。`
    },
    {
      role: "user",
      content
    }
  ],
  expand: (content) => [
    {
      role: "system",
      content: `你是一个专业的AI提示词扩写专家。请基于用户提供的简短描述，扩写为完整、详细的提示词。

要求：
1. 保持原始意图和核心要素
2. 增加风格、光影、构图、氛围等细节描述
3. 添加质量增强词（如masterpiece, best quality等）
4. 使提示词结构清晰、层次分明
5. 扩写后的提示词应能直接用于AI生成

直接输出扩写后的提示词。`
    },
    {
      role: "user",
      content: `请扩写以下提示词：

${content}`
    }
  ],
  shrink: (content) => [
    {
      role: "system",
      content: `你是一个专业的AI提示词精简专家。请精简用户提供的冗长提示词，保留核心要素。

要求：
1. 保留最核心的描述和关键要素
2. 删除冗余和重复的描述
3. 使用更精准的词汇替代长句
4. 确保精简后的提示词仍能产生相似效果
5. 优先保留对生成结果影响最大的关键词

直接输出精简后的提示词。`
    },
    {
      role: "user",
      content: `请精简以下提示词：

${content}`
    }
  ],
  suggestTags: (content, existingTags) => [
    {
      role: "system",
      content: `根据提示词内容，推荐5个最合适的标签。

要求：
1. 标签应涵盖：主题、风格、情绪、技术特征
2. 每个标签2-4个字，简洁精准
3. 避免过于宽泛的标签（如"好的"、"AI"）
${(existingTags == null ? void 0 : existingTags.length) ? `4. 已有标签：${existingTags.join("、")}（不要重复推荐）` : ""}

请直接输出标签列表，每行一个，不要编号和额外说明。`
    },
    {
      role: "user",
      content
    }
  ]
};
async function optimizePrompt(content, contentType, providerId) {
  const messages = PROMPT_TEMPLATES.optimize(content, contentType);
  return chatSend({ providerId, messages });
}
async function translatePrompt(content, from, to, providerId) {
  const messages = PROMPT_TEMPLATES.translate(content, from, to);
  return chatSend({ providerId, messages });
}
async function expandPrompt(content, providerId) {
  const messages = PROMPT_TEMPLATES.expand(content);
  return chatSend({ providerId, messages });
}
async function shrinkPrompt(content, providerId) {
  const messages = PROMPT_TEMPLATES.shrink(content);
  return chatSend({ providerId, messages });
}
async function suggestTags(content, existingTags, providerId) {
  const messages = PROMPT_TEMPLATES.suggestTags(content, existingTags);
  const result = await chatSend({ providerId, messages });
  return result.content.split("\n").map((t) => t.trim()).filter(Boolean);
}
function listConversations() {
  const db = getSqlite();
  const rows = db.prepare("SELECT * FROM ai_conversations ORDER BY updated_at DESC").all();
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    type: row.type,
    contextType: row.context_type,
    contextId: row.context_id,
    providerId: row.provider_id,
    modelId: row.model_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }));
}
function getConversation(id) {
  const db = getSqlite();
  const conv = db.prepare("SELECT * FROM ai_conversations WHERE id = ?").get(id);
  if (!conv) throw new AppError("对话不存在", ErrorCode.NOT_FOUND);
  const msgs = db.prepare("SELECT * FROM ai_messages WHERE conversation_id = ? ORDER BY created_at ASC").all(id);
  return {
    id: conv.id,
    title: conv.title,
    type: conv.type,
    contextType: conv.context_type,
    contextId: conv.context_id,
    providerId: conv.provider_id,
    modelId: conv.model_id,
    createdAt: conv.created_at,
    updatedAt: conv.updated_at,
    messages: msgs.map((m) => ({
      id: m.id,
      conversationId: m.conversation_id,
      role: m.role,
      content: m.content,
      tokens: m.tokens,
      createdAt: m.created_at
    }))
  };
}
function createConversation(data) {
  const db = getSqlite();
  const id = generateId$1();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO ai_conversations (id, title, type, context_type, context_id, provider_id, model_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(id, data.title, data.type || "chat", data.contextType || null, data.contextId || null, data.providerId || null, data.modelId || null, now, now);
  return getConversation(id);
}
function deleteConversation(id) {
  const db = getSqlite();
  db.prepare("DELETE FROM ai_messages WHERE conversation_id = ?").run(id);
  db.prepare("DELETE FROM ai_conversations WHERE id = ?").run(id);
}
function addMessage(data) {
  const db = getSqlite();
  const id = generateId$1();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO ai_messages (id, conversation_id, role, content, tokens, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, data.conversationId, data.role, data.content, data.tokens || null, now);
  db.prepare("UPDATE ai_conversations SET updated_at = ? WHERE id = ?").run(now, data.conversationId);
  return {
    id,
    conversationId: data.conversationId,
    role: data.role,
    content: data.content,
    tokens: data.tokens || null,
    createdAt: now
  };
}
let currentAbortController = null;
function stopGeneration() {
  if (currentAbortController) {
    currentAbortController();
    currentAbortController = null;
  }
}
function chatSendStreamToRenderer(sender, params) {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId);
  const model = params.modelId || defaultModel;
  const { promise, abort } = callChatAPIStream(provider.api_base, apiKey, model, params.messages, {
    onChunk: (chunk) => {
      sender.send("ai:stream-chunk", chunk);
    }
  });
  currentAbortController = abort;
  promise.then((result) => {
    sender.send("ai:stream-done", { content: result.content, model, usage: result.usage });
    if (params.conversationId) {
      addMessage({
        conversationId: params.conversationId,
        role: "assistant",
        content: result.content,
        tokens: result.usage.completionTokens
      });
    }
  }).catch((error) => {
    if (error.name === "AbortError") {
      sender.send("ai:stream-done", { content: "", model, usage: { promptTokens: 0, completionTokens: 0 }, aborted: true });
    } else {
      sender.send("ai:stream-error", error.message || "生成失败");
    }
  }).finally(() => {
    currentAbortController = null;
  });
}
function detectImageApiType(modelInfo, provider) {
  if (modelInfo == null ? void 0 : modelInfo.imageApiType) return modelInfo.imageApiType;
  if (provider.api_base.includes("volces.com")) return "chat_completions";
  return "openai_images";
}
async function generateImage(params) {
  const { provider, apiKey, model: defaultModel } = getProviderForUse(params.providerId);
  const model = params.modelId || defaultModel;
  const models = JSON.parse(provider.models);
  const modelInfo = models.find((m) => m.id === model);
  const modelType = (modelInfo == null ? void 0 : modelInfo.type) || "chat";
  if (modelType !== "image_generation") {
    const imageGenModels = models.filter((m) => m.type === "image_generation");
    const availableModels = imageGenModels.map((m) => `${m.name}(${m.id})`).join("、") || "无";
    throw new AppError(`当前模型 "${(modelInfo == null ? void 0 : modelInfo.name) || model}" 不是图片生成模型（需要 image_generation 类型），无法生成图片。请在AI助手的图片生成模式下选择生图类型的模型。当前服务商可用生图模型：${availableModels}`, ErrorCode.VALIDATION_ERROR);
  }
  const imageApiType = detectImageApiType(modelInfo, provider);
  if (imageApiType === "chat_completions") {
    return generateImageViaChat(provider.api_base, apiKey, model, params);
  }
  return generateImageViaOpenAI(provider.api_base, apiKey, model, params);
}
async function generateImageViaOpenAI(apiBase, apiKey, model, params) {
  var _a2, _b2, _c2, _d2, _e2;
  const size = params.size || "1024x1024";
  const quality = params.quality || "standard";
  const style = params.style || "vivid";
  const watermark = false;
  const apiUrl = resolveApiUrl(apiBase, "/images/generations");
  const body = {
    model,
    prompt: params.prompt,
    n: 1,
    size,
    quality,
    style,
    watermark
  };
  if (params.negativePrompt) {
    body.negative_prompt = params.negativePrompt;
  }
  const response = await fetch(apiUrl.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12e4)
  });
  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    if (response.status === 404) {
      throw new AppError("图片生成API端点不存在。请确认该服务商支持 OpenAI 兼容的图片生成 API（/v1/images/generations）。如需使用 Chat 接口生成图片，请在模型配置中将 API 模式设为 Chat。", ErrorCode.BUSINESS_ERROR);
    }
    throw new AppError(`图像生成失败 (${response.status}): ${errorText || response.statusText}`, ErrorCode.BUSINESS_ERROR);
  }
  const data = await response.json();
  const imageUrlOrData = ((_b2 = (_a2 = data.data) == null ? void 0 : _a2[0]) == null ? void 0 : _b2.url) || ((_d2 = (_c2 = data.data) == null ? void 0 : _c2[0]) == null ? void 0 : _d2.b64_json);
  if (!imageUrlOrData) {
    throw new AppError("图像生成失败：未返回图片数据", ErrorCode.BUSINESS_ERROR);
  }
  let localPath;
  if (imageUrlOrData.startsWith("http")) {
    localPath = await downloadImage(imageUrlOrData);
  } else {
    localPath = await saveBase64Image(imageUrlOrData);
  }
  return {
    imageUrl: localPath,
    usage: {
      tokens: (_e2 = data.usage) == null ? void 0 : _e2.total_tokens
    }
  };
}
async function generateImageViaChat(apiBase, apiKey, model, params) {
  const messages = [
    {
      role: "user",
      content: params.negativePrompt ? `请生成一张图片：${params.prompt}

不要包含以下内容：${params.negativePrompt}` : params.prompt
    }
  ];
  const result = await callChatAPI(apiBase, apiKey, model, messages, { maxTokens: 4096 });
  const content = result.content;
  let imageUrlOrData = "";
  const urlMatch = content.match(/https?:\/\/[^\s\)"\]\>]+/);
  if (urlMatch) {
    imageUrlOrData = urlMatch[0];
  }
  if (!imageUrlOrData) {
    const base64Match = content.match(/data:image\/[a-zA-Z]+;base64,([A-Za-z0-9+/=]+)/);
    if (base64Match) {
      imageUrlOrData = base64Match[1];
    }
  }
  if (!imageUrlOrData) {
    throw new AppError("图像生成失败：AI 响应中未找到图片 URL 或数据", ErrorCode.BUSINESS_ERROR);
  }
  let localPath;
  if (imageUrlOrData.startsWith("http")) {
    localPath = await downloadImage(imageUrlOrData);
  } else {
    localPath = await saveBase64Image(imageUrlOrData);
  }
  return {
    imageUrl: localPath,
    usage: {
      tokens: result.usage.promptTokens + result.usage.completionTokens
    }
  };
}
async function downloadImage(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(3e4) });
  if (!response.ok) throw new AppError(`下载图片失败: ${response.statusText}`, ErrorCode.NETWORK_ERROR);
  const buffer = Buffer.from(await response.arrayBuffer());
  return saveImageBuffer(buffer, "png");
}
async function saveBase64Image(base64) {
  const buffer = Buffer.from(base64, "base64");
  return saveImageBuffer(buffer, "png");
}
function saveImageBuffer(buffer, ext) {
  const tempDir = path$1.join(app.getPath("userData"), "temp-images");
  if (!fs$1.existsSync(tempDir)) {
    fs$1.mkdirSync(tempDir, { recursive: true });
  }
  const filename = `img-${Date.now()}-${crypto$1.randomUUID()}.${ext}`;
  const filepath = path$1.join(tempDir, filename);
  fs$1.writeFileSync(filepath, buffer);
  return filepath;
}
function registerAIHandlers() {
  handle("ai:provider:list", async () => {
    return listProviders();
  });
  handle("ai:provider:getById", async (_event, id) => {
    return getProviderById(id);
  });
  handle("ai:provider:create", async (_event, data) => {
    return createProvider(data);
  });
  handle("ai:provider:update", async (_event, id, data) => {
    return updateProvider(id, data);
  });
  handle("ai:provider:delete", async (_event, id) => {
    return deleteProvider(id);
  });
  handle("ai:provider:testConnection", async (_event, id) => {
    return testConnection(id);
  });
  handle("ai:provider:setDefault", async (_event, id) => {
    return setDefaultProvider(id);
  });
  handle("ai:chat:send", async (_event, params) => {
    return chatSend(params);
  });
  handle("ai:chat:sendStream", async (_event, params) => {
    const win2 = BrowserWindow.getFocusedWindow();
    if (!win2) throw new Error("没有可用的窗口");
    chatSendStreamToRenderer(win2.webContents, params);
    return { started: true };
  });
  handle("ai:chat:stopGeneration", async () => {
    stopGeneration();
  });
  handle("ai:action:optimizePrompt", async (_event, content, contentType, providerId) => {
    return optimizePrompt(content, contentType, providerId);
  });
  handle("ai:action:translatePrompt", async (_event, content, from, to, providerId) => {
    return translatePrompt(content, from, to, providerId);
  });
  handle("ai:action:expandPrompt", async (_event, content, providerId) => {
    return expandPrompt(content, providerId);
  });
  handle("ai:action:shrinkPrompt", async (_event, content, providerId) => {
    return shrinkPrompt(content, providerId);
  });
  handle("ai:action:suggestTags", async (_event, content, existingTags, providerId) => {
    return suggestTags(content, existingTags, providerId);
  });
  handle("ai:conversation:list", async () => {
    return listConversations();
  });
  handle("ai:conversation:get", async (_event, id) => {
    return getConversation(id);
  });
  handle("ai:conversation:create", async (_event, data) => {
    return createConversation(data);
  });
  handle("ai:conversation:delete", async (_event, id) => {
    return deleteConversation(id);
  });
  handle("ai:conversation:addMessage", async (_event, data) => {
    return addMessage(data);
  });
  handle("ai:image:generate", async (_event, params) => {
    return generateImage(params);
  });
}
function generateId() {
  return crypto$1.randomUUID();
}
function rowToRole(row) {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    category: row.category,
    systemPrompt: row.system_prompt,
    description: row.description,
    isBuiltin: row.is_builtin === 1,
    isEnabled: row.is_enabled === 1,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function listRoles() {
  const db = getSqlite();
  const rows = db.prepare("SELECT * FROM ai_roles ORDER BY type ASC, sort_order ASC").all();
  return rows.map(rowToRole);
}
function listRolesByType(type) {
  const db = getSqlite();
  const rows = db.prepare("SELECT * FROM ai_roles WHERE type = ? ORDER BY sort_order ASC").all(type);
  return rows.map(rowToRole);
}
function getRoleById(id) {
  const db = getSqlite();
  const row = db.prepare("SELECT * FROM ai_roles WHERE id = ?").get(id);
  if (!row) throw new AppError("智能体角色不存在", ErrorCode.NOT_FOUND);
  return rowToRole(row);
}
function getRoleByName(name) {
  const db = getSqlite();
  const row = db.prepare("SELECT * FROM ai_roles WHERE name = ?").get(name);
  return row ? rowToRole(row) : void 0;
}
function getRoleSystemPrompt(name) {
  const db = getSqlite();
  const row = db.prepare("SELECT system_prompt FROM ai_roles WHERE name = ? AND is_enabled = 1").get(name);
  return row == null ? void 0 : row.system_prompt;
}
function createRole(data) {
  const db = getSqlite();
  const id = generateId();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  db.prepare(
    "INSERT INTO ai_roles (id, name, type, category, system_prompt, description, is_builtin, is_enabled, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?)"
  ).run(id, data.name, data.type, data.category, data.systemPrompt, data.description || null, data.sortOrder || 0, now, now);
  return getRoleById(id);
}
function updateRole(id, data) {
  const db = getSqlite();
  const role = getRoleById(id);
  if (!role) throw new AppError("智能体角色不存在", ErrorCode.NOT_FOUND);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const sets = [];
  const values = [];
  if (data.name !== void 0) {
    sets.push("name = ?");
    values.push(data.name);
  }
  if (data.type !== void 0) {
    sets.push("type = ?");
    values.push(data.type);
  }
  if (data.category !== void 0) {
    sets.push("category = ?");
    values.push(data.category);
  }
  if (data.systemPrompt !== void 0) {
    sets.push("system_prompt = ?");
    values.push(data.systemPrompt);
  }
  if (data.description !== void 0) {
    sets.push("description = ?");
    values.push(data.description);
  }
  if (data.isEnabled !== void 0) {
    sets.push("is_enabled = ?");
    values.push(data.isEnabled ? 1 : 0);
  }
  if (data.sortOrder !== void 0) {
    sets.push("sort_order = ?");
    values.push(data.sortOrder);
  }
  sets.push("updated_at = ?");
  values.push(now);
  values.push(id);
  db.prepare(`UPDATE ai_roles SET ${sets.join(", ")} WHERE id = ?`).run(...values);
  return getRoleById(id);
}
function deleteRole(id) {
  const db = getSqlite();
  const role = getRoleById(id);
  if (!role) throw new AppError("智能体角色不存在", ErrorCode.NOT_FOUND);
  if (role.isBuiltin) throw new AppError("内置智能体角色不可删除", ErrorCode.BUSINESS_ERROR);
  db.prepare("DELETE FROM ai_roles WHERE id = ?").run(id);
}
function registerAIRoleHandlers() {
  handle("aiRole:list", async () => {
    return listRoles();
  });
  handle("aiRole:listByType", async (_event, type) => {
    return listRolesByType(type);
  });
  handle("aiRole:getById", async (_event, id) => {
    return getRoleById(id);
  });
  handle("aiRole:getByName", async (_event, name) => {
    return getRoleByName(name);
  });
  handle("aiRole:getSystemPrompt", async (_event, name) => {
    return getRoleSystemPrompt(name);
  });
  handle("aiRole:create", async (_event, data) => {
    return createRole(data);
  });
  handle("aiRole:update", async (_event, id, data) => {
    return updateRole(id, data);
  });
  handle("aiRole:delete", async (_event, id) => {
    return deleteRole(id);
  });
}
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnVYM7wn9ccl4Pj0C8vBv
IRdJK8bfekcI3+bhBsU7I10EZIHsGicrXyDbcoyGz6X0Rh0B2EBrE1F9Yqwiw9au
7YRoFvAWOSPDtSf7Ky3s+Gu7mtqQR7c3gbfrw1eDHkZ7X3WFPgq0S9KzrsYTkjfv
49ul+WEwif6zCyF033rtrfzsGSoz0z1qDYihVFOY/kXr2dqjlK9bhN+jW/Z7Vfnb
IjqgmRjUFqIV0RCM498d25Bwc1kZo9zpLXqYgfjOwfEohT5DO975n0Fcp2cFIfg8
G/NsqV5s7Zi313X3WlgdZoQ3pZvLcbnax4U7BWxf5DRuzJMuVPbTFMm+GSQ00NoE
TQIDAQAB
-----END PUBLIC KEY-----`;
const ACTIVATION_CODES_DB = {
  "APE-9FRF-XSCL-49WU": "HDw0tWE3H5CRxCr8phOfRohr4OoPxJ5WXz5UmP89lwRM2X5nyRQtT9QViWEoSaPNWgufjCZSwi/Wnol3h5aNKCS9KHttEpXEMMs7VnRR/FEOTv1r5GCmxI4WdMVhb2wgZ3L0sHlk0FSEsgar+CBMn50SI6w02+TO3FXF40u/CWlW3tXDO97jf3uFv9CD3Vo9Onl7BlzWx22t188Yxy34YYjoLH7OuSHnBSexJgV0H/hc0zkDu0Upq+CnZx/T4ZEF80deGrfi2+z7UR9w7YYDHXwU+GsXQ1XnWQR2ebeylUsNk3nzUJfuI02KJfnGKYNs2+SA9Bccke/oAtwEN6XjuA==",
  "APE-8B4H-ZHDJ-8C5J": "ecL7psDU+2p8NwJVkZWrVtzBiLaymA7NwPO3znNVruUuhHDjMCoSkCDU6MjOTDecNJ8Iphhtmtv6kWKcGhBcVfw9x0HicNSOSwQYHx0Vje77+SLfjuNHSp0dDyqJ+AS3zd/HC3mk98v77rQNdpQxnOuPaQ5TI571NfIxPji/FZJTpQgH6DRsJUzkDAL/jZ9sZCvaRmsWxd57NXjlaMqxstLFkNDXLivmNfwkqcqm9/7wG31iowiRuvlyY/koL7049bcfdyccAc5WdTuTakEzdHhuTBx5hzktbKeheMuDYCoprLguhfvYH/W2X0QEG6s2dhLK47RnKcTC+I5A022C0g==",
  "APE-23YG-A4BZ-QJEE": "im6YIW/0jqmZu1Sojf+sb7QUQkJuj9Rm7MZ/LaSRnMWwFtF586b9Xdpp70+U3Q7cEuxhLl9yIRPIfNN7JRb2zcyhMQV0BT4NwB6dRgnqg4AnX99oqN9Hl9eRzfao5bJaN9nzXGdtrd6zqSiFs5f0zfrUtSQ0KLd85682QNyQpGi65bMd/0b8p2QFGK4sjSvaQnLxYuXmNXdvMbHsW27irGPHEGEGuTXxeZGWoH/ZAu/weElTNGQT6kYKbB1oXRggub+PRoUytJmkGJzX0+bx3X9pjRHnmvmiJuZxqqr4yYhazvOcD8LEUYlqrMZpXhuCPIXXCfDK1932k+RUpYK+9w==",
  "APE-45LJ-BWET-S3AK": "cdry4f+oxxE0VgRt69llybbBD434c/bD2pWVYv958WKg2YHCHq6BuWiAA5DPqfghtU1tiuRgbn/ORKJhlmOCzGAJVlSOuJAejZU91pmJcjrxKnZcash/Gxa5v7O/wbKhXUMKn7VDimeNXN+CMueMELYr5gGc6DfPyB+HyKdrl0a3oYPfVTz5uQTTlAh2YwCV+jIA/awQoKNErdt3z+Z4C07XpjdR0+ZDt6kU3oRMg/9Kl7WRbt2r/q5t5pLC2Kv/rlOzNmZp2xr4oMdG28ECmZqZLvdGhLz/T+gKPuCR4pZGCtzj7ACDCNCZfMt2oJxFU6IITen51njwVd1ISIZUuw==",
  "APE-8GDS-ZPTF-5F85": "GfLHaFi0tKv4zoLM4BVlSdLWVOhHhP6/tsTcVvVm19nox7BqHjurdViVB8avPvvtyVH3ZovCe9HOs7iIrU8qFz8w1wcGKQgnydNEpMk2NL4q5Of2NMgOiR58M8jVLn0/Rww3IdJS9YH7q+xc7hNswLnzD1T1+dwoinAIWQRrQUNWJMFU41iIfCEOjndjsam8FmwxmDFOMHndWk14hQd5fTaJct1aGXuaTFNt6khNxLORd2JzpOTXUpWjT9wIJKh1+6sXmhly9kybCP3CdT1KUhX4kCyzhveyc/o7li53z93YyBe6bLmJkG/TY/oZ1VJhL8Xrdfi7TnvVq/+AfKWSGA==",
  "APE-9J6F-8X92-ZCVP": "lvXuYQnnE6qzn5/v6ZHyguZYBgMyH2e/+BmKmJIZOYjemQiplf5Unm5r/wp4WtoyzKoDXmaFX6gOIO28MilZmgTxfj+AS+YcIT8JJbc8NpP9fHUBQNlblMFX/mD401nkZH9xauabOCcmckr28RhMttIy7E61jSUjVr57d2/KCZOQ78bkqYy1sAaF8nxqwdVE5zzcJeu4jh+oP8oTLR/fXHoa0aMYsmmnGUn7enF3C14PkJtFQfmSjGix54UiBvDYtxuV90HjHyVfU5xf3LPBT/Oz2HeMa/ZIxxpWrYUpyyLiOAGhGYW7bTg1qHOja2wAAHh/cVPttMC95Q1MTsndVQ==",
  "APE-V54M-4Y9P-9BHM": "c09iQz/UVx3fPlOP566uh3CaEc1ZLvJ/AIhASANTEssnWx9Dtd7/uwNIyXjO+/cgker614NsOt++K/pts6A2mFVIS9IIkjv18C/DO+ly0OXXWF6UKxDVnHTUCjhfAh3bQwbC7mviCaC457A56zs8QbLHm36PrgNVz2kCksIHmYAzQID0w9iViX8Tpri80Ix8NqCM1FKGNvb0LV5TROz/xEEF6my8Q0DJi3SKlfaFvBrgBhvGQSIEojnlxflBfR4I4vJ+faX5FIgXUUliUQXJ2fIUwyj0xGmaoCEbqfAxXH70rRya4Dq7rKwtXMuFreQFk4hMZyHH3zFWG+GCOyb2ag==",
  "APE-JEC3-B8DL-UM3E": "Ocdxqt3WFfmo81ACyjtIXehPou6rLQKnQexbaet9TI1cJQIaFwVP2hiqNptt+Y2Pe7U8mBbmeGY2BVTW29x0REfaAdswJJ24SS8KiUnLZYKo1KYfVPqxlzjx4COBP2cjk6bJIs+kLfD4km26rg+E0EapC2VhwA3IawpJTowXfcsoMjij6uu9yRiuZz8o3YS1bcB3Jfu4t34v+knyLb84QqZz9M0jr0CWkQjFJhog94OuO1tc2BLLotKFO3ocbQ808cSFomy/+OIIvauXmAikzIfJzvGvzygFgjr2Ey++h0KttPOiOoVJ2bM+VPkbXIUQkCCcUlCn5ifE/A1J/EswPg==",
  "APE-E4SJ-EV3L-5YC8": "AJsQhgcfPt4G8Jd5C5XabLgxQZLmxYteur6lEYwX5P97ElCjEfphNxxZhGlAavY4NGOpwJTWgQpumo46WK21iloDrJW4AaoawKVQ0ayyKn5OTtxhIHD5cas17Qhx4dOb4PHcfT3Lc/n9TKLRV4BArV+Agu1N7//xI1Lt2dcG+6wwRD89qKLt7UDiLxvz+uhVd52fB7hg9Km0H+Wj8phKiaAjKtjWPNTQqjOQ/KeyhHdU0F8hG9Kz3kpibG7Bz6SwUa741gpF5rPjkBa0c29OebqjOoPDJYNiP/sbu6qXNM6oEgF11q0z0mBzaH4urgdzq36kYlzVJEThUefsRMjpSQ==",
  "APE-BWNA-JUAW-ZL4M": "BX+RTKl7iEYYvvVBy5uSIr/JR+Aa7a6ioi9ciuaA6k+Z2jB0uSgrWg5keq/U9913aOz6Q0MqlVzLWFNTcOP3DESaXfFGREYUeCOGRJ3Y5K0rqGzqcsznl72vBnYDtoQKBjFSb7jJP71bXoSJCR+PHdpm2aycv23NMwuLHOc2mO9KCE5vqM+2Uom5z7lTOAkK1ysg0gj+BofQg9YNoJgV9xk4JNQonWNgIS3Y9R9UI8/6SDjDAKlitu3gn9f1+rtzbNJn5Ed5K/CIjIm+epg0z5aOxqQjEqfW3AGK/DWsnKrBVU2cNIEGGN46aZk02OlHJaPv0COy7VJa/c2fSd86Mg==",
  "APE-7S9H-6TKD-GJEU": "NdQDD71s6u1tUb8BusBIW0P855pLJ7lOJ7qKuKDOhOqs/9zFygVGV1MyTwMamYt0pImQubzmtSN3eydcMJ8pI2XBRQCt71qx/tAZ/cUNOvl4qlKQ1+LPmvh3pAd5SD9HupT+4EqHQlWPZ/E+bvAMUCCkIk8BBrVe7tdWokH7Gqkx8bf934RRyTfFJkjT06NSru0kNZld7nrxB4l48+wxfHRzZHcAilPARZYhcbMV6DJ7yUnNKZqT47YdVmMUm7XExcI6Yci3P5Jxp5nukFxmBrfkblg9xpWV8do7zJ2pRaiGSIgbPP9ul4L5vg2l3GCfP7yXISzplOFcYBgGugRTZw==",
  "APE-BRSE-4GBD-P6U5": "VFz35KOnCj7pxoAMAQYJn4mnYJ/nXaNfZEmz4zmNrak/rXS2uRYjYsZyxWdIdAg9/VixtqScYfduKaC24L0/IH0qnqP3I84OyCtgiayVzieSIqe9/IvFAAOwP3nFegzWe4FdvCV2ZQDGQOda+ykr8QMv/2JlV2vf0PRv2ox8SGTjoy3fZn4cTDptoYI1qfiP8Zb4k5MyT8GG1wdJADnTZKzHMZ9HNELhY1ZTRerCWapmKY2TlTFWWL6zZe8zUn/NKipuIzJyerv2fOCVOoa4REEjDRK92c5ZxabRCZ71sJhcHFW86ymXMn5gyW/p8AlvrPoNz4XzBOfwaSThqsKO3A==",
  "APE-GPZ7-K4BG-MKSC": "gRY8YgtIcTrd7sgdcwo3Ty5NoEaay9Wso6oosuHlrnTEuylQKCOSQ3/kwUk4vqmfjlD+MJPYIORUOzJ+KnwQ+9ffluEh0iMOi+UX3EoTvKAXSlg9vbYdfjLGIqdNW9bDGXChbghKdU9ixd07qzWp10fDah8kcEGOk7t5pYpnn7HVX2ishpUTd1IPRj4IlK6DK3VtHOfOC9HAlh2a0TZ+Yy/ufMOGrrwH4uWs936Uy5+UqxidDrZRcahXYKeasf8oE2A3Z3AqKMY7C0yS4UZTnspHiOWKso2NCELA2TYMMIZO3W+T8LUvcYid6LFGkiJBadKArbG8PRrxlDQ+dU1VYQ==",
  "APE-WE7W-NMVC-Q62C": "kHj/FBbr0BcWEsXdisTnT0RdFr1Shmw0u0FQCQsdfL1Hox5kycwHgwfuP0DZudASPo+/wMRLnlbCfA9E7LVI329+m4VWdDpvAIsvcSE9qBlA9izo6ZbeoqbyOA0QbIREtVbfE5zr+V0B5+24c2kbRABkMhBJihMw56m8p7qIrYVB6r5/9iyaLKIlA+Jl1Wz42GOVkFCrZwMxDFeVSPotBpzV2WPmdMYv/bvg3CFL910mgGnKjE1WgvaLOOcWywLmUv3UfXQOtHI1LDrboAXMTy6RNvuPDuCCESHHLDcZDrbJV6NxacSBRWWMlcSf+4cr+3hWHhkw6LPrxc1Cn6jcFw==",
  "APE-F4CY-GBYY-42NN": "ktzdvcwA+JXo3V3pfUgE2Qjr3X1kLN5+/WMvCs9BJlFm9FXf2khy70m2gvA6oBH6XLcg3CHuha4B30E0ip4rJPCryZ7OupkHOxeix9eVuhf5oSOBU+v8Cu/52yGvjy5iAMyAcGC3meC2kQ1/rA+UNqq5+jJ2zESKA8WP6nH1o3h1o+ZBQ7/692pMlCHQ6uPMO2WzoOJ/eGvU+C6rA/v5ajDXwnUKGgWQyo+E0zTYQ16spuDslhZI0FuqYvVutPZH8e0mTXy/UBOMJP+wYaUglvyS1rBylaD6IDBjRqe3fua7m4BfcqgWddeqeDN+kDoMdJJO8I00zbz+Owf6Z6HrGQ==",
  "APE-X9UG-ENFW-8XUA": "R4aTXNTRIBzPcM+6JJLe3+DZhTdHXevpUhTdQ0YEVkoD99/1AlYR3nYFAi+cqQ3RUYkRgDKdTLbadpiu2hWcArRIkhQ8q32l399/jI/HT2LSy86E+iNpjAC6cqhXA1wLC5Wlrg1B0kN2dtdoMqoDwVLtxmaMWdTrYHeXw1TArE/zhUEBVdLiluTZ9NTT87ELZGpZmtgycwEbSpP4X7ucpjoAbE5CxnWkunx005OXxvhlYvL3pcQZ901iLjEdUQ/jLXxCjFzJS3ysH+C6EZ7K5XU1m2D4LcKp5DzBcNmeJBypS43cGKanmvjhOhpt7hnKVza21t62P5oPaupv/gW4Kg==",
  "APE-QQK6-UWXD-QSUH": "ODLJjXRaviGFusipFyDbMT8gJwiCNU6njlhuKHkvAmXiOFGkkoA6RZOEBBYBuUJACYU2snaskMFNqVrP3ODNQ1QrFNEj7PepEi3ej70AoQkojO2D9oRhDaoz1iFoX+2sE5MYqkl4pId08K+PbufISwUyINQ5y45TiajMajolXbE9ZgSHFqNOYL60+0lEWA8qH9rAFT56ypbyRhWSMDyJeIxhzP8zNcqxy6j1Yh7hrTVJe2LC/9vy0ZxFg0odET+0kNqTpe9b18CgiWidyiCbkFSNiZn+nxmqOghvOs95rFI1S5PZ+8jkepVA0L+xHBL1C+OpQezlInpqYNzfAT8+NA==",
  "APE-3RFN-L4ZX-GM5V": "F6E4FGiRvk9BcBIFfukB44eP/l2dKxX3p34VBcmRnv4iJD58RmKuW1rkbIV8j/EXkp49QP5aEtRAAZhSevwyCakOwPO6cjWFQImGixeILHgyUEPdafJc74fd1NdGRDvHx/C5AeSVLdstRXXJeDzQ02lR4BAbEvkU75sqSZvEQeNoASLb+E7oRqiBFtiSiP6IkQy+ziGtNQM27B9hplBGAESVhF8SG9djNeqri66F0ib6Fj4dcdJTPPd/EaeZzZXk4s4dlFWlbcJBW1/C21URgYM++iU8ugIlp34WmsOnbyk+pG15rJrHjkWz7B0stoHwTtKCLBeJD6Ga003efFwYtA==",
  "APE-LVRF-KQSH-DB78": "UYRIp8j1riZ7VSRyYUjl3wSx9osImCC34o60/f0PgcBs6YnIria5ansWnFEWIKp0BaMydm+fqIKDdrdgH1psjXJbBDUCZq0Y2cn3k/mB2cN8yiWceo8OIAbUjTM1eE+/LTvy6VHU6Xx0H1hFsst+hb6HWAJc2w7IgRsQrwKU7NdOcpvS9s9a+RnRn3W3I9Qz4Lw9PuslU8iJzum5WqJtmZ/TmXQ5wyh8ov/tq2rKy4+C9USG3ueNKI2Qw7K640WVltsu7OfZncgX1F9DRWjgs5wYK+ozhuJK+0wFiNTeI7ffLl1rT/gPV4ZGWu9RWIz1CEzSrh5/D+PhZhM1CMUEug==",
  "APE-4EF5-HXB4-VC3Y": "ghbibZq3ck1qGJQb7wxHPCklxNiZ5jtfc0KBR8rFW7Elr77o71NStCD1NPGlUhrvtrM6sdxhRQ5gNy7MoabRybpW5hopPaQxC1P+8+CvyAJ0kLSb2kTrN7Dz2RioDu76masFLdszg3GNxJ72gOFdU+kn8GmhXVoELtEkHUxQkBgVoh+923mH6XtK2dNdusV/PGIiQ4UbpSgJf3x+WqBbenghtMnzsJDMd8zrH6n0W97RNPqsxNWPRIund04losp9gl5fBpTqY9+ii3MVreFq+/+E7FNnj1BsHLBr0UGkIjonguGo3WqKHSXuFoNC+yy7BJbGVjbUsq8XSP2ukeXa8Q==",
  "APE-YA9Z-GFKR-4HUH": "EAiFJB8LL+MuBgxt9uLamBLy5JqSeqvbK0qiZO1d78ByxWg3YmjyiaD2+xo6cseuArmeB4dvRDhOblA4hZwY/b42h1xxaFv0eKRuko5ZZMPcaxlh5DN+gyBzL6fx2niRoxKhLmkG+ZsdUB/XsHdTRhYLTv9wU3mts6cMjjsIgWiQihsoEj3CBnCnjqcaECQbQYDokOQwSygxZUmr6WJtSuiiaBIzWSVKxmk1fVO0obONbme6urmEjfEyu2Svvxb8QcjZeEf1UxjjKOJmi/45vhu+pEde/q3YbPk6Jy/+Nhbb7f2xDlpmLGXKQ2k00rnlYODaHLlq5ePh6am+ta3gdQ==",
  "APE-KP9G-QW9F-AAXB": "LDECITrZeRc3sWjrE0w0q+DA0YdyWR0WgtE7sNfkpkIeoohxPXK8UorS14/4Zjj+2RmZJ5Y0UV+dNYFQGpWsapDGnmHqRm8nZY1yxlIUinqAjFrYchm6uPDuGXPl/N6ZIflg6D5d4yR5PaD+irO/sfCo8IbO0DR3q1JxNzIXVgTJxBIyqD604WvpVCDL+xuvX4YbY3hj4Msic7gCUCBSrwum/bQstm314Cq04mXACDjmbgn/vXe3cRXZAXnz+RF/OE7HAN+96jmXtyriCz+tCA1t3kdlmwZOXG4j+sn1eXYjM/Fd77ZzKoKq39pzMYvidZnQ49pB22T8idA/o4wPUw==",
  "APE-9R4P-R9TU-LDBR": "QzcGYJwwnHkjcj92fu+c9oTGwrwuqeWWtbrwq/78OGHF/KaTzWRqX8c7O+3ONqmxeqbFR5R0a40A5Skhf6o30+EKI16KcO+jbVhqcg1DIKo14ZG7CiY84X7BzJngCDAcZxZEovPjJEZb2kxyJ1OXtWOkgtLbzwS5/bhkA2PFwQMwJAnTd0pF6OHOT14qgrbfVVslldImljYt+iZ+qZG1GcnYusvJ44XP8CY+AYtq15QtWry1cec69WBET5/nCgki462h8aUtCJwozIOJkhIC0v3IIqc3yTXat27uzcs+xh4eBBS/+AlHoDLvERsyDyx6QCNDcYnw3qfaADPZZqTGuA==",
  "APE-97MN-4PET-FKTV": "aVzIPai4RBXm3zD9U2nYwGcc7LGQ7rcaB3JH8HG0TrZumTfz5aSrVOS3iIfm/rkazGk37mVkOzp+2EjIpKb2clncLoWiA/YwPb+l52MfoKg8BNcNGHPFws6H1b7R+gEce6EU5+40cn5MprWyt5nmebbaL7AEJ4vJ13U92eXU5tSxhQeCkmBK2fCYZWBIxAjo6iHrwd7E4qK/6zXQ8A2iiiuwcsk0KAjPDZWNIv2P6mb6zzSRb82Yp/Ozwo/j1MD5GKosOM4u3jwEqcIu/cu7X9VFoBBY3FsxadbeSTbuwGFxD+417x4JJrJqeGmnHeeniba1K38l8KlqTQZypuHpCQ==",
  "APE-2EBF-LQZ4-32JR": "JFJ5amZjv5mkT7HYMxlFYyrjdTLn3Teg2dFUdMRk4dVFKGhLNevFTSAFo9HiyavtdFhfxmrjYujGc7D19drMsi87viSZICPaKpKpY3QvEyQ3VezEg1BqNbF1r2VAHLGoS2o1XCL4wzU1ofeSYVxHP96NwdoQ58YBb6Xr59cUevqujwcMDsMg7fzQJdRrloWulDCmQ4KI9pIRhgfg6dbRNq81yPqQqNnAkW/O8tbcTVz3Jbt8ZrQZDPEfYwyRDb9I3KEkLbwaejcW5DW4NouKPR+WwiZSU5ZbK0J8USrc3HlR07cURNqT3RrzSCf4FQc3S3qU6/nZ6TBKW4uldGVV/g==",
  "APE-C3ND-Y5SR-NCNH": "LZT/PZ549RvqCwAQAbDbqOL8S6g2am4+6bftQMXrfvFURwa2Uy54JlfKUkZnv8v0DT/LCoPLcJVRyfRrkcqVC2he4wzRv7f1B0TXtc3ewGXtdTibnXXEH8cweg4Uwy7GFQZWtOMr2lGBVJ+oNrIRO2vqwBej6GCZUwT/4ipnXQUIg8+OPD03A/elQLWLyZ64mWetpzdZJGae9fVWv2I8OmDpMbynItU1GxRR4wBn+Aw/eea8joemo7XFotVI746+KXPmbA6akZjK4wZ/iLj2YwkRgtW6hRMHY+lVyvR7WGvm7mDbq/xHjIJzxswdP989Ss3VKjyDRjrtKGN+9qUHJQ==",
  "APE-JRFU-6JXV-5JFB": "cb91DV0vDfAXjAmpEki498ErWK+zZTynoCISTkabEoYe1ZEvGzr3ltAlBdNCTH4D9WX3n7gTgx3PEQwT3s1KwVRs+a+4zXKH1N9Ztx09ojIPOviG3kAQWQ0bFaFlmA8Ef/ovPDUsPkUwAQ/DpbhukHatH5/VsTmYCsSzHMS2FfTZujlQw5nWn46zgVYOlyCQWp7zsdvHC4NIMAWz4tdzHUA/1ZfkgqMHM9RrbOlVYdid1LUsaqGv1tv5WRnF3il8VZXx7W+R6tMn10KrIGhOEKTiZSEHXEsLZ7HwIdIKS/0SqzplFfs+bjdm+UNk2PaqEhq/vpqFABN8oDfbPcVp4A==",
  "APE-LFR8-9TUN-B4MA": "FKQIurseFC1AqiG4mMVZmpPR3w3ymgyv3rnNUFL8Iz9Yn9HRywLQrfxA8efDwZ4MA61VOp+1z4A0E7r4QslVicWVo6z+Hhp5Lq+cbZbr/J+F6uAHG8ZGXLlFIj/sionzMzeyhlg02Vic28ZGTvxsfmLTABw+LBb+2k46AE76wW5fAkPNE1lCD8O95e7qDgcFmD5RGRfn30vIM0GkraXLM5FOH7gA5xTMiCCXLz3T4X064AUHEBijF8wzvowdglCDjqR4cUBtAoQ/REWSW3h8gdaQYQjzo1+qYtaJ65f5tHeX4lXdoo+ihYQwj+Zb5m7juIzpLd3GwnSoiMwBAXvYBw==",
  "APE-4KVB-FJ4V-EZL7": "bLIjGHLz6wes7m/oc3mw7lyeRFZuPCWVzeiY7qqO2xdlkWl3sTEQLKbzvkvQz/jpndSLnoP5rLSRVNw62pXKeFh272pahF9Qx6oI103OBVgxBsq6s1EtTQKrtAQrk/0sAhlFWRD5Mp880ABCVyd5UNMTC86E15R4ulPE3rQJJiHnR6pMj2o0o7IFD4ultKiuaaWncrAPqhV571syAkEMd2lm6cTperodCvQJImDdVHvgSr+ZgLDToqvFTM3OByMhywh2S8Zil7kbbGzv7tSms8vac9GO3PqELeyIEI2ECoI8SgQFhFy7O9uVd9IWCjBdLJgQIqP669FFxKvemNHd5w==",
  "APE-JFB4-FK7N-KB74": "HDn0/B7C8XSHSn8u8VWrV1JgmOQYV78yzvbC5pXnmTT4zpwq0gtM54fF8ld5CTqHNzq4wrUdyRTHU+imoIfm+zLAVtZXyGUoWjKJfx52YPMGwvdncnBEMnjVYhaSAFjnUYF/BBsJ+vUH7cI5ULbYg+oBMSeON9cTsLG7wJpbFgBn+K0aRlZeJTNcMKt/JWV/KxClXyap+a6hPRQ+GhuoLmEzt3qyJVaJpF7H1c1q5gexOOVm+e3w2dTdGNb74NxYqHb+qBO9tzV0cnhcNTYfHJdj2S5bZODwTYyEUX0fop682+2xJKjfvh+mIct55tzOJ9gBgec2sz6Zk0ERhTF+eA==",
  "APE-UXRP-SSAZ-FK62": "d/xsE1AYAPOgxwGAmqw+69mStUc2cyrLEPs5Z2Ab0zPcy2q4C3t45X3l+KpZ3E0hiX8aDUXhChpIkwRnM5eWGvnCE40Z4MB14/CwL3/tqDG5whxCSfahFsGghbsy1Eugnzco3UdD1nqpmt33wsWL1+yikSJOQQoBoXzKHCZK+2/TnTyqghjdAIz6nLXNqj+0D7ELt6crlYaNHj0l7ej2pwR5wHFJi9ZkOkJ5Ixaahi/KXMgewH2Rsm3ZPOd60iplPAB8J0yHI2qjWO6hauZE1uPEdNGhw4Z36yGmFcGVd7SnouvtfVtT8XtDyRbiWd20aHnCT3aNF/kPsFEX4vZZsw==",
  "APE-4AB9-Q6B4-HC44": "VAs7e/st1iM1AfWBJUfY9evGf1PkkI1pkpyTn3cLc/pTB3bonQRxsoEHJGgCYA41X9wR/6iIuAlY//8Z2ZHaRlHIOyFf0RXgKBJLSkaENci2tdLZdpHtDEy74WTsU+I3YLiF1BOh9zQVLKAUyAWjZubZ3uVKMH65Ad6NRQdKQ/TY4Ph42+DqfowTlFPiHKaDjjMwZcdKWiRoJHjO6iPzbf566DEHrmpUOHVyvcTXBgjxbw0PhoMkHozh5B/2LLIfx/2LxEhBHIy5xgYK3eIFiRMo+s53NC9aIIFvD6dZoVNG+pBsNxEQmrz9UCHZPNBZ6epfekj6Vo7pmUZWdkBS+g==",
  "APE-JREH-5TDY-E32G": "CpKcXw/pPwnEAVN0iOSFsOwbHQYyJK5dDXYImRjrDp51VOo3M424u1poKz2KqSST692TObjbM1Zxh4AGy+iFEYhgCWrgNRscHrJD1iFoTcjsAmCmIgJCX/BX+W+bs8G1AwQgJEL+FEP3d1vdwfJuuye2Xf67j6U6ysSBEZIw0Z0bQI95quIE+IkUH4+U0VjDujcUpIf3/ZCy6MYTLiyukJ3p9y4oD7sW/DKxGXSXWONhMjo64u1SeXyY0wMGvvwvkt63tgXn9rz3STuS4slZBOA2BK50YsIjT3UOn0IrDr+QKgIET6p4IZAowVrqO2/BH5bfPYdEVW2O5d8CFGfwnA==",
  "APE-TXAQ-DSAM-7SZP": "KHOjJqV4+ZcNXIophR/6RNqlb0PJTAl94fjGlamJ+f2MDqn6RWC+YWwFUK3ucycQK0t7PYo1uX8Nbr3JND/73p1VZMbgm1rak4+KgVJeyjpb05CqeYkcLusxqWMB6NnwLPaVDLYXWdXk6kncgr6kDS52ybrYiSNsJltDFQ3r3wXKfE0pvFekhNrKr6XbtsCv+/AGjbs19aQv3rp5ApPOCI3hcNQiJsoXbRuDO++9KwOgmCNy3uQWmso/0MnJvwL23oLsmzP5Dpi4gchW7Ur0CT5wKjRRt1Y3myTIpXWwUCwnoYf75PwxXna2DJQMa/E+/SwREbe1UnvcIZDsyC1DLQ==",
  "APE-8KNJ-8LAG-WZBA": "BPh6VX3IdhZv8FQ/RZJmvhP8l35Q9KpcsjBcbscQyFv6OChPdGcsv3HQOSQW3LpezvX8CUSF4Dc/bDYpe0j5TpHEbM71yv/54Ay2CUUkvhbHaAX8hYLsRNP+uKo7scaqSRx3yGIh3eUMY3mSpRPC/YzCx9TovFHUkDF7+YItldxvcfaovGbOlU10yU++LwLss617XvdQPMpfedSMH2Qs6Byc4+5QqHMEpwa70zxn3W/F8qOEww1X5eOj/zIFO6vQJK93eQLBMbDWaJ/DQ+lDbkxlcTDUgzkRFLUugZYiSaX708dDKNgYyz3IQR7O90mMtMpKUbkw4XK8GcmJnnNplA==",
  "APE-CQZS-HUC9-7SME": "Cisjgya3/aLdJboP1fzAO3ra3RV71Bto+MRxyoVVHZIoR8ni3REXfuaCa6rz2gKtRKeD/pHJZx/kos8w9v5RyzDX4qH/Xp48Kgs6/NVxfihJuP0PK4Kdso/8rP+sabaj2CxH9rAMtWTxS29BojcISQ2bFNu3A/eDdpFVcg1YKtuo7ErAncIp7EYW4h9AWc4XTki/95xWTYDHetWtDeKP29KdW3RKW8SMn+Ws56Zh/ThVkEOkc+k4HEw1Im9krjLmhymFD8D4JObmvgOgsaVPLx2TzFLAoQekF60sAJxjlxvm/6HTu0oEYp0hN5/byitUWbocn8TMV5ac2AxCpVpilw==",
  "APE-A26P-C9S6-YHSV": "Vkl1dXEm8pFf6uC1vCBNJC1vgZLdJfMmp0Bh8Wm4dHNTZmW6t1/aXkUlt21RRb5LsRcnMRhqbvY1MiKv7TE+FZ7wVCi62xpBT+/eI1Atkfi7ZkltKo+3BXg+G58+SHcTRtHd1vIcAuE0Ka0IXtJqZx+rbWi8hjebRRs2i1o3Z41tbXEMX12+bXQ9GByM5Fy/HouJzVSZjW2pTzskilSWMsz/1jwTMlzPcK9ThuvWQhLC3BXPKWfhHKXk0g9IlKiKU7MY7NiNwqHtKoMVpgPA5L6q/+nzWrhry0qnQH2PdZ1iPzeidnTJCvXqesw7y4PGJcilte1iVNbhhJAsL6wZ0A==",
  "APE-RPNK-85SK-AAL7": "krdAH8VZWjBxR4a2FIBPJqres6arofqU7Rk5ua8D3CbglwR79T0pqqEhLiHygshx7o9GDdpHD8kt9Xz+FNqPMkZdYDNFjayp2YV94HG20IEFsmFinZ8m5E8lFEGNSvRJ3hWQisCP4ixrJ9WHXwgs/pMNhMCpSSc+4qQKvY5Gl8NXpdtzE3pZRbuJt+i2+IJ9IawMNjD6k1y3HBJ+OTZLBiD81ExtLnkfzOC+3BdK+zR+y+gB5iAMiQH1PqnAnPWOY85C0azEJBxSuejOQ3bhAnReFpc+mws0ZZZWQM0uibppreCqGLMxLC/Da8cYN20XuF8rrWpImgyGwoTx5frkrA==",
  "APE-W5LL-VW22-ZAXG": "QMUhTvitywDitvKp0UVg9n+1BamnQJ/LskEEDKjKsZTNvWK65b2DqgqtbWW9iUnfsD5wV7gSEW241KVzM13Y5ZXUBI5JZDoTSdxg/7c6BfCQqLuwdZ2Lab+ZwJy4MBlnQZSx+asPOG/PfUnyNUyM/7PKZiQodUTTfgzF243lwJCB2c5oFJ3Q/RZsk3q9Us+u80nUU/ITS3d0cycawFauMzopSPDEIL7IS4T2SVa7wO6d0W6qZm4flr5qnMLKOZSbpPRGRT9C98KMrjS2ltvvbH0RP1iLgqAM24tN4q+raD7IVFHEDSXgJITr0HLG2553IrQey2fNjbtuDzx9lpaDSA==",
  "APE-WZBL-BG9B-PTWD": "ZhKHeA3bT91ZwtA9oEdsP/K0bIqw/ErB7QpSzx0ARuZzTfbCDKBB6cQBoB4s2KhYG9krbDt7r6pl+C5+R6+2HmRfyakC16NboFLc3PTLNziLyn8qQQ029nQssosKj8hqbJU8V9iVhuW08rJyCi4TxdEzGQwIePOKR7DqeaGFuqbdsgr0N14uD852/COvg9yvJBtnMX+7b3bYJvVqdoahG8+ZeLve7WZHlvSq/ME92GP6r6wnevVG7+PYR/7gbjqfzPLoa8g93yvwZ6T6O7WoPVQXChBpwyLAqVzktg9tED1FZllrcrLg0lSMh7x1/SYhHvctb6nOcGl/J0zs4UFm5A==",
  "APE-96PA-BV3X-7EK5": "Fc2SNUPHRPxwqVBa+TUe4tt6IxkE2PncZqGMfh7115ocZr6k7ConW2vuPgJotI6/EL+Rd1dzZZe7xH6oKW/a3YOHY+CDuGvySFAz0eQf6cLOQdvAqhT+0D0MfzDZkr5dFK7XLaqxbeSa5UzDHbn3OzO4rFD6TCNZe/BdA0w7k4WCBA8mhrnbTxNY/+PdlPSb7oChTkAVb6edr4wnOzqU8FRv+hgeBfDzuq/JrmfnPaZ1vnZD8+WyHYeUxN5TpMIfAJj0SCRPvys6Qlf2uWCjQKp4SvXLQhr2v6rbARBy/Ke7R27eHlUS4U4SPxp0SnuxUGId6dV1WUUCw7akqw945w==",
  "APE-VK2F-BXFZ-38KJ": "VZ/0SzMJjOT95vwbaoskiLKNyZ7WeXBRkLHoPw2NSFRCa3bwlf6/mMQt0x1QUEekRn3k7yYR2SKhG8Ti/M3UwlRRHkXIbftVg2HgQXujXxh3Z9XDHn0S2y7M4XJ66VBxlFkA66jvJg69gY1Tch8hx0BQ8ZxKDVcbeCCqiIT7DaLJOHXlJ6c+9L/fInx9+jVKiSuufnv6ybAl9mRT+6l7vHsaC1/WdXiFN2HKzpYm+Z4uRU4hjfoe3FwyzNKFhmTxvJkoOvJmVZL289+JGmUQ19H1BxhswN1WHgNJ+b49jtwH8hCOoiYkLyPhxOEKDGGkhcX6p5MUBF4agvahmxBXRA==",
  "APE-DN5H-G3SM-UHBC": "LvKNsWx8qxn/ODgFcVdevW6yhBdR5Da7hXGHWdXDPJ+sfbmwXJu246yEV5E4elPl9GW/s5CTk1tJghSpymQwEEHcoYHlkw8PQrUDlRQy5eeujQhuoWkSqon7gMuhQSAX+TtmZmTcvAbCvo3LiLkF3M4EBo2CiBn2Sw0+9vM6KdKobnGPPGlYsQweqEkwqrSpg5Kb4xGtG7HenNHCwLmo9VF1Z7++QR0CFwtlFUhKGj8xpyzEBWEQE0zIAkow+C98JZA2esVnfKQS68Q0phHLvMAS7mZEtLg2asmPx1uCxzeRojv1haaI9RrHmulln7Q/pYZp2d+JqcdDl71rOokAbw==",
  "APE-2DX3-JPKP-DVJM": "lzLRT4a9yQhmF9r9J+G4XPIjlm4bdt0n6QnQycohPK9G0miGuoce0TVDVWa3FzZLwBYpMJ+VqR2tiLxD3ZDACTQsnaC8TaWePUDqlJw6B101IvuNwpdH1YipXxipbmHIe3xiZV2fwCjzN9NyCMKG7P8IBews7ApslZ/+R4EPXI+YAke4XwteCFdr/VgEmlvyzARbAaVObw7QDSKW9LJq89fCss5UAaCGDx3botXpYeCTya1WX99n8UNfDOxXHKfwM/VU1IEicWp8cgVvifRd7o7dtaHl+iiiNQZ3+AiJumFUyRnXihOZQ5+5hB8cKBtVJKkbUsGtTSJuh6IFh4Bhng==",
  "APE-F3BP-J7XV-SYJV": "jIcNK8h0DoHwckcB6tJUkWox3oniBlryx7Gky9IDF0q49lV8idJxqVMQVo1HUv7ugZrhmrP/90R6z/JZhH0gDqj7GWrFIsCPQ+8eJyz12z/02pv8hqN8dt92RODj1HAIbhmtnQXWYmhY7WQ+iGGX2nnssadg05lJGCWTx3sD652HNlQZ5IvotbVk3plzmWKuO8LqCyV7bEm7zGcveJpHeRhZKTn7ykbCobV70PFVm+utTTO6WSCZZ61L+VH6/osqZf7DVOJ1E/zuqycFXK19ObmeDLmJhsHOK+8qcxCKICkJtUYsahIYEMxvUJkBln8UHpjm3VnX9J7zcly7zlT9ng==",
  "APE-DWA9-ARV7-4FZY": "m8oPp2b9auBDlLe23YXct6+gM5qWlG2gq2CmzhpvjRlzLbOHQZSWm6EEtz+fu1WXh/FTSby6PnvPyvK/T1ggBQONv93QKeGERolrZ8ELMzg7095u3NhSyTBJW6mcuJkZL4YuuwYpvvJi/8aJmfgtXWuBw6cp606A6Q4LusMdqHD7L3l7K4lR+VOqFCvlcSXHoJS8k20ULYhtG0ACo5QBDgFE3sIGBzpwllf2JprccDyt1yAxGL1m+zWi/JScg1lAnJ9p+eiWmjNqs8VHTvm70uHZ0rmpQqgSaAmr0A2s7KfLI5w/Db5VdQSaCa5fhAvrSuLh5JxLQCTMo4hU6WdhfQ==",
  "APE-EDQ4-URWU-2SAE": "Ibqcrjjyw8+bhKUb24JGjNX3IqlwwPx6YmptMj2U63096DqYxQ7J7KHXwtFPnSW/yXqGLi9iasxTr9egm3kivEinQUmtPpmBQ/LxlpqZbF9+p7Q4R/BQnyYk/kXr/fcavyFnIIC09vQni4vxdtXc/q9sTlfn+bJzK5gU10VdZrQdy6zEuhAhYof1lrC/25by/J8FMgilyq9/lO8nCk41zgU2cnr8I47RxZ1BIjuqqe4q8Bwa+Mw6ry/CZ2bBQ30TmJQxdusmMNgLZg4v6BFr8tHPM1zDDA9lJwDy0B8gIgU5xZmmfGxmSpEdw1hrtof6yFTcqXhhTMykgSOBpNClKg==",
  "APE-9WH4-3X3K-L3J6": "b5tO56Q4aOMzyjT6T6erdTn29Xx0kQnh7iVFqsvMxU3YShskJEM59y3Oi8v7iI4X1/20APMQL53GFLG+bPlsXum7hW9eWWh0I9R9moJpCHNCLO3ntIbJmgcY72II1uWvfDdXqEeR6ENLUjK97caCNqTI4+BRWb1F75XxCxoiAdLKF04wasQ2544VAVnw54W7YJMZIPp8/YayP8Jw1+qjKy3D3K+v04EV72WiTHq+5s8kVc+Da3cQf4r03sJxPcn3vPUC6L143Ri/TWWQmg+xF7xkp+IKmJ/Vcj6FFUKefx/vIzl3tQVLjVzNGl8C3fNWNZfG8vNfGWdVaNtGHk5Bfg==",
  "APE-5BWJ-G2EZ-ZAGJ": "cXzZDFZESKntz20MdsowPKEWxsMqqBiVL9iaOJ/Xi1yqDwUj8IDWr5T8rVNBgf6PD+EmxS/iAJywR2iXtO9qhZ7cpN5thD/P6Uk+eOal+BbAkF/DoEkVpUqVYeELHFa607U0gspH6oOT0uKL37LO0H+Oj9X/xfzQpnOT+hgVtteXdt8+wv/gTJPdEwHwRqsz6wFLjqalChFVR8NF9Z03p8CHrrhIvkM9mu0IoxpGTUhvn1yTqMb/qPiNUEP/qclv7YXPBSX8okHptp46Ifzs6FrMSzefV5BUOalIWGEYrVhD1V4DNls/SdqWIIKD+iDPVlqaD5bJm5PEbSuhyKV7EA==",
  "APE-HQHW-QTS5-PDQL": "AVNT71vKHQHAVsKZEIohSWdkbUBmP8zKr/xSAKPpC1RKi2oUYTRvdICKFU9U6v7dVcsqzoNZwNporyTzF6HG91McptAS6wkax/OWwLmLJDJ+BX0+Qd5vE86QLupk1zQUShCzVpJY2Z6yyLEzK0kkUHnOqW7jSK2/Dzow4udGriMog5km1wFHgxXxBZjK6fdaWPQSo7xmGFc/kOH08likXfGk+8CHOpzz/le4js7Zo8fu5i8Os4MNwzvwXlq5gRTHRamt8RAoTjGEN7AZCalWKxDCYYiCcqC/LVlcNZO/aNqAUJLoha0y0LVEGu1gOkTDWSeJ70G+VgaAD8pAa8+XYw==",
  "APE-SNCB-E6HX-UCHJ": "dNId5xDgFSQog6c6b3vQSR7b87hErpM0gZhFTz8xUlnn/W7HPDU2RQAAWHNI96bQ3jQBlEPFGICc9fIlhHLC8ER2hKbLcvRm7HRef233ht0pDLHR3yoZ2qw10zSt6ZhdNWdc07jXPpaJjGEAuArnzUGnnCWI2nA8G3J+X1CZozWCV5OZEQQGtVjVByHWkasLMEkXCnZtPg0Opmcctwzm59+OozuurKI9cfaFn/JCTeYdSVDxnJVHnpO/LvXqYm1px95q5yPkhYBAX4AvjNR7TA10yVV95E76j81BXCS5kEo3q0TVV7xlWIgA1skxPrCSaEtQDTPL0Xs6aZj5OFzp0w==",
  "APE-NXZT-SC43-E9K9": "cuXKROolRCr1M6whlYRym/1P2jIrBHNE/fx8ZOISNU048TBZ8aYdwNcgur/AbdWXvSGCu4FYFR/4A0yEJsBktyD9GFV3xLKfMRZ5RTZsPRy8JfweKZM2rSjgbhOSyN/n8Yo+F/9W1sZbFoQYYRiHs6KUtIxaNKhQeKSCUahNCVG4MImfd3sDOKgBf0sbkw9kCjvyCghT4N6PT64gHLTkUjS4FVo6dfk2ViBsYEaJ2Wcrfq50a0E21NdCrrUPh3v+oteClooOKKDVMKMKHFRgNFwML0T69Bjfj0AylDewoUotGPAWK4KaZLaxUyPqNeGpLgXtCx9TJ36QX0al4HaTYg==",
  "APE-BGHW-H3R7-PB5H": "Q4mg2hjzhjWNg+aYEDpaBOi6KhDT3ubvawYfcpu49i/KRHSU4T5KGMbEbAlZP9iD6w3+AJTCQ4HG3UPcecWoAeopmp9Qyun7hqrl2DzYtvU0NdkrqNPqqTfESRTi+G5uig7ZKaEstThA9b3fY+a7rcDNeOIyBlDWtZ2d+5hPYM37uoB/n70bhZKfIgBrL09T0Y6l3O6ni4QRBupO7OaEFsEbogEeV8tvIuXf+K/iCErTUp9d5MvhtbjhhLM4nb6fDHe3ogtQybWUdQ7lZiMXytKONY67nyBZeKYOTuWlGMdSZAGWV4XWT+lG64SuoDS9mowsUBxRX6EmDD/WKsr5nw==",
  "APE-F6C7-DJZK-BSRD": "GmwCA9An4P2T24Ec93LK68cCLSIaAN7vKcTbt1+zl7YLygtBOSLJV9Z/VTwcBfUHuWFJTVB7+VzXjzhUlbPhu+YGn6Ook2s4FYu5U4hldzfHAE4RpN70feNXm6W2VuW5Mv1BUxbxFMry+GUbZMkG9FydZ4dhheHbqwP7nkUIyS7T9PtNAtWNQGgC8F7BzLxjxVJueoEfPhhulBxc9QJS1B6zyk9VWNhbmVC3/iYy0kAuL+/BfsL0noDuvRJu36b6WNxjf+AwFMZPiMKhjnV0ZII31PS8Qb7B732ueyzXRY6aDIwmA5pssLlgIZRC0EQolijZ66sD+ufixJFxvFFRhg==",
  "APE-Y944-WES5-LSWP": "kB85tQnGNfJPBkVyu4IQC9qhF5toNbbNx0NUkB0kq70sF2Zln2/LgqnWi8HX8v1vFNO3nHbus2IEvn1gULdOKt2tGwHUUj8ODAUF5pGHcj3k+/ib9itUQC2mVkEyy/qQSt+Vzm96m3NxzLa17nUwM5HITEoB+iiMK7NRdxFIXxL+6cQKcLJXLsPWUppnRnK7dlllBZxJRLZr2UpdKJ67QT6vyPA6oOq7VH5ifHgZ3zlLjzWLDt38Yx6Xosb3Y1Vs22Qzmq+wkb9u9AQw4hb/mC2UuiUgZHkYLfKBkb03kKGMzowm7HVRyGzrDe+KLlBrm7XwRi4iogU6NHYcCIcMqQ==",
  "APE-5F5K-4ZBF-DG7K": "cj5XPUzHSDzwdlX/G8Crbj773tavcU6vpXZHb5vG1GkdJOJfFqimJj/1w5kPaw8ASOCqtBRGfnzR5tvnLLWESgMa7wxBYBaZUzhlJ5FPLhqCHh2WVJGTBPDhBTk5ysRB26IyukC6vhAhKlTXc2wYftBla37vwYPnV3LKq3OZZ14gza24aomZDuDJLnqhtj2JkYcN+uQuhOyypKaD9OmLm159ynv1y1JbFJtelSdFuaWQiyyglWhIkqYmPhT37l0d0i9KZev15GLszb3E8SrWmlPzHMlFsqvJ9YcTJ26J1DvPbz7u6j1TSKJQmoahAPFcXKrGDW1+2//8qPTWSd9GYw==",
  "APE-UESC-ZJDD-9JFY": "YS/AkaMwC6qlWuFQZAQvwnnviCnilozQ5xohzuWioNab0iulrQptC8lRwgG9dccHWiAIyXBxgjgueJoNcK8Qj42gwzmV28SiEXRrArBC97XAa8rzOCNBNoMQi2xpDDGh9WSLyAfyj7vcSgSsuiXCheWD8ywYSys8QVF2fjSlWHfEn3kymkaVj+3sLUWYyhjEHtyT7ZofYmt8npAXSd53clEX8FWOgowVOO/uIGV9N3By3iusqIUiPtogwDh9Q2jvSgiW9fAmpQS3K+y+ZRmJo8WzZ1tCrBiKAQ7bp0VogepuWF7TRBD77Z6WTBeq7LO+h8T1wsLVngjjB2V4kTOClg==",
  "APE-PDCK-K7YW-C86B": "e0vr4U7ly4CAszt31raJYjQZ8Ot33cdDK/FVC6323v+nsGw1PNfo3YMNncc3QGiTZqCdWGmYBhrqkIdkimfmmX3tXIeq8lAyBhX+n3YDq148XjwpXow5+NLjqrOIP3XlFn5UoJV6TuzjngPquuVfS8mDvi52svpu5EQhAAzWtzuwKVXNwyzCMJtUP3UntS/jSTCxBGtM4FWIAXW0D6XSRqpti8QGzFa771haLSfmNS9QJdR9DGPHw7tJ++MMBMOFJL+lIgW0mFYPiE4DrFFISKC1r7H50UByppT9dfkmra/WtW5W0MnSCYwj3QZmPF53cPKbuAITijW7Fm5avMOB7g==",
  "APE-BJP5-NJFS-QE5X": "OYyvX6ca5gPU4/cdbwHeAfTTU7Ux8p+6wO71E3xxhufJ25Exd/XcaC0ABlurs1TZgyL+EsqewI8Sia7tDs3kwW1hYAEVg8DTsYwxngtkK5lnfWOAxGbCbt1ogscTOmvo/XfLQyKylQPmU5i0dkj8/qnSpwjZAln8cHetx9/Ai22puMpcc8RGfmg05iJC5clcqD3IcRYCLrm9zp0PzlIwetf8oAfDiwURoslY/R62AUwJk9QvY4CLZ5/ibzdl2jPz+cY3QL4VYrTOYoTMWUWW8f//B/LgP1t6xlSEcqdksP9FsX3xK6qQ3ClSWUqWfREZikRPD//TM4IGHTmEoUE8SQ==",
  "APE-C4WS-TYGZ-4RZV": "U5vgsHUdphoSJBE+I0M+yR2wtodq8J/n+XS7AGSsKZRP29SwEXJZ2DcpblS/eufHJc7HqWd5UAkhWtlaQhS64dPcwuTQOU9DwOA31mYMZm6a6oFA8YAxQpFa+rdoQaimaDDBQ+ZBX4XZ044QkgCBem+GXestHD3qdDkj2rFSLsAK517aBgXVmgYIVcRm50Sq4WZpacfrhC5efBdkuOl1dMarCJlc9aC27WcA5mOMVUu+2/1SvtaKY7hixlFk2c+EDeK1IKbVjrpWOB9K9e3JhL7Ai5D5QgFtnSwcPNDkXbThN6Xs7ak8cDdGq8emXkC5UPALd7m4yoRByKZnObIl/g==",
  "APE-G4EZ-GWQX-JS5R": "L43lg8iOhF3x5CMY7gy/zSq/9pnptbRXphLAWfdv52iRtmq/b8I//RVlmYWyRlbzUyTr7p5lCLm8O1HzhY2nMnZqMOotW8aMULobsRBQ0mVhvZxxe0utmT3dqofQz7ublbeWARggKJL2qEoMlPkUwbFFYqLGzCkrETdZYLFuQgYXZRAVbAdky26GfQSHJfa0KHqQugTnU9RD+jFFnCnu+MI9cSbBguMuXF4R+stl86Mh+zdGZ1nSXeQ7dRnRvUwPR2lXjCFIL28/YB6jbk4oW5af+KJ+2WL3yjrmYMKy5x/kUgFQ6yqCi7v3v9J7sOg+J4yxtbrkgS1kKj1xyZhEKA==",
  "APE-ECE8-H2TC-UWWW": "d85xS9Li2wYlpWImy9LQnLu8kasMtCStJsngD2Kvcq7EtkL1wR4aMK0RfQZGKJaS+8rPojS7sZuxV4okn7B22lkbRO6qHpp1dpkvah1ByBJXDN9sLPz+ycA1ysryfHQvLHY0wgp+Hstt4IXcW5sk9/k0fw/kY5UehHLKFFA4Z4A/WcDDF64Xeh757iOIkSMLNaoqBdKn59ZoIhBRm6f5box16FUNvEcuLrwyduccX8JiIYLIXVNNbmodTKB2Ooa1eXo2FZqEF4yBM+54gcYHth0Rl848bUWheXbQNIGGacIgYG3qE1agExBdQQReaepOV5d5ecgeXn82JAUGNGxLTw==",
  "APE-7C4U-9G7L-DD3K": "BkyRKjrPLq8BDwKA6RBY//IGamEfJ9nbKo9Z4qMKYc16rz1KnznCoy3Kdh7B/YEgPhDyc2mfEhDgJNtx3nShjSULMwm8ArWySEh5cESnmA/cWOrMsLPoB2fL+D8F4bmWIrD6aeoXZatM+o0RdFNLFP2zxQ8JIjcklvNEsNjMAkDvoM+k36ztRV6qjD0Zr3Ay7sQB1vrqdqJ6cdJFcyor5Dbg25Ng+GyKP0f/x6V+ClkHpjCfbuwTRqwq1KIK20d2lEUrfaPDAq/oX6mPnRh+GwHLxtSH7zIiNf0T4zuoutj2byQBU8y9P7qFrXf4gIh+CwdgTUEmzHylcwuC8Rr8Yw==",
  "APE-ZZER-MEUE-G89V": "W113WKRlpvb8KTyM09pCR+uFglu1VRkgf3ANkyWIWulVesLX4GrX/lODbVFokUj5ocHrHuN4UBdOCIUzWjQQO2OHJak6U/kq63nn/F3a1crPwC9AoAddCYukviTYo/mgqoCUxxreI5espCtR5ri9PwT/1tdFpUwcRsg4R8Fl2ph3OAh22N284RTppeg69ovT1JchgA24CyughPYdEPEIuPbiA64JDh2bBfT+YB4TYfmrbCTlOfjTNDf1Q7hZcLydNkq94d0+BwExIGwTjaOwoTaRqPv/wpjmdC+mp0ewWGzMbujR7gS+q7lz7MV7h7UxxBhMHyhc5TlnZukUq2O2yA==",
  "APE-5UYE-FNCV-5GB7": "AApX7W8o7ZZBObuYgNKUeQpu6qrZj1T3b6gixW8j2CNT5DqqvGeESIxdVbLKfyGRq3ZmKZJSfNo/YIRDi5j9TugUPQ8uvxe7TnkpEbqPaXYXxCWPdMltY0SUFnSOUV8lwNl70gXwLVcdBuGclTWdeLvUxQqyzv/o8Fp9JrZNN04ZqYk732bjQkp0EUxyCGs8P7zeaJ47LdVJvOEzcQXejzA2ouUFy4UHAMqszkOPqpdt1T5CJVMDUByNFeqj+xyAuZL2IxAfESZee6Leo9Yb7PLw28LnhfiLLFWgCSGRMAtnqGzm8MMDqvImhRYSUMN4qv+7cBXXsw6nmwJBm8DU/A==",
  "APE-8GWR-QN4P-JUSB": "ZSnZDbsR2Et+KmONbyHWjabaNhEU2BeHZOYWiM2E89OcNbVjGfO+SndKhPyZCdtrF3WK915zPngwZViXPNrOMZePCVYEw18ufPj1UjloN/Tp4SiGZgAEWCr9k7kdKuR9q18+8s2VSroRv2/mJh6AofzkbcGK7kMvg79UcifniDT1JeIrKcNIcqTvlkmnN7vfjs+IZFxn+DeyYbuBdRj/y3EATPtErfQVn0+3mghTSOj353refyafnr9+Iom4s88+3Y0kBS9uUzJIbZlPeUFmMdMubMd/A8XcI7W9w+C/GRpjuljr2qGCRNHJmEhMKOFrkfeUgJhqFtjR21UJp9cd1w==",
  "APE-HKG4-R2SP-9R8X": "lH6/18oIXU8xgymBzIlY3BoUX2CpKq9ccA5I09S2O8raP0kLY7SBYM/hr7WlSez8wYL0aOu6WRjeU3Ne8QSvvoeYjmgFooYa7J5Ctvyc+FUnSOVKo+NP95dVy6t0gi/uh0cWUWR5phMcpnoz6YlEuSqEtjzvisHyN+vRUDg85Hv8MpbknRpWLtS3AIZUdK60yaYlE4XusgQAwOl+8fMjlwQs6YgeuA/GcgGdOCujtFtEf9JXJKRM13cntsHGJx8uAUupX3gkBvDk8HduQP58ivlEAMCkNZ68EGo7OMYMSK2iwDQhHuZulKh6cYpGACbwwOtgn238gUwk7eNfPs91Xw==",
  "APE-TR9H-GPL4-UVYZ": "lT/dJl4DANY626iv7o9QmCoko/8iMtR4Bn3V3qCSqvarJzenqjSxp5jJ1HGfZ5F62x8KIoXvQ5ONp1i4plcNsOdxq7rIXxmoSCwi4x5kGHFJMxS67Q7OdwzKLNqQwmBcYktZ+nbiUwDc6pClEe330upq0+dM3dcm4QAzjZzxo+cT/HxcYO0EZdlayNxz/QU4w+Cckm8I+/OjJJf8HUPBNv7hg4aacSRJL/4LaPHofaAEQRI7fbzINR0NApgr4PMbvo0ME1tU5ynNVk+uYlq2cFppGiPeXRUAajkUtz4orN1gw1RMCo03/leV6kIap36uBsYFBZ1uEWVD7Nwch2WQmw==",
  "APE-AKK6-YFDN-M9U3": "ft9zWME+fbTHRR9p9d9PA/6HrxAfSUJSa3vwsOxmdTDumpe7+syKrc4xR5gpDyjS7yGEbo4VtOoE0dXxDY4FEqwQVt42KP2UhJDN/o/+yxDtaZQWNNzEcQi/p2oLfNwMtJeD4Gor1ymztXEyoVk8Zy22LjGx1VMdR4kRpvOD1vVUtP9u0y798iz4aonCv7wqM9IqWDuqsoMkWSdr6MR1rf2W7QDb/HVAz8EydkxcUfSTq97L5bZs6arhKTx4iqT66z1YFW549UI+/OIjhEagBodYT+ttywr58J/79UdMxMrwjZleFImNSN9L8vRP4J0atPTIED1zH3d9WQT1LxHRIg==",
  "APE-CR63-FPES-7WVN": "P9e+8tkrifpFtUZH+jFj0xX+ixfc9DzFCo7qnolC7cGRKKeSEsDNv41K7cu04w1bobvhCI29kufmeaA0SVoetkcJ3XHOCxRDXb/tIYUGoRqI4LgsrgD1CrRg0nd3g9zD07KQXH28lL0tgPzFdMA/a+eVWj96wR2JG/iK+GqHrKCi6834lVEoRzBCFDzsDMUvIl+CFBbwou3lWJ+LQX5DNFSbs+Y/F5bOa7F3X2oe+316Zw39r6p6N3+inORPyMHrPVUjQg/pqY3fIYilxoJudjJ7vhkf9TQU7E1CY8kPmszTqhAXi2tTjty+GVHbJLYpURQ3i2c15jsrEiJvSKnNVw==",
  "APE-YYTT-BJTV-UWGW": "d3GzqzuXq18L1j+8Hiu0GNvPHNeKf8itSNi+VF9KVbVwUBQhqvAoJ2N0YPMPFvMXhwB0kOuqfuTTSRLThFBv+SV5K0p71A2RTmTrbrHtm5MM6684jlqp/9ZaW808sENjKTdVffbKSHddRO2ZAO5cneycloEvbYF5/5VkK8FVytz74VoxmL4cFxHPrTaUPjcpLK3TgWImzrUA6Jb2U2RRxTX9bZbOIXWh1oJiL7Dh04jnppKvTiCx9AgJ+jiczR8HZXJx1bjxteqr52h5KZv24mDJVxqil9GsdjAPKAXljgyLPyzsoWr00JLDVGFCMBKLn5CerT1x7FEwGuYdULAT7w==",
  "APE-2N62-C9MP-TE8V": "RdxIfTpKuXBWFTGwTAq6JYJwlHNzdVBwQM+JTmM5d08h5JzIfcBZBNiNLDi0dnU0KLA4VQ8U7kQNwNNUOHbOeEOHGG3d7nIxsuk6CBvAgDHPXI1zQZFh7LLhomF4OZg0lhijs/bnbU+L5Tiq78tJeLYwfVnDCRQBrEgIwlPs9tIzfRCGdUBV5JrsE+huNTwTIiPDZ4I7KC23JWsHmfbBQaHL4KMq/fYp1G/geaQ9nLU19CycpHfzbjHJ5jfLPV30pO8KCCweEO+kexjC8zWFVBdTulZP03t9PccKljx473OCOs0hW/eraJt90MSSkOfGHhWsoRSwU9oIEUpsWQvy3w==",
  "APE-5Y5T-YN9N-HJNW": "L739F8x2amerqxTY1n7OGTODKWHGcK4m7z1EwCejoJi66v/9L073+ylqubxzWRK6jw7qFSrWU5TX9p087E71aqubae8TsO75Ni/cNiTZ3IDzGkDqJMswWYHDLmCvVcc73p7duFFS0lAhIHQM6a9SPR807ET2Szqe4aA1moct7hdWWW7ikm6QyRnyswAbFqhBwb1kQkeeG30luoX7zjQ8BKkiIsqtnpzlTzpelhX0sOEunoqrid8DriHoJL6R9pm9WBhMPg6Sm0D7hc9YFKs8SYXP6CKIGeHwPb36SnVRMfSHjPi6x2OPjAZD/Omtvk19tcj1toNXkI/pei+mE++HHg==",
  "APE-PFN8-NX9M-YLGV": "X+0r5Uim3xV8z4X8XibqQbImLbp5aBLlRZ4EiO1ZUayZ3MjQXXfGtferWrLgMPfpzE50qBqBHk5L8wzE/GmjdvysZmy8pJTKDTdQc63U2B6OntnKrzafiXuXTTrM5VAGL0JJSMaky4yGH8hhT+RCi/uv2fIMBvtTP6udTFclgqn5AEeIz+5dAsLSc9gz+2FXelOeUZfhUwyfkhv3LPSuPbQ8BDEz15NrzzLUxkib3odsDrSyM0LGfIe+n9GoaQExAr7cOpejQnAkS215pe5leDbVlNvfHexSEjI1sAsC6cXpjWmpc5XvDGCvRuMUMIpcSROuRYEbOHvqnBez9fXXlA==",
  "APE-QGXC-KPVJ-R6K4": "XwfcURQRThifGVXzRIu2lmLtjoW2o6oSVFJopUwd9+4C5B+lbe8XllmBMa1rvD/j9ab7xbXnS5ejSbwSEahDnn+FtFG0iuFLwnmWxxTGpMgBmsOBfRMfx8BxbMepLFPYxGjdVqQDAhBvCDqKaapeObCCzJ2zfJXSJQC+puyyf0dzOAWmYC3FiTJu9z0vyvNDqJPTN9uJrW5eUXCW7o3LE/KsRp9YHphAhtZK7vyhy0+wZb4cmCHb4E96VjqF2i+H3hBU+EG7amMSYBnNxWeOua6TTgkOgoUB9i7/mlR/nvRmcctEWhB8UqJyp9Up+zhl3vZfYThkb68ElqSuFdb+IA==",
  "APE-P88J-UKWQ-9HZQ": "W+aOoPraY5DUUVtdpIRHEMiLTHPMox293xe+TTdzsuMg8NAFQY5nFs50yb1Rm7n6PdJe8IOSGr162HJ5WJFBVqVI+Ot9mexEeRf68aCFa2KINBcSycisM/oCvJJNizRNngtEfiGMN6n8bxf/rJgFqHFqnHeCfiCMtvQoE7pqjtCGv2qoAaFM0Be6Qa/MwMMY5iaJfp/V+GvElQagrnyoq/hBARn8/JZ1ncOZ1xDGd+/aXFA13HN8wg77Q5QPDnHhHKJe0rUGiI+M6RMfhjIxbTd7sfBGC8Jknj3hwzt1tlSZzkbbUIsovh5t8Fzy4LpoNaW5LvqmyzMyk7mUy/Qh+A==",
  "APE-A7AM-RSAQ-6RQ8": "ilFUycIhuEA7RGTjyodllyO5GLj4VDNPfuZGA14mGg4LeCCznoR57QQPkvQkDlSo8+zlDNSaKi2ojuYGI0FiB9zKQw3PsqWslRzJjWi0pUNsvcqcIz/wNrnAPNIg96vKrVpSGATQP0BUtWTKa7gY+SmDP2PoCNZ5JreWM8o39APULF8HHBoFdUVuqX4rkfIbbj/BzQLE4S/FD1xbDwBpcziUJPMf3uWMOitEsU3B53AojlhtbKrkkkkXHmpbMSHR/0/jhW8DSZO0tK0jEuiAexE5JmwB1j+AluyfPYFPLPse41L+EQQKPopYB7SHPtwZElcNoLm7DrbrK3nLHsYprw==",
  "APE-FAKA-EDD5-BUM4": "SCnFLWNArJP+bUBItXJIbQWL/bf80x08FwtFjRJkO4Cu5Sm6xwMPpTYUcW38im2dMKQRITAKOkzEpn3MphPpYwUryb8KLlJtrcdDlkY+t2y8ifjIn1IttXZuJoo49+fii6vbZsG3mGrzrPojngI/NIgcHu2YShHDDabNhiyWo7aY6r8nB9s/qDU7Yv0bYbVwfs8AYk227leBMwXy8aoFRNhGNkyxGX8uHdmFoJ60kt3RXL7bLuT97I++Nh4gE5U3sDSSiiOUhT9LX2hZuDj9/8ItL41c/KSBTD2GouK/qe7Y/zdRvus2bRs7fqagKHXRnMtpP/iDMkchk4seiFviaA==",
  "APE-RKHN-AMZR-KLMH": "j7sQ5A/9muzh0Lx+W5z2hqIXtSVfRlYhTfVNnwM/ngch/SVYUn9J9El0NRo38kgoLCtXHVFI3mdF7L+r4OTKyjtnM9TquFWB9ToJ20/+n0ZbSQcoSefq5mD5AnxYOr2bevobeXtdglN7G6i/U4wfdnKxa+lTHqrdfxxjyYGf+1AY4V2ZmCHAMWEQVfE+/92624mYaxC25XJ5F45hlUAlQOeGH5Z7Z5KFXOmiA9mJoPrSU3S+n8qniczskIKjigM2940RzOPtedpDfpNRAcLc289v5Tw4iUalOxWvrUkQl0l1SOePHVEe7ljZ5atGzAM9Ga6sMqfI+4bTTHGtUp7x6w==",
  "APE-BNY9-XHBB-4WJF": "iOlpymoTryeON9ne9MgovM3M+cz9FPxE76smU8blgVZYy3q5Ts91uZVDf8MGmgx4WNGmofxQU5OBePxBdJ2+xquEBPC0kJzo5bXup0PNcSRPQNYaagpVC0cg4hhlNGWF5v6eNw6q6JGFUhA9jlcxwWlW6iNOhGcwkbsVO6HTthESCRzHwtlSgpHJTw/MShb6ucOK3yxu3mx7553XIxCJr4fTElNDJtsXbAIQatZzln5zO50BDwjDdUa803+HpoE7PkhCnDq1KJ4G4CfyfQmDpKFh/UzTh2zloIHZRJrljUGvnES5DCDut+W1r/7tqFVouIvqutuQ0h8gVH8SLo+XfQ==",
  "APE-BYN8-WXXP-NQ8J": "Q2bVPTHiu/edla6VhPC3S2PVAm6VaddcGtw25BRqkctpbBxy0qfpiA5vf6NcaAth2UHWBsEYlYTty4fHphE6+5+XtMt6/sEDutCkxQcQxxBKhlR8FAhcfXQTw8FpTfa6gh2kQWYMw2JISdubd2uuPj9fQCr2ARxM2keyHj+A6QNj5qOBjmnIgRnXu55Qo8/GweOfChsxgJWd7Y9Tv6JYaDW2PzEe6IFRAn8f1GsuNVkIr5uY9+XKL/AYsgplOkg1xNp2jp3zaFCBBAFn2uDhSBZzlNDyuuBn38TQvJCkLLXmjxsF9SLJvEDtk/ELiWe4+q32m0nH0Jp1lG17MgvBOQ==",
  "APE-N5PF-DCTA-5HGR": "GvkUGp61ilip38E7MyGRYDIvBc+X7js5UxlRalJdMt8a8/BUHexHy3TwsswIk8y8ob6p0/fws1cXWr4voAjIn7uQ+aWEFGOVsZFYAERYTj9kmlyXoSx6Lp95dG1zcJQYYh3p3C6z2iGQf/kQkYJaIFn7I5n9OOrVOsvYfW2m7uP8x8D8TTlaBhlNVSMyYNPnmy5xk0XJAmcz4RrdOGYAfqYKDgLf4eVA3O5z6LD5jmq6dg7jTTb6lYKLIOlSmp3ZrzRIuRPmJurL1kV0Do5MoRRG6nZMb5fzcBQ8K5WTn97dWJGq7QJl4eEoqHXAkKuiMyKFOAc+qhFmfhXSZZjUNw==",
  "APE-DLAF-CSS9-9QVB": "Rzgx+pwp2px89EUuN25ZYQoDVmwoB83xSPkiidJFC+sfMRJCPS0Oa9RauymluXrU5D5pnvydaQKheOcKIQZXcGb/WN+gawo5xMb/rlhoO9GFP+oSJZ8jxprBCPz/4LBc3wqG2mTROrzigscS6NpK7/oNZB4O3KN7Wyw1zuYB5g2LFfqkA8k6sDjYo/ZWro3F2E0+cn+hzNc1mhgNTMan5m00UA5cGwWcS/gk8TOeEip8DGv6wLhww69h62bhfF2/hCmzaSpX+6OlVQ04w5LbrUiIckj33APgf2Fj5b1DXtWaol6o7CwsxEhs8EvARBWQOJamLOJ/3J88Y5qQkqCthg==",
  "APE-ZAM9-MDG3-Q8XP": "LbafZKaLU3KbIzFCGaOnQC35LHwkGknF5VpLs12uKLNtHAR/FFmcG7ekW8txyYVSsa2dLiF1qKOwIevM+ZY6hiO+eg4OfxaXdHwhEbxUj6Dxpej+9nLDy37qMnMrGCiXufCnI/MNokNd12bTxpjlSqevD1LMHevhxgBv5JZclY2QFuAyMqvMxeGz+gslihKvWW9GoTG3ta/hvzG2ewpJoQ3AVZPkz1t1ndwy4vc0dtr28ModB22/rv/buSFz+eMjcl0r/ec/MxYXkpUCG8XnXfNZdP5WfT/i5kaCGrBFO5oEkpawohCui0bIT6gRvw2zsvkSjRaMert9uUHxsGUq4A==",
  "APE-FY4E-J8LJ-6VSE": "bZ+aAIEPoh8hxJjatX4MY3VGYaAxpFso2ZHqFtPeNiMrk5EyJdON5Q1UnaD0sFciVsicNXaDPnYYHxP2DkB5cgHl8wUo7ADLFr1LQn1ep769MU8+lqt01Ir8yDkRz55mJbOzIWd4ND7RAaTgt3nUj236cHjPh3SDQUatnxFDDlBX5eXo3jb3/7hy38Tp7ZNgLAJkVuXDL+Sl91YT2YDmPUvsXuJ2mnMnNDN0QTsbmN7gmOq7NWgXPibKBIWfRKV5tJZATgo+7+t6mxRn+haAqVnuEVBnWPvT18qTJli8mxhpsdu+7p4UswsknMOagp7SOUcvi38uxp1ZZ9/6+LukEA==",
  "APE-MU4W-8DCB-NSZN": "YOXQr853jHp6WfX4509T8ZRymIgq87TB8utWFQvVABNeXA3Cl39je+VlPO6SxHf/O0P9fkZN9MvJ8FeckTb8VuoB9IO22ineafIkLuLIV4OkWnF0wPgFB54l9GDXzl20FTXadnX6jaC1AkjFU5muo3KukSqH7/mpRil5Qa/gp+wLCS6ueEtkfBQNxQ2AdHLYTpTDItGf09YGoh/Bti7SKG4BtQBBoj5ArvyRJTjTSiewdGnXzi2m7NvQf4y034EK6rYUyPn/Vy2yZXV+XsJP7prYCOwpe2rGhYpt/ZavRFurzXqCPx8esl21HEV0NqMhsxWhAeWMTuU1rLjWjVSsDg==",
  "APE-EHDK-8D48-LK8G": "S95LQ0WPx3aPSowtdsxaFGQffuuUhJhKONWwFJg+z7tz3O/9vhLYwb7/FeRzH2cFp2D1dGBS/TFtfJTNUM9dDwP/O6RWpia++JVpWdkWZiAcK7LDvKWdrEw3g0Hsd2QiGX1ipHQCcdc+ktu92DNVQF63FMBw7Sw+fRYb8jEtmIHNwO4a6d/w1dR7FURHhL8uEo4+S0egG9WEg8Mbs1pDyzmMLqL3DyPsvZOxjrEa2A/Y+tLMdWv2MzLmaQnIZqZ9DE+n8D4RYkaB2gFNSK4x32X3AyjsUAaZK2/sE/But5GTc3GLDtSArdaoAec01EN48pa/NBgkxUpskByZKfTvQA==",
  "APE-T45T-3X4Y-E4Q9": "MG/ZtgTuHAgJ0o6NepQbd3SPE23+TCdZqZem1kKBivf58zJMLmjOjEJ9oDhKKsKVFC1RFiACP/e4zqKpni485sVLaDP/h9lbaQvZv7H7t3dF3baOBkaeAcGdJBtRD0rjSgGyALyUzB2o3urfoXyo0y4BUSFv0hsDoqp4sff+zCTFKTb9GX8QYdLxefDsbTZalr2FZdzqZPoNPNuQQ1FHiFmemQq3Qqd1uyOqaFZF8eARHVDPuEfQMExAM8dpu3Ow8gZbIZPo/+PYecZ0kf6EtzEw+FVWGFqeT1qQ7IcnGt2WKqPsgHBLymFAnVYlRnXSjcWchugXfjqG1tJCq4rg+Q==",
  "APE-BLUQ-H96F-HSCU": "giTfRsnrYmXHF8vMwGULyOHrXr5nzer4fmTFy+0G42F6bc+8Lcrf4QaTrhklFc6uWt3ypuXhwGhJgVX+/Mspg6lexlbecQE9xWVAyC4t3Dbsb9UaD928nBpR685Th5bqQimltzMZXM88kSulWqH8eRdoAVzut+5Hu4OAyG3DLHXM2sdOAvBZFZ/9jmPhHUqRFXlBvTngfxTwR0XI1JlMGfEXhhb5UfHu00jaHWe56PerKbyIRrQCMllhygcbn6cm885zBAJs2Xh1vURokwmr733qSYhUWZuSbvS+gIWAwqt9PIJ8W8aa0SJCFWlVaV2FnLv8yna7rQO9VdCD7kzjsw==",
  "APE-TLBU-Y8LJ-H4D3": "N8XQCCkdUyACySZBgM2Xnk1yOmkHsrLvqtJG8aq61OJlajiptoCf0ESmxqfYKT0x3Arb6cDomYumC4y2Y9uitnza14HLEGlgz66TThwu5ofkF2YnQIAG6OxHqx9RqR0W8TTzTy7n0jkl3TC92NMQan8ouB7mc9BvFe+JxFKmv7AksZTNKlSpd2TuW6C8khDPz8OUt+2fcaFS0MeREWygTo7wCinaNM6bcLBTGHf0jKKqrjhbwvy3g+jxiXUlnSL0UIrgYvSdCgCcXgbeOdPqbrgaRF8W4U67EtRISR3vNUag9m1SmIgWD3ZSPsOEhGCfYwpcyJo9ixLCJ/zw60EO5Q==",
  "APE-PEAF-UVA3-T8DQ": "hGLnv0ZjEVvZcunJVy+DohklCgL9wvLU9MyDlGNJE+knTgNs3nVNzjxKoVrZzt2BYBiyjl6tXeQXTVvmcxeIypySi9BL3+E9luAvr468rHRvIIRt/QFyBm4xXod2qNT0/ebgIRCl0aefN8T8QILpW2K9IMGFBaos9f4as/2BgprVMN7I0I2SgDQgvTjpn76zSPxlYXEiScjkMtA/DhDA/n/5W73UhUgR2S1WfmTowTut+QKEFICkXZJWypaw0gPr21QfTu8p/AXK0IrEuK8LaWZeW7CZqcOwaW9Vf7cW0zTpj/+3k0OVZX/dHkPxrKI5Zwve6t3PzlPdeJW/B2LNZg==",
  "APE-VJTQ-RTS2-UFGR": "Cx+WKLIfpcjX7IwRlKEIrXhwNDCe7hlno0Z3pBZTZHWXxZLQIwlz4xrhtyubX96HuR43FFQjfSTwHlWKyiGqad1SjpPM1ekeIxek+l1ZW0FmQmWm8KGojNLFPv/HwTwvn/yGinNWq7CTruOiUl75LUS55kN5u9GGzG6fxAV68f+bwOwJNx6JOPrtEvux4Why8SrOw9k8+yIEIU7Oy0qg4yLPE18ljxXGzXrSOoXF3spRShUMHxGFrrFfMh9bgVhY0cpWh7TYo9mT7ky6kVVkGHUHJSOlsySOEeMvUArIqdab1Qaqog/YJGSZA7ICwX9lOvipu/pvHtWgijjtSwbGxA==",
  "APE-2VZ4-95GQ-FU2Z": "mHX8lD21WGM64ZWRR75Sx9Jy3YDQLVyyvOD4itIZX2044iQ+Du3iy1VtLjGXl44tF6MBUPMFDJ7J8aunzqD1o15snjypYKQul+xq9jI1EUmZ6LaEF0AIYorHAPM3BeO2O+7wwoLtuoNEh1WJYEBbIs+XX0WuN/8Dv/IxJpWGqQj6kUKlP3jD1nE0WcNNwn/GPDWgufVYp8Uf7olopr+dW7NQMqguxTF8GR8/wZslCopnuqVsqDpBeo8/KMZsx5wHnuHb5oqLEgYm9a7qwx5BVjgyni3UeTNfXKlGfTUMLVMj9L0C3uUS6SdavQZhwamRpFXTHxCtRbqi7HPOIzEQdA==",
  "APE-VHHK-VEDB-Y6E6": "iCbeZ08NsgPXy/0Znm1gLzsiPSQWxjT367/1g2Tx2shXMv0rp/c0rISE7tvZjAjmBHmkyB9miIcEHtlj5YXKEDBohj50LFUp+CnCbmqCT9/U2yTSppyi+r6BiMVXSYdYHxXAXHQlcZ/PFgY+x5A419QhPrzs1SOOseA2ispMFtj61X237IEOO2hJ796rKPgir52+ActQX/3uaLdQ2BeQouUCydkbNWFZog775Ix1SGvxxbGiRbkK2o1p4HzmPV0H/Txcx7JmWguYp5t6GKA81b/nW8Q7nFXu2oOmy7qGYsdmzMHBJVCW0DOx3ASNnp/IHhXls9lqDUOuS7u+P3Yspw==",
  "APE-YQJX-FT6V-3F4T": "as9GjuyaD/Ag/RAx2axQkSS5eDQelNRF5cTF/oiTPJ8L7eYNfKMC8ZvFq3OAcIcvdei5DBsuZ1wObqm8rhQQOq5jGDoroYZNRYOglwPRb7NnnawoED/M2/jL4NmQ9Birki2g6lPAaCMPhHcdFPVEpxzuu7n/ZROcaMHHqtWUlJucoEcARP5cmGSWPhl5Qwwj+32OYWOP9KMbfeMREI3V31UaiD35faqmBNBdDHJnx0ijRvqs4QrQoALKgEzlipSfcYs5XT1GJKWK4l54CtFVELoqJ4iZ7ee5V1PPrdGpqn+3QchZiGwpHwrdvSVNVqldUiWecTAcWCfJKed0SYUTsA==",
  "APE-VBG8-K77H-XRWP": "ORlsBmTyLdlT2dWSdYphMAtcTk9aCKNX9aae+wONmILHiMBd5rR3RzFNwIOLzccrOchgLx2XffsE62fuTBqNv20fsYuGzUNrJVzVhCmJdPqsQKr39+H/hXrGdmSmsvbG84mi0tkHlW1W9LgG8zXktig8xQC7qk9kAxroQVcm5dfETjXaBH6Drv+Sag0ZwYvkio3nwYBX93R0Nad1JIMRQlxNnYpVvCFrSQj4icptUV2egX/xVqhFIDOEK7m/mGrw2Dxtrdg5dBkyfXenHQI+h/LgDQMaHUS4deJ518tX0qfo21ajyjPQ7ayFKunApxU2OJ9yGROcPNZTY6kMy8JmEg==",
  "APE-X7BH-3BNX-6J3Q": "NKFj8JqweLYtpLQXXH/AvRAkvGmCkRo6XsTKAJ0nARZZG+4VWZtlwWOSRsWUdMcjsYXRT8JaSZoRbppoXy3k68JPMG9cUXBXSOy2S7RHzn/ZycGmSCLWAbajOL/6actDX9IWY0oeEGTEHJMFYEhCQd6RebUxjq6ChxIRSvRgEX2CySVjB2x7EUJCclzh+q/5fRFzOvBihT821Q9EIaCwQeVjKoYOzvtWw/PrHjG0VUHdRfoBnHxB1/4vrbVRqrCPgNpsS61W4LuZh4siOgF5gRgkXWe9ytB4o8XzQo1xoh+UbYlnlxrVNzwjWn++2osVzNGJC0FXlpaqDjePu4feRQ==",
  "APE-BFNE-RE8Z-ZV5P": "e+CC3kWm4yZjffFAhqE1wHkkVZr45lFkiarfsWmoXr95jRo/PjCrAOALJHfogmoqZcPFwLpy8+DF5jD+SYRg0rietmtA+b+d+Kr7GnISAfs6tjXU72bHEEzSxWIL3S0rnkx74ijOG4h2wpGhDZB7MYltiefrDqdFY/INkaLm2WxOAvH34rHc7AL1Cyone6pavushOEDeAFKSpdG+i75BGA2/0ovNzpJ58fb9zxZS3TYnEvVQPFzMwINwknnZOK3JTHeWPuAnp8Tob7uGQFLbZ3RY3aXO5x/h+peMDwWxYhMn1j3hjZKqUYWoOGH+RikoHspymJe0EmOGVzq1UWfKGg==",
  "APE-738G-L7R4-TZVQ": "TuiqbjTUZi4toFyZlj7nR9LSPbc7DxRDDVBR8FgWBY5CHRP01HXx9vxVbvhLCdmVIjiYIz23xOSFO2fiWzcCRhn8U7n43a2SE0jvAL5YLE8A19FNE77idFJzLhLUn8bvAE26S+4gW0/dLsdwAV05REp9oPyyOoZMx55vkYbfdrKboJHg9xIaqifi4ut2ZfdgfeVHpNVBfQqtZqAU51CfwIhv2oYSDpcJaAdB7z+75dLHbQCNUDKsTyBJnPK39cqe7/RyGTM2+dCU93N+fBJbbPLUvNWWzDmGCTtQreIX7Dw+XbCT4bN4Z+UCN9GFqG9xgt6iTnk7oJe9E/E6mJZVMw==",
  "APE-2PXD-KE98-VAMA": "VzF1CZTGWnjFZdEeikNzZPq4ah7dOn49MDgEl7TyDzdzFFvCPY1RgoAKJmPQ4y62A2jJhNYiVqyTLIGAPuR+CR/jpLIxs7kV7h5gVsGLIeqycCF9W7B5i98MHzJ8eonaVejgLt0itnFQH+XHhBvACIzROGbuFQDsM6AVcs+BNWFbbLKVmgsIyn+26efBuoIwz7Wxfwa/f62NLw8QrSlAs82NXo/6TvcSKC8JEwIPA0vz2IzdJPcnwXSslEn3/wBx1FB75k8h2Erw1A8TAcOapx1XkvL/6CqJAF+Ldy8Ya1FhWhuj/J/hXOrf0nte3DF3KcyklFigIFMBywMtVyRzzw==",
  "APE-VLS6-4KXN-QHFX": "BsSorlJRT/dCLdB1wmnjWUxR0rjqigcqLhYddT2sjvnXgmR6IXJDB91P77kQ4SUM2DOV395HFoEdRVaZW0nSisxlbTO8AQC7GJ966UATJwrCILFse1bRy/PaOzUDHe1fOlQtSnCBzaCgYsiG7ZEQ+7fVMblliBWk5lNuXh4a5BYSVg7o+iE6BdsTgwexqEAEQOT+8G6thXKuKIOu3BJ2vTDtsRKDvOwyPBKZoGPqnAgs8M/9APzKMhp0K67rQm0/CMy0VhhlSWSNnk0xOv+GQxHNGy72TAbGuv0AGWSfdYtAlLmvE5hwggUVAwvO5SAkpa8Njb+ExE6IdLhd9kSRsg==",
  "APE-5553-CRRE-YZ44": "WbTHmW/xhOztdIFfcyJiRktyBo0pCPBAB+BgmibURn8S8pat4sk2f61vvA/ZNK+rqaxVvnAFqNXj4r0wdSr9GWoeRNfsdZQvThMtYzpxrTWoI78e9oz0+pliYTY8PpS28EVwkfs75QmI9QnsMYMVkRuK2tQ8tVrjkeNWzWatqzymxhxTiECQ6KgxX7h/978L2aTbuerW2UY5SLYJeHXWn3fvozDL2fzvxizjbgZ0eRxxF5EdyiCrFYh+I5N4lAMpIHVbbjBZCsFUU2A/KHObWSTyxK+WfviVaQXxBR/D+l1cDB1PRShxUcWmjkQ6klNmUbTQnfdOtHrwEbtOQioKdA==",
  "APE-YVCJ-YRHU-2D5D": "nGtf9+Dfb98bnLHyQvjVzfyDGI+G9x9e2LG5OapCPbC18uafos7R40sfI7N47bu9WPfMTso6E4s+Rz6UMK5ms2913llPeXcOoxnHPggeMjwNiKdE7oH+fYB/PVchRX9mv9xW2dgVrZxYOQX8nisXjgsPF33sjFIObKh/1jWxuNIK4QSAamFF/Fmv6CsQSxoVfVuItkhT+K77XbD2nhLQ9c3zO6/wtWjueMdDtvhsizlH+DwNl7cQtqD+szhMXuE6utXUTdkTMj/4Pl97HYenq87+QUo1qeRaX1zPHENy1oVe7s24YcNibPa3l1iPp3im6yj/zJIgm9RsH2htkgC1rw==",
  "APE-KEC4-4Z4A-TJ7N": "WsMSA350ab3K1OPQDM4xDy+xrZtkZmWL5HhZfbGgmcSnEccNqD0QfQ7dKoYp+XSR8Z++PxT2rDHrcSSawO6jCy4Q7nww0sBSLv1x5ltvtH7rpTL7gZxYDrpDzMpm4qwhrNXqcTQORcEmMtDAdx2ttdjgp+nc75+l1qUBKQtvMzNnINb9FXK812JUgNNCUHH6Khmdtp278FgsFiysp49dahCAd0SO+dUOQH8jUyUODTOkZiHOXlTI5u4Mt4fO5vwiEmJ5c88VsRFlWodxqL4m0QiFZacOIahDKp9dIuWKGncXHTrlpxJj186kgz0pvGp2LwBJHvUkxwOA6Z8TxqJj2A==",
  "APE-QVWY-BD92-Y2TD": "fdgHcBzPYrSsf2i/vy+vEyHgmakRTPp5oW8Vo0C4bAxM5wyvSl2vUOGhX4MnNCJAhuAQ9iR7fLQOKalywH6JazShf/KqzXpN/97in+TvT+9u4uf1/kKCZPzykZpQFWg4lLDYI3QS98qT/Hnq9v67Uw0ybgDbP0KDGD5DE7YHW0ZjR5Gnk8CmN7uM76C7MBtnRRDOmR0ioYZ4XPYGIn7McRxBwnLHl1WkME0YkNFT8fJvcx75vPS4OasMhF0le0SRPTcOtK+m0wiAt0agXGzy6Iu4YQ2TQtL3WhwV2GaGEQn7tcBQGzpBFWo9XiXSvKI1388q42SrCIfFzsc8BNhF0Q==",
  "APE-8Y75-E6C9-MTJ4": "l3ICNg5JLsL5usWCUNUn98Bkb6BQhE6HzbEJz/rLaW7WSakPpy7ea70a+z+rCSqkAopPiui3z9JcBvjZ/WJnuV8vIIcX9mhSwfY4+9USfEfT8LiSYodnHdP4D+iyLM4wlr/ODdOR61818VVxR0VNEz8G9kZUOrJm4bzitAVidpPR5FhJSqtlAVm5iytmQNrHNwVR/5zMvHTfolZHkln4S38Vy2Xbkvx2dC9xlRF7+/LUgc2+pzMkYfbIb26h41A1bVvpmywbQwYfFj0S0jCXesB6gjWcSjW03+ruMe6Ih8+s8FbmKu8p16EXlBbB3K9XjYCTv8DPF601ue41D6cH4A==",
  "APE-V6YS-PZND-DG5L": "eUzZtQjXiVlES4ZUc3zJgyXSpjGzhFI8C88Pfol2fb9tKNifXJnZogTIyjtMTnrEMwAaRatb8DLOJfFgQpg3vQh8WxCqM/IeKgNd88SMrh2C8lL24hosUb/DX55laPKpeSX1GHgW7D3nzjHIFpNpAy81Mm0NRBnurXEzSjXypyYtNhLAe24mI9QtRxmoNFKCm6BFsJfOQDPxHiHouhBuNZlJyGz7ZPmCUQxtdxUdWdUsDYZm8FnszV91Xrn7c/E+JO2uGAJ+0yK0slJrhjeDDmcXsbojAmvFxUrSaQzQEk+Wyi160IlFwpzju+X6n8rDVBYAVPAUrgbLXLRnNJ2wzw==",
  "APE-YHMJ-3D89-WBYJ": "C/0E8m+DWk9B6rkkCxiazujQXK6XpP5Ia8WtDR6xE4VEGHLi/H3d3Eo22HbnAsLvzoyXiv4M5SX7NdKYRDefkKJEIID+gC4UGXa6q++yAoKF9aw/rdlrNgXIcURnjScFJIvUkyQCXIjtwgbjlRlzauymooztq5h2EE2W8bJJHkA1spQYd8CfqBT69bO8Cv8I6lxniz3+1/rKXSOIWdUlIJ5mHct7tOWBAhf2Vmw+EB4K3PdwMuvT0izQqG2fLhtKBFiFXhFxWt7EQxJ4LkxI3EuxI6rjhsHJIQNETjduijJuGxpAhqAIdxjgPgMTU/vG8CZMbgsvbSfW8xqbrmo0Lg==",
  "APE-PYKR-5SJ2-EPE4": "IjxfLm2BllYc4UHJ0cjo3b/215nKnqd7vKgolTFdULd7LMI3DHwkKj6BHWBKk2SOLFRDXY+FbAnSCciOME/ZpVcVh+2GTkgIEEzK8siCSNdDNJLeHQ8w38KM+3iwt1QWMHzwx4bT/mrzfN8SDul492s5dbk1trsN+6FNzOp3k+LSjP7Ku2XctvlGrBFAGpdmJ+XVdrzcAQqNl8ncv4x30msyOsUOD1j1x6la9sp6NL837Jd6adIZnazXQT/URSXid5LgSCtC1Zt3Xrpaqi49wE21ufjGmMlnMLcfYBq2Dx8xHKrzqKhc8OhKAeYdLM87Xqr0T21U0hZKpO7gST9fVg==",
  "APE-TSCS-3D57-QU8B": "gy9DSlY0vtc9F8VjwoiE1fpbQnGrGjZvwdvt/wRQa/dGz1mWLX7EJ9Zi1vKj6KxNgWIuQxn651vBsGiG109u+JF4jRtqLufi8VPI1RAOEdtu1O9S75wKI5rff2c3pCismziGh+HK+8LP/TPHI4dP1r9q3LzdxS1u0quxiFIaAAeaxL7PfjC0lK7MqqKkAeID6pABUw7y6zXDj1nDasZ/cccnXHklFRbKMDV0MhbDHShumBQFPEa1HW9o9ymFyIeCBzh/Hj3MbpbFk5qS3dq5oNTazloLZ6PLe6l4sWAcKS2rjm2zbs7OVca41v6Ohg2ok10ACoEO8OnU9jUwMPKFzg==",
  "APE-5B2E-SGAR-GTKJ": "DZKARcESrZZQbxGEKmVoMKhLMwPxCcPk+xPhf5OIdBmzgqrTjpAH+uuLLsZlExW0EfCDF1zsu4IpLV0dl+VmnU+hle4w1HOEw+c/QgRo2wZ1LZsh3dpO+ZlUZslsUdhyA7rMWzRxh0Dj0DY7m4LzY1Ok+0hRyao7CyTdm7LXFJPbjjAhka51VE7A7jfEYsVcBFLT/KS2JgcdAwPZNeWikadetqHsrdhYT72iezf/1SE8ryW4EuSf7Yv55pQRfrwdr6LA2GSZxlUUcJEq9070UJDdKpLOIbl8OqJz59wwBx8zr8AjJqu8c9mvvlT+ByXAxeGC0nYWri9Qv11d3LakKQ==",
  "APE-UAK8-UK8D-P6M4": "Zs+8Pc1q7nK56VsQ6a80FlQjtTbEGXNPgVFSbn6ZQM822Q/P26pqXPqXATNeHH8OGbjvNg4Lx6xuqlbaVvuRTGaYhSbKAwC4ZUZsfx0HVcwLMmu09WMYVPfWs8Mx9GCiaKBW9FxIUa047/YE0wPcyVz3u8Ekspf2yxWEBWd0n9d45i6CJF8feKlYsJ5GdCfLwx260rp3KNd2qnup79nG6FXMgKWKpSy6PhWnpvztglAkNc4ZtZOFRMvAlN7SAhN6wzTCmz8x0ooLsc1nNLRzodko8Ujr3GdX0lokRa2aPjaqDdliRIqkLYG5wVOavYn7QGinzQITCwJTUXj1mWTf8A==",
  "APE-FA7Q-3USP-23P7": "bp9m1RLID6JsToQGj7NyKAV3w6+YR9yOwEiYnESERpxnIn0fSROu3bg4lO2R/8zcfTDjp88Si2KyDyZDLxNUWPcVfo2+MyBLipZ9ZMl7dcln9ZMM8eY0vBVgsW7+ewfYwPA7TTNERCC78EnVfttm/YFGdtMtxsesE957S2/BU8JDxmu9GD8Z5ZpvIjvxLaaoilKiIHB0PuGkh6+rCThnrMJQ6/gg2wr/TJ7V6qsztKUs+WVFbnIVtX7bEjadhHj2rqbGVtC4XaxZ2saGVYR26bgYNrQcxzs9uC8ZRrrDuwIsYTOIOjxXJs6Zsb8CuzgnoEQaZVdHuMBhJAYouiPcoQ==",
  "APE-M6V9-3SQT-7UEC": "XuSbO+F/SOYQ6FV5ZuSApB6TUoisVeek6M3Bf4Q0NQFJHHJXl6JAC8FWfJc0NCFgH5yM9aqUqlcDRnVqXMsC7HpXTcadpt7GpnP8toqpvcsT6cfjW08fFHHF9UoWejfKfaI00W9KFU/LvgcpCO37WoSqwhFGd83ra6Dzqhrhp/17BL54oaYvIz/vD1R1fJnf9755TlkCeKxz5Iw5cm9UcAlPtsgHPkyY9pFbazKdeO0iYaRpE0w7fflS+GO2x8jVRyeqB4ulPQtZL9sA9H5pl1WCGbefYjckVm3X4qcMEddc6Kbuow3zghdFticcLg9iMoh5jxVNFowpB8tG8i2xqQ==",
  "APE-K9ER-PKHF-CU8A": "DDwqTAgktpoUvNGNdqSWG2fmzfe5zb/ly6f8TGJnWMmyHILwn1zcEg/YvonEhBJ33E8t5IZvfLYxKod/6C2179O29I1N6TWyFlZOMO5z0JXsH7RRhHqWI7FiZapx8LfNLlbI3Es6rJzdHYbFlybWgh3mB3oPIP4SWtdSwvWB31Q86E9VWo7XhXP1xrsLRU5bom5yGquSOwIQocF7k6iWuBrmePVqTWCsJ5DcQVn/Y+LyTICOgy113P4TP4JVRDRY0MfHK5kO/YX46P0GuDZf4MBncZ6FAQ1ZdCQ7qMcT33HCw6+g8ZpxEVGVRxULnuWigMRA5SXfgtHkh5jrOUNssw==",
  "APE-C7MZ-H254-GYC8": "ADuEm+526I5rF19t5t+/zxg66jIAofWVyF2zKgYdYF94BWl7XG7FmK3gStQxUSg63PNpVhqrNMIgnaiaBsWjCPyclZUKegBOfp1BTkD0e4P/pZaoYBvRUERBsxyx/bEsAFlqK5rH4xiQB2ww8bNTSE/jEiTqe4bO786zo68uqYRQHgPWYuiwODM9LtCUP0CJNOg6ywguu1O0Q5sMn2mH4Xj47xOs5GNvmEnAUSMwaOx5lnizKF/907FCknCMVpSDNaugeUVVcvvxfqvXiPDTT6eWCrzXUvbaynJEvhMaHg9/nD6WZzuK8SAvuQ2ZMGo4HER1u9R76gD6JfGr1Tb5tw==",
  "APE-KQE2-DE5P-PCC3": "DXn/GKWT1qkcyR4uCYg4lOl2ZFVtc5RodJZGour3s882G94C19h6VGZ9gWTQqygnm4cS5l/7lfYlkCfUUv/vwL9LQC7YHxwSYp31A9HIt1PAgF8t0cPQGgDccyV5kJG+Cw8QduM7lttgZGT2rOahXzM103ps5nuUeBuZwj2q4gRSDSU0PG169xjr/rmPhB6KEEvOGKULnLnJsOnbsab+wafwgYBLwjYSCLAngaA6ODeKxXSQ8jPc83idU/26AGez2H2zX9BGzw8SYK+OEA2GurVUHno0HQCLJttNT3ySGQx5RxrZnzosLY5fCGmdvJT02XN6echSiD83+pHxYlQ8DQ==",
  "APE-YYP8-KM5R-R4QH": "N3yB1pv9V7Z1sl0/zygfxlNj1O3JqSXCJrYOCV1tos6wMR5KqROVpP3mXv+bIYBZVKjNzK2nE7XyQ83wX2r/oj9pE4VrVo219YNv3sBFJUc50MTu2zJMvemkqlJLGBCY8SowH4pexzFQhTYGW8wgLONkhZhG/nezyZ5rX5pnB9K1bz3EYy8BmNZholZOsRP9CmaUBs2gikdeIXtgY6DyHnpI/DP4wgL2TbSRfI0BJuV2HZk/oqpbDa1smJoubd02M9x3NvAsOkQV7cBiE5ZHzM9J4kS2OJA59uf9bEWzVQu+hwNhKaS2ZPGr9mfI1pzG11oov1DR2HBeDCD8oaeqyQ==",
  "APE-PM3T-D3F6-XMV9": "Xs5BaP+q+ViBqubx3vZ0Rj3P89uFXsPsR80uxWCzO29sjn15y7WI9S2NWYBEh5eUfL2v4feFhYByNovB7IK6I/Suu6xrMiYg5ETlJX1xwE1WL24hUmvxFpt33VVQiJ4dYUy56gkD3CFYmBWQhodvdf3S/Ddt8g9XZG3hci8dlL9p7EhhkxAoHfD3gaMWCXLn/lmdbQhVtTvo5e8W6MZlVo7GmuzNDJD4zP++fcY4eQe+HmkwG3pfWxeJIA2ph+aElxQjuj5T0mEpeCd8GsqSruy3Oemlh+Cyru0ohHgpeIqeVQG1+6MRTnwvYkQgExZ8TCNx7F0aNr+oIlnTOmlWsg==",
  "APE-6F7B-9F5V-LXZN": "AFDymzZ1+0ZZKk5FQFtq24/zPVmZA4iPAIZTxoO8WgO8kHyxf8eYpvMSOgK/DQT95cycXUYoVjD8GtzulaMuhtszkAImU7jGgkCRdaa5EOzLNq0EtUbDLPotfYxq/dc44EuFNm/MvXJ5eZ0YD2zUN17ZCr0tlreERE4Vg0xNo6ZUzBRI35LSV0l+XyRnXWh7Gyuhi650gSscnH08C8X0Ci0bd+0/TU6n0It7GRrgr6JXzvwcDXLPouNSprcBwbasRRlo7v/nT3lxPbJTSDyyisfmWuPjTGd4MeCq6FHTdyRBwsnyg9u+UpIbt8Bh62y7PeTjhBGzuNwYt/lEWI32lg==",
  "APE-J56Y-BR7P-AKRG": "QoLRQNHtfHTAIc+uEe9s/H3SJkGhLprtvgR9L5Lvs0DHo+Y9dwIywG3dCBXVIMHo0MGeztxDGVacEw+rZeRyKtll7S4NOY0yV6ZcH9uqPTDyU5xknTJxNzlXrNNfky788qFPt9jDECrdDkz1jUh4m4vSRbcuw7fK2kiS3x1GuDElQ4k/aDz/2KCsxSyylyAcf0SDtIZkOYjofmTtB3tI70/iJe0z2b5LJU7w9cfgGmJj1QpJmOKCB7Irn8L9Grq8TQtJ6ZmLgq8v7n56BDWzx5MGp46K8o7ahEnZdZ3Pb5FW26xEU/ywlg4QPL3k4RBtbWt3YyQaGIHkHGqpEJsEqg==",
  "APE-R6CY-9W3X-SB7B": "HbH7ufcFHqC2vnpdYwJAmLMwqvAQLPwxIQqiJAM/KAzVq0tLFxMmhFXPGTKrNpljFzuRiKvleAZz9n9G2QuLOzhDUL6oY7Tyz4p8A2Sn+JR/SYIlTKJlZpizCR3ickD0eLyOZDP+nBqEkCM22fidGchsm0kbLjqnSt9B0XxyrQFKgih9t27RcQaOlMlxocOJtCi4XqRbQoVHpXFaAbUkrb77cGWRbf/2SGl9kP6eQYJ4BH813BydylMJy9l6PWLK2wM4G6EzDAXg/JaH+513S8GYyX359FITrYOoJe1n+ivxvH/23A3zJ6gX59lFJXv0I98EdoWxeYGg+p3Nynsa0A==",
  "APE-ZGSB-3S7P-XZJY": "PtpVNvosN48PzsGkXGHdZnZJ0C/2GdsM3pGstWJm99TUYC74Qev7g2b1RnczhWESl/REhmgQ0muqNGbqcqt18hQLJs0HuCVMBvF5w3fRhGt6FAdqMw10okc9JhzIXErIie50ICyi8SafYjFgV/FMsZpaE4yuLbHTXPo+V2cfagTXK+HjJpFLrjgfAcnusrpQLy8KT5Ek/+e71GkC3wkqlzkLHCB5zfCK39E13Bk7M2DHx0I05cC0IZ+d/VLG8vqtwCGnhnJaplBrhSFYIjUW6Z/65S1E/Zz+RA4IG2I7k+wzIinv9lrOD//WHtbw6tTKeq2vB/y9Fb/HNsTZ7cAuFg==",
  "APE-83RF-YZF2-B8TF": "NVtD9mK67Hy2yAISnH52Cfv5z2iGfaur0n+AOcHJ3NGdL5Sa8LIjx4cIbc5JUllluHt+MIow8TFae6TG1XBMOn5WQ7M52zNk2UYwKttF+wYnc63OOzHJ0EjfrYRpHRivS66QwYdErnDBCnWfYFS6I0wyWZoudjrPjmSAhY2T3o+7uN2rZDg5+312hFLI/34zXgyKaEYVK1LYH2PvoQuQqymKqa8u/xUnFo11Zltfvx27rHtB85T/oWHqllA6Lm1wtXp6a2zEVyEcwGTRPVjW5zVdqnjU+1aTjSEAC1Xvoawu3Ap3N4D3jhwA3Yh900qdEzVJKhvuWyb1+7WQlbXS5g==",
  "APE-ERWB-C386-6K9R": "KWJV4+w4HpjrOt2Yn30eScfkryatdDBIxNTDYO8L7Ex/zHreY78M6WtqZ2JiihC2Ni0JxAp1cWdfYgmo3ao2xYEH1H1zxJVirDcvRPSyigxH19M8s7Ai14lQ3/7W/H3M2kVzIkGzOezOURiw5Ay3xIzMsRlh8al+S9ioVVHPD0wOtn81yrB96/SWizijBwaILLgV6I6t3yYLBysVtxe8UhVIQ8vbX5M3ybTFwgfjHv/BO3oa/ChfJmWGFZcvOnwU4qCioqN93EzTtTiv8agwL+0UwJG0XId5b2cgNV7DUEvImdWb57gqap51wv9oHKfAqucbBqwQ6WJ15crA4T/2CA==",
  "APE-P87V-B9QD-W4BA": "bnNOy08f9oYaiPXbJBwcC72oKpx6JZAoqlshfVVssnWxDphBRbNjFZ481Z4Na5FrXeOI1IyLKRz4QS6MscDq4H/wtkvnkO31I/cBg4QQLjPbobmk7FiNaHekooTXwrZKOPoZuexan5hV3pO2nC+QBlq36ZaG4vabufOxRA11BhaoKmt5CPPUwY/bmY0P8x4ymzgU6kSen0F+ps2SkS5VjhJdu3K4dZv9j+3UquN9J5JM8bVkbXKGjp8zxmppadSflM8TLy8GyYYT4JEE7t9BMd9pfTuTRieZZCVAub5q5tPSZApNAjPtpX5FlrBLsXzKoTZP4yQV2m3BWMetfdrk0w==",
  "APE-7XAJ-A5Q6-PYS3": "bIiktFMSCKBfhIWE8/D41w8lbkgBlPhl5LR2xtLG95P5k9+ilIwYGalNcU+Rl7A8QCepL7Uh6usbJnVC8kEzjvEV7zBeKUiNysDa8rBL5Nm4yyv4EUTvKuEB1LputXX+icBiqhgUKhUSONmRpNul7yEDUWlUJw37VbPF9BDyz7oHnyxPcTI9H+0k7LqVWpJ1ZPyUgfo6GZeFi7RtUNkv1HaS28GSjFTZfG+s2LfdLHyfPXQFPOGHtwOyafjJc70ZZlWaf9sa3G6CFj18MzZ8HDknKyq6iVi6rIA6KlfDWcr9QaWUg38fpfJEO+5DPpv5lXfDDdEAexunjzAaI9CPJg==",
  "APE-D8TN-XCZK-XGNT": "mrscY7EiaienyiUMRPEYdV262xRibU0CzUjdgKUISvIzCznbnOxbcBfERckTMmS910mc/asY4NsBkFIbAuHBkyt2p387am76X3cH9rIn3s3zDQCR93T28bIKsYCQeIWiPpZjKxR7BjYUEE3KqNnSEVEClzgK6GIkTJ1r/I/5qYZsg/cDdLwZQjx2k1cXvF3Cu7uwHzCm5reg7tQiS/q0LFwPV7EhhiD8MM/fJN7SKYvDIJUMkzhEp56uhfKejQcIgLtuManosI86fyC0BTOA5u7kNpGfhVSrfL/SRPz3m+p+OK4F5EfijjApHxRiA9yQm58U3fg3dy3B8FZo7OkzpQ==",
  "APE-T93C-2CCN-6CKM": "GTZA0F5U5YqEJhP5Urd2dBd29+6IBQfHjmB3m7w8F1/y9AOlfrF5IZ1e3Uvs/wO7T0yLB0xbNmgHf0UX+8lWl1sen5hPloUTVCutt+MmNOYA3rLDDusVDPiamW0GqTTIHt/y12TXy6bd0xxgHISMHs5iAYR7ULx5FxVhBObIGEQPZ4INdVb+aG1NzOit6EWW+1O3khZEb6Ks+jr5sTlByTbPhjJ5BCzmzznsHSYSbqP9wFrzOQVDp7ijx6SGW32r+X3Pq9tIBrNSmxgBdLEtRfbbT7RpHhru/GRPWck0QqaznhQ6eBC5vegUJL+Vi3E11XvDnwbtUS/A2tD7mYFvHA==",
  "APE-ZFFL-8W63-5P7V": "mn5jQMcwJaWrm5vmRZ8jqiTNVD70KUbZAvLJn9o47pGUHiGupV/lk76NdPvcNOycf4D30lm5MrTLHa+XWHeLNagUIqcal1dFsH11AVqhTrSpYtvq5cBbiBx4u2a8u6d7YTvw7JAPFbKryDIr2hdc7kR6byPOgu+W/EH4ho/gDL/tGkVLOdVD+u4kHeaqELSrYlXl8lhCFC3yj8mCX0zGemhLOeWRwTnYc3UPzxA532RMSd3/6sO/vCFSyqNnJOliIxH5V4Kb92emF+KP9wyVn/Q2naLaLITvL2g5ig7t9rIUcQkVYctxxtelX+qT4/SB+mXJDS0M0dWjIBgPWj6/JQ==",
  "APE-98NQ-AUL7-8LW7": "eW+hRqwwbuwT1/QkqFeMWcS+pVR1rIJi/L8QKeI1r7yhrAYivr9LFuf2ZLqH4c4SHvSv/Nt3YXykmnMKkwK7VCqkcNwDnIHNXf1fNHFvtuFWsYCH1wSHmUL7omsBl8WOV20TAGfa8ng7N+Mg8NMhr0ap+NW25M7Y8YbFIHE+eMsQLvHttV5DaVOhKzaA8s5eIuSoSDfty7MnIp1ItvIFF6BLjAsMbz9td4KqWzt75bxPqudLfASTvC4/9IjTUToh9bznGlX4DINENX3Z3VZHE0JYfsyPlBEAH3oyQeKzz7J63uu+ckxOLD8c3xcnStPnYnc05RFRW/CIxxKin5j3Ow==",
  "APE-7PTD-JRTJ-DJRD": "SLP4zUVu0S32DvA7JqYK0pYsGiwV8zCNaC9tg4gJFeRmChULyBQSwN42hvvNxvpTzKcSIhRUVxahUdZS62Vh157V0JdFLf4g+vaGGiV9ke+eV1C3aiW+Vmz9xNNo9NqmfYq2DPAuNEuLY9dsA/+WncTSA2IbKHK6Af5tPxYT254JY0JHaU/sTzD2zbqcBy42/T5/XOOvbY98MyCnvjnjT8OSHJMe+X31YFkSWmrN5hgQkYnoIGqz0DOxRH12f7cpmQI7nqBm96MDxWszVZQzCijGOQvXiCWLE4QKiiMdK9uTZxq2Y+I4IRc7aWa3unKTPSuXqOypU+Mbc8XAaotCZg==",
  "APE-A967-M66W-5LMV": "RmScCIBqyZUWraluDnd+ihvsQDoZqlM0HRGVgKg+TIVICjmx+PutE96mLtl8U4OkLNvsZyeiPEP3jbu68wocRkJLtS15G2KRMkrKaT3rllIKF4aVVS2slgUkHciPC43PIKNXUXy/uyE+2behkthVsYZrvpcxsoHA9wSClO1NZVIHyhwnfD2bij4MM5LRJNegGD0T+ZPIAqLyhmW9VBFAjiX8HEXN7hUERO0ZKytFiybcPNtgsaAPeVRi6xl0Qp70kf9sQtmO/0VNJmqqw65gwCNrp6zsxwsY6/mHFhcKJyLiR1YdJC7vaGN+YnsQ3m493oq7FcVWvuJB6tbn0ENlrQ==",
  "APE-7MA5-FLLJ-G6U7": "kKbzpdFMJxKhrhdWMmtV9ov31qSY4LwKI70W/fAuecXUSG8/8kWrXPhB0RcWxGMW6/nH2lqwwrGjVRzqH5sPIhaS9Da29Td4i6Vda/SadwWRS6JIGuykE3Hym9umSWX5p/tCHcZe/gcxO12IjghOFTfSVEwgPChVJDW5DeAqcFPuWS8ztI+JwU8qJ51Q2FwlNFUrehDmdv4qVZPkQRPcHHPjHv5MJyKxOVYE92R7IlMyKo457E2mpL14EqVmnQv/3/LfEjAYu7rHYb3e6enoM/acEVsEaW2dPz9S6NPfxE1N6o4vz7L4zjk5Re0qym+Tw1mMq6dd+aSNU7LkANZMkA==",
  "APE-3HBR-XMJ6-XR3M": "QRrU4izYREy3V7isGjJ9rVWd4ynzWWLsT28IFlW0vftQPAokQif3MF2IQVwjpEoXiwg5ZTy/ESV+1nyOUWppLJuJO+BCcHxwRXj624O0bDuItUcI0To6C9bE44fXHNM6Ii6CMb7MeM97NC7j3kNPBvMahRdeDASf5SWSqVnL7+nj0C7X6VdrrTtXJVSSAvaghHW1pwCU4C0zKiO7+tD8H2oqW9/FzBHAZnPzhAwDa4jePG02tMwU0hsjEipTG+dD6Wg8OBAsvUUFBXINlx+8eFpycsRl5C86XIVUsZr99WqJMq4+WSL3/HGMkA1l3i9oErKK5oTO8eDItOmU3ivStA==",
  "APE-XP2L-K37D-R8V4": "P9DWl1UkLHIV2jxCGJ05DODlxywzPhojtx0j5RhYLvnks9bii4nDfl1rOFXnkJuItsylAKthHdUV/b2EncWGB+MGSe426im7CVDsY87oVTvGE3xcJDjB8VtkscLUpK+Sua2T9Vn4PvQ/Mgg4ymFwO7oWYtBFg/1Oyw7M/MUtgqNCrBLngALD0GoxfAAKoLfOXsl2Smm7GzpUsl34dFw5sJZ91qHFCVrpPbRSH4EgQpDjzymRbXsNz3HO20h4HRGEdgPflLCyV1gU8/4BQSbVvcQYbW4jYkpYwc3tRnyKHvPeRvjvzamIxjGupLRoesvcM8RWqrSh99lJG6lE6qT+Sg==",
  "APE-DHMB-3VQJ-E2F7": "fnsc3PV7LmHvlwXOAhu8YEIMXA7abwiT9DvepiE6B25uN8FTdR4hrkJkVLo4Phnqjc31duB1yZr/bxP9gKlIn9EGVcxHKFxaaozUrujKuuhMnY1t3O2xWK7c55gG71mAiuHMU3NbbU2x4sVDkk6yXTcibKWx2IqTBinoF8l7R99TVXJNJfgav0iaMfTvxeRmf+VrD1ubzYctZEge2kBIvolqs9qs7DPafwrc85g7h7KNW3mQHuxbkId5wbF9hRjAzg76ODUPBZEeVXZBA+kyGDRcTegXsVAVF42sP4FjFSJS2xpRHOdvVE53NtlBiexUaapOXR/gKS1TGF7vRU4I5Q==",
  "APE-66NX-PTUA-TXV8": "G5DUsX5qtkmKYYGvIISJWhIdNhZhl2sk50avQnA4TWjfuIMeC6flJHZuvT+XwFuHiFMAq5qY/OwVkcuqRx5ojDOfnSKjCz5btg0SSn/FYF5Nj5grVo7zYr+NV0mS95ziSt+PkvC18ZV4Qx3dlAU/dE0e4YHZN2aLUd3ITNulB6wssIPQwiSEwFT7Owia6Q6Z0rk6UOOUdtUt8UC5rBj0VXZ4WHocVVStQIEiwFqGbcX/BD//vrSESrH8cRoS2Ayd+dnZcmCCQMyuQ5BD5hSXQ1i17MRu0me/qbsg7Mj8b07HrWKJOeuy8illsCAqqkluxR2klpUBe0sG/odhg5rw+A==",
  "APE-U8RW-M429-XKHN": "XzUxZIKuwPDYd6aSX0Skf5E1GFtEzuxEfMfYGt7BDzc4dol1gyVZxQwU6RvTkb00LsISy7BVuh4z3pO2jVHZ6vnksWfwwj7oIOXAf4sViYkatL+BUIcQOjXLz1TQibzyaKf5B6GTnWXs2pFLieJvkY89i7WTQLXNOWS8MloiWv3REqPEqQqo8Zy88jN1RvvDu3SQXvML29rAK6HGKPda9OTeue8Hr6gqiY4loIgnEfzTlDdWHC/Rfs55jjICVJI4NdyrF10MgStOIENmKmwnwqxGrDv+om480AfS/mhonxILibziL9oKyu6VM8ESVk9WwcPx5rbcPGYnS9rFumsKiA==",
  "APE-SAJ2-WJV2-YYJE": "C4gQ4Sv1AgARODqNW6xzdGCLKe0+Fq8EOVZrK5AEKhCsc/QmsddqVcJ1xJW138eYNt85dCGCf9+QQqCr3uXk/IgcJJtvJAnXibIulc+i/1apRWD8M0/cAf4T8VGGFdMwEfBLawsNv4p9mAL8j0ydMuTgI7YJhO9b+JW7Mq2GKF0K0UZgpE1t+tKD8ECTQoRyfB0ScXwrkbta06xm9o0x9LzzCF4b55HcsT89MG57cklgir4zsH6nWULgA8RkU27lvNie/QoA1ot89Eoy+pg+pmj6lk6txxFU+caZz7JxN690fD2RXgf1WozPVdsmYf6S5PwZattqopANYK9t0PBMzA==",
  "APE-Z8X9-A2HN-HDHC": "K9QBaMW6X/hgtoS1eh1SdSQ8r5/g2x7z6R+0kypbupzWiejuXnqHGzJNQJmwUdjTnPORr/8fXSpo/Nc/VecNoR/G/Sv+83j4IrHwP1l2DOtlkRfZoq675vppmWOoICthwHB4qyTmH+21puElA46UBu4QwvFWmZ8ic2J7WtMpqWCNKeFn02fHoxTzArczb/IvQ3NbcuRU3UThG9Z/iGXKVfX7Kgj20FGMigWaUo4UMa+qHMsNxApvZftyTQ34XKT7fLFBeJ4qtxFgwxLHXhanPOu+gQozdy84S4C10jy5djjGlgwyVxN+VTvIHkap93t16o6FODnN0bNuZOsYVt2rSQ==",
  "APE-6YXL-NHNL-WBU8": "MILTH93Y/lScY52Gafh1dCp1+H1FRJMbzLS3ojPj2+R20QW0G//jxae0sHCzI9UXgiSJH2VmvwlUbhDymfvD0MMT9GEqOk7Y+1qB6LZKKfdES/sKEAV7KrfYGWPoAD2tgsG7NDJ+wfhziYYdTIrz5FzZlgcAZLur+nuLCWp4zxa+CA1NkmVjR4MEzKRyO/SqAxmaqL5GbZbFH0+Cb5kaYLEMIuvW1XFxbdBoi8pBWq1x/AqpI0GNROGQno6CtmE2XkbZkYSGNkxBQAgS0RPJL2yCANuaPmeGEgwWKTzz0Jhc0dxTRbm1evIfluYqvN5JWdCucPN2M4jRcZocOnsw5g==",
  "APE-XW5Q-8SJB-7EYC": "kB1a8KhT5RcZm5FZEXLLiBc+wemn15SiHeYJh9d6RKU+JjgLI+sZWrONq+sX3SPmRPtmVWE6CxbRQH7i/MK1XGM8EuZ54wFa2LspFfxWBk1d3NV+remf3n7jx4qvRfi1Kzpe8hpmtfN/dhxGISZQP+YiLFSpEvH0XoNDxezSNCopVILe4D3ZQUbj3XC2285iLH1eIEPPiGuIDJQi4SY+A+GelgvKoddCXt+yA29ZSfk056zI+QPh3hda4ycnL9cBj5oinHixOfj3gbd+l4CRr5BcqzgdLEPLUJYbN8ugDo7IF32ClKTcTv9zgzRnzIUL+YvXPWMJbFz/+q4j6DFTsg==",
  "APE-94RH-DE9N-LS4H": "GtzvY7i2lPP5gWQha0ChCsBkxxy3xVLk3KBTbF+X8/kKlhb55Olk6B7jsyjxg7cXMiTTJUT2jg+amIfP4KOUTG+YLjV/EIEMr+lp1avRZYMGSsDcYiPiU96EszCmYI3o9Me4t/4VMLsutUkklOhYvnzQBGbee5qXk/9egyiKEf7Xm1KMzUBaMOUAUs0XCAhkfflS8/v4B3lvJCrYGR6FJ0iwAGMmeBRdmwhmwq0OrxgffwdDl3+dne/5yqifSZHgO07QyBVA/rz5ZaDRlJXWtsLPs8TXdYrRFJRGxTYbDjYSJ/Ak008C2241lYlN6PFNo0JUGJM6ZgGyXZ06V2LDDA==",
  "APE-8S8Z-XVA5-XCK2": "ejaArT23uXfhVi2/fmZmXFTKLDaY5+mbg3QhfjO4qUnvLscoJ05tCPmqmHTF3uvqDG9xWTpImETTNOSW/IqVH+DN1tdd2d9CO7yEpbAcF/x1UmZ9WfBs2KPlsEdhED31I8PIOAUveKTBVCU4X4FsHDfsQR5marJXYDWn8J3FztwTz077NpO5BlB/SIwEMJKwS1c/fYK1sltg9KvBqBbFBhsvXpAN0GPcZAZDLDcdxFrVUo+bYqMuwUAdSVPTE8TTqIN2EyivsUqBuKfQfWvxzE5IP/mNzamkDmE0uBtniWvksjq/7iLFpeFb+XaYLq8NFDN6LYbghWXEVY+3T/QoFA==",
  "APE-QRDL-XE5F-SDPX": "XcIjKrW4ZAsEc+CEpBiBDkfzXH8AA2L8AKVbH9hISpI8XogcA4/5pANbN4NbLTMeIq1ysWHTDOi/BDfvlN2ILHFlCfQf+rkCXDMaKYsBByUJW2q8d0uXJ19RpPQO727uKfDViY66ptE+nLx+P30aR/jGTuj3OS1GwWKPG2BXMGOQqq57GrfzUdPvNvv7pVKPGuQWjokUTyrECgp92Vex/3nRa+MeDXq56bEb8ImYTEJX74ttdDT5MwEO6gvJFh0ukG4RLxHoyb1BhJvc1RJVaeGkZg/GSLlb9I8UlDY0Oyz3LFPYEVQKUJ9HwBkymMQ/SGmyxnfO8ye3keTsypig0g==",
  "APE-CK77-HK5Q-NWZM": "J7qYAFDgwOBtgjS2Z3IzUIdUbHLjSmLjDtwrYmaFU8pXEj/Ih7AJjzCP1w1pmbtzUzTmB94b+sKagExWyZR+NWiYxmJ8Leg3paozUS3/9r9p3LbtKrh72BQdIjZHLQm0vO0EMUVsk6FBmcCHtEGMRr8JNvVXwNkl16/x6UVtNi0/bRpqysv9WiqQ1UqfftzyCKAhrpcQSoOXi5BgGziWd5ymUUTYrhOTodjS4ZBlZNfMS8AvCkDqr/uSkJk6Qg2Ocwp0UcR3qJT5j9YN90zWks7f42Mkd7YyK+QJlHp3roo0i2MkfA3Q1ntx2boFS1vlCYS98nGzsUUkzNsFF7UYQw==",
  "APE-KCFQ-ERCM-LJNB": "QstDNwhHpJL+/SSmGXneDKgTjISdFjKRRVsrQ7nxlpGgceefvxksC9zweazCNdQacUQ2N6+BhTdYxGOjKdxH8gFUurS65U1rPkXwkp2eLGgUylXo2VDh+GJ4hkcw9D7gAAzoWkjpbr0LYGYINRJxL9Ow7Vfh9EjL9M6ZLs6zcErx1v2MTO8ldg5kgVGRdowM9yJDhwdJbZZ520VI5cCno01dFY0lwasImYbx0Z0Z10UFMdVyFAAqOyRkZ9OxgshSCqES094GT94L/KFsaFrbhG/Hz4lf+Z2+AmH9rXY+a5e2eAYJCnWOISrLYyinVzrjhypIP68ONrx/CC0V4JZqDQ==",
  "APE-K3FK-TXDX-AGH7": "fh+SAuOp3ek7MjlA2pmlQyLYKQHhP1BOniFUGJ/7oAj73N35KleAU0TnZARZBbnPjxYvZ0WNr8LWHdvVaKtaFcGtqYCdIlLh2wrxJxdBtGK+hUUaTdSMjHWEs+cAarhJmzyVE+/hfoOu4W7bsQ+YAzVaYmAX4OsglGzMhxwPC52BrvM3Sq2o2DHtgeMH6xt2kn3VGcX9OFfaoEf7BCKJ/Tzm09YJ6K9FQZBbvc7zjIb4TYre4qL/wWm1vZd/xqifA+6qkMwWAXFu4bs5wK8L1YT3PflyNJ6txmraiNZoKz0oN9EUMkJZHiTbRHQeydT19p6yL3ws4KWHQ8fjN6xzRQ==",
  "APE-823R-DFKE-VD95": "UzsQYEylZGel2eblHcmcxIelYTrbb1bZ8CBeLuigfcpFLNhnq2QqaFL8TaoHElTJoO4jXhYi9fVasZJvkqZYEIIBO/EcYgHgw4lX/agRlzRgrh6VIaRDSAuV04beAUD2t8zbZbniDXURaFPr4UdXLhY0jCxtntznC0MIFCuYvb7nDp/XZexNfdejegBLCyC2QjIqzNslNnzojnPvz/oK9cNUYQDJ3Vo2j+syC+EW1OZ7YbBnQdSX92DGrMaOWPbAJTU6VvQE9UCT4S3JWj+B8qzIE0Wk/Y8N7bocH0s/keVnhbS4kwnZQfFa3tVrgh0cXIEGVJnOBJWwzr+1utD74Q==",
  "APE-DW9T-TLZ5-RF7A": "bBdSj/aOUqZW1ms6P2teea/bev/voTxcHF4TEHqPt8zU7KDuyUx3gW7tq/TWy7UfcecWU87OjyMnDMpSzlMyjebpULkCVtaEuIIKqgTfeJlCQ9r+fNsgqaxquRgsuQ1QZ0fTMviIEg4q+4wDvypJ9a3YUBmN7BacPuPYQxcofXf7p8x2TxELZCpPRUQSDKrrc+A/5CHeRKn7QFMZqL8BVS76hvTDBNP0qaObuIaEWRspEN7JxZRt9OdMyWv6LyzlnRNsh+1m8mHr1OI6hpuDKpAj1ZHjhrQcIajDaVlLm1VTAclJ4R7L+/l1TU97UZr40HzkLbtPMBTXAaVdp1nqvA==",
  "APE-4RCJ-8LSD-8CL9": "NaQI/YH8i674QI5nVxnn0E3C97K76m7oZWoODznm4ndGFn0/BJej7cojp6+80N9OjYk1JE7Qs3GFrCSqXDXvd1zjo9oOmCawlER6iZp1xGS5XiM1YwLUysVNvCUnld87afnlqzXMZNf7dHhcdSjsrJ2ETl+mAYiwLws+0BbOIn66TDvBe7OYHmdHZfPfRDAi1Yn+XfgSaiaeGA9VAIxfSbWx9zG3Cf7aH7bS6sWa/x6TrMVKGxgKT1yKEY5u4keL3kZKrBYlXeMugvTq0AsPe5w2pVLG9tPwfaGHRWZ8VQg1t0I4LnLYAS7Jz7qf/w8Cuo7MpTPFOTaxaawhIojlIw==",
  "APE-TSLZ-ERD5-8X58": "bLhrjLgSwyp1FV5xPMrWvgy0eipmEf3xBJMdxNsfWFlHuwexztYiltC+8gGC2abPy1B+f7dQIMs0ems9y0e+qDGNZ5EVyMbQGJIXX86w/tx+bII2hIwcpvXxMiuTrRMpdoheH6hy7hjqlJq4xaYjMx1sQw3/rhhm9qut1zuDwMhnyFMD/X2NnvQqTEhQPxjrtQMP7AWJ10QO7afuCc6cCneRKmn4cWtvg7cwpFpY3250fcI8kny7MDN4TXjLysU2cBYevZiEOUBt0nUX5B1oIXuII/Z5ofvBhQkkMzl4PMHYGi7V9v8TAhEiAZD5WB4VHLwdlx5UK+DyYpFSyO0Y1g==",
  "APE-LYNR-Z2T3-87HF": "lQcOyus8KRq7whVl7NjxqJGplb2qx6WMsehw1ZH4NgvAG1jnEm6By8fKM7H3BVAN4teA1oR6d/8j5y2Un2PcjUU/TZJZQrYywwcualQogHF/xGx2X4WdoLqrTg5MIiDR3cs2jFEHFbDsnrGQFNGOag81tL8ZSK+ROLPQ1LF64E4wL2j1mFK2kXEei9miM3Wub//qrmLdRNJKI1LiZf7YdIce/hid9439TlFbESqVl/OsXpIesdPFqabUhqcvLFjmBUcLifoc8G1w9Vb66kG33Jsw7rP3jn0r6SR0A8u68mRyh4Ru6BPx61EFuNSV+E/W7UYKy2JkV3FbWuYSiHI+1w==",
  "APE-WW2H-LSP8-VNZR": "aFHWa9sXdd5Nxqn2SCj/9ZjzRsTZNQ8+/Rv1edNv2WGGLeAS7GJUXKAvSNs8Su3AVY2QvhqGNLG8Qp5U10pN2EqUsHzGSdM5JGv/cE0FyccX/cN7No61iGn6A4mCF0wQk4xwjjTGFgnFXMQjQ/BJGJRPPZ0bE07bb+Hq8AFeyrUZI66EtukzZNvmjHR6q8mMg9Vfr5F3NJhPL1FwSZ0OzJi5+DkPSzJPxs2gAhdT6hzUlN8wsRAxoAkqjeCjUCS1kDhpodV+03v/sRE5sOTwzNb8HPNi9W7lFcsOqz2OVz1/x0KlecGmvjgIVu+uQaYL+D37Wb5gNueAjaZKlmr5sw==",
  "APE-6R7F-4HB2-NMGZ": "ZC7OwBih2t0+2w3XarH64LQ7NSBxlK/uZBDl0gpxbtXtRcwsF9ogqM/44veyfFvppG8cWB/7yzEUnwZHfQVgexc1IGpt7f9qyCh11MKOmx8IFme38FbpVum8W9XQ/xo2OSwrUlsiMEsczyxug1g/EQdpQUFJI8wwC2tGsC9qqn0Za21G3dMr726+GsPoMhKhQ1XsOoz7cn3ewzatH9g7HeejQGRcl3/W3Eaxk4tFw0r0hyJEfFwyZJeSqX/YvAiLbVhxlRNXk2gAey2gS2ah7BQEBwnvG9SWAQHzUnmQs2wHLFpV1ZhiT4iaVouqUtQxYMYSyF/lZukRmOIMCUokog==",
  "APE-RXHB-23CC-HS6J": "QdE2+kKuPHlnOkxJ0LQ0M9l6z+EnOGDFyyeBASIrrmGugPgrwz6xCUCcVOfkN8Az+8hjhLG/yxzBVEB/HKYTsgJ3c3oe4H6hImCliOhOMk29bIjJ1TF2De6WrY5oscX5ny2NMFttdOzxlxCWtY3JVn0qAksLENGtPXGdYnLoJ/L2gwrmFmRlfI6HDcU/R+tfIDEKhtO6dmJdGvYcmGNtzcB/3jkCnmn3fI4Pli51Fdh/ZbzVSQI31kXX+Z1BBidFhhwWIABNSlJTXYmPenTckOR+6tj+nMtViajxtlwdRBKr8RXz6C1oOj2Bl4wSY+f8veogydGXSDm5MyQlabzTEA==",
  "APE-EMUR-A2TG-NGRD": "McblpkUOaXlVBLgPjL75OnKdnM331zQvI4PpEaayWLCLM85NiFTHdC1YIDqa5BP3A+PBqcx8+zxMtkqjXA9Ag8QwdpiKYqhx3mblEY1z9PXFT9/jtLkxrYhydzJxIxVjwqhIeaV1WXrY/ElsOqsxaZhMXz8CgJnO8WSScQIjSqhHrqOmpDEWDrwwdk26VhwO3pkuKSM5dPZl5RTDqZEcmIwpaBNaKVtvH5XejR/ODKqHI6bn1X5vyTK2M2Jr0BeUh75cUsGM5FMgK5dOC/O9AMh0VOAdettO3bCKxzOWjB2pMlgM34avRxhXKoexInMH9rAsWnhOeuw4R2AETMVKTA==",
  "APE-S8V3-J7TG-M5WE": "bAvMsEhVtS/jEdfWbENshJTiNuO4VL/R0uaIYQD6W46cVPJGCr1i8KEHkT8ByerumI52jf26cw5IbrooTVZRDzyJ49t+gTF8ncRR0hTZvuwaqlj/dbown5f0HNX6XtblNXX8HPDZ2hajZ5EVp84xZxUhx0d+9FTzyr2VIKgAI6yi/ZFjbEnhqNxxZoAdY6ZNr6tlLyVS7VXK50q9yL0Jk9Om5JFJXWWFgvnMHoLtnNCt7H2qIHUHcQzWMxJq9z7oS0WRL0hLXEhmq4JhfsXpF/y3zyr2qIzzWEQlSQwYUqe55lKYc1XAWDRXwyHkAbmJDUDnM+mVfcr6hhj43slhIQ==",
  "APE-3GRY-NK6H-ELE4": "RMQ+evU3eGlrmdG3+6B8uCNK0N3HW4wjDAMen4BvnrCNAULtXHOSU3WoNaFltUWpr7mI0YQeLoY7GWVfP8C0yDIEzlJZwK0pqzcNa2hO0twvtvw1356JbmY3KIicUtAK7Id7K0Yh0SeWamrL809q152f6QwOEJ5V7ajtg59XXGVHzWhMUggdaqdzIM2Hw7Ce0l/dxpW43F495zJyhewAV+7LdrHTwqssWw/ZGl0B740+d3CSaICwSiJuu8gxENA+iDRmf3g9ERA9LcUD8XTxZXM3vyttDQNdzKckMc9mQemHJdK9hmBglxvvzW1TtKVp9YvbY+JI1f+XInm8ymrdkA==",
  "APE-QXVX-S5YG-8A5M": "FF995DRy1zIYsfa7i/YGD4GqO6ibxXvcokhqW7CZG/ckmzBr4W8OyhqT6eGE6VbXhZ3AnQ1+U0YckrVSnWI8IMousAq8CttpO/j/3uKw8f1dDMdRvdAPs2vqptwuyC8u46SGWkvmnLMMEg1gPdXoLcRV6oZWugPuPV9OkBW0j0VCmT36z0+Xg66WCLBNpM8GGMANbd7uFojVU7q9uoqvvjnIF8+vNpwmRvPx1IuGnWtLUkKLBOwfwJBEtRJDC/frZa4mLCNQx7iSq7bvZH+CJ47TNNni2R1sHnPn7sQcP71T7RbAXwsFjFbiNMtemRpfATEVo9Hvl4FiNYjj7Hf5Rg==",
  "APE-THKQ-E8HH-ZKTL": "iVYlYhctbjAxbjiL61zowuKrIVkuvBo9+ZRlsfRrVtXDIXw4gvuQYDnIyJqsJkNcDhTpHG034XT0fPKK6p4hTHc2O6uaaeQGPtsepguMq7DTTLVRFz3nK4NANX6M4wO3oAMKhJujcl9siAvdrW6p47NEm7DDfYOgvWpCl9hTxGUSY4WQB76/jcbg+j/4+8sYNDtucfzwCxoePVJ0uB8y7InSAlqEfa+7anhYbwH1KDrS4aAvE3Ts4yxC/05ovjXRwssinIR+6dEFo9w96qehYPr/4hGjhBZc7tHEaQtY+zc4oKSG0vPLsMl1/3hJGt0faPAipBFvVxIlOHbxbvjctQ==",
  "APE-WBVS-KFNP-XDEM": "YjhoBikAsm00VwDlTIFaP35bUSPjLI6aMYAo70t/UxJW3mDyybrdkbYRsa53GKRo0rcsJ73JAkvqU+HMYhtN3PJsy/LVC9ycRBchzzaj2NdYyeSjpDaa+pSOJ0qzTDIla4R/EjFcJPjjxtYN2L012gQqeVOCyqVJLvE2FUUceqIHx2JkBbPW9ZA42hcpJeOM3iuDP+v3u7sjf+X+00Oet8OJYtS6+ZqVq674jaIy2/s9TlBzBNfKZbJwYzD9kp2JQaj8FMliZRECG3/KrGlPNGOz/mY3PqQiMaNvUwW+ZE3UR5DOcT0O/dzrgB99AxYlSQDZK6aVX3u+4OTp3I2mHA==",
  "APE-66N9-8NZB-BMEK": "jAJYj+L74pTgkhfBwlsHMcvVqBtj7ShMjOyRPjighvZUUujCjO8UkOiIJVouq0Xv6bPNMCHYd0/J2HUgH96IVUdu6g5A1m5wVuHBXk/AUYuR15qZA5rmnMizUEg0zBAWcfW8Ax21gbJKgp0siSXfuorRnEh3MFdTQ/iYZsd7BkEnLQOIN47yEJOtlJWvz5wU0lqF7NRnowaJ0mLCbubMuFHbfsE++lcVpcurjQ2cGwM4X85u0jYAggtyaoH/mb0XP6PAxf/VBSyA/JNfTw7cNf/CtcUtRWwfW2CE1nUG8dPAmPQsMWdxsKkRQq/Y6xgA5ZI0E6crshIEFdJ/vBLobw==",
  "APE-W9KF-MA2P-JHAM": "RDbg7eZYytw1OJM6Dc9KGbnfqY+GnV3OECOX9Q1xWHOqCVVDsh3ZrQciZGVH/0KKIs3M7UTGZDRdeaE/czp12QI1Z3KSQevxIY7HgfHyNtDv1z9GQN6TOCnd7czzsZdfVXC3l2b7xnTsN3DIAWy48xVJeolNtb4iKCI0issaqd5FNhXEFBtWtEMigXbYP4eZdAJlxLGGyFXsdV+scBD9MP+zZGSrHgkRL/QrLudbiXFuBTF4ro6v6KizNvmXjDAblLDRFvQG62L5MC9YDOdobN7VP34ky4y/92W0RWvZ4qqJEkoGQXJPLjauvCzeUWgLftVo9L1/FRzg+j6jjw4WNQ==",
  "APE-UJSS-MJB4-7UN4": "IxnnV/T94DsKck5dhOcEsCcGZU9XSkAl7Swlu5Yha9LHH5CnaHuFWtrIH0O8CjRzETxp3QGcuIeLLJRiB9FbRRtfpqrqcpSx5v/2e5CDtQW7NHtsPxpl8ZNtb3vsDDeebSaPlHsnbD7V3XP5YVr2F+lDqYtNe7Itx3P9A7Y+LRyUtvIywKH3T4CmQzyTfOOgoPB90KOXyPz32aCrI9AxHemOmPTQ++13rYSI1XQHq1xs4/DEWUuHXfj5hKV6y92nhTLdnQuloEC755w9MiSDUhiVsls8zkgATfZpJgMILFB99l581+RfnKLZASvCqlmWQKGSf+obEfRYq/5uVXAvbQ==",
  "APE-UCMV-LPVZ-UGPE": "kKuWVW/qPjBrXAjEiL06r0rnXBZr7EVq6d+cw42x6a60xF9wfdoDjfmGVdCByGuZcWrxGNlqHx1/lUkTXQ7T5WxMcXES8lwukqvBDI2CnYxgc8fMACc2drYJGEhSGjGWW5FORvTg/a+J7utnSjrPw8r6W3Prmui+Tzy0pAFU7Xw2hEG3FmnhJSvrjLMPjAg1XPaWWKQTtY0cKL5GcULrB0glLC91qVLWyQh5EZmU+gcqSX8sADUCzdHosVlHCOrKkHncwvoRX9nxXsbD7tqH/m2rW/KMsAN1TeaRv/DYfadjZmmWnaT/jphhzI36UvypeIIFMVUh2bj/3lo/yRuEbg==",
  "APE-N6GL-8J4D-VAUK": "bgpoNCaD4AR4VDy2HdV8YM3sovLVmZLolD2+mnQHOsmV8ANnAphEnRlclxYTO7RF/0dKnshyarsLRQlDnAywU+GW9gDJNYE1Kdn5jguZYh8g/ogbQcCa7IhHIj3egrjjsWuzGVeFXnzS2bZ+JvavhfLYRpKQAMFUIECJYSCuj1mLgD+xaLEjXl24YFjm/C45A12PbOhsOpxl6mxQIsSlYHVg8IXYHk5WLWR15NYCfyaFRejAPIvGpHJFhL2YhJlbiBI2NUutrrz24N0Zq/IldL5gl2VOMgiWwG/fKIpY5Ba8jW/+lTTYu61yW/Ucp1hKUd+iYH7brJlftU2dduY1+g==",
  "APE-DQFC-ENSW-59PY": "TPjqs/3ZBigZ3AoXeAGv5GLOtYr5ov2qe7zoXsF/qfup2NaTAs9MB1uf9RC1oVa3gODOz5iHyr3c3Bw3kw2D8cGUXhTwcEmhPOE8MBLSresnE2D2P3Laeg0R+LPLdeFwPLi+zV0Xocvkg6/xEyE+pcNaBWob6dhueipLFseiQQ+KV1tHk8L1CuKloij+LzzY024mYBMIT+XcxE6qi8xjqJOT+LzKLwca9+cC7NKTYAM0wlEkA3NakLahdpFJAJctSc7nk+osOwYQnNCIskap1hYZbbq61PB4ngZMJZdYVliE1i30QfkLJO20kccNOs8wpbg0Z1idFCrZk3wPoapPHQ==",
  "APE-K2CE-JFEY-5VR4": "i/FphJDHNx559xS0EHCraYDYL/1R7Ritz855LBp2OTplTJyu5hx2g90BBBmVGYMLykQMSTx+51VN58otsZOWZC03fMlRx1bDCZGXFc+aCHvbIhHYjriABcNBn8ayjfugLusLtVWPiYDK+4fY08n5q9x4kpz7j7TTfPh8nnzCpYNCUNd5c2nqkNopxGXy+HaQnGpYHx1hzyuhq+F5mmU86P85oqyhlh8Lp8h3OVSTmBAyzB/i7AgL9orfXtHd4Jy3vTc0o5Iga7GWR6SP6cK0CdI0mbexy6z17Eu1TvpG+cOlsVQzRA7upW7s9XhFeVIzkIh4cwA/hGpin2N3Aq3+Ew==",
  "APE-FE2Z-4NYS-EY5C": "mZMJuLUc/Z5Q3/xJLvXGzdjhGOI2JmhXDKUySeSiQwdXI3VU6sr2WGwPWP87zDgch69f8VMOHbOCq/4V7B6S4FIJK1bDoiKT1AQNiChqO06xVxvirizNinwQRElsQIgTqDkHu526hBl709msnxpf91NZfA61GWYn+OksFMzHNY+SCgcZ8/ufHIuvQPcn8Lr6Jeq+0kWbNPrw9t9u+ISju0H4+pLN0mQSEuXV+WSIlM/GwJH+f1WRN5OnQgliFwXgfJDYIsmOHlvGVRaDkk6Xhv2FHre78JNT7uObANZaa8p2op3fpCe2QprlLV45kf4wZ4HaorfYq0TapT8oX/MaiA==",
  "APE-RGZJ-D5EK-FGZM": "hG+a+f14SiR4Y43JagQ3RlJbf5GFXYFSinbisue6KUV2XX+jzD2v156kRZr/2rbotcSX9Hqplg23PU8y/2g6+/1+ZCw9EKVx7yAZQ3ZoDeUYIc/HOtW7s4ipOEdzps+8ahwR0TMPKiS3wUo1aJVXGLFk+YAC1ZHxRUlV4gJCkq0vNXj9dOWpRRpsu9gtLVEiJH6xlVq/YH8SlAqeuBNsRqO9RVx/Ob6xdTnFnGCSYUY77QVHldrWH87WZDqb6RRygCRbwsDHzlPQhClTBvRxNAF1wiMFR21QH4taZsnYy0+Pi2RzpTqwyCdcDfstkTsuA+7YWHNxUw81UWqwacKpjg==",
  "APE-F3N2-X43S-F8KT": "ZbREvaLoV38FxJSsOWUhPkHyygK8QSLoEHa9ss0UQTBloq/cqrRcX0khEWQekYcCm+9WahYqnIpKGfZ7mArqIdpNSELDPFWjKcjWq1Yr+A//xvwg2fTQwXUCsBRX1AlG2GnUzxFqV90at3UzTXb8tjISc2LDQv/LuvZHyptetb8630ZZPlBsp4x6kjXb/pF4ep6ZYB0mZDyJl3lKqnxZLe4s4z0Dn2GzofXIQbvZJRjYZzgc1d4oj7lH5ZFXqUQ5FYKWhT9odHlI52WYd9AucQgLFyM/eqF1jq5PFADn5lfdTkWxWVElghqolYt0WTLtJM+Fem71ObMCQEJSWj8Z4A==",
  "APE-77KL-APGF-3UJY": "WhFMK9/Pdxh5qqbNOuTbJnzgsLmbJyvJV2TGaJCGtegNUbWf//676b8BzkJ4Jn5c1bFKG8AAyjq0sIV2bHz46zcZDs/MphZ0h59c4gKz13ecAarVqBFb8I5fwtZN4poV9/m//ZOZEJbfMBIgFhG3Dd3FLwHoPwvNJ0j5b58K4wCIauQCS0zJWrbOnU6w9QzoILGxnqeo2FpJHMciEqqUouR9UE8cEiNLOj0B//Iauz/xUVgTXNCM3oyeNYMUEZowTAE+Dy+p7lCv3W+BBZkEJLZba7zMavxSYyvKqwwSoNPOkxFVhmnnWiFyRSd79x6mNWI3SlzVe/+4NzZ+nC9Eig==",
  "APE-2LMX-T2WN-Z4H3": "SJlTu+uWLhYDfl+Rzrbe4hs25KNzr+CzHXeFKRa/58OnP2uL6tQfhHY4LH/2F2zHjH94dfZvzP1kp6yWrBKX8OoJ2D+DfCLblzVxs8L6MyBWGfwTLUlnmYRsEe/mEL/698ns+GTYKg2STOjKseu+B+WrKYTOimUM7Qr5cMPqF2MLKXWq19E+93EL1FaWLET6mxOK06hj66w7DaeA/+ZjqEH5JrbUrVKnz+opRyTe1+9ToNzvVNlLGRuerE/9roTfOqOOkxms7xzazI8BJ47ZZIFpC9Z3zKMEjmHhsWVScxBrKkqVhnshXLYX781Uz6itceUpNAyudLWSi6Ug+8GA7g==",
  "APE-DN8K-NA8H-JZ8U": "X9OV2h+58FhWHmFHjiRRPFri886MT4TcYPcGwIBsTZST1+Tk9wUIeDd5LgYX6YrOc/klhGl8OhXMqTE/0nS+xe8ME/UaB8ymxhP4sZfTEtv9KhViEA9fGuqyx2c8iKWi0stLrR8lJdfx8Njc2nSNGeosWSFVT+ILcKulfqISAun5pCACA8N0GxVYYRWZBif5n2MIeUStf+RXXXo/Eqt2ArHwQQxNyhJcX1o+5HAFf0sAKywg5uibaco7Gvy4m+MlMyUFKmI2aZxVZ8rS11/afCE+XUhHi639ewUD0zgsZZcMchImKgogo6Er6b6Ve2ShKnpeiQxGSG53WAs2F669Qg==",
  "APE-38VE-W3VT-2L2Y": "Hdj/HIA5cbYsJJ/MSZKQhy1HVyTWlXJb24GxLuBuWTnmSSV3F76M49/GBq0kD2ubMpTzJ6zz8H4t7VYyg9Ev6PsgSlCgAfCpRab/12FBdph1MbxllLSkiN480dQJTa5ZvCDxYeMeukMonis2a4r67qfDZWzTQfIVr7/n+ZG7VLON+IuqpqqQQ2S04NBa0AeOqKqutzz9BwyGQgEY73+tQnUYGsbu5YhRv6EPv8/vPqCkSF09YWTXVuJTbVG1FGJLaogshAEuTfusmSrZ9V51pe5SI3B/TqzaZ/owrnvnmjd4Bri9eodxEHw0J/LhcnQuGtu4SwGI7zqokpG4/JU+1Q==",
  "APE-S8CF-NTYJ-4GXY": "i8xsQlyPjF3o/URTsqQZAUC+Zr0ouPLkF4SuBZ47aMK4cJa0U7mY4j3RrUR8nlJFnF1FlzrN38e63B90vhl7I/gxJ6ir2zcmi+eWoYC2fKByyIIJnL0keLqUQiE/7V6QQLW8NMyMcweVErA/LRp1Nbf9Om+gO3mAnYnwGsxZ5qW0e7OZmtPml8q/SQOK9nbb0yeG2gkSRvYg5OhDEd8wb/ze/VszJU6Uam3vqw5PlZzYoZK/Oh7tHuczku8NkHE6kFuYXFKX90+C2IqNm9yCPiz/4VyTvHZq+MP0T4muFUWqDB0vdd30jEqwK6PaPhxDDNs4QggB2VDNxgi97LBb3w==",
  "APE-PAEM-JGA2-VZ6B": "FLIRnoHMqLFXKVN62avPf0da4Uuas71IgiCoE9ybgRm2G5BTg63sHVB7wTtKdQ0K4hpGaLeaQ4Lad8XmCHk15Wsvbpe3XLZDynmOReH2n2nBepyk2cO/IFDAMOUeFYRkqpDzGkys448+UfSfFedq+lpA2Iu7nc01dsasC6HlVK2C1iBD+0zCGzszf173szc2s9hHCIuSPLd+tQ8EzMSMWIX2rVDSt2vv65Dla9cldPuoOdWB4y9psmltHkgJzAGNpEIhwMwBXp2yfLNpQfyn7yBJQe5HtrAsBjumEbS79zUfwqKYPQ6EG7ox9y+A11OOQY5vZj2Sht9uuzg/nA+seQ==",
  "APE-YQVB-GHEN-VUFX": "Tp5Q/BGnLwQ+zJv3ZkNRD7aJurYYbJIs7SGpTtpNyZBrO5JnqJxnc5gtKb87AWc5sowUiu+0C5M7ai5pPY/Ef7veBXVc47AjvKbsNXqufyd/e5A/fQ2mJj84XKy2gFNbiTfyPCyRWV8AZSQekGkFd1otHHn3Q3Qm4Ia9IlvmzftSrMQWA+sf0oFiyYmsV4qK7bchdBAplKpne6dZrB+06myIlkXoBl+oKw9qJ7epNjiWvw2GQk6cjQ4DjilZsgjmw8E1nIdh7LUaTmIHnkY7QyA2ozBmdgsBPBOSqGMpoo/UuXvVrEKR2rxdbB7l0Gx0pVVSfEoH+qyNL1rgfsem6Q==",
  "APE-9BKG-H5XE-LZYR": "OaV7ivLz4cEW29HKwhLBLAiJgmlsKKgTW9235IP6vidT+Jsd+UJ8+IU71ximkmK3kh0q3Gw+Dvh1SEyPOF8Ti/BQQCqcr/lDvcqmyNjvVoSdaDimpDB0glyO92qvbRhmbtPg6eYc3iyjPG090Vb1ki5xtu2oaR8ikB6HsiAbji8cjjuio0dXVH5hLPrpgywnmZpTK+0E4zcyE9WyppG3PFkBP2GmWe+kwq41UoftiFz6ENPr6Iqe0E6TNbJpCRvymYBMrZQlOSmd4qnZTwY6ppY2L4EfhFEgnrnjN/JIQY0JippZt434HUvIzdFya8JKaw4GDcjaYozIfZJe9+zsow==",
  "APE-8EJX-LX96-4KCW": "Re/Z1nO/vLvojSpGErSK2HZggKcMp3ud3yeBHD4y6mfLaN8Hn/AW7pOiichW0SwZe4uTcmye1AvLBon426+Ir78RD3wYYqA+ecChz9BmSk+wy0vwMIOx4rgyioKo+GVT/+bshzL6dF2fhIg17KH21F5uxcr33mRvkhrFB4zXeRYyib6xWgvIflLXNevUsj9eJ6nRLDj4UH+NSZ5Wshgmw9r/TavFHOuM812+EutpYR3thjUw6LFDyN7lznFvCDcjj4dYGsXtRAX/sJLuJq8MobGVxCjp86cRqHJja0EsqaPArVHh9evxYG6EVwh2JQCs/XAfCI6ciuzMmHQR/+vE5A==",
  "APE-8C59-YV2Z-Y9YK": "i5zmVvVLRGNII4HZC9msivOqRrpezUNi45hepFjIXf8Nl5ICilQ9aQ4rhwQXrEuPIZtHIRTng2NneZYFTe7FUi96yyLqLwoIYi01rGeC7wsIV/hVariH4pRdeLVPAw5dg+LEZorjBaR0wP6sueP4kPfw+60rfhUT8gMsAL2DS/fr496TOWd/hAH8bk/X08xWyyW+Z1QrVyxFgBjlFfsUeftG5P3BYw/X2r4nEBT9+7BUN+1voiyZ8NdeDwoxBefEgT3JE/UwRWZ7WA6kInr4gv4wapd9JpyeqRIjmCdAGLie0IBOTb+wOht2ITgJL2B5G1fmtCuoxz/SPC48vuz+Bw==",
  "APE-3FEC-VKVN-KGTG": "IJkkM+W7EaUDgrC3haGhSYsIg7d7M4+HoiLv39FqhhHpZ2d86JxdiSq71c9s4uHwVhxhMUxrMUKoaCCCqcbo9yvXmPuLvCbJO2nLjNAlPAvy8ykD1m4fGC2BPMIlyxndb3vtJXSQ+L6887Q0d+qtC3fnZEm2AA8fz9rmlzvtAMgA5ZDqZJTVlMSE7OmXTlySk8CI1nEjZCpU1xSxSI2srLm4micXDP9dbcnslnOZ8bMx8ryaiBALi9y3r/Us/LabiJgjfXU0r1dRVSsFgP+1mhTNCCsAB+JK9txRC/KzaIYjYkUcM+AJbWgIsfFY2w8CoDba/Utjiy8fUqUPl9qP5Q==",
  "APE-HPVS-V2TE-T7AB": "D5Bc0y1NaQnS39Rk8VeEXHKWY7v/dmVVm3eNqQWB4hfADvtATTVY+95Cvf8saaTrwnJTbo18XVcDXtnQmEJbFd6qKxT+SOiQEmBY52Lm35LbhCcz49tOYnq8j0Cm9L139zX0ov6yltHMsdI2o5m2/kgkZB+N2AJTP9v4m0F40n7SxVsQS/2bSF9dUUi/YI06QkSDzYG158P3I+kw3MtcnDa/jxrnTk9cPE5mf2JwPl+9rUX2XZoLoeaB6PXzNNr2UZN61C63ZjeGV8oSPwbftiVyyY4ihzhXA47wp16PCyIA+7BvpoVdRDD6C9T/5AQEobN+AGY6GSG41fQXgOllMQ==",
  "APE-VN97-A7FA-2LTZ": "Fio1nOL+3d5tVTbioAmfsHcJ5DICCmfiNZksv1UP0qmCYHON9DVknnaLUYwrl3s/Dp6S9qHClMmR/U/q6hCpbLFquSAuEX05yR7+trOyzGJ1dd+aRki0N5+RaUuzOgogOp+/KTVlLaK2JqlILyIhlZW3z94xvMSOULlVR5jyMd9bAa6aPzIxRowPxdCiPVxpMz2sYHezmTfKAFoRI1M3BEoG90qP9ZGNMM8E2G+PgYloJzBG0hIMunQdheLPT5c0du/YhOCg6fAPFgG8AKvPuFtbfITzXBh4S6aOdoAu7lS+fl1EvCDMCJS3dnHe9J6nLqXe0Lid5SFtwUvUfMiEvw==",
  "APE-3JN5-YGQN-RK3K": "SrSoyX0A8mwNDvh/un/uni+1CLchA32gZSXnRXWkbwBxKDrboqaykk09gElWBKJvT358d6HJyYBuVxSWGe33vQLqV/qr8FLWEmRbn3DC6WSpDTJ4Pj0OxXmJ5gRBZECB9LrAtTW4RUU8g7w1WKNBjUbOYspqAwJX0sZsuA00C/0vc7G0HHtuHrlVR23UjKPwb1cnS18yGzQxMeG38MH0PJ9/8tlSqdBozDa12+WEfryvLEadJZ3sHhzgxMI2IJ4rzzX6ptIB2YChgDFwCLPcQ4cVeVRV86EYtd95mSmf7VDoKqGqsEKA/f4+kAup4HwsgTG/yonx3eaf0tCArhv9wA==",
  "APE-VAHW-KDTS-NKKX": "Fubm7fNWXvFrlE4I4rcZ7s7m+sxCXdgxYmmO023Wi7I+gRlRVV3e5PNW27ruqLflQRphgNOT//LgbDOOcC2bMbmo5ZLHxkTh0O8/aLxVMFM4+3vjBoNKVQhWQfdAWFb3CXK6lbTNoqYbNQTFar+NuB5uhmyya4kQfSkB/aVkugRU1uWM7yZaPg4zPB7jNXcrbUJKP0TIUVPuJIeXAHYxN9KekyihJX6AvmFak3WBOOxaptpQdG9oKij5l8bdPUhSpaqu+a1avqvZXry7G2YaTgt0drJdGg0w+JIwoZ2BGBt8Iga8+URrPWhxZmdwrT/rFWbatQTnrodl3jVU483X7A==",
  "APE-N6CK-MX84-UNGL": "G1QCvCc3ekK2pppGOgHEFKWoyb+W6V7DAIiTQWEbmeVz3bSVl1BEobIWRNMlvAgE22D9X1r5FA9zChCPnyV+TAluP9g5JxUw46aYiB+dkA8SltBsjArZK/b0Mk6737KIY4yKGBP4akawSlTbEQB9XYXqU8UKMFDxgpfaRXGCFHyg8WqUOkVFqE6CDnZbbUN4Ys5SKPjZAylGh+0L/H1r93KIXfbfcEvZ6CfR6BBmxh0fLTjQxxO8ycJ8kWeGQKcdqQ114UzyQ8YT42QBkOBehX6+DqZXyRh1mpRYfir3PmkgYdsYeBmolGPoogqDYmDQFGXi9xvPfan6PU0KFBQLNQ==",
  "APE-V4VC-YT6V-WUUG": "jdQRnpMaSjZrk2k4Pl2I3VHeiTzY/gp800lNlfeSjX+ENgFJsnh2JkvNpWTj6gBWkomoDAdOhtj9NI7f9W7x0re0mthlE36qgt/WtQoVuKg/Ad+1uz3CWejzT+CPIKRoWcVUkMbzMsqaJ4ICxIaJ+dImsu8pB+ULl2RYpBAuiD+EDzvX64PhH+ETfmMIf/PMz+KbxzgNQQXrGv7Jam4lqP4oigGX5AzXKJrNwBed/qKUqN/8JuAC37lfNfUl2gm8dA8W0+IbcAvKWvKhioIffggboSH+FuZE2eVBWzDdJlhKOh/v/nx9waIeLYExKe6LJm7XX2Wi2MpkNfOS/yIc/w==",
  "APE-FJYC-KK7M-J4DX": "S4eB3rrojYe8mmbjp5c+fka1JMwQGVImHqHLc5Rk6Qy928FwIZqMpk4e+MgV3F/6cKGI9agMpc1Vt307C1rL9dNPuuUeRBzMrndZdRr06Tqfg58zAxJr2kc17IItjJbMXnToRXORpw2LsUsgHAYkYmzNcZTWuGORbUBbg1i4tPzHjKV5HGDAyJ8simQPNH+hnoyGdXTjUdSAQHv85EYxm9ELTlZS9JhiabbbXsUdwAGdSXMrU2Ti8LesWjv3B0n6TpHzauYr3BBHo41cBotVhZTc+plozICFvq7y3u4z/KWFT2Earh8X+JjIBUuhIEVtIccjsxyeJQYbfHOV7CDqsA==",
  "APE-NFYJ-G8EW-AL3Z": "Xgt9jMTEb2wAttB6TMU6wIk1p8u7VHUgI5sF8HWwPh+Fs+seYPfgZkDi0/V2RCsTjUIuiI30Wa/b48MI++TlwfO0VPjffcyaIZE6LnvWCogOsBnimXyAaMdxEckXZ+OmPRdDewuuhU4VYRKVGDWAFf13kfeEDf6MhVj8swHjggJ7CeVicoDgdpnbUeCb9Qb4mOknWHvyOFDogXc9RtuGlwdFlr3LNkp75oluK5QPISgTyKiDJkfV/6cLpSilX7KscsXFAbk9d/kGWe+bnlS9IBTKhzaS9XYIS4SbBvlaeQXAR9e+eW5xC97tJdjZta9VHC4QEOfkfnk0c6Aazfv56w==",
  "APE-HVZR-DAD8-BEH5": "KPV/g0wRrwqlajhfXUfGJWgsMtvwpPKBsaP6+xmlmgg8jSk0O3w0OaHAIrikExvJHiUMDY+FcW5UW87JlsOJna1qMrl0OYxGW1Cc8+qvAFN+R+P4Tq5F5fvIBiz1kOqUomUBFMX2vlktu1k4aAgeG5GPYWzxURjywIDGwSp0kwmfHKiNpm2h/yJNP1ma+ADy/dOIRhzqCK5PEMTubkdBcc8v46K/b9MdPFFCz78M3ngJBfEFpErzh8WTVXt2xLwM5WaxAyTbgkCIDKYLw6HmcNu6IsDe54tbujgFie8NLDHpyXY7Woryz0hlJ+ta94MdQWAT8ekjTGWv6TdSPnc42A==",
  "APE-5SZN-Z7YA-XTQ2": "eV42SA0PnTivRe32WlHHg4wzN8Qgntiph8IyHh/2a+uNEi/vcTtDnaL0Zmuzl+0rehbB5hcWONrV+nKb3jUkfDEJFpTUvtZrLbO7cBzzga3d3GMBXhlGRQ4hEzajrqFEta5txm4H5BwTZOGPTK/U5poHTr0j0K1Y8wJ0tQEhhICqkbJho6SF2+beVLx0zNiLepb/1mQLAWSE0DSMkHgj+Q3EgAx7TsbHwHQ8pGQx7JrBmQ96fvJzfMRyV0V+lPhMnRVnyRmzt6X8TprUCho+8N62WCnOorseqdxMrQqK3kYtjYouAMhZrhQ1YP28cdhkt04qObNn2tHyq+hjVKELDw==",
  "APE-5JTD-EY6J-EFRF": "it8HMg7JoZ2JWE1TjtVm8tjxz3sxy3pxT4F1wu3KnxGQq3jCL2GQ0gzF93SobNQMmOJsfJlmTjpldpqlZELz+tg6/KoxTP4+AV21OZxgZJQqRHKbm4lo9Ouz1X9J08EWZvQlj3mrmMV9++XM/b9FY4S9TNARWttlgD8USp1WmRiKjoM5geQ4aLJ7i/HkWfC2v2/XTkd0UekW+RsLfsaCuKeRSeZgXlGHtKK30IialU8ee/cQoZbEkC1Sn3eyKNh4+ASnoAuN9TBMhnP0tZOfMfeLblLz84XAZgQr6d5bkTkP9RhhEsEPYmd/usyCYgFRUR5rQuzWpqe6N8md7wgyHQ==",
  "APE-L9QJ-EFGY-LA4H": "SvC0dx/5oSpteVx/GTjNCXAZXMc2rH2BNRdMoBpW1wb8YIblK2dP89e2mzTc1NLePTqQFgJRW7FyfM8Z8/ZY1QaHwqRFT40AY8974ZybWAZivKTaDWJoJs68LfOHM9KHrDxU7M55MWV/kWarq4m4DttfJ7fIgRyHqNuSRgeYJfXq1Ete2JtkuseJOhY3s6kb9IPx4c+IIlgSBP+xUeeAkx67LnHADs7ib9e/fvcLdNc0Nr8MIcXosqfle5/uzxI0tBQ7p+ySdzmpZrYIKYMyF4xi5m4Md4Fwp5U0GKvZE03PJNXbLGZVFjSs2kNCuRl6LeqDF0FJXnIfNDE3LPYzfQ==",
  "APE-ANYS-933M-MQ9P": "JNSZMjKao6+GaVJhcJOD/LsqzSb0QRVSYQVhzN/rtHbDLEYHrHuaGKSnAJxHWje5OMkj/YJyuAT0ZU1dEc8oARb6haDwWu2U+YNAq0PfuSqjtQFDEVxFCrjHj11/xv18JJPVqdWojXPMnVLJzx3Gg+n741WpGCDgVHMZhvDkqcjGtcOigO2lvUIyx+nHEFAKoK/Rvx0V4Zeo/XtR0JgXuvskipcGx0Ez2X1TK680RlPZEt2cO1LlIGmb7UZOZjc1TbE4W2USA1MB9aUJ+6U/iFf/UZi5OP01nao0LALWTyM1J4WQYgKUgsmRtUvjR1y/kb1RZGVaV8Ayyef308nrxQ==",
  "APE-4L8D-ZJQ5-7RNG": "gTFR6xRsT7rp5qnd1vKvQ6dby39/skfc+ew8HGhR82syPPwWsdsYiSRawr1KmtBd/LdrgmuAZFw5LpHhvz3TowNd0poN0uCVzSiqY9IhlRtBBxA7cz9Q/d+Ooxuf6jK6I1xkGHlFpfzqud3cC+JJT3v2CVQ06XvVfuhbmDEtN0WBTGlbkkMvaa6DMAd8ReKQ6Jd7CQ8yA9tPhiNuUgqiFo5CRU9D640VrmCHsevmMpbUcrC8vcsDHsHYrOWJdTk+9MgG3x5n6rtakl+O2QRWTx55xchBI9ejTpQ+sMoeWwB1zBrhMdj7WCHK6vnNGXDbqAwaDarkDXRf4MgnKBLRXQ==",
  "APE-X7F9-GABF-72ZV": "hH/wx+fmjbX9y+OTGTqBoccLrhZDujQS1UnWwU9He/nZwg8WZ8hRfouWGCnnaNC4H9Sur4WrqXh1SLlV2rpv98++8F003Tm7zi1ipPDurRG0tm7a25rTCm+3vQTLE4vhnuSa2W+ayXeLg7vWCoQei6TfnJ832uEdHqyW+4+kHxuWCKY+LF6Spht63Kz9T7AsfeaVHhUY0wnWouvdQB7fzHT/rdphCcWBsUg5pIhMZZgJXldNFBirGfFRJb2njA332B2L7rsGu7fB6LYzaVal8xKcUqITcWhvqBaK4MKSMuc73qXT/9FDB4VTKbhNq0XpTZzZ3KP2ruVyv2fXknDwKA==",
  "APE-D3QT-AZD7-8LWS": "gDE7LlQSL5HzZHEbhOIHcwyV/Ig1YnSlYFbA1Lr9g2DbNAz2Fr/krla+g8qPs1JoGoqhtoG5he3NLd3y9KmhGX1ExdDdXOaCn5iCJJXZMLRLtStjC3pod2dF86iQxK4HkB4eg/qLKDOqQ4oGb+6/TvQMrw/9bV5KXbC6/BmGzfjTfI2Q+MF4SsWUi6WH9UHiYTvcClkWqML3oZG1axPEfExBQiCMBmf9/skUexnx4ghg/6vbU3fYGSsS5uEOO8R5fXiR+prFh+1ofB09apvdQB3IeJz+13+nzrg/7toSJleoqQLzk/JItkPgJESlj1e5lpq+vD1gugqetd01sOmKdQ==",
  "APE-WFQ8-RUWT-G8KB": "DPGY2bdvbznEhVTkFqWt94/Dpv1t/DMWdGLmMWqlF+MUehZVGpA+JNt3R25r35uBL/WCCDaFFCBAEjWNOx5pZRux/VLjsL/YMdc8wS3nyS9DoOcF/BbjXFKZeM4GW+sUYu8mVotntRif5snpTGgADfHpUagDW41LFeivnDq3iQZW6sH+LbnIt7DAbaFjHjNmWRak1KOUVTzm5D2ICKX9eer/7TtdaahbKpaWKJRdxnkoiWVLMIptbl3ImTmv2LgcEll1jep7WieSgVUyB8vxcQ2QnVgcpR06hk6ZhpnNVHlkQUDki7T0+KjW/517cbQsHYUtGBNchbSoeeZZOr7m0w==",
  "APE-ZUPF-C2C2-UPT3": "Guv/hjSf2XHyb5ch5/QqBW/yDQ2+Mh2idC5Loaonwfs62361P5NIFjF2aM53fW2R37+EBqYHfaRgLAI1/2y0eIu513UW1+FyHm1XnKzS8sqJnIi/JVi42N1+eQ+HhjUlIMbdVikE4Ws2N60ZxtOGnfj9oONZBBVTX7S8f+DPvShWsQg0kBJ4AjxNftpCKapZb+mbTZqBQhQMwm/eUssQ7m02bfJzVrGOpvJLXxCEkmEVLOAVVi3HHiLDZMscv28t3xBxN1uZnpunNUNYSGPP+c7NQM3ZRO9rHQmrmDZopnphKfOhthNXaknfyBbSP6gJbQBMxT9FEvTWjeZunkLCzg==",
  "APE-4DH4-G3EU-25NZ": "KqYDgYp+quJDXvZM3/rR3OupV8tFJuBKvPnLncfZV3BN0ru176ckcOaA0kwW5zHoI//BDPpXlD8o3PYpMcB4K/ZxIEjMXT8HISKCf84i/VCAsmVU2uLSMDyFzTeAhiTNCVQQ/Wo7qX6YirNSLavPe1rimbeDF1KfZ7V4swrXAq824Kjq1SfGl4PsdZNm0irGbgnP/c/m71uctxOJ9iv1Nz4T9xV2Xo4ogl+FDaZwjySYpZ0jvcJmO7BkxD1PC77gUkVanYfZLs0OGO/e6XjjLmk3WVqbARY6xdYFZL4sXMkt70vR3FFzqc+llr71/D1LHc+Ycy/xPrgl4y+thAgyaw==",
  "APE-UBZQ-MSNR-HNGZ": "YVX6esflGLu1rwg2YeHo5UTNdzSM9IJdB2Fe7HYd+K48NaXUXwHs58RXaZFSbr6dqNJlo8xbV2idweEMJXP/lcK+1jz7YaSxrmhB3+/+BQpaWJ+5N2gHTLoVJ1Hu3aO+QxFUid7nUKL62GA4EwJ0Si1VB+wANyqrzb8Kj8J5KhaB6TUkksoocYAHQgjNwTPk3aJ2fYA8KD6htV0gDBCKKm8D9lXN4nxKdd/Qa0gbuaSICRx43gOWE2XMCYRgXDnhkfenhqRej4uouBzFe7qFY6JDqO5BwPRQqJA0SuYRFfIfEo3l2ImcgoZ8mJ+t7G858+v3Qlf1/HdAE8NMdcHU2g==",
  "APE-8XXA-B5F8-HMD4": "JKzHrW4UD2QMrGSiESkQdzJaJIRs71NUOmx7iAQ966zdmlq43LSgneacrvXZQLlq6t7C8UA9SY7vQ9xgGEOZx3/xI45jl4QU4UVYYCih7/M9a3VhwgFoAB/RioYutYzdvWRZJZuiTr0BHsbH4DpoLbx+w4XTr0t6uNi8SnQ3WpRavvGqIJMfkvCuf9bNe2G/MmrlU95mnfUhWp2dhStfjfGJd/jor3gaXNJ1zRQr3HKo827cEJmJdQdu83pPayOIJRew40wTj8+8DJZNQCip6atQNT3emvxa2cb8J3vuJizqX5GqOU8aA5l/GMaY0WY9IGQVMWm4wnJl8QLQJPYamA==",
  "APE-PNS2-YYB6-WZ5T": "f+QFRp3rsZelGKHFgqfpL4z9rnCpu2k2SQIJwOVDKtojXQmc5q1C3wGac5EU2jXKIU38eOGGhZD0awgCdppCOPCRxynCCxBO72fOz5F5WGkmQdm3LU+h/Y139CUXrHpIRxRLg+oZURZ5oks5rP37N366R8+YSxnBAfkynlatQsaJE3rUVvqy4as+tRoawWf0CFqucIAEtUhQ7LQONAT6CmESfABicboannJrq4m2Tr74PxTFIwaNSetk8B7DY6WzvvNIp4ObVvBsBNu20DP2pzb1n3oPfRGYusDRwdYOdfOzvCYsKKTJfcHBOTMvgfkvq/IdLOMgar04bJhFjQif9g==",
  "APE-JK7P-KGHX-CD9R": "MiJWPkGgyNRx/HWNFf4pvDxyQo2dkiu7VR+r1u2/AQARBjtc8cVRUQZl4Tz0+VI+0z6fj3i871WBUWf75lgJgJ8e3pYSL5OEYHJZtpz6f3252QG1DA4/CCgxKKYxe5gD1C61R7qRRZrR4bsytVUOzk99BWk5V0Afae4rjZw5I6Ay5UWo5zzD0azC9oIgyMJm4bMvOpbenh7NWoNk4A+Wt5IV8puVOvzli/0A7VBPkNcbIwjl0ydnxVJOkaCX/S4rOWbvp/Q50o4sQ2LxpNqf5T+UaAmjjW4z59MV4DVCpf1jvWqVF8lA46UAyNWhwphGn7z5d5bkQiIZ0dqQQImvjA==",
  "APE-6KCH-LYFB-L7GX": "MUCJM1JjveNrfhSqdCLN5WK2WJd1NreUFSVYL8zKlf/8NMcoiEl/TIVceWDEmFuazSiGDCWdjfy9qULoha2Lcga92tsm1hyOsM0CC3gVwvn17QdYO9CXl0a/XSuju9pAnnRbi+ia/RblSShLqVxtOA3jf4AE2ojRIoye79NxTYIuolClmx2iHDfzZhp3SoCQppaMj0ymkvTGrQ3Et7DiyN8YcI5ZBc9ix4L9o6TW3rZHBgjhy1eoprxPBU38BDJkmeohzOvfjGdqGownplQ2BYmlCl4eKaAf6H35zKxgFU7MnUm5WIF5qFyDci8JJ6UGSvxGQ1q/shyEiiPZuwVqVQ==",
  "APE-W5HK-NJMT-RJNV": "F0IBhCB8WDcCtlu/ciJ3kSuz0z+mBoh2nWRD0mpCE6VwS383OBF1PJx/N+7E4cL2dXkPXmYKLHjhFo+M0Xl0M7vWc5yVxIPIMF2HlSoEV+IrPtgocmsAevfO2EpWCqxwaUCOi1+DAGd8a6ReQYeAd97A32SzM2c/Hoo3Y2a70ToeN/B6is/A8lSFGZiMc0WxPlhDQwqEQ40+wDJkrsDz7G0FOi4zhOX7YrjxqwR8LmEfnu8cZltxrX6v3hkBn5WkIUCG8woqB9uVZxWPcMVlsZFr/3X0I9l4EZuozOVexhWBC7yQ2tphCXcENj7s2YrjsWHoVW0SAukGs1KMq7gdpg==",
  "APE-AB4B-TU9U-9H9J": "BUQEPmK6o4o2Gr01+A008B7YoSrMYjswi1XEF4OG30nNQOH+sV+e9ogh8SyLD7uYz/sico0z0xzg8DwUgsKdFdDwRk6e5Ytt6lN8iomT+YkY9BqZe4n7wCYdhNt8eCc+oILyFrFiXwZw65ii3AcyQMzahT/UwzTkRCueiu/2vz4XNGfUbRNqy7ToiFQoxuXt70DtpsmzkFtG+2KP/ubocMlLJlRg0sE946iT4vuD2pTs4yFz2I0BkCTtGdAe+80uGNQKaHl7fXW26xvRjZ4FpJs4bxsWcoEhMtOO8e3xXhjE3eubftGd00n35sxTeo29MDQ79Fqhs9XhOwcJkJ0UeA==",
  "APE-XX7A-4K5P-VJQT": "mMhvPghxAtO8e5AV/EPEdFjXxZn7ijFgV67QmPW7AsOYc+yYvhYfEw606phIfwshi/2X/ByCTPJwTVDF6dKGq+rUrWklu1QECB19roZ9LlkoGhzeY2k63nQD/rJXkcLo5/EJJnhKsvYaOh1ZNFhe4yPiDFm/hoDHcaBOzALk67ZYW158N8DTVl8N9uV1veZG8jwCXyEjZMjLWA+RqSe2FmWV/NQpddi6c9hpzN4UoxglJiSeMaHnTP36/4r1G06nFehMvOQJAkLJyiIq7lwj47Vsxc7hyqPvG7ZMe69O0/UVvlxqPUMfddMV42sD48boo/aCE316N6UzUZcEV2M2tw==",
  "APE-QX5R-H62T-MZDU": "FQjjA8YW2Qqv/Uf3y1XEaFMBXJRjD0Vb+ak9SYaR3tDCBHMtY45YaF6T2mhj8mlU2c6uoAbvYnKrxUsfTt2V4b21rq7mHtirE3feF2whzRtXzL/9ZubS9lFXXYZv74oHqlwh/t9zUf8kEH22hLv9T6KkyuIpFl9tLeY1bMEQ4j50QS1kGw3fKmgzT/43ekNsAyrslwHbSSYmOGq2Xo3UyP/bJW1uGk7Kfh9aw6rdRW7e3fa9b1vtuwUafkE2HEi4BYWuGDXeXa3qQCee2puhBqA/EkUlaUib+LxKIp2dbN5Zp5meBO8jkORLd03wHRRJSV6PH8qv4+ipD6vq+RJAAQ==",
  "APE-U4H8-3GUD-SGY9": "IlW4w8dGbymEwchqBExnxp1usZ3+mmkfLPuGqPrFqaFkLCylxlG2asFxDY0wkc0T5XRf9eBRunxJa78mYrrDrro8nWdikv5LOqOeAHZk1i6eKq6LlHtPogplXw0ez2woSlbeJpUCsdeWgyPgStY5H3bzYvC7tm5j5qqloB24p7GDW7iYBELGIlXdGmozVLD3rnHRqlPTSnuymUaloKXIrXHU9/7MNanTdqSRFS0a5XE46cCgY21dPKFlKqnswlRYH0k3AFhalsJr2ymq+IijxQgb4pmKTYKr1BjADVusTrWNawGmdzjQW9CKZ5iSKNVM49xjbn759+AlKH/jmlQO6g==",
  "APE-ZWQK-QBJA-PTGB": "ABdbV0p+lWez2d+76aASV95w8elGN+MaAPuuVe0Zwu+ZJu292GExno5Dv1DrDj3hs9FRdrwo8N9qz30YTcu8/yu64n7CR3W/w5v1qhtgQafTLStd6N9cnXKMtYDGthThtYZXD96ew5zmdtnm9pZFt/0oGOKOwWflYT4OX6SmvjDy7jQO8JkiLAN1wYmo4sm1cxt3a4i1lT0gwU4Lngk8e+D4VrwwvhJum0TXxbdzBlbeb00ptWETNZLCmewmtc8+5OEAY2BS9T2xemjga4OBLhEq2mmqzrLh1o3Ld1npFCQ+FTP1l6s9cC86faRnW0IgDM4Lu8Wb8JlOQvF0txTrQA==",
  "APE-QMUM-X9MG-RT4Q": "Eedgf+RdznXwNm7txX+qWsM1DCvknEicVCK0ALtzHiHjNtyL1Mjab7HJcHpvSTZuiRCJVLiyhRp+G7qqIF8Btpb6jD91U02pDbW+RYyZ+VXo4rdv6Z5Xnp20/RNEMVIM24qvhopoElbqSAxf9XVLBnHrvE0WwN05J7Y7hgDCbaNgIaJtAz6pN/1/490oWhi20f5Brggd0OlynToLY2uer8iOFhFG+1pb7XlzgPlYa1gfFIvX1PPwB9SuLtDFOLZ8V0Ujg7Dt0DtuTXWEUjKMqYlZZSLeLzLi7dVf4gJF9tWJ7qxmkgV5gue1P80vHVXPuTk84ZafRh2URxa4aGqZ9g==",
  "APE-E7U9-7MN5-PA75": "X9sGeCO/0ZWEkGxtk/iDf7dG8uQD1l1QuBGx0iYxjIpYI/ulcx5VrVuliiouRUC8acJePBFA4M+mXYDpKJ/W+PA1eed1oYgnXtaELzQb1MkWf5R+VOtWnjiva4C/9si5i9U8akVVrnJ9acuJBtgUeaAobudAolIDdRTgb36bkfxfrl9qLYS/5aY12aBSbAr60WzZ7m/8/w+in8RH6YaaCgGipB77WIbpmCBlFaMTcatxnQILkxhrZg6Mnw7MrZNDpKjpVIUMgOJ+8uiBy4uhy/RGPt2KWNqZ/iEuAgyE3tRLsYOgf4xOcatzBcfFYDe5aAGbzWIuQ207odrWoWNiWA==",
  "APE-3DZL-Q3ND-8QF5": "kluOnaPMuG68/vYxmHcQ9F9V6yYluWR6x3lVtJ7b4+6QYO+XVoGMeAWpdIOo04C3BnYvZOc9m458ibT/FApbhnEgmi0NXQbIrlGzjTpoemO1bKDjxGFB3LDTZT6FX6zCgvJ52I+qlQB4LJ88uriSSIvuVQ9AU2+bcVnvGHOI9roi3GBz26y+SajwiSY/6vRAmXgXHuAdyNSJ0/Cw9hVxeRJGXigyzyx/bTsQF535wQQfWOLHb4Q2w7egQv9O0Tassk/1VViVvT3sIZc7yxw+oVjC4d3iO328IeVv81YPLVzztKxTKI9OxPSgaLpWaavwekO+0f976qBvXk+enBnvqQ==",
  "APE-B2HN-46DH-N5XW": "FPj3fZvCKXqpfU283WPV/awb7n5AEcyhKmm/YRWba6fg6n9GL4Yurev5ENUZJhnKQGlGf19EA4w12sF9bqSo3z74gCFkLFfi7Z0FxnGqN13ql2IHGUawstA50aHnRF9RadKUXseuunVAMgWeet53WafhI8tV8XYGO+uwnxr9BgbV+xqDVKKLFzlxcCxACbu1tZyfYvWEgbb1dQgCjLygzYGEH36KoVbhdkuEFcRtoFm4Upjma70QP45OLRK0De1NqIku3dQe+lj1dw7gPGSetlxXY8ykDEnJt13iwIabHNz1timnXNgpiBvFm9ZprNPUXA1bAaeQuZCfR6uPxSJO5w==",
  "APE-TK2M-B2FL-Y3SW": "S8oQQ03c2x8jmOdk4o7Pg/m092sDALWqsglSqieYF4nfT83AM8w5vM8Z7vKk9MqvIK3cZwmsI4OBSkHn9V/8t5NIIyteKXva8eNgrkz0sXVQ3EaC7GBf4sSPMx4v4rg1tuB2BKqF+cyVW/TtqxNlNvy72HIL2gJDeXtmd0OM72xSI3hxDXS1c9dBQU7NHcxVkprcI0DjszysYf2P+lYr+3wxEcXRyp2yER9j+hEyJQOY/BAuKQHhe7YhjrflewGQ90/GjtGtyFwsue6nbUEnANAC6Kt4wiZ3Ty0KJW8u0ay8onXM1eubsepaadc5Ne7Ga9IHw4UnOfiqR5/pNXtQmw==",
  "APE-DBYG-B9WJ-TGPS": "iI43cqiXyXebvGUbM7YwHee39TE6VRr0FrTV11fjmf6CT37jsL5kO9Ayn/mNoXGmtaNoSfNxuHGRyOmU4thM6LGiyH03Mf5/a8zZO6NkbRIOwkFE99MK8sdzVN6c7b8W0mw2C0LcQU8JOWiVc3aTLWdLQEfPNFP1PqdNT4d4UpSBL/iwGy0S9WmOVfFuViQxjR0YMu1OwEsSMFf8JBjo6bdpGnykzO+4UcjD0zG1zjaFVI7ou+jncykhoxvkMGjTTCfKhhuhFuRGyMAXG0Bq/TzGD01t/hQyk7tS1zXfHoSqfLqcslWHlRgOX/qU7wfnnx876twYw1zksAAkD2BHKQ==",
  "APE-SKXA-G7NU-MFCR": "iF8yFiOChDM5vWActJ+foW34whhfhrZnPlRbXSm8XnHE9qIllWE44krP5sRBgevxu3Qi+LTxaucjiMC/1O0/Tx1mrXbpRPZRfWEhfyQ6v2/STeyt3ZQN5ZDauVhBCT3p6Fe8UiLOwHt03dqjndxFkpIw9HMDUGccu9LXcJ1DlnOOhdyc2dYTLHkO1DNbavQ3ezxCLFbUNdPkeJ1bw6YmAOnY7AVQfAI69fEGHD4C1F0WftdWpmvj3QzecaNw7/gJbYdGzXIYl1QAyyfaiMnNfonE6ncEXIQ1LSq+IzA4n55uC6oeNRtn+uXXx7CHMClrYKtTp3yzomrq0JGrPtMskQ==",
  "APE-BVVN-4JNY-E3BJ": "ENh/iKlhbd0xvZoKHYQgvkq42HSfcniF+GStxyYCMTl8fJL7pNUrLNALVSPCk9Kj9f9khCADas4xoLM+s0U9+5ZmbddedqDZdURi5R6c3XIKYWgdGix29AUUtSR5pcyPSlAYWuDkTohQQJSF1SpPUflyoQlOivhiCmG4q7Wfif+A97T8tc5MhwK5qTwer7gFNRvF6QzPk6ZmM1s353xWpu4oWtkRky/PDungTAVsYmaI3oFR4irHXLgpJ2z41mh7lg0i5qHi1MfyRG3ekRyD8OMFJriPh5ZnLkOafEVHnpbJsifZwAIj3Lb8GE/eTGmsl9W5fke3zCUHXkcvpiJdOA==",
  "APE-HPPF-S42D-BFQL": "Wk1LgiF0HfgpuzA9noxN8j0g6skbMcRskWy+VaaU+qIvfj2ou9l9GjEs2VnorhiRR2J2S4spJ7RwnU7LM8dC1hVo6fxufl5LRNG6M7V+KSMptdElrVDzHQ1wklchkRqWGVIZqR83LUHTfvIS2cu7lEh/P9OVK8O3Z/acRK/QiFgEyKYm04E3Pe7ZV+tmlaakXfcO/ZQPnE95J9g9DdLpnW2CQhEUb9RTbHpMAMmXx3xjV0ELaLNrxRBzD5vRNznqF9qt9lz1IqnzBKLhtTIlKtTVu0Ph1HD9/qCIN6lqB0Dpj5OyIzUFJ897hF93gqu+c5N5a8RiiS58qtT/0OGehA==",
  "APE-4LJZ-9LRG-WHGG": "KfbjwfvUqCvlwEOLYfUYhhJZSjT4xrwgRnSzB0klTT8GkkM9koXoKZBGAbq3tzMGvefJsCm7vk6yvoLM5TowHKFPKpAUsFBc+bNGickZZRnBltUFNF+2RClf0tZWMnIIrrP8gMc6BqUzqznOoEFNYXNapWQ4BXn/vBoDy0HOi37AbR8R6sjchczijCmZQX+1o9U1qOyux+13ZCfscd9jnWqwLAIWCK0r4euvVy+CvabXGwvPTmTXdunfKBMBxbcK1CRQReLVmZdPxvZioN1fFpBdmDFt9IBEbRVX1H5T+FQOm5lKJPX1CbW9u7ibL11GjaGv9dXXcrF+I3EqtLvUWw==",
  "APE-S7ZW-YQ2T-ZWB5": "aPt85jnVdSLIiKb0cNX1QHDQ9xnnV3yZYIyc0krtoSjMsWW4qzMveeXpTL6tYrVMDqBZKI9c+xs00tJ3Kez2c2c+n52fqyrg8P6JjZx+ptNdoYFZ/RG6esZgualExV9aBsFGrXneUCnxYzZqxBgfgRpRftgpVG3wEQdm3gBhFTQxTnZc5or/JK4IFVoQ62IOdiUD2uDRyiYaIEKbcIu/lH6a7B9/syFUp4Ag33c9orvvD3sDxT8wExKL4/fXM04yGMhl/mfFsdVU9aA+jd8icuwIM1+FKCgzYuZe5aKvWKPUu8m+sXZVqdSMH3geYcUNqf69RnOcWRqjyc3pREXxtQ==",
  "APE-N7SY-K5V5-UCV5": "XWlSr3Iip8eBTGi2wKsO3xBAyKw7NTKdPI5Ylm6xb9M/qR9REcdph+dZHoUp212yDPPmWGsCHxZeJ+7OcUcAaFfOQQjThuUssXBCHvp/BNASr8EiVQazErhJzyzwIgsqqvb809PVs0obPQi/mQvZz2lxp6j2M+T2wi1XSpe1oDdb96nzLcZ+ebyPpS6uVdIB2jEUUOyX3jQg6Lzmh5wKM3DTICLxa3rvMW+cajlrWf2e32lt+a3HXCbuXdHiydsoB0ImTnRB+khz78bwREm5U45oMp6u0NUk2TxFR1aVfT9KgO/sGG6KeTQH4WQwKDA4sVXk6ig3Xrc9miDRKO0DMw==",
  "APE-3N5Y-98V6-GLFD": "I8tE0LW6N45o29VmAWFwZcmcvDA/YMQAaaL/7I9bA+Fw0t6aUbj0wUD2MaCvGNyN6h/FeA6onPQ2npz+T1anGxMyyP2/z4Rpdu4hsjrnSW27/FXzrvydU2kFrw0VQwLq7GwswTmIZi9uWg3WSWqD7G2ShhznD11oPacQTGhmHzujxywpo21Deiw8QHp6NLsSuEePocE1ngIQ/wS+IVqFNdGDCshy7MoYEQerBLOrVafQr5xvBIIzz1tiu0KkW9VdhfyY1Nw0tsl5T7MuCiI9TBCpaX2JbPHe3RIZZ7e6rCUa1ZZb0QlMToCcEyr+cTG9Rv3C/XHg01lEPfABEHZWYA==",
  "APE-BAJE-7HWR-5925": "Q967xUTErrGdUnz2zDaMn6errTB+DfzCccZ8CedLhpG2hYvT0hQtucGbaWYMKML6QoTevDr8/sIc6SF+Jy8uYfFnsctwpv4vaLGb+ujV0EpJhBw/4a434srYeR4r++2W3dMSHOcOZuu7ab0JFejPdtPCyx+qY0su3/S5bWPY8Ecm38nwyx/aCIFEwH23iBgNZSR2At+KrkIVwNaeR/TtJYjyKEpb69c51rtIWQx0Rmlc+R0bIbkOghcpyOs2OssLie1tQD+8HvczxiKaYhXH+cjycmMi+1FW5gIwdAjXyo6UcbE6yrK3Z8d6ZF6Q1hYxxUutSADXwQycRMnvUFvwLg==",
  "APE-ZF6G-KW8Q-TFF9": "SuXx6v516/r7r5n0ctlQKc4nmkSH8YASBtSQghM98s53q8XssVJbHglexhX8sq3DhQNtqDFox7FV+Rq+lWeSIrWvOqzjbYaZwXRFrahzLTu0DN8u37lkKQ4hH5U2We8lwZMVYB46j3KoifwzEaLOmGyfnONuH+59zdOJZIu4z7vIKORmn0hweYhmGUZ8lU8UjCsT0TzxjoJEP9Foh7gfYNnkUMFVFfOPLxmxhg4S0/AojHSvAMYrD0tKA708eHydKjBT6wKWwh7GEllqLbzLLPnBS5EYNdvWbUTENEv0OI8k714aWRQ7WNhyzLY5wnNuLppyNBq/H046yhsBPCsvcA==",
  "APE-CPZM-THZ8-GWKB": "Z8Ub44N9TH4/o597G0QXlaZgly6s5wi2rrQG1zd0jMrkUyyepSor8TiKYVmjMHIIL7nEKbTSo2TzmRT/NUO+pogYw/hfgBdjOk+sUkZgEWcza9UbIyLecxz53z30X32oJ1ptZupmiktJvFYyysvRKg845Ov3hsbuljDQ79NR3dA58s8JTDOhL475Pb1QwLQWAUqGE7Ohi9fGbyWI0+P1wikzOY84iEGsOooShkBBSh5QnT3kFQdsRVbzPqFC6BxSZD0bLWsmCDO2FRsD3zvx8C1RI3kN4c8N91ysYP50SylIq4OILN3YPmoMFN2EOJB/RwhxDP9G1nfDWOaa6cp52Q==",
  "APE-CAC7-RK86-57YT": "KUDUfjP4MyilsDP2so6Uver0hZhXPvVsdXpFGDN3SRmeA3Jy+1CJsQc1hi5tWi9LCLL+IXXmVWGTO6CIsmvXg7uLbPoGwYG6haGhH7DrGvkIe7d8zbCOTEeecYYQsKeQvyvZzPS0AjFMnDZlDi9Og6jZHirVADXpa0t2/mdpIEYQAMhqFql5bdL7rUWhO8rD13CXr390seDK8GRi05U3Xiu3i3tZry+Fmhvtx8Stk89Dg+T9YCGbHcwAjL8RTo+WZlKcOjsG+46g0ySK5dSPRCd60Btbb4zDuqD9JgXze72JW7e07DscZarJynWqqrrz2wu8i9xcwHU9vHsJRrBjFg==",
  "APE-FZW6-KJHW-25XN": "NSIiZ/zQ+VzdHJi7j3JKgtO4hVYPR0Rg0Lp2bsnAAiEtS+uTFHbkGIU7I4hnxgVFRB+WjK9wmRAA3lGuKpmATJgOJODeHZVzUTaUs0hTzCNIldimqG2dNVBEoAN0s5I9vA8suJGFmu5qwyptgLhqp5vi8VbJb9S/HH90OsdR7rBg3wVaUISmAyDrgI0PVFDbAr8dU04F13hU/dst83NeZyEXiK0dJzy7GV0SDfPaLVtW3lM/6HwDAHg2OmON/UXzpyyZtvt9DDB299euBHzJ3KOOqjrhpg1nQNgFSRQpMLd9llGeQ6NsFN3UX6Or1SooLHlJuZB+Jpxe3xtCucR/VQ==",
  "APE-LYWN-X2KC-DJJ7": "bvXB8yMigoN60GXg3LgMTJh+JYmuQ20wgEEmORvMUHF1b93kYtwfBZQOLQTCHil4XzAIXHwgzO99jbT2RgsAiDTZTtacAKLuKg3larRjzhjjIiPh7hl7bhzgxTFj7p8m0k7BKQ0Wb9tbzHElUclT2dFjcMb2iCkTriRhx07t5izGc77/dcCNfvUzDu+xSoIJKephjihjhq8jWHfRL3UU8D/LEpYwbaqhPavj3LBMq4clK4dwjeoGKLd8Wc5HYpbJvdZWaps/pXYtZ263sI4Kbh/Gvd5kKsF/xKQyB9FXbR6KaI1afE4OsGXc4clmFn9b+ek2iO+RPO4iZJK3NimReg==",
  "APE-A63M-XFJ5-T6BJ": "TBYznuzghmQYHauteyBqHd7lhsVsi5zN0IzTS+wRa1pkjM4x/dVw4hKzZASNLVHpuKwmqj1dbdggC80PO8lPEPiVxDeCUxLuKj1J7NKddgw7CCP3AXKCuTlHKtthSIJcVtmxjPBsS3oXJrofRdN9rtVGd5R4XxJMOgChYPq25yefhQKqx3INRq3CHMuvWUm56p5TFm6yWDl51m3IubVuFFcnQIC7JHtQUzNtlTctRNoPb8ZNgIAsyDZx61zpl/qOAeCh0MHD+1dWdjbnjbE73qBU9bhLX7y2TYkg8s6aHExF3qPUpUACi6kYlrlZADglsZwDt7EPKk6o+pnTUS+bFQ==",
  "APE-7MKS-QGWK-6JNA": "LP/yB4o3qvx18qn6ALyhXhlzBzhD5EgW4iBoTMO8MlJuJHc9e5sElXVVw0+J9xqBEPVTX+ylROVVaBODDS5Tyof0V/WQmduRUVpg//ujIGL65/WAf583zJ/o49P7AfRSoaQgtTE+kgB/1SCDrnbEkpmmjGYhnAhT62A3ZvUu2wzU3QZTitEvCeFyCMOeCVOaFhN+G/5Fx4J4GCG+vXhR3iQ327N8luy8/XlSA+OTqp/RVDz6D8eyG//IP2Nq9iE7vnCVOLfMZ5L6i67AHSgKaVUVnywCg1ZXNmcZzQRTQMAme47oDqKuxXRTdliJsP8se/K0Vb5dChEHwshMN99IDw==",
  "APE-EBG2-HPE8-US76": "bx3UHyxL2UzrhqNs4Bb2uVA7BqhG2n88tVVgqhJ/kIDw8BRIVe6UxxB2yAxw7VOcbOccB/I82wa4CNSaM3DUGZkepcgImArP0RaGf4Uw9LNXggNCCJ8LV5RTREbM2/Lnb+hFESEXdFQqEXZ7haD/+QBev0zbo0tH9pm3NOMR8qSqSWAlauHr8dyNmJwcWlCwU+GIo7Y3HXQkH81GlRcbwKowMx7xObBLBXAtCE427+3ldTRB6t/MEzhamBvLM+jqX2O4UAqitdfZYlFW8Zk4YAfymHvnepN5gSJOkvZp+IicXEjTDtt2lw7bUjzoJJoerNzqVHpcBGeySuIQ0Mevcw==",
  "APE-YHDV-K67R-J5VW": "b/g0WdxfPIup01b/1tRfrtZZs0zgTrArV70H/rUEbpcPJux5GUZEnPH92znPX78Xf1f9O755WyGrnyK1FHXwP0kj5lEnss3fSCKZHIBp/aJm6b78L4JsXZA1xpXMFlxxy12DYyEbxIFu0e2YqmMf37Ejk6oFjZ39SK5p3p+JeUZxIlCegThU3v1QUI53UMM3sYh0IFAO1wDT3tN/QEGxZWl7BToWco40sDHD3lp9WXTXovnXkEyXm51E58+IuxqyzvFjvXcT9642ld8CLq9lXh01G6GJ5RShBU0M3Cjhf5uP0QgKByJm+bkcr1mjghgDOLo1hVr7gTtJFItz8THClQ==",
  "APE-6WUD-HPBK-U6Y4": "KYxywzYV0Ndy6LTsrese0LSFNfPZYAP0FB52Ww6hTGryWx0YNXK+l+SuqkQnue9WzZRKJGxtLjsNedW5nJQ5EISCPeXqTenfBibvEWpiRssMeZwwXq8sAIOg2jr2meaCUs6JAMLYIfE6xAnFT3ZqgcUIzMsIDTY/NXGHfpy8Gk9TPG8dhZOwrjdjLLKK8LdFg5IolNjE9KCMb0o4ESHbIYH5cKBGiEhneon/LHJaKwYoqR74+cLDzrHeoQjKFlrmvbqydD0U5FQxDAEQAQ5LK4NsCWsQ/NIankWzgKB8PwF597cOv7lNPV6OdpGVMzsRXfrXq0rBgtnqXjotsINjbw==",
  "APE-CLX8-PDB8-W3GU": "WYKivRRas2p4cAWim6lnfyT3lbwmbz/BEijwXXGTLwD7bPboR8EaG1VGbhdNxf8u3lXE8F8bhNDaOhh3moH0Hre+cKIXpOJC8lb0TVSrd8MQAHMjCOfu1CS8yZ2aEPLKN5C6/0QFbg+htAZjeq6hcmcqd0RPmDEIJI3DhvInUgEeMu4H42JqM+j2GdufWC+H9qNAE0+ZL6QRkXVtfzyrDsKHAKUTgC6Dr3rkrGJkwImWttXkQGB63gKePWJ3MMAJIp1JxpAAAvYuK/PTxCuHgvU2jYcL5Djh54Xm79+PLCba+aNCEpTWClW8YQiOyi/oV5UPTe9y4q0HHjPO1jK9iA==",
  "APE-4HTR-32XU-ZA84": "Po56QuTogew8uwTpVqN4OYkjCg434Ak3gSib0u3SauqnzhBKZxzD2KyWLwMkVs9dJpzrMMGr8xjz2jsYVphYrMsGP7cCWvtoob2W0LdjQcYhnvpgzt1tEwXYa3mclYwonxhg7gnt8pyIRixNf+uTG8ms+qDT4/66fSt+uNZROlajVQeHng5rWAYZNvfVzS4zjhq7UqhW/LcYs+7PRXruOsgi0TbfkwOTVA/EVMrHoOCNg7jHEu3TcPuKMVpJqLi+16JYrRgVkUq54hh4x/1t0Mg5giukG/S6chY9Li9AOjIpMdZ/IOtI/YK8oeW3Ck2ePDLQ7nkmN7j3RJPNJxJIsA==",
  "APE-7LYL-769K-6EGK": "gsGVY/j/Cp9+mkLkZSQ7aCbV9Eex4SUaMkpQvp4F8bsJ30vWc5KvVcbr6g0O0HGPkwliXtkW37OzaATk/fD19qqCLc6y4zSbTF4UkY34BWLe0o5fzKvODjuHuHRg6oJyerjwsChVjwnRJtFbnx46AlK5GzHVj7ehDUIgxzI6KbX19fNTDQ+X4R2u0vydbXErkEyiW7dsQK+tKHnHfIdOpjCd1DpMljvZC+0r4Fr1wyAHzJETYlTCB3aRR6JRepRcNnZADcKUx5GgTfMsxwXibbbMHF0r7h6j7E7s3Dh8UXGH108aG90Pj0TWjq5uLS+R0Drgd68W+StAgZXfKiiZCA==",
  "APE-U6VN-CP4H-62WJ": "LqIMRZ2t0SFHZ1S3vWMf1q7kIUamioZdF1GLebvhU65c+BC29nltzzBTMlITu5fBaMXDkK/D9jjSr8+QyeXpo7YJnJIPPhu2OGx8Kjr136VaC50LTM5gOUPKgSXW1HH5FxZXj8Bs/XJtAQux+aT/AE27uWNcpX1zeSJF4g4Dqqx/T2z5aq5FPWfNK0keoBr5YxGpW1e7kuNScYyEQrtDTteB8P4DG4HvX7RmDGhTLQ0+rULRBejb+XbiINt7FNCxklzzz5uFNl6hgTQWr6cTFIh3hdnL5kg2qVWDrWePD1s/hjxqp4YJASJjUi4aPNlNe3krkop6aNVEzuDLlqc8+w==",
  "APE-TN7C-WQD5-9JBH": "BuvS1RBc3vSoy9E2+BIqtDYQnDlxiCTFTndcdrNrhXAtphmWWUX3qWA09qItgGyvVRosBI8YAjjIvJT/dwS+FvW20BFlRqYuG1uO0O8CTk3DDqtD9I7CpAQ8Ua0bjmpSSnxVUqXaqDRftogjcES4KdN2mGWDjDby5OGaChFySL62aALtdOGNmeeIAGxbOWfCt62KTECHxKobbjnWahsKWAX5iiCtjEW+LAGXYTRXeS9XWdXtQBADn8t0ey1q8L+dYnZZ11siUW7MCdl6VXYtfdyjQ3hizi3ggTz2I9foY8nHvhqXYaohpjfr/YkoeUb2xEl93JcsdJx/hGutGSmVOA==",
  "APE-N3VD-PBFH-8A3G": "KBB8+CSFJoz1l3F4rMFw0SueMbK/HMDmdfwkLeXy5CktTg8i6IyUQfbk7GrMYtaQxenvofnG2haMk3TCooZMx+B3TXsg67Ceo3PsnKi99F67Zcm0of/Jyh7P7yPrrqJfTqluh//t/tOXeR/yitRXlg6g9amDuN0IFM+hbHnDo3qEwrg4nBJtYxrVHjxURI5pzyJ14wwfHVMWkkcTd5QhmMC0UqtjHzYOOV3AkciIFvZ+hRA+f6wYOlViSpzy03dJ9Jqr17zKkQ7uyzamqiNA4kAqkXc7viVpiZT0hdKPwhSWsE98aPPLcFdAXSqmRdekG58cxeu/WQJ6ON5FlxaMQA==",
  "APE-2TYK-2VZM-XX83": "ULIaIA8KYCRzoVAIXglsRVrF0PgSeHXsQxxnkbmptMaAOHpMbN7OxAkJVF0jRAQSuvLlHFyFunCBmaiYx+BmVCohQk0yhuH9IXPMicvSnTDJX+aKP29nWJVghEIclRZTPLn7AD+h/eUPC1A/jjgdizrSzZOstxPRHPG/Z6k3YYpPZ2cRKY/XjeiL98tDLZbJCSJSctEBZI3ujtVXGa2GAzhvnZg1tOTdse87VpCokodtXxSdF3IY8KtkhBpR24ZqKOsolxhhKsj793yC7zMcVgQpKOnnxkV3E+0sz5Zr4JsKwjgc4jBkFBFUt6RjTHrO2/VVmn7ujEW+DZja+tWq5Q==",
  "APE-R2G8-D222-RZJ6": "KMGR0LHUZ/hda0fltoZCkcj0TgHWvmGJywHy6qbO0MXfoTk0UPv0mgmEqnjIhVEDqrzppiQRERekrTHfAcrO0600nSZfcKHgX+SuzdT8ks8m8KbyNJjsdKpH6aRZPq+IMUXGrUH9wbhKUr11QnG/etq7jzlBQH9haOMkNG6HVAT14hTJLl9h/xkDxCBtT5qOCONCbs+kFBvm6i5x1Aq1tmnmxQkqJHty4g49BnGXmBpZ5g/jQvRLr0OdL4Jy5WPWUSJ/2Gj+W2dLtGLan4b1mE2ueAroC7J/2Rw0Vm8UZkZ+Cmpw7AX+m2oqfMgxqLv79lPCvkxTdMq1rvx7kFtt4g==",
  "APE-EC6F-XBBS-98UU": "GxcENVJRNFYbpF48WyziGHLIxUjEsAn+pjQpFGzubfwE8SA1GTLL7UxsRN0T8w3vwl/cE5hdR2PQxg3V4456goDMnhvNJkzUBg/qp7ZL2Gc0QlYBWXoGk1n7oJlHuonRIUe7Gp34Jm+XZkciG703pxmBVLMKoVeMmRzxuorWZBnlnnwB7mH4hYfiBZurZKjFQkNa3jO9Ty4ic7rM0DKrHWAQUdtpKqzBy7Pm6owAR1CvzTzlc4shRYc4j2yodculhhajiOpQMO4UUgxDknyW2Euy0TqpImAuk8DGypsAoG0WQIle2Zrwjy5LAbLnkLGMsK2W4ENgdnuUkUdNfOaL7Q==",
  "APE-P5XU-YRTL-LL2F": "jYLBTwI8BhN/mTv9u4ge9RFGvcwkI3xm3iJih69W7vo2EJnB7rt4FNfYHFftE2MNqXI5URS3FPy5x4H9m8M8ZRWMv2irXZwJSVKcwiMJpxXkIP/QbtMIWm82wRHVRnMYvEJIAOz5q1DKeCJEhkbq6zNXJLJS8br3iC+8n8bU/ftFxW4rxtOlIviJ+VS4zYrfTZuZIK2vRKhhPBLdHIXCvQj3FP/o7h5ZQk+XTX3PLIwlQXRstz3ndIOJGph/NveSLcMH+05VmcFVoQgPSGdecWtvnfkkM1nmkW0hGmzrv7FMCMFqM//084ByaY0o75hlNdGHp4AYdpC5d3+9lWhGRQ==",
  "APE-5MUH-VF2H-MPMJ": "Bj+F+ajkzUYUuZMz9DX3NmLDsGmoQSG0uUdvuOaewX/9O+7gxdae4T/AHfO387UqWMWiIyykMyUQGK4Ga7K46oTXjYv5VC+9AAEHiNJI+xH9zA9JLBE/6qIkz8MAPRi6LLt54PlrihG6e0cd7UUKflISEGqlkaU4LvY8Cg0PHv998IFVshNehYmt/DTUwz6LpTpANVGGx7y35r18kIEQ2BYho+XVw1OTPi+Jycr6P13l1IqBoUsVi9VU2o9KfTtbT2nn5CXlK4Yarf6Y6IbUjI+WJzrYaKq6rOT4EV0NkOuyVUCZ6047U/9v7oz1tW+ObY6IHTJL8susVCxe6dGJzQ==",
  "APE-3T4J-SJ3C-4KHK": "V0/J/fDjnC3Pl7E7SIDf2qUOG2R3yiI5lQTlK7YHC14PiCtyrQsrngUbSCcS+ifUBSHX8SRvgjmrYIifyWY2m1qB4OnmJoLjbLJ4DHKVESTQc4t+KfpwzXw7LqSQiQOJ9Mn61yFJtSM1cos5DxWoPaWphtDWxj1RCriNpRjgZ+eKF23+/X4+/HIoOBhzqNa+Weo7WjBCLvIbNx2AHFquOV17oE33O4FPn4iks5Ged7XIAArpF5i/l9sTslPw2AizFNWzphHDB4nzdyQBfkrOW9aDhdU3jV08e6it3Pg87Vq3XGeHR+1T61fwtvIGGj/3Fp6hYpld1cRvZJgta0c3zg==",
  "APE-K34F-5FC7-9WSR": "f5o5/x77Vf9MfDudNtbZJFXoBE6NmzH2iA8DmUTIWiibtku0Dvliw4PsaJRkIJjmbIYTiw2VkkIRYfurm8gV4YxCiLiJajo6n9SxoXu5HkCfc9Y4Q/q8FXFEeTYQM7LAB9jCA4T/qioeXhbGLH/AD9KK4fHZ9wh40E+S8RnlddUOR3JRYI9Z5r+8DFnUhTBwkHf25mKGvbUcPidP2BC/8BlN0LK+HrQBYLZecUmdLPtVJYQPo9Q8l2K+lKnnDrBNPATCOqGMbCiHKoK3JNlid4X+ZeUZlCOwDiNKqXJgwNOhBkcPHbY8EPP0nhMhxW7phAEViAPSn5Nq+lkTJ9XBzQ==",
  "APE-SFEN-R2PT-BFJP": "CcM0vU6gvSsp688xE0zu6848xbN0rxUgJrQwfDLdqaNB1pFX4BrG1Szq/BfLpPpbiydSi8L11a/1JDRBJh6/MUMaPO9J9rkebR6y9yGR+r+7RQxrq9Lp8nPCR8VnWh5GGTmo01BAVF3d1f3vrO39rWnflygLo8Lq3iCgkQm2kdDDxQla3bT/3JvRBnhJaSmwDesjLp21wp/6qSx9vQRZyloSs38kez+z6p506TrYMBbeo1nnxqaR1K4FZy8nSbKYxwnJfmX0zlCP0Fv/vu/QfnB8ZX8NbVrcrMyfTmbyqyk27wNRRV2m+EGiFjTPrc9IQK9uwoxq0/ja/MezIDf8ZQ==",
  "APE-AJ5E-EYYW-G5B8": "AVCj4yCJhHsNdJ5MfAWQUZUY4F0C3yL4YxUS4SVvJR1N70R8jYROeUuTUCVIXOwSj1cNGufPOPsAL1BvhvnbKcGRbLG9aE4O8LcV8SiGMNCvhPUTArtjTb4stRNFreqWXE156C4fxRnMOkbOqwunnh3jX0pveA0EeUp4QMLGkotn35OAcueLMuxZystI7T6BIHIPApxpDDB+5SDBa6nckkK+LxHvkt6wxMiAWsSaomc7KtkgErF22yFoLX28lufMRIqwzowffbEGl+df/Opu/fY/XcrP6MTLwePXlZJ5ifyhmeawq9a5LRj/gDYWrV6m+Bymk+3W32b+orFgOdZgKw==",
  "APE-5MB3-SKGQ-XT3F": "MnH35AbIRr6MLiqdvbZDMFBNYPL6/fDMU4YLwlRaC0ezzPaxvf4MDe9HC0LA/IVBbNspBRVShNYoD+2YAqPwIoyLn7KiWZo0FCHCdAXoVzxKINFkHFmdAWAslGq6pwkCjtmHdQeqjHD1hoy7mviGN/iyU7Mt6xOly5rEfZSy6NvHb+CVI7o2zfCZ+4eO0orkHmcSf4mTPZDK5VE24dt1ZneXV77yz7+PbITnTpJw+AdLdcdsTl2mjFJhY3vSHD+OQWorUm/AapxVrqXSv3hgvs73uJeMNF1LjAGvGhtDJGhkA/g89oTyte5yJR4yM7mWrLiHkR5Oz6LdT3ydWNWjjg==",
  "APE-Q27S-VSRZ-GF4F": "iyYTXNJemu/gdr731EmdP3hwg9kPCGMaC87sObpbny+DIq+ZNeArnY5bSYcO2QvGu7x4hAp+6w+SgxgpCwTyEG8Jp0ExHUml/C2sWb4RR19Mbc3VxzlpaPJsjrszN/l5MMJwtiGS60iX96prqDrT9vc11mE2y5AGK41FE+j1YkKyUdVh3KUbIu4oOMujbbZ4Y3tDP6yFNHH94z0bKivGGPQfEzamYfQjXio645dO+N83UP5lZALeix/py6YbK5VcimHRzU4yKv+Tp3vMPI8+UYqnT4Eb7rTCnhJ/3TWJXYI7hEwV++akq+2kYTBEik3n4PWEGTVu4bh+GH2iFWYkvw==",
  "APE-KURA-UXC7-Y46Q": "LEhm8pwTIVik7dXUAmhyo2AwCfRbRRcLlSPx1oEuEjhcWI3b/9BH79VoohFPIa72ZUYFztcuRFNr40RLqN306NgHYC8Zemysfji7QDbJpXecI7V/1W77W6lktkVpAKbZYTquEhH76nsKLcHAypKIOWBJsjsn4sXheJlcuC27DVG2Fmh1+N+IrSeU8XeRNm70yUx3cKhqemuSjpEftuV29/LIQnTfX2Hl0IYTsI8KFxz7hBVN8H61wwe49LYFooqzhT5vOF04CFX2dm08XkEOqZ+E7l6x59F9vRponHQUqfm58rC6EZmufa6gv/2W5GAtrfKbhR6Le6C9u++C1Ow1Hw==",
  "APE-URNR-EGGW-5SN8": "hoQrygZP+3XmAVcYX3vg7Kyleo2Iwd6Obdcu57mW44FAw4aPa+YxelOo/KzNtn/8VtuIfy6UzX26ZHL9nLfpWYxJUPtb5I5gLnRIimpqytk6AiFNxlc5JaznG7gDBCyc/KzRy+JJleyYLQbz5ibQChXgZBUpbdBJwiCYNKknuhaYP300OKsX3elxEybD9IZVbNFS13Lya3EgtlqVkG9qSgm0Q4nh2NdL7wv5GNkfGYvFjfPrdcXwnk4xjOQezg+ZP/b1LXgSmr3kdJ8tIeI2INnzlR6goBrK4jYUYUEl4MaNtn/gA/lHXDmy22CEMt+3fghieMk/qDIh+O5enT8E9g==",
  "APE-CAVB-FWB9-7WQ2": "A9KbQ1cfdc8VH3+t/EwAANVEm2shZhioe9QIbpoFjH6KVUN1ts941FK8IbyOecQW/EZQKQRsu5Jo8Y7UztWde+u3lMERhaVSQe0G1vRLbuZF+Dq1od4vSOGXfnlGYt11Tl6SfV4W8GvFduHepFOc+G96tSPXqRcu5Pzn1AA/Ls74fIjEC81xwcbvuPAvnFm0y19+1qCLMWu/E1e7gLaka13cU9uz8y4xmETy1hG1i5FNGjVjvPz5QPy/kl2pFbsMtLW6aq+xHKTZp53maeVncaPvbfGmv5CLrrY2Y4jSLHeysOjlrwr7inAa1soHjZ8m3N7I7dGClQjMcHFMLhFosQ==",
  "APE-KQPE-A6EH-6QXE": "Gm3fLcoUI1NCPG/+w5LqYwkSZVw5ffJ8NJC1tqLtJtmulA2oEhJQiM1F9Do2gga1wRz/70bsqcCbUtv4D+6CQTuDy20GJG0E8wzpqTCRXSXNQFnuR85bGkrHWFY33CsiwiAqGixGPsTygEHQ64DlApKeWoRij3mlKuOPnFBQTf2DLPluo6pO9sIojNxJMLwRngYgs2PtRyWYYiBILL0zjjQSjX8pobG1QoHN+b/TgwNnjvxbf3hYc1rsMGqFrduop1QJwlOyMAAVrld5jdo9R2Luk544X4zRW/ayxZKHwXjdjZDmhPx5+8ZkCWrmbLTITqmZt9QX/bcTq+MecOx8tQ==",
  "APE-H99V-UAGN-QQUF": "b3Z7ro+KtepXCLgKgkZcLw0kBW10hm3ckDB0KbH8N9f/UU3SiV7hvk9ozmwx3dBQAUdOX1yZ58khP4QRCf0IYAu0QJRbIHew7yp4I1TbV/aB9agqLm+OfNLKa5IlX/x+zu6A9jB1CANY6m9WhkREvXtsABR15I+x20h/3Q7chb/2LOzS0Db3OuS9iGWu46McZKrWa+oAsC6FgX/QmmvaT700iZ2TQhAQUnx8R819hwFBx/g49Y/YLXV75twdrBKwiDKK5uijmxBDUHLWY4aHsHpgNgSqWg3VCVM6AkeoHu3TYL/1U/Kz0PNIudVflpu+ot34bfFsW72WKP2X0fyVHw==",
  "APE-89AJ-76U6-PJNF": "jIVk3xc+mOYC36qc7L+ig1xiauILGrorz3+oJduKJZzsfOZeylvRHoJU8+rZGuOa2s+VB/v9iOkSzte1N0NXGGfJFwKO2oU1zL1chPcBVIAB9NtvN9f8CCqt/yXoOb8bBD+FAETmYyvutc6JFpSiNDcP9e58ifc1s1cJE8jU2hgnZ33mFmzdlLsphw8UWT55SJn5Mn7GdN3lKvQh5BigtJofLLBDzoPti0TFfR0T/CH7K3s/xOooMIS/DzgmVqVF27fh9/l77by9wzoWtqFxmCqvz9TpJz/Rnjtt58yzi3kLyTp1+BAkqWT8fu7rUmdPYjBlkdxQFyr+UKArSPPdvw=="
};
function getActivationFilePath() {
  return path$1.join(app.getPath("userData"), "activation.json");
}
let cachedFingerprint = null;
function getDeviceFingerprint() {
  if (cachedFingerprint) {
    return cachedFingerprint;
  }
  const parts = [];
  parts.push(os.hostname());
  parts.push(os.platform());
  parts.push(os.arch());
  parts.push(os.userInfo().username || "");
  const input = parts.join("|");
  cachedFingerprint = crypto$1.createHash("sha256").update(input).digest("hex").slice(0, 16);
  return cachedFingerprint;
}
function encryptData(data, key) {
  const keyHash = crypto$1.createHash("sha256").update(key).digest();
  const iv = crypto$1.randomBytes(16);
  const cipher = crypto$1.createCipheriv("aes-256-cbc", keyHash, iv);
  let encrypted = cipher.update(data, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}
function decryptData(encrypted, key) {
  const keyHash = crypto$1.createHash("sha256").update(key).digest();
  const parts = encrypted.split(":");
  const iv = Buffer.from(parts[0], "hex");
  const ciphertext = parts.slice(1).join(":");
  const decipher = crypto$1.createDecipheriv("aes-256-cbc", keyHash, iv);
  let decrypted = decipher.update(ciphertext, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
function verifySignature(code, signature) {
  try {
    const signatureData = JSON.stringify({
      code,
      version: "1.0"
    });
    const verify = crypto$1.createVerify("SHA256");
    verify.update(signatureData);
    verify.end();
    return verify.verify(PUBLIC_KEY, signature, "base64");
  } catch (error) {
    console.error("[Activation] 签名验证异常:", error);
    return false;
  }
}
function getActivationState() {
  const filePath = getActivationFilePath();
  const defaultState = {
    activated: false,
    activationCode: "",
    deviceId: "",
    activatedAt: ""
  };
  try {
    if (!fs$1.existsSync(filePath)) {
      console.log("[Activation] 激活文件不存在:", filePath);
      return defaultState;
    }
    const raw = fs$1.readFileSync(filePath, "utf8");
    console.log("[Activation] 原始数据长度:", raw.length);
    const encryptionKey = getDeviceFingerprint();
    const decrypted = decryptData(raw, encryptionKey);
    const state = JSON.parse(decrypted);
    const currentDeviceId = getDeviceFingerprint();
    if (state.deviceId !== currentDeviceId) {
      console.log("[Activation] 设备指纹不匹配, 存储:", state.deviceId, ", 当前:", currentDeviceId);
      return defaultState;
    }
    console.log("[Activation] 激活状态:", state.activated ? "已激活" : "未激活");
    return state;
  } catch (err) {
    console.error("[Activation] 读取激活状态失败:", (err == null ? void 0 : err.message) || err);
    return defaultState;
  }
}
function verifyActivationCode(code, _deviceId) {
  const cleaned = code.toUpperCase().trim();
  if (!cleaned.startsWith("APE-")) {
    return { valid: false, message: "激活码格式不正确，应以 APE- 开头" };
  }
  const parts = cleaned.split("-");
  if (parts.length !== 4) {
    return { valid: false, message: "激活码格式不正确，应为 APE-XXXX-XXXX-XXXX" };
  }
  const codeBody = parts.slice(1).join("");
  if (codeBody.length !== 12 || !/^[A-Z0-9]+$/.test(codeBody)) {
    return { valid: false, message: "激活码包含无效字符" };
  }
  const signature = ACTIVATION_CODES_DB[cleaned];
  if (signature) {
    const isValid = verifySignature(cleaned, signature);
    if (isValid) {
      return { valid: true, message: "激活成功" };
    }
    return { valid: false, message: "激活码验证失败" };
  }
  return { valid: false, message: "激活码无效，请检查后重试" };
}
function saveActivationState(code, deviceId) {
  const filePath = getActivationFilePath();
  const state = {
    activated: true,
    activationCode: code.toUpperCase().trim(),
    deviceId,
    activatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  const encryptionKey = getDeviceFingerprint();
  const data = JSON.stringify(state);
  const encrypted = encryptData(data, encryptionKey);
  console.log("[Activation] 加密数据长度:", encrypted.length);
  console.log("[Activation] 文件路径:", filePath);
  const dir = path$1.dirname(filePath);
  if (!fs$1.existsSync(dir)) {
    fs$1.mkdirSync(dir, { recursive: true });
  }
  fs$1.writeFileSync(filePath, encrypted, "utf8");
  console.log("[Activation] 激活状态已保存");
}
function getDeviceFingerprintForAPI() {
  return getDeviceFingerprint();
}
function registerActivationHandlers() {
  handle("activation:check-status", async () => {
    console.log("[Activation IPC] 收到 check-status 请求");
    const state = getActivationState();
    console.log("[Activation IPC] 返回状态:", state.activated ? "已激活" : "未激活", state.activatedAt);
    return {
      activated: state.activated,
      activatedAt: state.activatedAt
    };
  });
  handle("activation:verify-code", async (_event, code) => {
    if (!code || typeof code !== "string") {
      throw new AppError("请提供有效的激活码，code invalid", ErrorCode.INVALID_INPUT);
    }
    const deviceId = getDeviceFingerprintForAPI();
    const result = verifyActivationCode(code, deviceId);
    if (!result.valid) {
      throw new AppError(result.message, ErrorCode.INVALID_INPUT);
    }
    saveActivationState(code, deviceId);
    return {
      success: true,
      message: result.message
    };
  });
  handle("activation:get-device-id", async () => {
    return getDeviceFingerprintForAPI();
  });
}
function listDeletedItems() {
  const db = getSqlite();
  const items = [];
  const projects2 = db.prepare(
    `SELECT id, name, deleted_at as deletedAt, NULL as parentId, NULL as contentType
       FROM projects WHERE deleted_at IS NOT NULL`
  ).all();
  for (const p of projects2) {
    items.push({ id: p.id, name: p.name, type: "project", deletedAt: p.deletedAt, parentId: null, contentType: null });
  }
  const categories2 = db.prepare(
    `SELECT id, name, deleted_at as deletedAt, project_id as parentId, content_type as contentType
       FROM categories WHERE deleted_at IS NOT NULL`
  ).all();
  for (const c of categories2) {
    items.push({ id: c.id, name: c.name, type: "category", deletedAt: c.deletedAt, parentId: c.parentId, contentType: c.contentType });
  }
  const prompts2 = db.prepare(
    `SELECT id, name, deleted_at as deletedAt, category_id as parentId, NULL as contentType
       FROM prompts WHERE deleted_at IS NOT NULL`
  ).all();
  for (const p of prompts2) {
    items.push({ id: p.id, name: p.name, type: "prompt", deletedAt: p.deletedAt, parentId: p.parentId, contentType: null });
  }
  const templates = db.prepare(
    `SELECT id, name, deleted_at as deletedAt, category_id as parentId, content_type as contentType
       FROM public_templates WHERE deleted_at IS NOT NULL`
  ).all();
  for (const t of templates) {
    items.push({ id: t.id, name: t.name, type: "template", deletedAt: t.deletedAt, parentId: t.parentId, contentType: t.contentType });
  }
  items.sort((a, b) => {
    if (!a.deletedAt) return 1;
    if (!b.deletedAt) return -1;
    return b.deletedAt.localeCompare(a.deletedAt);
  });
  return items;
}
function restoreItem(id, type) {
  const db = getSqlite();
  if (type === "project") {
    const item = db.prepare("SELECT id FROM projects WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("项目不存在或未被删除", ErrorCode.NOT_FOUND);
    const restoreAll = db.transaction(() => {
      db.prepare("UPDATE projects SET deleted_at = NULL WHERE id = ?").run(id);
      const categoryIds = db.prepare("SELECT id FROM categories WHERE project_id = ? AND deleted_at IS NOT NULL").all(id);
      for (const cat of categoryIds) {
        db.prepare("UPDATE categories SET deleted_at = NULL WHERE id = ?").run(cat.id);
        db.prepare("UPDATE prompts SET deleted_at = NULL WHERE category_id = ? AND deleted_at IS NOT NULL").run(cat.id);
      }
    });
    restoreAll();
  } else if (type === "category") {
    const item = db.prepare("SELECT id, project_id FROM categories WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("分类不存在或未被删除", ErrorCode.NOT_FOUND);
    const project = db.prepare("SELECT id FROM projects WHERE id = ? AND deleted_at IS NULL").get(item.project_id);
    if (!project) throw new AppError("所属项目已被删除，请先恢复项目", ErrorCode.BUSINESS_ERROR);
    const restoreAll = db.transaction(() => {
      db.prepare("UPDATE categories SET deleted_at = NULL WHERE id = ?").run(id);
      db.prepare("UPDATE prompts SET deleted_at = NULL WHERE category_id = ? AND deleted_at IS NOT NULL").run(id);
    });
    restoreAll();
  } else if (type === "prompt") {
    const item = db.prepare("SELECT id, category_id FROM prompts WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("提示词不存在或未被删除", ErrorCode.NOT_FOUND);
    const category = db.prepare("SELECT id, project_id FROM categories WHERE id = ? AND deleted_at IS NULL").get(item.category_id);
    if (!category) throw new AppError("所属分类已被删除，请先恢复分类", ErrorCode.BUSINESS_ERROR);
    db.prepare("UPDATE prompts SET deleted_at = NULL WHERE id = ?").run(id);
  } else if (type === "template") {
    const item = db.prepare("SELECT id FROM public_templates WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("模板不存在或未被删除", ErrorCode.NOT_FOUND);
    db.prepare("UPDATE public_templates SET deleted_at = NULL WHERE id = ?").run(id);
  }
}
function permanentDeleteItem(id, type) {
  const db = getSqlite();
  if (type === "project") {
    const item = db.prepare("SELECT id, name FROM projects WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("项目不存在", ErrorCode.NOT_FOUND);
    const deleteAll = db.transaction(() => {
      const versionIds = db.prepare(
        `SELECT v.id FROM versions v
           INNER JOIN prompts p ON v.prompt_id = p.id
           INNER JOIN categories c ON p.category_id = c.id
           WHERE c.project_id = ?`
      ).all(id);
      for (const v of versionIds) {
        db.prepare("DELETE FROM param_values WHERE version_id = ?").run(v.id);
        const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(v.id);
        for (const a of assetIds) {
          db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
        }
        db.prepare("DELETE FROM assets WHERE version_id = ?").run(v.id);
      }
      const promptIds = db.prepare("SELECT id FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)").all(id);
      for (const p of promptIds) {
        db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(p.id);
        db.prepare("DELETE FROM versions WHERE prompt_id = ?").run(p.id);
      }
      db.prepare("DELETE FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)").run(id);
      db.prepare("DELETE FROM categories WHERE project_id = ?").run(id);
      db.prepare("DELETE FROM tags WHERE project_id = ?").run(id);
      db.prepare("DELETE FROM param_fields WHERE template_id IN (SELECT id FROM param_templates WHERE project_id = ?)").run(id);
      db.prepare("DELETE FROM param_templates WHERE project_id = ?").run(id);
      db.prepare("DELETE FROM projects WHERE id = ?").run(id);
    });
    deleteAll();
  } else if (type === "category") {
    const item = db.prepare("SELECT id FROM categories WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("分类不存在", ErrorCode.NOT_FOUND);
    const deleteAll = db.transaction(() => {
      const versionIds = db.prepare(
        `SELECT v.id FROM versions v
           INNER JOIN prompts p ON v.prompt_id = p.id
           WHERE p.category_id = ?`
      ).all(id);
      for (const v of versionIds) {
        db.prepare("DELETE FROM param_values WHERE version_id = ?").run(v.id);
        const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(v.id);
        for (const a of assetIds) {
          db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
        }
        db.prepare("DELETE FROM assets WHERE version_id = ?").run(v.id);
      }
      const promptIds = db.prepare("SELECT id FROM prompts WHERE category_id = ?").all(id);
      for (const p of promptIds) {
        db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(p.id);
        db.prepare("DELETE FROM versions WHERE prompt_id = ?").run(p.id);
      }
      db.prepare("DELETE FROM prompts WHERE category_id = ?").run(id);
      db.prepare("DELETE FROM categories WHERE id = ?").run(id);
    });
    deleteAll();
  } else if (type === "prompt") {
    const item = db.prepare("SELECT id FROM prompts WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("提示词不存在", ErrorCode.NOT_FOUND);
    const deleteAll = db.transaction(() => {
      const versionIds = db.prepare("SELECT id FROM versions WHERE prompt_id = ?").all(id);
      for (const v of versionIds) {
        db.prepare("DELETE FROM param_values WHERE version_id = ?").run(v.id);
        const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(v.id);
        for (const a of assetIds) {
          db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
        }
        db.prepare("DELETE FROM assets WHERE version_id = ?").run(v.id);
      }
      db.prepare("DELETE FROM versions WHERE prompt_id = ?").run(id);
      db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(id);
      db.prepare("DELETE FROM prompts WHERE id = ?").run(id);
    });
    deleteAll();
  } else if (type === "template") {
    const item = db.prepare("SELECT id FROM public_templates WHERE id = ? AND deleted_at IS NOT NULL").get(id);
    if (!item) throw new AppError("模板不存在", ErrorCode.NOT_FOUND);
    const deleteAll = db.transaction(() => {
      db.prepare("DELETE FROM template_param_values WHERE template_id = ?").run(id);
      db.prepare("DELETE FROM public_templates WHERE id = ?").run(id);
    });
    deleteAll();
  }
}
function emptyRecycleBin() {
  const db = getSqlite();
  const items = listDeletedItems();
  const deleteAll = db.transaction(() => {
    for (const item of items) {
      permanentDeleteItemInner(db, item.id, item.type);
    }
  });
  deleteAll();
}
function permanentDeleteItemInner(db, id, type) {
  if (type === "project") {
    const versionIds = db.prepare(
      `SELECT v.id FROM versions v
         INNER JOIN prompts p ON v.prompt_id = p.id
         INNER JOIN categories c ON p.category_id = c.id
         WHERE c.project_id = ?`
    ).all(id);
    for (const v of versionIds) {
      db.prepare("DELETE FROM param_values WHERE version_id = ?").run(v.id);
      const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(v.id);
      for (const a of assetIds) {
        db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
      }
      db.prepare("DELETE FROM assets WHERE version_id = ?").run(v.id);
    }
    const promptIds = db.prepare("SELECT id FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)").all(id);
    for (const p of promptIds) {
      db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(p.id);
      db.prepare("DELETE FROM versions WHERE prompt_id = ?").run(p.id);
    }
    db.prepare("DELETE FROM prompts WHERE category_id IN (SELECT id FROM categories WHERE project_id = ?)").run(id);
    db.prepare("DELETE FROM categories WHERE project_id = ?").run(id);
    db.prepare("DELETE FROM tags WHERE project_id = ?").run(id);
    db.prepare("DELETE FROM param_fields WHERE template_id IN (SELECT id FROM param_templates WHERE project_id = ?)").run(id);
    db.prepare("DELETE FROM param_templates WHERE project_id = ?").run(id);
    db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  } else if (type === "category") {
    const versionIds = db.prepare(
      `SELECT v.id FROM versions v
         INNER JOIN prompts p ON v.prompt_id = p.id
         WHERE p.category_id = ?`
    ).all(id);
    for (const v of versionIds) {
      db.prepare("DELETE FROM param_values WHERE version_id = ?").run(v.id);
      const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(v.id);
      for (const a of assetIds) {
        db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
      }
      db.prepare("DELETE FROM assets WHERE version_id = ?").run(v.id);
    }
    const promptIds = db.prepare("SELECT id FROM prompts WHERE category_id = ?").all(id);
    for (const p of promptIds) {
      db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(p.id);
      db.prepare("DELETE FROM versions WHERE prompt_id = ?").run(p.id);
    }
    db.prepare("DELETE FROM prompts WHERE category_id = ?").run(id);
    db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  } else if (type === "prompt") {
    const versionIds = db.prepare("SELECT id FROM versions WHERE prompt_id = ?").all(id);
    for (const v of versionIds) {
      db.prepare("DELETE FROM param_values WHERE version_id = ?").run(v.id);
      const assetIds = db.prepare("SELECT id FROM assets WHERE version_id = ?").all(v.id);
      for (const a of assetIds) {
        db.prepare("DELETE FROM asset_tags WHERE asset_id = ?").run(a.id);
      }
      db.prepare("DELETE FROM assets WHERE version_id = ?").run(v.id);
    }
    db.prepare("DELETE FROM versions WHERE prompt_id = ?").run(id);
    db.prepare("DELETE FROM prompt_tags WHERE prompt_id = ?").run(id);
    db.prepare("DELETE FROM prompts WHERE id = ?").run(id);
  } else if (type === "template") {
    db.prepare("DELETE FROM template_param_values WHERE template_id = ?").run(id);
    db.prepare("DELETE FROM public_templates WHERE id = ?").run(id);
  }
}
function cleanupExpiredItems(days = 30) {
  const db = getSqlite();
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1e3).toISOString();
  const items = listDeletedItems().filter((item) => {
    if (!item.deletedAt) return false;
    return item.deletedAt < cutoffDate;
  });
  if (items.length === 0) return 0;
  const deleteAll = db.transaction(() => {
    for (const item of items) {
      permanentDeleteItemInner(db, item.id, item.type);
    }
  });
  deleteAll();
  return items.length;
}
function registerRecycleBinHandlers() {
  handle("recycleBin:list", async () => {
    return listDeletedItems();
  });
  handle("recycleBin:restore", async (_event, data) => {
    restoreItem(data.id, data.type);
    return { success: true };
  });
  handle("recycleBin:permanentDelete", async (_event, data) => {
    permanentDeleteItem(data.id, data.type);
    return { success: true };
  });
  handle("recycleBin:empty", async () => {
    emptyRecycleBin();
    return { success: true };
  });
  handle("recycleBin:cleanup", async (_event, days) => {
    const count = cleanupExpiredItems(days ?? 30);
    return { deletedCount: count };
  });
}
function registerIpcHandlers() {
  handle("ping", async () => {
    return "pong";
  });
  registerProjectHandlers();
  registerCategoryHandlers();
  registerPromptHandlers();
  registerVersionHandlers();
  registerAssetHandlers();
  registerTagHandlers();
  registerParamTemplateHandlers();
  registerTemplateHandlers();
  registerDashboardHandlers();
  registerSettingsHandlers();
  registerDialogHandlers();
  registerCreationBrowserHandlers();
  registerCreationAccountHandlers();
  registerCreationPlatformHandlers();
  registerClipboardHandlers();
  registerToolbarHandlers();
  registerThemeHandlers();
  registerWindowDragHandlers();
  registerAIHandlers();
  registerAIRoleHandlers();
  registerActivationHandlers();
  registerRecycleBinHandlers();
}
const { autoUpdater } = electronUpdater;
let mainWindow = null;
function initAutoUpdater(win2) {
  mainWindow = win2;
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on("checking-for-update", () => {
    sendStatus("checking-for-update");
  });
  autoUpdater.on("update-available", (info) => {
    sendStatus("update-available", info);
    dialog.showMessageBox(mainWindow, {
      type: "info",
      title: "发现新版本",
      message: `发现新版本 v${info.version}，是否立即下载？`,
      detail: info.releaseNotes ? typeof info.releaseNotes === "string" ? info.releaseNotes : info.releaseNotes.map((n) => n.note).join("\n") : "",
      buttons: ["下载", "稍后提醒"],
      defaultId: 0,
      cancelId: 1
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.downloadUpdate();
      }
    });
  });
  autoUpdater.on("update-not-available", () => {
    sendStatus("update-not-available");
  });
  autoUpdater.on("download-progress", (progressInfo) => {
    sendStatus("download-progress", progressInfo);
  });
  autoUpdater.on("update-downloaded", (info) => {
    sendStatus("update-downloaded", info);
    dialog.showMessageBox(mainWindow, {
      type: "info",
      title: "更新已下载",
      message: `新版本 v${info.version} 已下载完成，重启应用以完成安装？`,
      buttons: ["立即重启", "稍后"],
      defaultId: 0,
      cancelId: 1
    }).then((result) => {
      if (result.response === 0) {
        autoUpdater.quitAndInstall();
      }
    });
  });
  autoUpdater.on("error", (err) => {
    console.error("[AutoUpdater] Error:", (err == null ? void 0 : err.message) || err);
    sendStatus("error", (err == null ? void 0 : err.message) || "Unknown error");
  });
  if (app.isPackaged) {
    setTimeout(() => {
      checkForUpdates();
    }, 5e3);
  }
}
function checkForUpdates() {
  if (!app.isPackaged) {
    console.log("[AutoUpdater] Skip update check in development mode");
    return;
  }
  autoUpdater.checkForUpdates().catch((err) => {
    console.error("[AutoUpdater] Check failed:", (err == null ? void 0 : err.message) || err);
  });
}
function sendStatus(status, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("auto-updater-status", { status, data });
  }
}
const __dirname$1 = path$1.dirname(fileURLToPath(import.meta.url));
globalThis.__filename = fileURLToPath(import.meta.url);
globalThis.__dirname = __dirname$1;
protocol.registerSchemesAsPrivileged([
  {
    scheme: "local-file",
    privileges: {
      bypassCSP: true,
      stream: true,
      supportFetchAPI: true,
      standard: false,
      secure: true
    }
  }
]);
process.env.APP_ROOT = path$1.join(__dirname$1, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path$1.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path$1.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path$1.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
let win;
function getTitleBarColor() {
  return nativeTheme.shouldUseDarkColors ? "#0F172A" : "#FFFFFF";
}
function getTitleBarSymbolColor() {
  return nativeTheme.shouldUseDarkColors ? "#94A3B8" : "#64748B";
}
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 768,
    minHeight: 600,
    icon: path$1.join(process.env.APP_ROOT, "src/assets/ai/logo.ico"),
    titleBarStyle: "hidden",
    titleBarOverlay: {
      color: getTitleBarColor(),
      symbolColor: getTitleBarSymbolColor(),
      height: 40
    },
    roundedCorners: true,
    webPreferences: {
      preload: path$1.join(MAIN_DIST, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true
    }
  });
  win.webContents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown") {
      const isRefresh = input.key === "r" && (input.control || input.meta) || input.key === "R" && (input.control || input.meta) && input.shift || input.key === "F5";
      if (isRefresh) {
        event.preventDefault();
      }
    }
  });
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  win.webContents.on("preload-error", (_event, preloadPath, error) => {
    console.error("!!! PRELOAD ERROR:", preloadPath, error.message);
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
    win.webContents.openDevTools();
  } else {
    win.loadFile(path$1.join(RENDERER_DIST, "index.html"));
  }
}
nativeTheme.on("updated", () => {
  if (win) {
    win.setTitleBarOverlay({
      color: getTitleBarColor(),
      symbolColor: getTitleBarSymbolColor(),
      height: 56
    });
  }
});
app.on("window-all-closed", () => {
  closeDatabase();
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.whenReady().then(async () => {
  process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
  });
  process.on("unhandledRejection", (error) => {
    console.error("Unhandled Rejection:", error);
  });
  try {
    protocol.registerFileProtocol("local-file", (request, callback) => {
      let filePath = decodeURIComponent(request.url.replace("local-file://", ""));
      if (!path$1.isAbsolute(filePath)) {
        try {
          const settings = getSettings();
          filePath = path$1.join(settings.storagePath, filePath);
        } catch (error) {
          console.error("Failed to resolve relative path:", error);
        }
      }
      callback({ path: filePath });
    });
    console.log("Initializing database...");
    initDatabase();
    console.log("Registering IPC handlers...");
    registerIpcHandlers();
    try {
      const deletedCount = cleanupExpiredItems(30);
      if (deletedCount > 0) {
        console.log(`Auto-cleaned ${deletedCount} expired items from recycle bin`);
      }
    } catch (error) {
      console.error("Auto-cleanup failed:", error);
    }
    console.log("Creating window...");
    createWindow();
    initAutoUpdater(win);
    console.log("App ready");
  } catch (error) {
    console.error("Failed to start app:", error);
  }
});
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
