const sheets = new URL('../sheets/', location.href);
sheets.search = location.search;
sheets.hash = location.hash;
location.replace(sheets.href);
