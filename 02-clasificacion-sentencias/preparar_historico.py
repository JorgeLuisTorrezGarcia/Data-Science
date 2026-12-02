"""Reconstituye la muestra didáctica de SCDB Legacy y CourtListener alojada en recursos."""

import gzip
import hashlib
import json
import re
import unicodedata
from pathlib import Path

import duckdb
import pandas as pd
from huggingface_hub import hf_hub_download


def normalizar_nombre(nombre):
    letras = unicodedata.normalize("NFKD", nombre.casefold())
    return "".join(re.findall(r"[a-z0-9]+", letras))


def huella(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def preparar_muestra():
    etiquetas = hf_hub_download(
        "Nason/scdb-database", "scdb.duckdb", repo_type="dataset",
        revision="0d8eec1f74b03e599c37281ad1d28db3c90e5fd2",
    )
    opiniones = hf_hub_download(
        "docketx/us-caselaw-scotus", "data/opinions-2026-06-30.jsonl.gz",
        repo_type="dataset", revision="dfe0bad9410b909003935230e29b6aae9b43d17a",
    )
    with duckdb.connect(etiquetas, read_only=True) as base:
        casos = base.sql("""
            SELECT caseId AS caso, CAST(dateDecision AS VARCHAR) AS fecha,
                   caseName AS nombre, usCite AS cita, issueArea AS materia
            FROM cases
            WHERE database = 'legacy' AND dateDecision < DATE '1946-01-01'
              AND issueArea BETWEEN 1 AND 14 AND caseName IS NOT NULL
        """).df()
    casos["clave"] = casos["nombre"].map(normalizar_nombre)
    claves = ["fecha", "clave"]
    casos = casos.drop_duplicates(claves, keep=False)
    buscados = set(casos[claves].itertuples(index=False, name=None))

    coincidencias = []
    with gzip.open(opiniones, "rt", encoding="utf-8") as entrada:
        for linea in entrada:
            fila = json.loads(linea)
            fecha = fila["date"]
            tipo = fila["extra"]["opinion_type"]
            if not fecha or fecha >= "1946" or tipo not in {"020lead", "010combined"}:
                continue
            clave = normalizar_nombre(fila["title"])
            texto = fila["text"].strip()
            if (fecha, clave) in buscados and len(texto) >= 1000:
                coincidencias.append({
                    "fecha": fecha, "clave": clave, "texto": texto,
                    "opinion_id": fila["extra"]["cl_opinion_id"],
                    "grupo": fila["extra"]["cluster_id"],
                })
    textos = pd.DataFrame(coincidencias).drop_duplicates(claves, keep=False)
    unidos = casos.merge(textos, on=claves, validate="one_to_one")
    unidos = unidos.drop_duplicates("grupo", keep=False)
    unidos["huella"] = unidos["texto"].map(lambda t: huella(" ".join(t.casefold().split())))
    unidos = unidos.drop_duplicates("huella", keep=False)

    # Separamos por fecha dentro de la fuente histórica y muestreamos sin usar la materia.
    unidos["particion"] = pd.cut(
        pd.to_datetime(unidos["fecha"]).dt.year, [0, 1899, 1919, 1945],
        labels=["train", "validation", "test"],
    )
    unidos["orden"] = unidos["caso"].map(huella)
    ordenados = unidos.sort_values(["orden", "caso"])
    cupos = {"train": 600, "validation": 150, "test": 150}
    muestra = pd.concat([
        ordenados.loc[ordenados["particion"] == parte].head(cupo)
        for parte, cupo in cupos.items()
    ])
    columnas = ["caso", "cita", "fecha", "opinion_id", "grupo", "materia", "particion", "texto"]
    destino = Path(__file__).parent / "recursos" / "muestra_historica.parquet"
    destino.parent.mkdir(exist_ok=True)
    muestra[columnas].to_parquet(destino, compression="zstd", index=False)
    print(pd.crosstab(muestra["materia"], muestra["particion"]))


if __name__ == "__main__":
    preparar_muestra()
