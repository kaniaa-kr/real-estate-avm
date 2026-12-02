from __future__ import annotations

from pathlib import Path

import pandas as pd

REPO_ROOT: Path = Path(__file__).resolve().parents[1]
DEFAULT_DATA_PATH: Path = REPO_ROOT / "data" / "raw" / "train.csv"


def load_ames_raw(path: str | Path | None = None) -> pd.DataFrame:
    """
    Memuat data mentah Ames Housing (``train.csv``) tanpa mengubah isinya.

    Pembacaan default ``pandas.read_csv()`` memperlakukan string seperti
    ``"None"``, ``"NA"``, ``"N/A"``, dan ``"null"`` sebagai nilai kosong.
    Pada dataset Ames, ``"None"`` adalah kategori sah yang berarti
    "rumah tidak memiliki fasilitas tersebut" (misalnya ``MasVnrType``,
    ``PoolQC``, ``Alley``). Jika dibaca dengan default, ratusan kategori
    ``"None"`` berubah menjadi ``NaN`` dan imputer akan mengisinya dengan
    nilai yang salah (``MasVnrType`` menjadi ``BrkFace``).

    Karena itu pembacaan memakai ``keep_default_na=False`` agar token NA
    bawaan pandas tidak aktif, lalu hanya ``"NA"`` yang tetap dianggap
    missing murni. Ini mengikuti temuan QA di ``01_eda.ipynb`` sel #3-#4.

    Parameters
    ----------
    path : str | pathlib.Path | None
        Lokasi file CSV. Jika ``None``, dipakai
        ``<root repo>/data/raw/train.csv``.

    Returns
    -------
    pandas.DataFrame
        Seluruh baris dan kolom data mentah, termasuk ``Id`` dan
        ``SalePrice``. Fungsi ini tidak membuang kolom dan tidak melakukan
        train-test split.
    """
    csv_path = Path(path) if path is not None else DEFAULT_DATA_PATH
    return pd.read_csv(csv_path, keep_default_na=False, na_values=["NA"])
