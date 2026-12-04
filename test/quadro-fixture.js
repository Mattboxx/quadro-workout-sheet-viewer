// Synthetic workbook for browser regression tests.
(function () {
  'use strict';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cell = (ref, value, style = 0, formula = '') => '<c r="' + ref + '" s="' + style + '"' +
    (typeof value === 'string' && !formula ? ' t="inlineStr"><is><t>' + esc(value) + '</t></is>' : '>' +
      (formula ? '<f>' + esc(formula) + '</f>' : '') + (value !== '' ? '<v>' + value + '</v>' : '')) + '</c>';
  const row = (n, children) => '<row r="' + n + '">' + children.join('') + '</row>';
  const rows = cells => cells.map((values, i) => row(i + 1, values.map(([ref, value, style, formula]) => cell(ref, value, style, formula)))).join('');
  const book = '<workbook xmlns="' + ns + '" xmlns:r="' + rel + '"><sheets><sheet name="Allenamento A" sheetId="1" r:id="rId1"/><sheet name="Allenamento B" sheetId="2" r:id="rId2"/><sheet name="Riepilogo" sheetId="3" r:id="rId3"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  const relationship = (id, kind, target) => '<Relationship Id="' + id + '" Type="' + rel + '/' + kind + '" Target="' + target + '"/>';
  const rels = inner => '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + inner + '</Relationships>';
  const colors = ['#dfeee7', '#fff1bd', '#f0f3f0', '#2d5143', '#e3f0fd'];
  const style = '<styleSheet xmlns="' + ns + '"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FF203D30"/></font><font><b/><color rgb="FFFFFFFF"/></font></fonts>' +
    '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    colors.map(hex => '<fill><patternFill patternType="solid"><fgColor rgb="FF' + hex.slice(1).toUpperCase() + '"/></patternFill></fill>').join('') +
    '</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="6">' + [[0,0],[1,2],[0,3],[0,4],[2,5],[0,6]].map(([font,fill]) =>
      '<xf numFmtId="0" fontId="' + font + '" fillId="' + fill + '" borderId="0" xfId="0" applyFill="1"/>').join('') +
    '</cellXfs></styleSheet>';
  const cols = names => names.map((value, i) => [String.fromCharCode(65 + i) + '2', value, 4]);
  function training(name, entries, dest) {
    const data = [
      [['A1', name, 1]],
      cols(['Esercizio','Serie','Carico (kg)','Ripetizioni','RIR','Stato']),
      ...entries.map(([label, sets, kg, reps, rir, status], i) => {
        const n = i + 3;
        return [['A'+n,label,1],['B'+n,sets,3],['C'+n,kg,2],['D'+n,reps,2],['E'+n,rir,2],['F'+n,status,2]];
      }),
      [['A7', 'Totale serie', 1], ['B7', entries.reduce((a,x) => a + x[1], 0), 2, 'SUM(B3:B6)'], ['D7','Pausa 0:04',3], ['E7','',2]],
      [['A8', 'Apri il riepilogo', 5], ['D8', dest, 5]],
      [['A9','Note',1],['B9','',2]],
      [['A10','Zavorra kg'],['B10',10,2],['C10','RIR finale'],['D10','',2]],
      [['A11','Serie 1'],['B11','',2],['C11','Serie 2'],['D11','',2]],
      [], [],
      [['A14','Circolari',4],['B14','Rip.',4],['C14','RIR',4],['D14','Kg/mano',4]],
      [['A15','Facoltativo'],['B15','',2],['C15','',2],['D15','',2]]
    ];
    return '<worksheet xmlns="' + ns + '"><cols><col min="1" max="1" width="26" customWidth="1"/><col min="2" max="5" width="13" customWidth="1"/><col min="6" max="6" width="21" customWidth="1"/></cols>' +
      '<sheetData>' + rows(data) + '</sheetData><mergeCells count="3"><mergeCell ref="A1:F1"/><mergeCell ref="A8:C8"/><mergeCell ref="D8:F8"/></mergeCells>' +
      '<dataValidations count="6"><dataValidation type="decimal" operator="between" allowBlank="1" sqref="C3:C6"><formula1>0</formula1><formula2>500</formula2></dataValidation>' +
      '<dataValidation type="whole" operator="between" allowBlank="1" sqref="D3:E6 B10"><formula1>0</formula1><formula2>50</formula2></dataValidation>' +
      '<dataValidation type="custom" allowBlank="1" sqref="B11 D10 D11 B15:D15"><formula1>ISNUMBER(B11)</formula1></dataValidation>' +
      '<dataValidation type="list" allowBlank="1" sqref="F3 F5"><formula1>"Completato,Parziale,Saltato"</formula1></dataValidation>' +
      '<dataValidation type="list" allowBlank="0" sqref="F4"><formula1>"Completato,,Parziale,Saltato"</formula1></dataValidation>' +
      '<dataValidation type="list" allowBlank="1" sqref="F6"><formula1>"' +
      Array.from({length: 16}, (_, i) => 'Opzione ' + (i + 1)).join(',') + '"</formula1></dataValidation></dataValidations>' +
      '<hyperlinks><hyperlink ref="A8" location="Riepilogo!A1"/><hyperlink ref="D8" location="' + esc("'" + dest + "'!A1") + '"/></hyperlinks></worksheet>';
  }
  const summary = '<worksheet xmlns="' + ns + '"><sheetData>' + rows([
    [['A1','Riepilogo settimanale',1]],cols(['Sessione','Serie previste']),
    [['A3','Allenamento A',5],['B3',9,3,"'Allenamento A'!B7"]],
    [['A4','Allenamento B',5],['B4',9,3,"'Allenamento B'!B7"]]
  ]) + '</sheetData><mergeCells count="1"><mergeCell ref="A1:B1"/></mergeCells><hyperlinks><hyperlink ref="A3" location="&apos;Allenamento A&apos;!A1"/><hyperlink ref="A4" location="&apos;Allenamento B&apos;!A1"/></hyperlinks></worksheet>';
  window.QuadroDemo = () => fflate.zipSync(Object.fromEntries(Object.entries({
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      [1,2,3].map(n => '<Override PartName="/xl/worksheets/sheet' + n + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>',
    '_rels/.rels': rels(relationship('rId1','officeDocument','xl/workbook.xml')),
    'xl/workbook.xml': book,
    'xl/_rels/workbook.xml.rels': rels([1,2,3].map(n => relationship('rId' + n,'worksheet','worksheets/sheet' + n + '.xml')).join('') + relationship('rId4','styles','styles.xml')),
    'xl/styles.xml': style,
    'xl/worksheets/sheet1.xml': training('Forza e tecnica', [
      ['Panca piana',3,62.5,6,2,'Completato'],['Rematore',3,52.5,8,2,'Completato'],['Alzate laterali',2,8,12,3,''],['Crunch al cavo',1,'','','','']
    ], 'Allenamento B'),
    'xl/worksheets/sheet2.xml': training('Gambe e tenuta', [
      ['Squat',3,80,5,2,''],['Stacco rumeno',2,67.5,8,2,''],['Leg curl',2,27.5,10,3,''],['Calf raise',2,25,12,3,'']
    ], 'Allenamento A'),
    'xl/worksheets/sheet3.xml': summary
  }).map(([name,value]) => [name, new TextEncoder().encode(value)])));
})();
