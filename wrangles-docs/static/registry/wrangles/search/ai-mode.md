---
schema_version: '0.2'
type: wrangle
id: null
wrangle_name: ai_mode
namespace: search
title: Ai Mode
description: >-
  Retrieve Google AI Mode Markdown and metadata. Use standardize.clean and extract.ai afterwards for
  cleanup and structuring.
wrangle_key: search.ai_mode
aliases: []
slug: search/ai-mode
status: active
visibility: public
recipe_writer:
  eligible: false
  reason: Automatically documented from schema; execution eligibility requires review.
tags:
  - search
runtime:
  package: wrangles
  symbol: wrangles.recipe_wrangles.search.ai_mode
  contract_status: verified
access:
  ai_powered: null
  requires_account: null
  requires_subscription: null
  requires_external_api_key: null
capabilities:
  if: true
  where: true
  where_params: true
parameters:
  - name: queries
    description: Column containing one query string per row. Explode query lists before searching.
    param_group: Options
    schema:
      type: string
      description: Column containing one query string per row. Explode query lists before searching.
    runtime_required: true
    required: true
  - name: id
    description: Input row ID column, retained in metadata.input_row_id.
    param_group: Options
    schema:
      type: string
      description: Input row ID column, retained in metadata.input_row_id.
    runtime_required: true
    required: true
  - name: output
    description: |-
      Outputs are ordered [ai_mode_results, ai_mode_metadata]. The first is
      the untouched Markdown body; the optional second is the YAML frontmatter
      as a JSON-compatible dictionary, with query, query_index, input_row_id,
      search_id, status and error. Search requests output=md. It does not parse
      headings, select references, clean the body or extract prices. Blank
      queries have status Skipped. Missing/malformed metadata, provider errors
      and empty successful answers are explicit errors; non-success rows must
      not be passed to extraction. query_config and the previous three-output
      compact/complete/Markdown contract are no longer supported.
    param_group: I/O
    schema:
      oneOf:
        - type: string
          minLength: 1
        - type: array
          minItems: 1
          maxItems: 2
          uniqueItems: true
          items:
            type: string
            minLength: 1
      description: |-
        Outputs are ordered [ai_mode_results, ai_mode_metadata]. The first is
        the untouched Markdown body; the optional second is the YAML frontmatter
        as a JSON-compatible dictionary, with query, query_index, input_row_id,
        search_id, status and error. Search requests output=md. It does not parse
        headings, select references, clean the body or extract prices. Blank
        queries have status Skipped. Missing/malformed metadata, provider errors
        and empty successful answers are explicit errors; non-success rows must
        not be passed to extraction. query_config and the previous three-output
        compact/complete/Markdown contract are no longer supported.
    runtime_required: false
    required: true
    runtime_default: null
  - name: client
    description: The client parameter.
    param_group: Options
    schema:
      type: string
      enum:
        - serpapi
      default: serpapi
    runtime_required: false
    required: false
    runtime_default: null
  - name: api_key
    description: Search key; defaults to SERPAPI_API_KEY.
    param_group: Options
    schema:
      type: string
      description: Search key; defaults to SERPAPI_API_KEY.
    runtime_required: false
    required: false
    runtime_default: null
  - name: threads
    description: The threads parameter.
    param_group: Options
    schema:
      type: integer
      minimum: 1
      default: 10
    runtime_required: false
    required: false
  - name: include_raw_response
    description: >-
      Retain the untouched Markdown response including frontmatter under metadata.raw_response for
      trial capture and replay.
    param_group: Options
    schema:
      type: boolean
      default: false
      description: >-
        Retain the untouched Markdown response including frontmatter under metadata.raw_response for
        trial capture and replay.
    runtime_required: false
    required: false
  - name: country
    description: 'Optional country code. Alias: gl. Null or empty means omit.'
    param_group: Options
    schema:
      type:
        - string
        - 'null'
      description: 'Optional country code. Alias: gl. Null or empty means omit.'
    runtime_required: false
    required: false
  - name: gl
    description: Optional country code; omitted unless supplied.
    param_group: Options
    schema:
      type:
        - string
        - 'null'
      description: Optional country code; omitted unless supplied.
    runtime_required: false
    required: false
  - name: language
    description: 'Optional language code. Alias: hl. Null or empty means omit.'
    param_group: Options
    schema:
      type:
        - string
        - 'null'
      description: 'Optional language code. Alias: hl. Null or empty means omit.'
    runtime_required: false
    required: false
  - name: hl
    description: Optional language code; omitted unless supplied.
    param_group: Options
    schema:
      type:
        - string
        - 'null'
      description: Optional language code; omitted unless supplied.
    runtime_required: false
    required: false
  - name: location
    description: Optional city or geographic location; omitted unless supplied.
    param_group: Options
    schema:
      type:
        - string
        - 'null'
      description: Optional city or geographic location; omitted unless supplied.
    runtime_required: false
    required: false
  - name: device
    description: Optional device override.
    param_group: Options
    schema:
      type: string
      enum:
        - desktop
        - mobile
        - tablet
      description: Optional device override.
    runtime_required: false
    required: false
examples: []
sources:
  - id: schema
    resource: >-
      https://github.com/wrangleworks/WranglesPY/blob/bd5f88fba479ec406b409cb2880689c54e72b298/wrangles/recipe_wrangles/search.py
    title: WranglesPY schema
configuration_schema:
  type: object
  catalog_id: '154'
  status: active
  description: >-
    Retrieve Google AI Mode Markdown and metadata. Use standardize.clean and extract.ai afterwards
    for cleanup and structuring.
  additionalProperties: false
  required:
    - queries
    - id
    - output
  properties:
    queries:
      type: string
      description: Column containing one query string per row. Explode query lists before searching.
    id:
      type: string
      description: Input row ID column, retained in metadata.input_row_id.
    output:
      oneOf:
        - type: string
          minLength: 1
        - type: array
          minItems: 1
          maxItems: 2
          uniqueItems: true
          items:
            type: string
            minLength: 1
      description: |-
        Outputs are ordered [ai_mode_results, ai_mode_metadata]. The first is
        the untouched Markdown body; the optional second is the YAML frontmatter
        as a JSON-compatible dictionary, with query, query_index, input_row_id,
        search_id, status and error. Search requests output=md. It does not parse
        headings, select references, clean the body or extract prices. Blank
        queries have status Skipped. Missing/malformed metadata, provider errors
        and empty successful answers are explicit errors; non-success rows must
        not be passed to extraction. query_config and the previous three-output
        compact/complete/Markdown contract are no longer supported.
    client:
      type: string
      enum:
        - serpapi
      default: serpapi
    api_key:
      type: string
      description: Search key; defaults to SERPAPI_API_KEY.
    threads:
      type: integer
      minimum: 1
      default: 10
    include_raw_response:
      type: boolean
      default: false
      description: >-
        Retain the untouched Markdown response including frontmatter under metadata.raw_response for
        trial capture and replay.
    country:
      type:
        - string
        - 'null'
      description: 'Optional country code. Alias: gl. Null or empty means omit.'
    gl:
      type:
        - string
        - 'null'
      description: Optional country code; omitted unless supplied.
    language:
      type:
        - string
        - 'null'
      description: 'Optional language code. Alias: hl. Null or empty means omit.'
    hl:
      type:
        - string
        - 'null'
      description: Optional language code; omitted unless supplied.
    location:
      type:
        - string
        - 'null'
      description: Optional city or geographic location; omitted unless supplied.
    device:
      type: string
      enum:
        - desktop
        - mobile
        - tablet
      description: Optional device override.
    if:
      $ref: '#/$defs/wrangles/commonProperties/if'
    where:
      $ref: '#/$defs/wrangles/commonProperties/where'
    where_params:
      $ref: '#/$defs/wrangles/commonProperties/where_params'
schema_origin: upstream-docstring
schema_adjustments: []
---

# AI Mode

Retrieve a Google AI Mode answer for each search query using SerpAPI. The wrangle returns the original Markdown answer and, optionally, a metadata dictionary.

Use `standardize.clean` afterwards to clean supported formatting, and `extract.ai` to turn the answer into structured fields.

## Examples

### Search for product information

Search for a product using its manufacturer, part number and description.

Set `SERPAPI_API_KEY` in the execution environment before running this recipe. Each nonblank query makes a live search request.

#### Recipe

```yaml
wrangles:
  - search.ai_mode:
      queries: Search Query
      id: Row ID
      output:
        - AI Mode Results
        - AI Mode Metadata
      client: serpapi
      threads: 5
```

<div className="ww-sample-grid">

<div className="ww-sample-panel">

##### Input Sample

| Row ID | Search Query |
| --- | --- |
| 1 | Search for INA NATV6-PP-A yoke type track rollers. Summarize the product description, specifications and supplier pricing. Include source links. |
| 2 | Search for RENOLD GY08B2S26I duplex connecting link. Summarize the product description, specifications and supplier pricing. Include source links. |
| 3 | Search for Belden FI3F001N0W fiber optic cable. Summarize the product description, specifications and supplier pricing. Include source links. |

</div>

<div className="ww-sample-panel">

##### Output Sample

_No captured output is available for these product queries. Run the recipe with your SerpAPI credentials to obtain live results._

</div>

</div>

#### Output columns

The input columns remain in the result. Two columns are added:

| Column | Type | Contents |
| --- | --- | --- |
| AI Mode Results | String | The original Markdown answer, including its headings, tables, links and citations. |
| AI Mode Metadata | Dictionary | Provider metadata and request information, including `query`, `query_index`, `input_row_id`, `search_id`, `status` and `error`. |

Live answers vary by query, provider, location and time.

### Example Markdown response

The following excerpt comes from the repository's synthetic response fixture. It demonstrates the output format; it is not a captured result for the three product queries above. The `.invalid` addresses are example domains.

```markdown
### Product Description

The [Example P12Go to product viewer dialog for this item.](https://www.google.com/search?ibp=oshop&prds=productid:123) supplies regulated power.

### Specifications

- Voltage: $12\text{ VDC}$
- Pitch: $\frac{1}{2}\text{ in}$
- Symbol: \u03bc

### Pricing

| Supplier | Price | Source |
| --- | --- | --- |
| Supplier A | $13.15 USD per pack of 10, excluding VAT | [Product page](https://supplier.invalid/item?variant=1&currency=USD&srsltid=tracking) |
| Supplier A | $12.00 USD per pack of 10 for 5+ packs | [Same product](https://supplier.invalid/item?variant=1&currency=USD) |

### Results Summary

Three references and two prices found.

### References

[0] [Manufacturer](https://maker.invalid/specs) — Example P12 specifications.
[1] [Supplier A](https://supplier.invalid/item?variant=1&currency=USD) — Example P12 product.
[2] [Unrelated dictionary](https://dictionary.invalid/product) — Definition of product.
```

`search.ai_mode` preserves this Markdown. It does not clean the description, interpret prices, remove irrelevant references or split the answer into structured fields. YAML frontmatter from the provider response is returned separately in the metadata column.

### Clean supported formatting

Add `standardize.clean` after the search to convert supported Unicode escapes and LaTeX formatting while preserving Markdown line breaks.

```yaml
wrangles:
  - search.ai_mode:
      queries: Search Query
      id: Row ID
      output:
        - AI Mode Results
        - AI Mode Metadata
      client: serpapi
      threads: 5

  - standardize.clean:
      input: AI Mode Results
      output: Cleaned AI Mode Results
      unescape_unicode: true
      latex_to_text: true
      collapse_whitespace: false
      trim: false
      uncurl_quotes: false
      unescape_html: false
```

| Fixture text | Cleaned value |
| --- | --- |
| `$12\text{ VDC}$` | `12 VDC` |
| `\u03bc` | `μ` |

This cleans supported formatting. It does not perform product matching, source validation or price extraction.

## Status and extraction

Blank queries are skipped without a provider request. Check `AI Mode Metadata.status` and `AI Mode Metadata.error` before passing results to extraction.

Only successful, nonempty answers should enter `extract.ai`.

For a complete product-enrichment pipeline, the upstream example combines:

1. Query generation from manufacturer, part number and description.
2. Retrieval with `search.ai_mode`.
3. Description-link preparation and formatting cleanup.
4. Structured extraction with `extract.ai`.
5. Reference and offer validation.
6. Excel and JSON exports.

The complete pipeline requires `SERPAPI_API_KEY` for search and `OPENAI_API_KEY` for extraction. Its custom helper functions are supplied by the accompanying Python runner.

## Source examples

- [Complete recipe](https://github.com/wrangleworks/WranglesPY/blob/main/tests/fixtures/search_ai_mode/search_ai_mode_test.recipe)
- [Python runner and product inputs](https://github.com/wrangleworks/WranglesPY/blob/main/tests/fixtures/search_ai_mode/run_search_ai_mode.py)
- [Synthetic Markdown response](https://github.com/wrangleworks/WranglesPY/blob/main/tests/fixtures/search_ai_mode/response.md)
- [AI Mode usage guide](https://github.com/wrangleworks/WranglesPY/blob/main/docs/search_ai_mode.md)
