"""Contrôles des livrables statiques de la phase 1 (Python 3 + openpyxl)."""

import csv
import json
import re
import unittest
from collections import Counter
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "apps/admin-sheets/modele"
VISIBLE_TABS = [
    "Eleves", "Tableau de bord", "Seconde", "Première 1", "Première 2",
    "Terminale 1", "Terminale 2", "CPGE 1", "CPGE 2", "Themen",
    "Modules", "Vocabulaire", "Activités", "Paramètres",
]
VOCABULARY = ROOT / "Deutsch Training - REFONTE DEV  - Vocabulaire.csv"
REFERENCE_COLORS = set("""
faf9ef dce985 e3e9d8 304da6 ad4932 e8e8dc
a5b653 60b9ad bed35e 86c5e5 8fbd61 72c6cd 69a978 70a9d1 79b99c 648eae
f5df9b a8c8a0 d5dfad c4d5ba 9bb9d5 b8cce8
34451d 172f30 25371c 253b36 397eab 38723b 648b51 ffffff 455345
""".split())


class PhaseOneDeliverables(unittest.TestCase):
    def test_workbook_matches_schema(self):
        schema = json.loads((MODEL / "onglets.json").read_text(encoding="utf-8"))
        workbook = load_workbook(MODEL / "Deutsch-Training-Modele-Google-Sheets.xlsx")
        self.addCleanup(workbook.close)
        self.assertEqual(workbook.sheetnames, [tab["nom"] for tab in schema["onglets"]])
        self.assertEqual(
            [sheet.title for sheet in workbook if sheet.sheet_state == "visible"],
            VISIBLE_TABS,
        )

        for tab in schema["onglets"]:
            with self.subTest(tab=tab["nom"]):
                sheet = workbook[tab["nom"]]
                self.assertEqual([cell.value for cell in sheet[1]], tab["colonnes"])
                self.assertEqual(sheet.sheet_state, "visible" if tab["visible"] else "hidden")
                self.assertEqual(sheet.protection.sheet, tab["protection"] == "feuille")
                actual_rows = list(sheet.iter_rows(min_row=2, values_only=True))
                self.assertEqual(actual_rows, [tuple(row) for row in tab["lignesInitiales"]])

        with VOCABULARY.open(encoding="utf-8-sig", newline="") as stream:
            original_headers = next(csv.reader(stream))
        self.assertEqual(
            [cell.value for cell in workbook["Vocabulaire"][1]][:len(original_headers)],
            original_headers,
        )

    def test_palette(self):
        palette = ROOT / "apps/eleve/src/styles/palette.css"
        css = palette.read_text(encoding="utf-8")
        self.assertEqual(set(re.findall(r"#([0-9a-f]{6})\b", css)), REFERENCE_COLORS)
        weeks = re.findall(r"--semaine-(\d+): #([0-9a-f]{6});", css)
        self.assertEqual([int(number) for number, _ in weeks], list(range(1, 11)))
        self.assertEqual(
            [color for _, color in weeks],
            "a5b653 60b9ad bed35e 86c5e5 8fbd61 72c6cd 69a978 70a9d1 79b99c 648eae".split(),
        )

    def test_traceability(self):
        matrix = (ROOT / "docs/MATRICE_SUIVI_45_SECTIONS.md").read_text(encoding="utf-8")
        self.assertEqual(
            [int(number) for number in re.findall(r"^\| §(\d+) \|", matrix, re.M)],
            list(range(1, 46)),
        )
        self.assertEqual(
            re.findall(r"^\| ([A-F]0[1-5]) \|", matrix, re.M),
            [f"{letter}0{number}" for letter in "ABCDEF" for number in range(1, 6)],
        )
        for row in matrix.splitlines():
            if row.startswith("| "):
                self.assertEqual(len(row.split("|")), 8, row)

    def test_source_inventory(self):
        with VOCABULARY.open(encoding="utf-8-sig", newline="") as stream:
            vocabulary = list(csv.DictReader(stream))
        self.assertEqual(len({entry["ID mot"] for entry in vocabulary}), 206)
        totals = Counter(entry["ID module"] for entry in vocabulary)
        self.assertEqual(totals, {"basis-1": 156, "vegan-1": 50})
        lists = Counter((entry["ID module"], entry["ID liste"]) for entry in vocabulary)
        for module, expected in {
            "basis-1": [15, 15, 15, 15, 16, 19, 16, 20, 14, 11],
            "vegan-1": [17, 15, 18],
        }.items():
            self.assertEqual(
                [lists[module, f"{module}-L{index}"] for index in range(1, len(expected) + 1)],
                expected,
            )
        self.assertEqual(len(lists), 13)


if __name__ == "__main__":
    unittest.main()
