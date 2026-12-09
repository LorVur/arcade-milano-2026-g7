import csv
import os
import subprocess
import sys
from datetime import datetime

# Mappatura completa: tabella -> chiavi primarie e tipi di colonna per pulizia automatica
SCHEMI_TABELLE = {
    "biglietti": {
        "pk": ["id_biglietto"],
        "colonne": [
            "id_ordine", "id_biglietto", "data_acquisto", "canale", "tipo_biglietto",
            "giorno_valido", "prezzo", "persone", "fascia_eta_titolare", "provincia", "codice_sconto"
        ],
        "timestamp_it": ["data_acquisto"],
        "decimali": ["prezzo"],
        "interi": ["persone"],
    },
    "passaggi_tornelli": {
        "pk": ["data", "ora", "ticket_id", "gate_id"],
        "colonne": ["data", "ora", "ticket_id", "gate_id", "esito"],
        "interi": ["esito"],
    },
    "espositori": {
        "pk": ["id_espositore"],
        "colonne": [
            "id_espositore", "ragione_sociale", "partita_iva", "settore",
            "citta", "referente", "email_referente"
        ],
    },
    "planimetria": {
        "pk": ["codice_stand"],
        "colonne": ["codice_stand", "padiglione", "nome_padiglione", "mq", "posizione", "attivo_dal"],
        "interi": ["mq", "attivo_dal"],
    },
    "listino_2026": {
        "pk": ["codice"],
        "colonne": ["codice", "voce", "unita", "prezzo_unitario_eur", "disponibilita", "note"],
        "decimali": ["prezzo_unitario_eur"],
    },
    "contratti": {
        "pk": ["id_contratto"],
        "colonne": [
            "id_contratto", "edizione", "id_espositore", "ragione_sociale", "partita_iva",
            "codice_stand", "data_firma", "imponibile_listino_eur", "sconto_pct",
            "imponibile_eur", "acconto_scadenza", "acconto_pagato_il",
            "saldo_scadenza", "saldo_pagato_il", "rinnovo"
        ],
        "date_it": ["data_firma", "acconto_scadenza", "acconto_pagato_il", "saldo_scadenza", "saldo_pagato_il"],
        "decimali": ["imponibile_listino_eur", "sconto_pct", "imponibile_eur"],
        "interi": ["edizione"],
        "booleani": ["rinnovo"],
    },
    "righe_contratto": {
        "pk": ["id_contratto", "riga"],
        "colonne": ["id_contratto", "riga", "codice", "descrizione", "quantita", "prezzo_unitario_eur", "importo_eur"],
        "interi": ["riga", "quantita"],
        "decimali": ["prezzo_unitario_eur", "importo_eur"],
    },
    "contatti_stand": {
        "pk": ["id_contatto"],
        "colonne": [
            "id_contatto", "codice_stand", "id_espositore", "timestamp", "email",
            "fascia_eta", "provincia", "consenso_marketing", "interesse"
        ],
    },
    "visite_stand": {
        "pk": ["codice_stand", "data", "ora"],
        "colonne": ["codice_stand", "data", "ora", "scansioni", "padiglione", "zona"],
        "interi": ["scansioni"],
    },
}


def rileva_tabella(csv_path: str) -> str:
    nome = os.path.basename(csv_path).lower()
    if "biglietteria" in nome:
        return "biglietti"
    if "tornelli" in nome:
        return "passaggi_tornelli"
    if "espositori" in nome:
        return "espositori"
    if "planimetria" in nome:
        return "planimetria"
    if "listino" in nome:
        return "listino_2026"
    if "righe_contratto" in nome:
        return "righe_contratto"
    if "contratti" in nome:
        return "contratti"
    if "contatti_stand" in nome:
        return "contatti_stand"
    if "visite_stand" in nome:
        return "visite_stand"
    raise ValueError(f"Impossibile dedurre la tabella dal file '{nome}'. Passala come secondo parametro.")


def formatta_valore(col: str, val: str, schema: dict) -> str:
    if val is None:
        return "NULL"
    val = val.strip()
    if val == "" or val.upper() == "NULL" or val.lower() == "nan":
        return "NULL"

    if col in schema.get("date_it", []):
        dt = datetime.strptime(val, "%d/%m/%Y")
        return f"'{dt.strftime('%Y-%m-%d')}'"

    if col in schema.get("timestamp_it", []):
        dt = datetime.strptime(val, "%d/%m/%Y %H:%M")
        return f"'{dt.strftime('%Y-%m-%d %H:%M:%S')}'"

    if col in schema.get("decimali", []):
        pulito = val.replace("%", "").replace(",", ".").strip()
        return str(float(pulito))

    if col in schema.get("interi", []):
        return str(int(float(val.replace(",", "."))))

    if col in schema.get("booleani", []):
        return "TRUE" if val.upper() in ("TRUE", "1", "SI", "SÌ", "VERO") else "FALSE"

    # Stringa generica (es. partita_iva, testi, codici): escape apici singoli
    escaped = val.replace("'", "''")
    return f"'{escaped}'"


def genera_migrazione_e_esegui(csv_path: str, tabella: str = None):
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"File non trovato: {csv_path}")

    if not tabella:
        tabella = rileva_tabella(csv_path)

    if tabella not in SCHEMI_TABELLE:
        raise ValueError(f"Tabella '{tabella}' non configurata.")

    schema = SCHEMI_TABELLE[tabella]
    colonne = schema["colonne"]
    pk_cols = ", ".join(schema["pk"])
    cols_sql = ", ".join(colonne)

    # Rileva automaticamente il separatore (; oppure ,) dalla prima riga
    with open(csv_path, "r", encoding="utf-8-sig") as f:
        prima_riga = f.readline()
        delimitatore = ";" if prima_riga.count(";") > prima_riga.count(",") else ","

    righe_sql = []
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, delimiter=delimitatore)
        for row in reader:
            valori = [formatta_valore(col, row.get(col), schema) for col in colonne]
            righe_sql.append(f"  ({', '.join(valori)})")

    if not righe_sql:
        print("Nessuna riga trovata nel CSV.")
        return

    os.makedirs("sql", exist_ok=True)
    output_sql = os.path.join("sql", "R__import_dati.sql")

    # Suddivide in blocchi da 2500 righe per ottimizzare l'invio verso Supabase
    batch_size = 2500
    blocchi = []
    for i in range(0, len(righe_sql), batch_size):
        chunk = righe_sql[i : i + batch_size]
        stmt = (
            f"INSERT INTO public.{tabella} ({cols_sql})\nVALUES\n"
            + ",\n".join(chunk)
            + f"\nON CONFLICT ({pk_cols}) DO NOTHING;\n"
        )
        blocchi.append(stmt)

    with open(output_sql, "w", encoding="utf-8") as out:
        out.write("\n".join(blocchi))

    print(f"[{tabella.upper()}] Generato '{output_sql}' con {len(righe_sql)} righe da '{os.path.basename(csv_path)}'.")
    print("Avvio migrazione Flyway verso Supabase...")

    flyway_bin = os.path.join("flyway", "flyway.cmd") if os.name == "nt" else os.path.join("flyway", "flyway")
    subprocess.run(
        [flyway_bin, f"-configFiles={os.path.join('conf', 'flyway.conf')}", "migrate"],
        check=True,
    )
    print(f"Caricamento di '{tabella}' completato con successo!\n")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python carica_csv.py <percorso_csv> [nome_tabella]")
        sys.exit(1)
    tab = sys.argv[2] if len(sys.argv) > 2 else None
    genera_migrazione_e_esegui(sys.argv[1], tab)