(function () {
  'use strict';
  const { t } = window.QuadroLocale;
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
  function checkCell(cell, sheet, theme, pos, policy, label, seen) {
    if (sheet.properties.hidden || protectedCell(sheet, pos)) throw new Error(t('La cella è protetta o il foglio è stato spostato.'));
    // Computed parts (effective value and format, hyperlink) come from the last read when the guard skipped them.
    const spilled = !cell.userEnteredValue && ('effectiveValue' in cell ? !!cell.effectiveValue : !!seen?.calculated);
    if (cell.userEnteredValue?.formulaValue || cell.dataSourceFormula || spilled) {
      throw new Error(t('La cella appartiene a un calcolo. Aggiorna il foglio per rivedere i campi.'));
    }
    if (cell.hyperlink || seen?.hyperlink || cell.textFormatRuns?.some(run => run.format?.link)) throw new Error(t('La cella è un collegamento.'));
    const original = bg(cell.userEnteredFormat, theme);
    const effective = cell.effectiveFormat || !seen ? bg(cell.effectiveFormat, theme) : seen.style?.fill || '';
    if (W.inactiveFill(original,effective) || pos.placeholder && W.inactiveFill('',effective || original)) {
      throw new Error(t('Il foglio ha disattivato questa cella. Aggiorna i dati da Google.'));
    }
    const fill = original || effective;
    const gate = { style:{fill,locked:pos.style?.locked}, rule:cell.dataValidation,
      inputLabel:W.yellow(fill) && W.inputLabel(label) === pos.inputLabel ? pos.inputLabel : '' };
    if (!W.editable(gate, policy)) throw new Error(t('Questa cella non rispetta più la regola di modifica. Aggiorna il foglio.'));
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
  // Stored fields answer at once; computed ones wait for Google to recalculate the whole book (several seconds).
  const guardFields = 'userEnteredValue,userEnteredFormat(backgroundColor,backgroundColorStyle),'
    + 'textFormatRuns(format(link)),dataSourceFormula,dataValidation';
  const computedGuardFields = ',effectiveValue,effectiveFormat(backgroundColor,backgroundColorStyle),hyperlink';
  const gridKey = (row,col) => row + ':' + col;
  function indexedCells(sheet) {
    const cells = new Map();
    for (const block of sheet.data || []) {
      (block.rowData || []).forEach((row,i) => (row.values || []).forEach((cell,j) => {
        cells.set(gridKey((block.startRow || 0)+i+1,(block.startColumn || 0)+j+1),cell);
      }));
    }
    return cells;
  }
  function checkValue(validation, cell, value) {
    const latest = editorRule(validation,cell.rule);
    if (!latest?.strict) return;
    if (value === '') {
      if (!latest.ignoreBlank) throw new Error(t('Questa cella richiede un valore.'));
      return;
    }
    const wrongChoice = latest.picks && !latest.picks.includes(String(value));
    const numeric = ['whole','decimal','date'].includes(latest.type);
    const wrongNumber = numeric && (typeof value !== 'number' || !W.includesRange(latest,value) ||
      latest.type === 'whole' && !Number.isInteger(value));
    if (wrongChoice || wrongNumber) {
      const text = wrongChoice ? t('Il menu è cambiato. Scegli una delle opzioni aggiornate.') :
        t('Il valore non rispetta i limiti impostati in Google Fogli.');
      const error = new Error(latest.message ? text + ' ' + latest.message : text);
      error.validation = validation;
      throw error;
    }
  }
  function inspectionRange(entry) {
    const { sheet, cell } = entry;
    return a1(sheet,cell.inputLabel && cell.col > 1 ? W.colName(cell.col-1)+cell.row+':'+cell.name : cell.name);
  }
  async function writeBatch(source, entries, policy) {
    if (!source.canEdit) throw new Error(t('Il tuo account ha accesso in sola lettura.'));
    const writes = [], issues = [];
    // Limit the size of the range queries while keeping a single atomic write.
    for (let i=0; i<entries.length; i+=35) {
      const group = entries.slice(i,i+35);
      const ranges = group.filter(entry => entry.cell).map(inspectionRange);
      const computed = group.some(entry => entry.cell && !entry.seen);
      const grid = ranges.length ? await client.grid(source.id,ranges,guardFields + (computed ? computedGuardFields : ''),{ protection:true }) : {};
      const tabs = new Map((grid.sheets || []).map(sheet => [sheet.properties.title,{ sheet,cells:indexedCells(sheet) }]));
      for (const entry of group) {
        const { sheet, name, cell, value, expected, seen } = entry;
        try {
          const tab = tabs.get(sheet);
          if (!cell || !tab) throw new Error(t('Cella non trovata. Aggiorna il foglio e verifica la posizione.'));
          const data = tab.cells.get(gridKey(cell.row,cell.col)) || {};
          const label = raw(tab.cells.get(gridKey(cell.row,cell.col-1))?.userEnteredValue);
          const validation = checkCell(data,tab.sheet,grid.properties?.spreadsheetTheme,cell,policy,label,computed ? undefined : seen);
          const current = raw(data.userEnteredValue);
          if (Object.is(current,value)) continue;
          checkValue(validation,cell,value);
          if (!Object.is(current,expected)) {
            const error = new Error(t('La cella è cambiata in Google Fogli. Ora contiene {value}. Rivedi la bozza.',
              {value:current === '' ? t('un valore vuoto') : String(current)}));
            error.current = current;
            throw error;
          }
          writes.push({ ref:a1(sheet,name),value });
        } catch (error) {
          issues.push({ sheet,name,message:error.message,current:error.current,validation:error.validation });
        }
      }
    }
    if (issues.length) {
      const error = new Error(t('Rivedi le celle segnalate e riprova. La bozza è ancora da salvare.'));
      error.issues = issues;
      throw error;
    }
    const history = window.QuadroHistory;
    const archive = history?.enabled(source) && history.relevant(entries);
    if (writes.length) {
      // Protect the previous prescription before global configuration is changed.
      if (archive && history.protectBefore(entries)) {
        try { await history.capture(client,source); }
        catch { throw new Error(t('Storico non aggiornato: la modifica alle impostazioni resta nella bozza.')); }
      }
      const ack = await client.write(source.id,writes,'RAW');
      if (ack.totalUpdatedCells !== writes.length) {
        const error = new Error(t('Google ha restituito una conferma incompleta. Riprova per verificare le celle.'));
        error.status = 0;
        throw error;
      }
    }
    // Also recover an archive when a previous write succeeded but its acknowledgement was lost.
    // A caller must acknowledge the ordinary data first, then execute this independent operation.
    if (archive) return { captureHistory: () => history.capture(client,source) };
    return {};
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
    if (!tab) throw new Error(t('Il foglio è stato spostato. Aggiorna i dati da Google.'));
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
    authorize: () => client.signIn('sheets'),
    renew: () => client.signIn('sheets', ''),
    disconnect: () => client.clearAuth(),
    choose: () => client.chooseFile(),
    pickerSupported: !!client?.pickerConfigured, list: () => client.listSheets(),
    loadFile, editorRule, read, writeBatch,
    captureHistory: source => window.QuadroHistory?.capture(client,source) ?? Promise.resolve({enabled:false,added:0})
  };
})();
