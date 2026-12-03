(function () {
  'use strict';
  const cache = new Map();
  const token = /\s*(?:"((?:[^"]|"")*)"|((?:(?:'(?:[^']|'')+'|[\w.]+)!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?)(?![\w.(])|(\d+(?:\.\d*)?|\.\d+)([eE][+-]?\d+)?|([A-Z_][\w.]*)|(<=|>=|<>|[+\-*/&=<>(),;]))/iy;
  const priority = { '=':1, '<>':1, '<':1, '>':1, '<=':1, '>=':1, '&':2, '+':3, '-':3, '*':4, '/':4 };
  const invalid = () => { throw new Error('Espressione Excel non disponibile'); };

  function parse(source) {
    const text = source.trim().replace(/^=/, '');
    if (text.length > 1500) return null;
    const tokens = [];
    for (let offset = 0; offset < text.length;) {
      token.lastIndex = offset;
      const m = token.exec(text);
      if (!m) return null;
      offset = token.lastIndex;
      if (m[1] !== undefined) tokens.push(['value', m[1].replace(/""/g, '"')]);
      else if (m[2]) tokens.push(['ref', m[2]]);
      else if (m[3]) tokens.push(['value', Number(m[3] + (m[4] || ''))]);
      else if (m[5]) tokens.push(['name', m[5].toUpperCase().replace(/^_XLFN\./, '')]);
      else tokens.push([m[6]]);
    }
    let next = 0;
    const take = type => {
      if (tokens[next]?.[0] !== type) return false;
      next++; return true;
    };
    function atom() {
      if (take('+')) return atom();
      if (take('-')) return ['neg', atom()];
      if (take('(')) {
        const inner = expr();
        if (!take(')')) return invalid();
        return inner;
      }
      const item = tokens[next++];
      if (!item) return invalid();
      if (item[0] === 'ref' || item[0] === 'value') return item;
      if (item[0] !== 'name') return invalid();
      if (!take('(')) {
        if (item[1] === 'TRUE' || item[1] === 'FALSE') return ['value', item[1] === 'TRUE'];
        return invalid();
      }
      const args = [];
      if (!take(')')) {
        do { args.push(expr()); } while (take(',') || take(';'));
        if (!take(')')) return invalid();
      }
      return ['call', item[1], args];
    }
    function expr(min = 1) {
      let a = atom();
      for (let op = tokens[next]?.[0]; priority[op] >= min; op = tokens[next]?.[0]) {
        next++;
        a = ['op', op, a, expr(priority[op] + 1)];
      }
      return a;
    }
    try {
      const result = expr();
      return next === tokens.length ? result : null;
    } catch { return null; }
  }

  const scalar = value => Array.isArray(value) ? value[0]?.[0] ?? '' : value;
  function text(value) {
    const v = scalar(value);
    if (v === true) return 'TRUE';
    if (v === false) return 'FALSE';
    return String(v ?? '');
  }
  function number(value) {
    const v = scalar(value);
    const n = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);
    return Number.isFinite(n) ? n : invalid();
  }
  function condition(value) {
    const v = scalar(value);
    return v === true || typeof v === 'number' && v !== 0 || typeof v === 'string' && v.toUpperCase() === 'TRUE';
  }
  function compare(a, b) {
    a = scalar(a); b = scalar(b);
    if (a === '' && typeof b === 'number') a = 0;
    if (b === '' && typeof a === 'number') b = 0;
    if (typeof a === 'string' && typeof b === 'string') return a.toUpperCase().localeCompare(b.toUpperCase());
    if (typeof a !== typeof b) return typeof a === 'number' ? -1 : typeof b === 'number' ? 1 : a === b ? 0 : 1;
    return a === b ? 0 : a < b ? -1 : 1;
  }
  function math(op, a, b) {
    if (op === '&') return text(a) + text(b);
    if (op === '+') return number(a) + number(b);
    if (op === '-') return number(a) - number(b);
    if (op === '*') return number(a) * number(b);
    if (op === '/') return number(b) ? number(a) / number(b) : invalid();
    const cmp = compare(a, b);
    if (op === '=') return cmp === 0;
    if (op === '<>') return cmp !== 0;
    if (op === '<') return cmp < 0;
    if (op === '>') return cmp > 0;
    if (op === '<=') return cmp <= 0;
    return cmp >= 0;
  }
  function evaluate(ast, context) {
    const [kind, name, input, right] = ast;
    const evalNode = node => evaluate(node, context);
    if (kind === 'value') return name;
    if (kind === 'ref') return context.reference(name, true);
    if (kind === 'neg') return -number(evalNode(name));
    if (kind === 'op') return math(name, evalNode(input), evalNode(right));
    const get = i => input[i] ? evalNode(input[i]) : '';
    switch (name) {
      case 'TRUE': return true;
      case 'FALSE': return false;
      case 'ROW': return context.row;
      case 'COLUMN': return context.col;
      case 'NOT': return !condition(get(0));
      case 'AND': return input.every(arg => condition(evalNode(arg)));
      case 'OR': return input.some(arg => condition(evalNode(arg)));
      case 'IF': return condition(get(0)) ? get(1) : get(2);
      case 'IFERROR': try { return get(0); } catch { return get(1); }
      case 'ISNUMBER': try { return typeof scalar(get(0)) === 'number'; } catch { return false; }
      case 'ISBLANK': return scalar(get(0)) === '';
      case 'LEFT': return text(get(0)).slice(0, input[1] ? number(get(1)) : 1);
      case 'RIGHT': return text(get(0)).slice(-(input[1] ? number(get(1)) : 1));
      case 'CHAR': return String.fromCodePoint(number(get(0)));
      case 'INT': return Math.floor(number(get(0)));
      case 'MOD': { const b = number(get(1)), a = number(get(0)); return b ? a - b * Math.floor(a / b) : invalid(); }
      case 'ROUND': {
        const scale = 10 ** number(get(1)), a = number(get(0));
        return Math.sign(a) * Math.round(Math.abs(a) * scale) / scale;
      }
      case 'VALUE': return number(get(0));
      case 'SUM': return input.map(evalNode).flat(2).reduce((sum, v) => sum + (typeof v === 'number' ? v : 0), 0);
      case 'INDIRECT': return context.reference(text(get(0)), false);
      case 'SEARCH': {
        const start = input[2] ? number(get(2)) - 1 : 0;
        const i = text(get(1)).toUpperCase().indexOf(text(get(0)).toUpperCase(), start);
        return i < 0 ? invalid() : i + 1;
      }
      case 'INDEX': {
        const array = get(0), row = number(get(1)), col = input[2] ? number(get(2)) : 1;
        if (!Array.isArray(array) || !array[row - 1] || col < 1 || col > array[row - 1].length) return invalid();
        return array[row - 1][col - 1];
      }
      case 'MATCH': {
        if (number(get(2)) !== 0) return invalid();
        const sought = get(0), list = [get(1)].flat(2);
        const index = list.findIndex(value => compare(sought, value) === 0);
        return index < 0 ? invalid() : index + 1;
      }
      case 'REGEXEXTRACT': {
        // This restricted form supports a captured integer followed by fixed text.
        // It keeps arbitrary workbook regexes off the browser's main thread.
        const suffix = /^\(\\d\+\)([^.*+?(){}\[\]\\|^$]+)$/.exec(text(get(1)))?.[1];
        if (!suffix) return invalid();
        const source = text(get(0));
        for (const match of source.matchAll(/\d+/g)) if (source.startsWith(suffix, match.index + match[0].length)) return match[0];
        return invalid();
      }
      case 'HYPERLINK': return { link: text(get(0)) };
      default: return invalid();
    }
  }
  function run(formula, context) {
    if (!formula) return undefined;
    if (!cache.has(formula)) {
      if (cache.size >= 12000) cache.clear();
      cache.set(formula, parse(formula));
    }
    const ast = cache.get(formula);
    if (!ast) return undefined;
    try { return evaluate(ast, context); } catch { return undefined; }
  }
  window.QuadroExpressions = { run, condition, compare, scalar };
})();
