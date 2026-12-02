(function () {
  'use strict';
  const W = window.QuadroBook;
  const client = window.SchedaGoogle?.makeClient(window.SchedaConfig || {}, window, new URL('../', location.href).href);
  const a1 = (name, cell) => "'" + name.replace(/'/g, "''") + "'!" + cell;
  const raw = value => value?.numberValue ?? value?.stringValue ?? value?.boolValue ?? '';
  const supports = !!client?.configured;
  const operators = {
    BETWEEN:'between', NOT_BETWEEN:'notBetween', EQ:'equal', NOT_EQ:'notEqual',
    LESS:'lessThan', LESS_THAN_EQ:'lessThanOrEqual', GREATER:'greaterThan', GREATER_THAN_EQ:'greaterThanOrEqual',
    BEFORE:'lessThan', ON_OR_BEFORE:'lessThanOrEqual', AFTER:'greaterThan', ON_OR_AFTER:'greaterThanOrEqual'
  };

  function editorRule(validation, original) {
    if (!validation?.condition) return original;
    const { type, values = [] } = validation.condition;
    const args = values.map(option => option.userEnteredValue ?? '');
    const common = { strict:!!validation.strict, ignoreBlank:original?.ignoreBlank ?? true, message:validation.inputMessage || '' };
    if (type === 'ONE_OF_LIST') return { ...common, type:'list', picks:args };
    if (type === 'ONE_OF_RANGE') return { ...common, type:'list', first:args[0]?.replace(/^=/,'') || '' };
    const [category, operation] = type.split(/_(.*)/);
    if (category === 'NUMBER' || category === 'DATE') return {
      ...common, type:category === 'DATE' ? 'date' : original?.type === 'whole' ? 'whole' : 'decimal',
      operator:operators[operation], first:args[0] ?? '', second:args[1] ?? ''
    };
    return original ? { ...original, ...common } : { ...common, type:'custom' };
  }

  function contains(range, pos) {
    return pos.row > (range.startRowIndex ?? 0) && pos.row <= (range.endRowIndex ?? Infinity) &&
      pos.col > (range.startColumnIndex ?? 0) && pos.col <= (range.endColumnIndex ?? Infinity);
  }
  function protectedCell(meta, pos) {
    return (meta?.protectedRanges || []).some(protection => {
      if (protection.warningOnly || protection.requestingUserCanEdit) return false;
      return contains(protection.range || {}, pos) && !(protection.unprotectedRanges || []).some(range => contains(range, pos));
    });
  }
  function hex(colorStyle, fallback, theme) {
    const fromTheme = colorStyle?.themeColor && theme?.themeColors?.find(color => color.colorType === colorStyle.themeColor);
    const rgb = colorStyle?.rgbColor ?? fromTheme?.color?.rgbColor ?? fallback;
    if (!rgb) return '';
    return '#' + ['red','green','blue'].map(k => Math.round((rgb[k] || 0) * 255).toString(16).padStart(2, '0')).join('');
  }
  const bg = (format, theme) => hex(format?.backgroundColorStyle, format?.backgroundColor, theme);
  function checkCell(cell, meta, name, pos, policy, label) {
    const sheet = meta.sheets?.find(tab => tab.properties.title === name);
    if (!sheet || sheet.properties.hidden || protectedCell(sheet, pos)) throw new Error('La cella è protetta o il foglio è stato spostato.');
    if (cell.userEnteredValue?.formulaValue || cell.dataSourceFormula || (!cell.userEnteredValue && cell.effectiveValue)) {
      throw new Error('La cella appartiene a un calcolo. Aggiorna il foglio per rivedere i campi.');
    }
    if (cell.hyperlink || cell.textFormatRuns?.some(run => run.format?.link)) throw new Error('La cella è un collegamento.');
    const theme = meta.properties?.spreadsheetTheme;
    const original = bg(cell.userEnteredFormat, theme);
    const effective = bg(cell.effectiveFormat, theme);
    if (W.inactiveFill(original,effective) || pos.placeholder && W.inactiveFill('',effective || original)) {
      throw new Error('Il foglio ha disattivato questa cella. Aggiorna i dati da Google.');
    }
    const fill = original || effective;
    const gate = { style:{fill,locked:pos.style?.locked}, rule:cell.dataValidation,
      inputLabel:W.yellow(fill) && W.inputLabel(label) === pos.inputLabel ? pos.inputLabel : '' };
    if (!W.editable(gate, policy)) throw new Error('Questa cella non rispetta più la regola di modifica. Aggiorna il foglio.');
    return cell.dataValidation;
  }
  async function loadFile(target) {
    const [xlsx, meta, grid] = await Promise.all([
      client.exportXlsx(target.id), client.driveMeta(target.id), client.metadata(target.id)
    ]);
    const tabs = (grid.sheets || []).map(tab => tab.properties).filter(tab => tab?.sheetId != null);
    const gids = Object.fromEntries(tabs.map(tab => [String(tab.sheetId), tab.title]));
    const bounds = Object.fromEntries(tabs.map(tab => [tab.title, tab.gridProperties]));
    return { bytes: new Uint8Array(xlsx), source: { kind: 'google', id: target.id, name: meta.name || target.name,
      canEdit: meta.capabilities?.canEdit === true, gids, bounds, theme: grid.properties?.spreadsheetTheme,
      url: 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(target.id) + '/edit' } };
  }
  async function write(source, sheet, cell, value, expected, policy) {
    if (!source.canEdit) throw new Error('Il tuo account ha accesso in sola lettura.');
    const range = a1(sheet, cell.name);
    const labelled = cell.inputLabel && cell.col > 1;
    const inspectedRange = labelled ? a1(sheet,W.colName(cell.col-1)+cell.row+':'+cell.name) : range;
    const [meta, grid] = await Promise.all([
      client.metadata(source.id),
      client.grid(source.id, [inspectedRange], 'userEnteredValue,effectiveValue,userEnteredFormat(backgroundColor,backgroundColorStyle),'
        + 'effectiveFormat(backgroundColor,backgroundColorStyle),hyperlink,textFormatRuns(format(link)),dataSourceFormula,dataValidation')
    ]);
    const fetched = grid.sheets?.find(tab => tab.properties.title === sheet);
    if (!fetched) throw new Error('Google non trova più il foglio. Aggiorna i dati.');
    const cells = fetched.data?.[0]?.rowData?.[0]?.values || [];
    const data = cells[labelled ? 1 : 0] || {};
    const validation = checkCell(data,meta,sheet,cell,policy,labelled ? raw(cells[0]?.userEnteredValue) : '');
    const latest = editorRule(validation, cell.rule);
    if (value !== '' && latest?.strict) {
      const wrongChoice = latest.picks && !latest.picks.includes(String(value));
      const numeric = ['whole','decimal','date'].includes(latest.type);
      if (wrongChoice || numeric && (typeof value !== 'number' || latest.operator && !W.includesRange(latest, value))) {
        const text = wrongChoice ? 'Il menu è cambiato. Scegli una delle opzioni aggiornate.' :
          'Il valore non rispetta i limiti impostati in Google Fogli.';
        const error = new Error(latest.message ? text + ' ' + latest.message : text);
        error.validation = validation;
        throw error;
      }
    }
    const current = raw(data.userEnteredValue);
    if (!Object.is(current, expected)) {
      if (Object.is(current, value)) return current;
      const error = new Error('La cella è cambiata in Google Fogli. Il valore attuale è ' + (current === '' ? 'vuoto' : String(current)) + '. Chiudi e riapri il campo per decidere cosa scrivere.');
      error.current = current;
      throw error;
    }
    if (Object.is(current, value)) return current;
    try {
      if (value === '') await client.clear(source.id, range);
      else await client.write(source.id, [{ ref: range, value }], 'RAW');
    } catch (error) {
      if (error.status !== 400) throw error;
      const message = validation?.inputMessage;
      throw new Error(sheet + ' · ' + cell.name + '. ' + error.message + (message ? ' ' + message : ''));
    }
    return value;
  }
  async function read(source, sheet, rows, left, right) {
    const bounds = source.bounds?.[sheet];
    rows = rows.filter(row => row <= (bounds?.rowCount ?? Infinity));
    right = Math.min(right, bounds?.columnCount ?? right);
    if (!rows.length || right < left) return { values: new Map(), appearance: new Map() };
    const chunks = [];
    for (const row of rows) {
      const last = chunks.at(-1);
      if (last && row === last.to + 1) last.to = row;
      else chunks.push({ from: row, to: row });
    }
    const ranges = chunks.map(chunk => a1(sheet, W.colName(left) + chunk.from + ':' + W.colName(right) + chunk.to));
    const result = await client.grid(source.id, ranges, 'userEnteredValue,effectiveValue,formattedValue,hyperlink,dataValidation,dataSourceFormula,effectiveFormat(' +
      'backgroundColor,backgroundColorStyle,textFormat(foregroundColor,foregroundColorStyle,bold,italic,fontSize),horizontalAlignment,verticalAlignment)');
    const tab = result.sheets?.find(item => item.properties.title === sheet);
    if (!tab) throw new Error('Il foglio è stato spostato. Aggiorna i dati da Google.');
    const values = new Map(), appearance = new Map();
    chunks.forEach(chunk => {
      for (let row = chunk.from; row <= chunk.to; row++) for (let col = left; col <= right; col++) {
        values.set(W.colName(col) + row, '');
      }
    });
    for (const data of tab.data || []) (data.rowData || []).forEach((line, r) => (line.values || []).forEach((item, c) => {
      const key = W.colName((data.startColumn || 0)+c+1) + ((data.startRow || 0)+r+1);
      values.set(key, item.effectiveValue?.errorValue ? item.formattedValue || '' : raw(item.effectiveValue));
      const format = item.effectiveFormat, font = format?.textFormat, style = {};
      if (format) {
        const fill = bg(format, source.theme), color = hex(font?.foregroundColorStyle,font?.foregroundColor,source.theme);
        if (fill) style.fill = fill;
        if (color) style.color = color;
        if (font?.bold != null) style.bold = font.bold;
        if (font?.italic != null) style.italic = font.italic;
        if (font?.fontSize) style.points = font.fontSize;
        if (['LEFT','CENTER','RIGHT'].includes(format.horizontalAlignment)) style.horizontal = format.horizontalAlignment.toLowerCase();
        if (format.verticalAlignment === 'MIDDLE') style.vertical = 'middle';
        else if (['TOP','BOTTOM'].includes(format.verticalAlignment)) style.vertical = format.verticalAlignment.toLowerCase();
      }
      if (item.formattedValue != null || item.hyperlink || item.dataValidation || Object.keys(style).length) {
        const calculated = !!(item.userEnteredValue?.formulaValue || item.dataSourceFormula || (!item.userEnteredValue && item.effectiveValue));
        appearance.set(key, { style, text:item.formattedValue, hyperlink:item.hyperlink, validation:item.dataValidation, calculated });
      }
    }));
    return { values, appearance };
  }
  window.QuadroGoogle = {
    supported: supports, valid: () => supports && client.valid(),
    expiresAt: () => supports ? client.expiresAt() : 0,
    onAuthChange: listener => client?.onAuthChange(listener),
    authorize: (silent = false) => client.signIn('fogli', silent), disconnect: () => client.clearAuth(),
    choose: () => client.chooseFile(),
    pickerSupported: !!client?.pickerConfigured, list: () => client.listSheets(),
    loadFile, checkCell, editorRule, read, write
  };
})();
