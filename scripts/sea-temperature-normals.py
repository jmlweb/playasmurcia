# /// script
# requires-python = ">=3.10"
# dependencies = ["copernicusmarine==2.5.3"]
# ///
"""Monthly sea surface temperature normals for the Mediterranean coast of Murcia.

Reads the Copernicus Marine reprocessed Mediterranean SST analysis (daily, 0.05°)
and writes data/sea-temperature-normals.json. Needs a free Copernicus Marine
account: run `copernicusmarine login` once, or export
COPERNICUSMARINE_SERVICE_USERNAME and COPERNICUSMARINE_SERVICE_PASSWORD.

Run from the repo root: uv run scripts/sea-temperature-normals.py

Python because the Copernicus Marine toolbox is a Python package; uv installs it
in a throwaway environment, so the project gains no dependency.
"""

import json
from datetime import date
from pathlib import Path

import copernicusmarine
import numpy as np

PRODUCT_ID = "SST_MED_SST_L4_REP_OBSERVATIONS_010_021"
DATASET_ID = "cmems_SST_MED_SST_L4_REP_OBSERVATIONS_010_021"
DOI = "10.48670/moi-00173"

# WMO standard reference period for climatological normals
FIRST_YEAR = 1991
LAST_YEAR = 2020

# From the Almería border west of Águilas to the Alicante border at El Mojón.
# The download box is wider than the coast so the land mask is known around it.
WEST, EAST = -1.66, -0.60
SOUTH, NORTH = 37.30, 37.87
MARGIN = 0.15

# Sea cells with land within this many 0.05° cells (about 10 km): the water
# off the beaches, not the open sea further out.
COAST_CELLS = 2

KELVIN = 273.15
OUT_PATH = Path("data/sea-temperature-normals.json")


def near_land(is_land: np.ndarray, reach: int) -> np.ndarray:
    """True where a land cell lies within `reach` cells in any direction."""
    padded = np.pad(is_land, reach, constant_values=False)
    rows, cols = is_land.shape
    result = np.zeros_like(is_land)
    for row_shift in range(2 * reach + 1):
        for col_shift in range(2 * reach + 1):
            result |= padded[row_shift : row_shift + rows, col_shift : col_shift + cols]
    return result


def main() -> None:
    dataset = copernicusmarine.open_dataset(
        dataset_id=DATASET_ID,
        variables=["analysed_sst"],
        minimum_longitude=WEST - MARGIN,
        maximum_longitude=EAST + MARGIN,
        minimum_latitude=SOUTH - MARGIN,
        maximum_latitude=NORTH + MARGIN,
        start_datetime=f"{FIRST_YEAR}-01-01",
        end_datetime=f"{LAST_YEAR}-12-31T23:59:59",
    )
    sst = dataset["analysed_sst"].load()

    # The analysis is gap-free over the sea, so a cell is land when it never has a value
    is_land = np.isnan(sst.values).all(axis=0)
    longitude = sst["longitude"].values
    latitude = sst["latitude"].values
    in_box = (
        (latitude[:, None] >= SOUTH)
        & (latitude[:, None] <= NORTH)
        & (longitude[None, :] >= WEST)
        & (longitude[None, :] <= EAST)
    )
    is_coastal = ~is_land & near_land(is_land, COAST_CELLS) & in_box
    cell_count = int(is_coastal.sum())
    if cell_count == 0:
        raise SystemExit("No coastal sea cells found: check the box and the dataset")

    daily = sst.where(is_coastal).mean(dim=["latitude", "longitude"]) - KELVIN
    years = np.unique(daily["time"].dt.year.values)
    if years[0] != FIRST_YEAR or years[-1] != LAST_YEAR:
        raise SystemExit(
            f"Dataset covers {years[0]}-{years[-1]}, not {FIRST_YEAR}-{LAST_YEAR}"
        )

    # Mean of the yearly monthly means, so every year weighs the same
    monthly = daily.resample(time="1MS").mean()
    normals = monthly.groupby("time.month").mean()
    months = [round(float(value), 1) for value in normals.values]
    if len(months) != 12 or any(np.isnan(months)):
        raise SystemExit(f"Expected 12 monthly values, got {months}")

    output = {
        "source": "E.U. Copernicus Marine Service Information",
        "product": PRODUCT_ID,
        "productTitle": "Mediterranean Sea - High Resolution L4 Sea Surface Temperature Reprocessed",
        "doi": DOI,
        "sourceUrl": f"https://doi.org/{DOI}",
        "period": {"from": FIRST_YEAR, "to": LAST_YEAR},
        "area": {
            "west": WEST,
            "east": EAST,
            "south": SOUTH,
            "north": NORTH,
            "coastCells": COAST_CELLS,
            "cellCount": cell_count,
        },
        "computedOn": date.today().isoformat(),
        "months": months,
    }
    OUT_PATH.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n")
    print(f"{cell_count} coastal cells, {FIRST_YEAR}-{LAST_YEAR}: {months}")
    print(f"Saved {OUT_PATH}")


if __name__ == "__main__":
    main()
