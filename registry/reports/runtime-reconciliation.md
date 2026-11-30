# Wrangles Registry Source Reconciliation

Generated file. Do not edit directly.

- Runtime version: `1.20.5`
- Runtime source: [`6d5a67eeae557c4db9703b32056543ae8fb0a8d8`](https://github.com/wrangleworks/WranglesPY/commit/6d5a67eeae557c4db9703b32056543ae8fb0a8d8)
- Registry version: `0.3.1`
- Runtime entries: 114
- Embedded Python schema docstrings: 112
- Registry entries: 114
- Verified Registry entries: 114
- Unmodified upstream schemas (plus shared controls): 108
- Upstream schemas with explicit syntax corrections: 5
- Explicit alias/signature-derived fallbacks: 2
- Runtime entries without Registry entries: 0

The compiler reconciles Registry records directly with the pinned WranglesPY
runtime manifest. Signature-owned names, required status, defaults, symbols,
and common-control capabilities must agree. Full-schema drift is a build failure.
Upstream contradictions and explicit compatibility corrections are reported
separately below, not counted as Registry drift or silently discarded.

## Normalized Registry entries

| Registry key | Matched runtime key | Status | Runtime issues | Embedded schema differences |
| --- | --- | --- | ---: | ---: |
| `accordion` | `accordion` | verified | 0 | 0 |
| `ai.agent` | `ai.agent` | verified | 0 | 0 |
| `ai.answers` | `ai.answers` | verified | 0 | 0 |
| `ai.choose` | `ai.choose` | verified | 0 | 0 |
| `ai.decisions` | `ai.decisions` | verified | 0 | 0 |
| `ai.score` | `ai.score` | verified | 0 | 0 |
| `ai.skill` | `ai.skill` | verified | 0 | 0 |
| `ai.true_false` | `ai.true_false` | verified | 0 | 0 |
| `batch` | `batch` | verified | 0 | 0 |
| `classify` | `classify` | verified | 0 | 0 |
| `clean_whitespaces` | `clean_whitespaces` | verified | 0 | 0 |
| `compare.lists` | `compare.lists` | verified | 0 | 0 |
| `compare.text` | `compare.text` | verified | 0 | 0 |
| `compute.case_when` | `compute.case_when` | verified | 0 | 0 |
| `compute.score_search_results` | `compute.score_search_results` | verified | 0 | 0 |
| `concurrent` | `concurrent` | verified | 0 | 0 |
| `convert.case` | `convert.case` | verified | 0 | 0 |
| `convert.data_type` | `convert.data_type` | verified | 0 | 0 |
| `convert.fraction_to_decimal` | `convert.fraction_to_decimal` | verified | 0 | 0 |
| `convert.from_json` | `convert.from_json` | verified | 0 | 0 |
| `convert.from_yaml` | `convert.from_yaml` | verified | 0 | 0 |
| `convert.parse` | `convert.parse` | verified | 0 | 0 |
| `convert.to_json` | `convert.to_json` | verified | 0 | 0 |
| `convert.to_yaml` | `convert.to_yaml` | verified | 0 | 0 |
| `copy` | `copy` | verified | 0 | 0 |
| `create.bins` | `create.bins` | verified | 0 | 0 |
| `create.column` | `create.column` | verified | 0 | 0 |
| `create.embeddings` | `create.embeddings` | verified | 0 | 0 |
| `create.guid` | `create.guid` | verified | 0 | 0 |
| `create.hash` | `create.hash` | verified | 0 | 0 |
| `create.index` | `create.index` | verified | 0 | 0 |
| `create.jinja` | `create.jinja` | verified | 0 | 0 |
| `create.uuid` | `create.uuid` | verified | 0 | 0 |
| `date_calculator` | `date_calculator` | verified | 0 | 0 |
| `drop` | `drop` | verified | 0 | 0 |
| `explode` | `explode` | verified | 0 | 0 |
| `extract.address` | `extract.address` | verified | 0 | 0 |
| `extract.ai` | `extract.ai` | verified | 0 | 0 |
| `extract.attributes` | `extract.attributes` | verified | 0 | 0 |
| `extract.brackets` | `extract.brackets` | verified | 0 | 0 |
| `extract.codes` | `extract.codes` | verified | 0 | 0 |
| `extract.custom` | `extract.custom` | verified | 0 | 0 |
| `extract.date_properties` | `extract.date_properties` | verified | 0 | 0 |
| `extract.date_range` | `extract.date_range` | verified | 0 | 0 |
| `extract.html` | `extract.html` | verified | 0 | 0 |
| `extract.properties` | `extract.properties` | verified | 0 | 0 |
| `extract.regex` | `extract.regex` | verified | 0 | 0 |
| `filter` | `filter` | verified | 0 | 0 |
| `format.dates` | `format.dates` | verified | 0 | 0 |
| `format.pad` | `format.pad` | verified | 0 | 0 |
| `format.prefix` | `format.prefix` | verified | 0 | 0 |
| `format.price_breaks` | `format.price_breaks` | verified | 0 | 0 |
| `format.remove_duplicates` | `format.remove_duplicates` | verified | 0 | 0 |
| `format.significant_figures` | `format.significant_figures` | verified | 0 | 0 |
| `format.suffix` | `format.suffix` | verified | 0 | 0 |
| `format.trim` | `format.trim` | verified | 0 | 0 |
| `generate.ai` | `generate.ai` | verified | 0 | 0 |
| `huggingface` | `huggingface` | verified | 0 | 0 |
| `log` | `log` | verified | 0 | 0 |
| `lookup` | `lookup` | verified | 0 | 0 |
| `lookup.key` | `lookup.key` | verified | 0 | 0 |
| `lookup.semantic` | `lookup.semantic` | verified | 0 | 0 |
| `math` | `math` | verified | 0 | 0 |
| `maths` | `maths` | verified | 0 | 0 |
| `matrix` | `matrix` | verified | 0 | 0 |
| `merge.coalesce` | `merge.coalesce` | verified | 0 | 0 |
| `merge.concatenate` | `merge.concatenate` | verified | 0 | 0 |
| `merge.dictionaries` | `merge.dictionaries` | verified | 0 | 0 |
| `merge.key_value_pairs` | `merge.key_value_pairs` | verified | 0 | 0 |
| `merge.lists` | `merge.lists` | verified | 0 | 0 |
| `merge.to_dict` | `merge.to_dict` | verified | 0 | 0 |
| `merge.to_list` | `merge.to_list` | verified | 0 | 0 |
| `python` | `python` | verified | 0 | 0 |
| `recipe` | `recipe` | verified | 0 | 0 |
| `reindex` | `reindex` | verified | 0 | 0 |
| `remove_words` | `remove_words` | verified | 0 | 0 |
| `rename` | `rename` | verified | 0 | 0 |
| `replace` | `replace` | verified | 0 | 0 |
| `round` | `round` | verified | 0 | 0 |
| `search.ai_mode` | `search.ai_mode` | verified | 0 | 0 |
| `search.find_links` | `search.find_links` | verified | 0 | 0 |
| `search.retrieve_link_content` | `search.retrieve_link_content` | verified | 0 | 0 |
| `select.columns` | `select.columns` | verified | 0 | 0 |
| `select.dictionary_element` | `select.dictionary_element` | verified | 0 | 0 |
| `select.element` | `select.element` | verified | 0 | 0 |
| `select.group_by` | `select.group_by` | verified | 0 | 0 |
| `select.head` | `select.head` | verified | 0 | 0 |
| `select.highest_confidence` | `select.highest_confidence` | verified | 0 | 0 |
| `select.left` | `select.left` | verified | 0 | 0 |
| `select.length` | `select.length` | verified | 0 | 0 |
| `select.list_element` | `select.list_element` | verified | 0 | 0 |
| `select.right` | `select.right` | verified | 0 | 0 |
| `select.sample` | `select.sample` | verified | 0 | 0 |
| `select.substring` | `select.substring` | verified | 0 | 0 |
| `select.tail` | `select.tail` | verified | 0 | 0 |
| `select.threshold` | `select.threshold` | verified | 0 | 0 |
| `similarity` | `similarity` | verified | 0 | 0 |
| `sort` | `sort` | verified | 0 | 0 |
| `split.dictionary` | `split.dictionary` | verified | 0 | 0 |
| `split.list` | `split.list` | verified | 0 | 0 |
| `split.text` | `split.text` | verified | 0 | 0 |
| `split.tokenize` | `split.tokenize` | verified | 0 | 0 |
| `sql` | `sql` | verified | 0 | 0 |
| `standardize` | `standardize` | verified | 0 | 0 |
| `standardize.clean` | `standardize.clean` | verified | 0 | 0 |
| `standardize.custom` | `standardize.custom` | verified | 0 | 0 |
| `standardize.replace` | `standardize.replace` | verified | 0 | 0 |
| `structure.split_dictionary` | `structure.split_dictionary` | verified | 0 | 0 |
| `structure.split_list` | `structure.split_list` | verified | 0 | 0 |
| `structure.split_text` | `structure.split_text` | verified | 0 | 0 |
| `structure.tokenize` | `structure.tokenize` | verified | 0 | 0 |
| `translate` | `translate` | verified | 0 | 0 |
| `transpose` | `transpose` | verified | 0 | 0 |
| `try` | `try` | verified | 0 | 0 |

## Embedded Python schema differences

| Registry key | Difference | Parameter | Detail |
| --- | --- | --- | --- |
| — | none | — | — |

## Upstream schema issues and compatibility corrections

These are limitations of the pinned upstream source, not claims of full runtime
correctness. Schema requiredness is preserved independently from Python requiredness.

| Wrangle | Issue | Parameter | Detail |
| --- | --- | --- | --- |
| `batch` | signature_parameter_not_declared_by_schema | use_multiprocessing | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `compare.lists` | upstream_required_mismatch | method | Python required=false; schema required=true |
| `compare.text` | upstream_required_mismatch | method | Python required=false; schema required=true |
| `concurrent` | signature_parameter_not_declared_by_schema | use_multiprocessing | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `convert.case` | upstream_required_mismatch | case | Python required=false; schema required=true |
| `convert.data_type` | upstream_required_mismatch | data_type | Python required=false; schema required=true |
| `convert.data_type` | upstream_invalid_schema_type | — | JSON Schema has no datetime primitive; JSON timestamps use string. |
| `convert.to_yaml` | signature_parameter_not_declared_by_schema | allow_unicode | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `copy` | upstream_required_mismatch | input | Python required=false; schema required=true |
| `copy` | upstream_required_mismatch | output | Python required=false; schema required=true |
| `create.hash` | upstream_required_mismatch | output | Python required=true; schema required=false |
| `explode` | signature_parameter_not_declared_by_schema | where | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `extract.address` | upstream_required_mismatch | dataType | Python required=true; schema required=false |
| `extract.date_range` | upstream_required_mismatch | range | Python required=false; schema required=true |
| `extract.html` | upstream_required_mismatch | output | Python required=false; schema required=true |
| `format.price_breaks` | missing_upstream_schema | — | signature-derived |
| `lookup` | upstream_required_mismatch | model_id | Python required=false; schema required=true |
| `maths` | missing_upstream_schema | — | deprecated-alias:math |
| `maths` | upstream_invalid_schema_type | — | Exclude math's catalog_id from the maths alias schema. |
| `maths` | upstream_invalid_schema_type | — | Exclude math's status from the maths alias schema. |
| `merge.concatenate` | upstream_required_mismatch | char | Python required=false; schema required=true |
| `recipe` | signature_parameter_not_declared_by_schema | input | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `recipe` | signature_parameter_not_declared_by_schema | output | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `remove_words` | upstream_required_mismatch | output | Python required=false; schema required=true |
| `search.ai_mode` | upstream_required_mismatch | output | Python required=false; schema required=true |
| `search.find_links` | upstream_required_mismatch | output | Python required=false; schema required=true |
| `search.retrieve_link_content` | upstream_required_mismatch | output | Python required=false; schema required=true |
| `select.list_element` | upstream_required_mismatch | element | Python required=false; schema required=true |
| `select.substring` | upstream_required_mismatch | start | Python required=false; schema required=true |
| `select.substring` | upstream_required_mismatch | length | Python required=false; schema required=true |
| `sort` | signature_parameter_not_declared_by_schema | ignore_index | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `split.list` | upstream_invalid_schema_type | — | Normalize schema type "int" to integer. |
| `sql` | signature_parameter_not_declared_by_schema | preserve_index | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `sql` | signature_parameter_not_declared_by_schema | preserve_data_types | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `standardize` | upstream_required_mismatch | model_id | Python required=true; schema required=false |
| `standardize.custom` | upstream_required_mismatch | model_id | Python required=true; schema required=false |
| `structure.split_list` | upstream_invalid_schema_type | — | Normalize schema type "int" to integer. |
| `translate` | signature_parameter_not_declared_by_schema | case | Python accepts this parameter, but the upstream schema does not declare a constraint for it. |
| `transpose` | upstream_invalid_schema_type | — | Normalize schema type null to null. |
