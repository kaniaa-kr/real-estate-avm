"""Reproduksi hasil pemodelan Role 4 dari data mentah.

Default: bangun ulang pipeline untuk dua model terpilih yang tercatat di
``models/model_meta_v1.json`` (Skenario 2/ui10 dan benchmark Skenario 1/full),
fit pada data latih, evaluasi sekali pada test, lalu bandingkan metrik dan
interval dengan meta memakai toleransi 1e-4.

Opsi ``--full-cv``: ulangi pencarian GridSearchCV untuk 4 model x 2 skenario
seperti di notebook, bandingkan model/hyperparameter terpilih dengan meta,
lalu evaluasi test.

Jalankan dari root repo:

    python scripts/reproduce_results.py
    python scripts/reproduce_results.py --full-cv

Exit code 0 jika semua cocok; 1 jika ada perbedaan.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Lasso, LinearRegression, Ridge
from sklearn.model_selection import GridSearchCV, KFold, train_test_split
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src.config import RANDOM_STATE, TARGET, TEST_SIZE  # noqa: E402
from src.data import load_ames_raw  # noqa: E402
from src.evaluation import (  # noqa: E402
    apply_interval,
    coverage,
    full_metrics,
    oof_residuals,
    ui_columns,
)
from src.preprocessing import build_preprocessor  # noqa: E402

TOLERANCE = 1e-4
COMPLEXITY = {"OLS": 1, "Ridge": 1, "Lasso": 1, "Random Forest": 2}


def _model_factory(algorithm: str):
    """Estimator dasar dengan pengaturan yang sama seperti notebook."""
    if algorithm == "OLS":
        return LinearRegression()
    if algorithm == "Ridge":
        return Ridge()
    if algorithm == "Lasso":
        return Lasso(max_iter=50000)
    if algorithm == "Random Forest":
        return RandomForestRegressor(
            n_estimators=100, random_state=RANDOM_STATE, n_jobs=1
        )
    raise ValueError(f"Algoritma tidak dikenal: {algorithm}")


def _model_grids() -> dict[str, tuple[object, dict, bool]]:
    """Grid hyperparameter identik dengan notebook 03."""
    return {
        "OLS": (LinearRegression(), {}, True),
        "Ridge": (Ridge(), {"model__alpha": np.logspace(-2, 3, 11)}, True),
        "Lasso": (
            Lasso(max_iter=50000),
            {"model__alpha": np.logspace(-4, -1, 8)},
            True,
        ),
        "Random Forest": (
            RandomForestRegressor(
                n_estimators=100, random_state=RANDOM_STATE, n_jobs=1
            ),
            {
                "model__max_depth": [8, 10, 12],
                "model__min_samples_leaf": [1, 3, 5],
                "model__max_features": [0.5, 1.0],
            },
            False,
        ),
    }


def _build_pipeline(
    feature_set: str, for_linear: bool, algorithm: str, best_params: dict
) -> Pipeline:
    """Bangun pipeline dengan hyperparameter terpilih dari meta."""
    pipe = Pipeline(
        [
            ("preprocess", build_preprocessor(feature_set=feature_set, for_linear=for_linear)),
            ("model", clone(_model_factory(algorithm))),
        ]
    )
    pipe.set_params(**best_params)
    return pipe


def _prepare_data() -> tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """Loader benar, split tetap, dan buang outlier hanya dari data latih."""
    df = load_ames_raw()
    y = np.log1p(df[TARGET])
    X = df.drop(columns=[TARGET])
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE
    )

    outlier_mask = (X_train["GrLivArea"] > 4000) & (np.expm1(y_train) < 300000)
    X_train, y_train = X_train[~outlier_mask], y_train[~outlier_mask]
    return X_train, X_test, y_train, y_test


def _params_match(actual: dict, expected: dict) -> bool:
    """Bandingkan dict hyperparameter; angka memakai toleransi 1e-4."""
    if set(actual) != set(expected):
        return False
    for key in expected:
        a, e = actual[key], expected[key]
        if isinstance(e, (int, float, np.integer, np.floating)) and not isinstance(e, bool):
            if abs(float(a) - float(e)) > TOLERANCE:
                return False
        elif a != e:
            return False
    return True


def _fit_selected_from_meta(
    meta: dict,
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
) -> dict[str, tuple[Pipeline, pd.DataFrame]]:
    """Fit model terpilih yang tercatat di meta tanpa mengulang CV."""
    selected = meta.get("selected_models")
    if not selected:
        raise SystemExit("Meta tidak memiliki kunci 'selected_models'.")

    fitted: dict[str, tuple[Pipeline, pd.DataFrame]] = {}
    for key, spec in selected.items():
        feature_set = spec["feature_set"]
        X_fit = X_train if feature_set == "full" else X_train[ui_columns()]
        X_eval = X_test if feature_set == "full" else X_test[ui_columns()]
        pipe = _build_pipeline(
            feature_set=feature_set,
            for_linear=bool(spec["for_linear"]),
            algorithm=spec["algorithm"],
            best_params=spec["best_params"],
        )
        pipe.fit(X_fit, y_train)
        fitted[key] = (pipe, X_eval)
    return fitted


def _run_full_cv(
    meta: dict,
    X_train: pd.DataFrame,
    y_train: pd.Series,
) -> bool:
    """Ulangi GridSearchCV dan bandingkan model terpilih dengan meta."""
    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    ui_cols = ui_columns()
    scenarios = {1: ("full", X_train), 2: ("ui10", X_train[ui_cols])}

    fitted_gs: dict[tuple[int, str], GridSearchCV] = {}
    rows: list[dict] = []
    for scenario, (feature_set, Xs) in scenarios.items():
        for name, (estimator, grid, for_linear) in _model_grids().items():
            pipe = Pipeline(
                [
                    (
                        "preprocess",
                        build_preprocessor(feature_set=feature_set, for_linear=for_linear),
                    ),
                    ("model", clone(estimator)),
                ]
            )
            gs = GridSearchCV(
                pipe,
                grid,
                cv=cv,
                scoring="neg_root_mean_squared_error",
                n_jobs=-1,
                refit=True,
            )
            gs.fit(Xs, y_train)
            fitted_gs[(scenario, name)] = gs
            rows.append(
                {
                    "scenario": scenario,
                    "model": name,
                    "rmsle_cv": float(-gs.best_score_),
                    "best_params": gs.best_params_,
                }
            )

    cv_table = pd.DataFrame(rows)
    s2 = cv_table[cv_table["scenario"] == 2].copy()
    s2["complexity"] = s2["model"].map(COMPLEXITY)
    best_cv = float(s2["rmsle_cv"].min())
    candidates = s2[s2["rmsle_cv"] <= best_cv * 1.01]
    chosen = str(candidates.sort_values(["complexity", "rmsle_cv"]).iloc[0]["model"])
    bench = str(
        cv_table[cv_table["scenario"] == 1].sort_values("rmsle_cv").iloc[0]["model"]
    )

    print("Tabel CV hasil --full-cv:")
    print(cv_table.to_string(index=False, float_format=lambda v: f"{v:.6f}"))
    print()

    selected_specs = meta.get("selected_models", {})
    checks: list[tuple[str, bool, str]] = []
    expected_ui = selected_specs.get("test_10_features", {})
    expected_full = selected_specs.get("benchmark_full_features", {})

    checks.append(
        (
            "algoritma ui10",
            chosen == expected_ui.get("algorithm"),
            f"ulang={chosen}, meta={expected_ui.get('algorithm')}",
        )
    )
    checks.append(
        (
            "algoritma full",
            bench == expected_full.get("algorithm"),
            f"ulang={bench}, meta={expected_full.get('algorithm')}",
        )
    )
    checks.append(
        (
            "hyperparameter ui10",
            _params_match(
                fitted_gs[(2, chosen)].best_params_,
                expected_ui.get("best_params", {}),
            ),
            f"ulang={fitted_gs[(2, chosen)].best_params_}, meta={expected_ui.get('best_params')}",
        )
    )
    checks.append(
        (
            "hyperparameter full",
            _params_match(
                fitted_gs[(1, bench)].best_params_,
                expected_full.get("best_params", {}),
            ),
            f"ulang={fitted_gs[(1, bench)].best_params_}, meta={expected_full.get('best_params')}",
        )
    )
    checks.append(
        (
            "RMSLE CV ui10",
            abs(float(-fitted_gs[(2, chosen)].best_score_) - float(expected_ui.get("cv_rmsle", np.inf)))
            <= TOLERANCE,
            f"ulang={float(-fitted_gs[(2, chosen)].best_score_):.6f}, meta={expected_ui.get('cv_rmsle')}",
        )
    )
    checks.append(
        (
            "RMSLE CV full",
            abs(float(-fitted_gs[(1, bench)].best_score_) - float(expected_full.get("cv_rmsle", np.inf)))
            <= TOLERANCE,
            f"ulang={float(-fitted_gs[(1, bench)].best_score_):.6f}, meta={expected_full.get('cv_rmsle')}",
        )
    )

    all_ok = True
    for name, ok, detail in checks:
        all_ok = all_ok and ok
        print(f"[{'OK' if ok else 'BEDA'}] {name}: {detail}")

    return all_ok


def _append_comparison(
    rows: list[dict],
    section: str,
    metric: str,
    actual: float,
    expected: float,
    decimals: int | None,
) -> bool:
    actual_cmp = round(float(actual), decimals) if decimals is not None else float(actual)
    expected_cmp = float(expected)
    diff = abs(actual_cmp - expected_cmp)
    ok = diff <= TOLERANCE
    rows.append(
        {
            "Bagian": section,
            "Metrik": metric,
            "Hitung ulang": actual_cmp,
            "Meta": expected_cmp,
            "Selisih": diff,
            "Status": "OK" if ok else "BEDA",
        }
    )
    return ok


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--full-cv",
        action="store_true",
        help="Ulangi pencarian GridSearchCV 4 model x 2 skenario sebelum evaluasi.",
    )
    parser.add_argument(
        "--meta",
        default=os.environ.get("META_PATH", "models/model_meta_v1.json"),
        help="Path meta JSON (default: env META_PATH atau models/model_meta_v1.json).",
    )
    args = parser.parse_args()

    meta_path = Path(args.meta)
    if not meta_path.is_absolute():
        meta_path = ROOT / meta_path
    meta = json.loads(meta_path.read_text(encoding="utf-8"))

    X_train, X_test, y_train, y_test = _prepare_data()
    ui_cols = ui_columns()

    cv_ok = True
    if args.full_cv:
        cv_ok = _run_full_cv(meta, X_train, y_train)

    # Pipeline terpilih di-fit pada seluruh data latih, lalu dievaluasi sekali
    # pada test. Ini juga dipakai setelah --full-cv karena hyperparameternya
    # sudah dibandingkan dengan meta.
    fitted = _fit_selected_from_meta(meta, X_train, X_test, y_train)

    comparison_rows: list[dict] = []
    metrics_by_section: dict[str, dict] = {}

    for key, (pipe, X_eval) in fitted.items():
        metrics_by_section[key] = full_metrics(y_test, pipe.predict(X_eval))

    ui_pipe, ui_x_eval = fitted["test_10_features"]
    ui_metrics = metrics_by_section["test_10_features"]
    ui_pred_log = ui_pipe.predict(ui_x_eval)

    cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    res = oof_residuals(ui_pipe, X_train[ui_cols], y_train, cv)
    q_low, q_high = (float(v) for v in np.percentile(res, [5, 95]))
    low, _, high = apply_interval(ui_pred_log, q_low, q_high)
    test_coverage = coverage(np.expm1(y_test), low, high)

    all_ok = cv_ok
    for section, metrics in metrics_by_section.items():
        expected = meta["metrics"][section]
        for name, decimals in [
            ("rmsle", 4),
            ("mae_usd", 0),
            ("rmse_usd", 0),
            ("r2", 4),
        ]:
            all_ok = (
                _append_comparison(
                    comparison_rows,
                    section,
                    name,
                    metrics[name],
                    expected[name],
                    decimals,
                )
                and all_ok
            )

    interval = meta["interval"]
    all_ok = _append_comparison(
        comparison_rows, "interval", "q_low", q_low, interval["q_low"], None
    ) and all_ok
    all_ok = _append_comparison(
        comparison_rows, "interval", "q_high", q_high, interval["q_high"], None
    ) and all_ok
    all_ok = _append_comparison(
        comparison_rows,
        "interval",
        "test_coverage",
        test_coverage,
        interval["test_coverage"],
        None,
    ) and all_ok

    table = pd.DataFrame(comparison_rows)
    print()
    print("Tabel perbandingan hasil hitung ulang vs meta:")
    print(table.to_string(index=False, float_format=lambda v: f"{v:.6f}"))
    print()

    if all_ok:
        print("SEMUA COCOK: hasil reproduksi berada dalam toleransi 1e-4.")
        return 0

    print("TIDAK COCOK: ada nilai di luar toleransi 1e-4.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
