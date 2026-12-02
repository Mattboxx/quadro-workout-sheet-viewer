"""Translate an existing, private .xlsx export into a Sheets API-shaped test fixture."""

import argparse
import csv
from datetime import datetime, date
import json
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.utils.datetime import to_excel


LIMITS = {
    'Calcoli': (5000, 66), 'Personalizza': (260, 6), 'Monitoraggio': (420, 4),
    'Recupero': (120, 10), 'Cardio': (420, 4), 'Tempi': (480, 13), 'Volumi': (700, 11),
    'Massimali': (60, 4), 'Rinnovo': (70, 2),
    'Tirata': (5200, 4), 'Gambe A': (5200, 4), 'Spinta': (5200, 4),
    'Gambe B': (5200, 4), 'Spalle (fac.)': (5200, 4),
}


def typed(value, cell=None):
    if value is None:
        return None
    if cell is not None and cell.data_type == 'f':
        return {'formulaValue': getattr(value, 'text', value)}
    if isinstance(value, bool):
        return {'boolValue': value}
    if isinstance(value, (datetime, date)):
        return {'numberValue': to_excel(value)}
    if isinstance(value, (int, float)):
        return {'numberValue': value}
    if cell is not None and cell.data_type == 'e':
        return {'errorValue': {'message': value}}
    return {'stringValue': str(value)}


def rules(sheet, row_limit, col_limit):
    result = {}
    source = getattr(sheet.data_validations, 'dataValidation', ())
    for validation in source:
        condition = {'type': {'list': 'ONE_OF_LIST', 'custom': 'CUSTOM_FORMULA',
                              'decimal': 'NUMBER_BETWEEN', 'whole': 'NUMBER_BETWEEN',
                              'date': 'DATE_IS_VALID'}.get(validation.type, 'VALIDATION')}
        if validation.type == 'list' and str(validation.formula1).startswith('"'):
            choices = next(csv.reader([validation.formula1[1:-1]]))
            condition['values'] = [{'userEnteredValue': choice} for choice in choices]
        for area in validation.sqref.ranges:
            for row in range(area.min_row, min(row_limit, area.max_row) + 1):
                for col in range(area.min_col, min(col_limit, area.max_col) + 1):
                    result[row, col] = {'condition': condition, 'strict': validation.showErrorMessage}
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('destination', type=Path)
    args = parser.parse_args()
    if args.destination.parent.name != 'privato':
        parser.error('Scrivi la griglia solo nella cartella privato/')
    book = load_workbook(args.source)
    values = load_workbook(args.source, data_only=True, read_only=True)
    sheets = []
    try:
        for name, (y, x) in LIMITS.items():
            if name not in book.sheetnames:
                continue
            sheet = book[name]
            row_limit, col_limit = min(y, sheet.max_row), min(x, sheet.max_column)
            validations = rules(sheet, row_limit, col_limit)
            data = []
            computed = values[name].iter_rows(min_row=1, max_row=row_limit, max_col=col_limit, values_only=True)
            for row, actual in enumerate(computed, 1):
                line = []
                for col, value in enumerate(actual, 1):
                    source = sheet.cell(row, col)
                    cell = {}
                    if (entry := typed(source.value, source)) is not None:
                        cell['userEnteredValue'] = entry
                    if (entry := typed(value)) is not None:
                        cell['effectiveValue'] = entry
                    if (row, col) in validations:
                        cell['dataValidation'] = validations[row, col]
                    line.append(cell)
                while line and not line[-1]:
                    line.pop()
                data.append({'values': line})
            sheets.append({'properties': {'title': name, 'sheetId': book.index(sheet),
                                          'gridProperties': {'rowCount': row_limit, 'columnCount': col_limit}},
                           'data': [{'rowData': data}]})
    finally:
        book.close()
        values.close()
    args.destination.write_text(json.dumps({'properties': {'locale': 'it_IT'}, 'sheets': sheets}, ensure_ascii=False),
                                encoding='utf-8')


if __name__ == '__main__':
    main()
