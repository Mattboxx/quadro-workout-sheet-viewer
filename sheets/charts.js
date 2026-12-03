(function () {
  'use strict';
  const ns = 'http://www.w3.org/2000/svg';
  const colors = ['#197bad','#286d47','#ad5d27','#7558a8','#a13d56','#566b77'];
  const { t, formatLocale } = window.QuadroLocale;
  const number = new Intl.NumberFormat(formatLocale, { maximumFractionDigits: 2 });
  const svgNode = (kind, attrs, value) => {
    const node = document.createElementNS(ns, kind);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (value != null) node.textContent = value;
    return node;
  };
  function show(book, sheet, chart, current, width) {
    const series = chart.series.map((line, i) => {
      const read = part => part.range ? book.rangeValues(sheet, part.range, current) : part.values;
      const label = line.label || (line.labelRange && book.rangeValues(sheet, line.labelRange, current)[0]);
      return { ...line, label, color: line.color || colors[i % colors.length],
        points: read(line.data), tags: read(line.categories) };
    }).filter(line => line.points.some(v => typeof v === 'number' && Number.isFinite(v)));
    const panel = document.createElement('figure');
    panel.className = 'sheet-chart';
    const title = document.createElement('figcaption');
    title.textContent = chart.heading;
    panel.append(title);
    if (!series.length) {
      const empty = document.createElement('p');
      empty.className = 'muted'; empty.textContent = t('Nessun dato numerico da mostrare.');
      panel.append(empty);
      return panel;
    }

    const count = Math.max(...series.map(s => s.points.length));
    const numbers = series.flatMap(line => line.points).filter(v => typeof v === 'number' && Number.isFinite(v));
    let min = Math.min(...numbers), max = Math.max(...numbers);
    if (series.some(line => line.type === 'bar')) { min = Math.min(min, 0); max = Math.max(max, 0); }
    if (min === max) { const slack = Math.max(1, Math.abs(min) * .035); min -= slack; max += slack; }
    const svgWidth = Math.max(180, width - 20);
    const height = 172, start = 46, end = svgWidth - 11, top = 14, bottom = 136;
    const posX = index => count <= 1 ? (start + end)/2 : start + (end-start)*index/(count-1);
    const posY = value => bottom - (bottom-top)*(value-min)/(max-min);
    const svg = svgNode('svg', { viewBox:'0 0 '+svgWidth+' '+height, role:'img', 'aria-label':chart.heading });
    for (let i=0; i<=3; i++) {
      const value = min + (max-min)*i/3, y = posY(value);
      svg.append(svgNode('line', { x1:start,x2:end,y1:y,y2:y, class:'chart-grid' }),
        svgNode('text', { x:start-5,y:y+4,'text-anchor':'end' }, number.format(value)));
    }
    const ticks = [...new Set([0, ...Array.from({ length:Math.min(count,5) }, (_,i) =>
      Math.round(i*(count-1)/Math.max(1,Math.min(count,5)-1)))])];
    for (const i of ticks) {
      const label = series[0].tags[i] || (i+1);
      svg.append(svgNode('text', { x:posX(i),y:bottom+19,'text-anchor':'middle' }, String(label).slice(0,12)));
    }
    series.forEach((line, s) => {
      let geometry = '', contiguous = false;
      line.points.forEach((p, i) => {
        if (typeof p !== 'number' || !Number.isFinite(p)) { contiguous = false; return; }
        const x = posX(i), y = posY(p);
        const attrs = { fill:line.color };
        if (line.type === 'bar') {
          const barWidth = Math.min(20, (end-start)/Math.max(1,count*series.length)*.8);
          svg.append(svgNode('rect', { ...attrs,x:x+(s-series.length/2)*barWidth,y:Math.min(y,posY(0)),
            width:barWidth,height:Math.max(1,Math.abs(y-posY(0))) }));
        } else {
          geometry += (contiguous ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
          contiguous = true;
          svg.append(svgNode('circle', { ...attrs,cx:x,cy:y,r:3 }));
        }
      });
      if (geometry) svg.append(svgNode('path', { d:geometry,stroke:line.color,'stroke-width':2,fill:'none' }));
    });
    panel.append(svg);
    const labeled = series.filter(line => line.label);
    if (labeled.length) {
      const legend = document.createElement('div'); legend.className = 'chart-legend';
      for (const line of labeled) {
        const item = document.createElement('span');
        const sample = document.createElement('i'); sample.style.backgroundColor = line.color;
        item.append(sample, String(line.label)); legend.append(item);
      }
      panel.append(legend);
    }
    return panel;
  }
  window.QuadroCharts = { show };
})();
