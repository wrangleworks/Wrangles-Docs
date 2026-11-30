---
schema_version: '0.2'
type: wrangle
id: null
wrangle_name: answers
namespace: ai
title: Answers
description: >-
  Answers any combination of `choose`, `score`, and `true_false` questions about the input with
  structured results. Accepts multiple named questions in one provider request per row. Question
  labels determine default output names.
wrangle_key: ai.answers
aliases: []
slug: ai/answers
status: active
visibility: public
recipe_writer:
  eligible: false
  reason: Automatically documented from schema; execution eligibility requires review.
tags:
  - ai
runtime:
  package: wrangles
  symbol: wrangles.recipe_wrangles.ai.answers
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
  - name: questions
    description: Questions to answer for each input row, keyed by their distinct labels.
    param_group: Options
    schema:
      type: object
      minProperties: 1
      propertyNames:
        pattern: \S
      additionalProperties:
        oneOf:
          - type: object
            additionalProperties: false
            required:
              - instructions
              - criteria
              - type
            properties:
              type:
                type: string
                enum:
                  - choose
                description: Question type to answer; optional for a wrangle dedicated to one type.
              instructions:
                anyOf:
                  - type: string
                    pattern: \S
                  - type: object
                    minProperties: 1
                  - type: array
                    minItems: 1
                description: >-
                  Question to answer about this row's input, as text or structured instructions.
                  String values support {{ column_name }} references to the current row, with
                  non-alphanumeric characters replaced by underscores. Templates work with or
                  without for_each; missing or ambiguous references fail.
              for_each:
                type: object
                additionalProperties: false
                required:
                  - values
                  - variable
                description: >-
                  Construct one question per item in this row's source collection, except blank
                  strings. All constructed and ordinary questions share one provider request per
                  row. The output is one column matching the source collection: a list of answers
                  for a list, or a dictionary of answers retaining the original keys for a
                  dictionary. Empty or whitespace-only strings produce {} at the original key or
                  list position, without generating a provider question. Missing keys or positions
                  are not added. Other JSON values are not skipped. An empty list produces [], and
                  an empty dictionary produces {}.
                properties:
                  values:
                    type: string
                    pattern: \S
                    description: >-
                      Exact source column name, never a literal collection. Each cell must contain a
                      list or a dictionary with string keys. Use empty-string entries to reserve
                      slots that return {} without scoring. The source column can be outside the
                      selected input columns.
                  variable:
                    type: string
                    pattern: ^[A-Za-z_][A-Za-z0-9_]*$
                    description: >-
                      Local template variable for the current list item or dictionary value. Use {{
                      variable_name }} in instructions or criterion descriptions. This binding takes
                      precedence over column shorthand within this question.
              output:
                description: >-
                  Destination columns in order: choice, confidence, probabilities. Omit, use null,
                  or use a blank string for defaults. Defaults are the question label followed by
                  _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label
                  and _true_criteria for `ai.true_false`. An explicit list must name every output
                  column. With for_each, use one column name or a single-entry list; blank defaults
                  to the question label. Each answer retains value and its answer fields;
                  blank-string candidate placeholders return {}.
                type:
                  - 'null'
                  - string
                  - array
              criteria:
                type: object
                minProperties: 1
                maxProperties: 255
                propertyNames:
                  pattern: \S
                additionalProperties:
                  anyOf:
                    - type: string
                      pattern: \S
                    - type: object
                      minProperties: 1
                    - type: array
                      minItems: 1
                    - type: 'null'
                description: >-
                  Choice labels mapped to their descriptions or structured criteria. Description
                  string values support row and for_each template references; labels stay literal.
            allOf:
              - if:
                  required:
                    - for_each
                then:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                        - type: array
                          minItems: 1
                          maxItems: 1
                          items:
                            type: string
                            pattern: \S
                else:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                          pattern: ^\s*$
                        - type: array
                          minItems: 3
                          maxItems: 3
                          uniqueItems: true
                          items:
                            type: string
                            pattern: \S
          - type: object
            additionalProperties: false
            required:
              - instructions
              - criteria
              - type
            properties:
              type:
                type: string
                enum:
                  - score
                description: Question type to answer; optional for a wrangle dedicated to one type.
              instructions:
                anyOf:
                  - type: string
                    pattern: \S
                  - type: object
                    minProperties: 1
                  - type: array
                    minItems: 1
                description: >-
                  Question to answer about this row's input, as text or structured instructions.
                  String values support {{ column_name }} references to the current row, with
                  non-alphanumeric characters replaced by underscores. Templates work with or
                  without for_each; missing or ambiguous references fail.
              for_each:
                type: object
                additionalProperties: false
                required:
                  - values
                  - variable
                description: >-
                  Construct one question per item in this row's source collection, except blank
                  strings. All constructed and ordinary questions share one provider request per
                  row. The output is one column matching the source collection: a list of answers
                  for a list, or a dictionary of answers retaining the original keys for a
                  dictionary. Empty or whitespace-only strings produce {} at the original key or
                  list position, without generating a provider question. Missing keys or positions
                  are not added. Other JSON values are not skipped. An empty list produces [], and
                  an empty dictionary produces {}.
                properties:
                  values:
                    type: string
                    pattern: \S
                    description: >-
                      Exact source column name, never a literal collection. Each cell must contain a
                      list or a dictionary with string keys. Use empty-string entries to reserve
                      slots that return {} without scoring. The source column can be outside the
                      selected input columns.
                  variable:
                    type: string
                    pattern: ^[A-Za-z_][A-Za-z0-9_]*$
                    description: >-
                      Local template variable for the current list item or dictionary value. Use {{
                      variable_name }} in instructions or criterion descriptions. This binding takes
                      precedence over column shorthand within this question.
              output:
                description: >-
                  Destination columns in order: score, confidence, probabilities. Omit, use null, or
                  use a blank string for defaults. Defaults are the question label followed by
                  _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label
                  and _true_criteria for `ai.true_false`. An explicit list must name every output
                  column. With for_each, use one column name or a single-entry list; blank defaults
                  to the question label. Each answer retains value and its answer fields;
                  blank-string candidate placeholders return {}.
                type:
                  - 'null'
                  - string
                  - array
              criteria:
                type: array
                minItems: 2
                maxItems: 10
                uniqueItems: true
                items:
                  type: string
                  pattern: \S
                description: >-
                  Distinct criterion descriptions used as probability keys. For `ai.score`, order
                  defines the native zero-based score positions; no custom scale. Descriptions
                  support {{ column_name }} and local for_each variable references. Rendered
                  descriptions must remain distinct and become the probability keys.
            allOf:
              - if:
                  required:
                    - for_each
                then:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                        - type: array
                          minItems: 1
                          maxItems: 1
                          items:
                            type: string
                            pattern: \S
                else:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                          pattern: ^\s*$
                        - type: array
                          minItems: 3
                          maxItems: 3
                          uniqueItems: true
                          items:
                            type: string
                            pattern: \S
          - type: object
            additionalProperties: false
            required:
              - instructions
              - type
            properties:
              type:
                type: string
                enum:
                  - true_false
                description: Question type to answer; optional for a wrangle dedicated to one type.
              instructions:
                anyOf:
                  - type: string
                    pattern: \S
                  - type: object
                    minProperties: 1
                  - type: array
                    minItems: 1
                description: >-
                  Question to answer about this row's input, as text or structured instructions.
                  String values support {{ column_name }} references to the current row, with
                  non-alphanumeric characters replaced by underscores. Templates work with or
                  without for_each; missing or ambiguous references fail.
              for_each:
                type: object
                additionalProperties: false
                required:
                  - values
                  - variable
                description: >-
                  Construct one question per item in this row's source collection, except blank
                  strings. All constructed and ordinary questions share one provider request per
                  row. The output is one column matching the source collection: a list of answers
                  for a list, or a dictionary of answers retaining the original keys for a
                  dictionary. Empty or whitespace-only strings produce {} at the original key or
                  list position, without generating a provider question. Missing keys or positions
                  are not added. Other JSON values are not skipped. An empty list produces [], and
                  an empty dictionary produces {}.
                properties:
                  values:
                    type: string
                    pattern: \S
                    description: >-
                      Exact source column name, never a literal collection. Each cell must contain a
                      list or a dictionary with string keys. Use empty-string entries to reserve
                      slots that return {} without scoring. The source column can be outside the
                      selected input columns.
                  variable:
                    type: string
                    pattern: ^[A-Za-z_][A-Za-z0-9_]*$
                    description: >-
                      Local template variable for the current list item or dictionary value. Use {{
                      variable_name }} in instructions or criterion descriptions. This binding takes
                      precedence over column shorthand within this question.
              output:
                description: >-
                  Destination columns in order: probability_true, true_criteria. Omit, use null, or
                  use a blank string for defaults. Defaults are the question label followed by
                  _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label
                  and _true_criteria for `ai.true_false`. An explicit list must name every output
                  column. With for_each, use one column name or a single-entry list; blank defaults
                  to the question label. Each answer retains value and its answer fields;
                  blank-string candidate placeholders return {}.
                type:
                  - 'null'
                  - string
                  - array
              criteria:
                type: object
                propertyNames:
                  enum:
                    - 'true'
                    - 'false'
                additionalProperties:
                  anyOf:
                    - type: string
                      pattern: \S
                    - type: object
                      minProperties: 1
                    - type: array
                      minItems: 1
                description: >-
                  Optional criteria keyed by the strings true and false; quote these YAML keys.
                  Description string values support row and for_each template references. The
                  rendered true criterion is retained in the true_criteria output.
            allOf:
              - if:
                  required:
                    - for_each
                then:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                        - type: array
                          minItems: 1
                          maxItems: 1
                          items:
                            type: string
                            pattern: \S
                else:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                          pattern: ^\s*$
                        - type: array
                          minItems: 2
                          maxItems: 2
                          uniqueItems: true
                          items:
                            type: string
                            pattern: \S
      description: Questions to answer for each input row, keyed by their distinct labels.
    runtime_required: true
    required: true
  - name: input
    description: >-
      Input column(s) sent as the shared provider state; omit to supply all columns. Question
      templates and for_each sources can reference other columns in the row.
    param_group: I/O
    schema:
      type:
        - string
        - integer
        - array
      items:
        type:
          - string
          - integer
      description: >-
        Input column(s) sent as the shared provider state; omit to supply all columns. Question
        templates and for_each sources can reference other columns in the row.
    runtime_required: false
    required: false
    runtime_default: null
  - name: api_key
    description: >-
      Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected
      provider.
    param_group: Options
    schema:
      type: string
      description: >-
        Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected
        provider.
    runtime_required: false
    required: false
    runtime_default: null
  - name: model
    description: Model ID; defaults to this wrangle's AI catalog selection.
    param_group: Options
    schema:
      type: string
      description: Model ID; defaults to this wrangle's AI catalog selection.
    runtime_required: false
    required: false
    runtime_default: null
  - name: provider
    description: >-
      The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model
      owner.
    param_group: Options
    schema:
      type: string
      enum:
        - typesafe
        - openrouter
        - microsoft
      description: >-
        The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model
        owner.
    runtime_required: false
    required: false
    runtime_default: null
  - name: protocol
    description: Provider protocol selected through the AI catalog.
    param_group: Options
    schema:
      type: string
      enum:
        - systemone
        - decisions
      description: Provider protocol selected through the AI catalog.
    runtime_required: false
    required: false
    runtime_default: null
  - name: threads
    description: Maximum row requests in parallel; defaults to the AI catalog.
    param_group: Options
    schema:
      type: integer
      minimum: 1
      description: Maximum row requests in parallel; defaults to the AI catalog.
    runtime_required: false
    required: false
    runtime_default: null
  - name: timeout
    description: Per-attempt request timeout in seconds; defaults to the AI catalog.
    param_group: Options
    schema:
      type: number
      exclusiveMinimum: 0
      description: Per-attempt request timeout in seconds; defaults to the AI catalog.
    runtime_required: false
    required: false
    runtime_default: null
  - name: retries
    description: Additional attempts for retryable failures; defaults to the AI catalog.
    param_group: Options
    schema:
      type: integer
      minimum: 0
      description: Additional attempts for retryable failures; defaults to the AI catalog.
    runtime_required: false
    required: false
    runtime_default: null
  - name: cache
    description: >-
      Reuse identical successful requests through the shared AI cache. Off by default for these
      wrangles; set true to enable.
    param_group: Options
    schema:
      type: boolean
      description: >-
        Reuse identical successful requests through the shared AI cache. Off by default for these
        wrangles; set true to enable.
    runtime_required: false
    required: false
    runtime_default: null
  - name: cache_ttl
    description: Override the cache result lifetime in seconds.
    param_group: Options
    schema:
      type: number
      exclusiveMinimum: 0
      description: Override the cache result lifetime in seconds.
    runtime_required: false
    required: false
    runtime_default: null
  - name: decimals
    description: >-
      Decimal places for returned scores, confidence, and probabilities, including for_each answers.
      The packaged default is 2. Applies to output only.
    param_group: Options
    schema:
      type: integer
      minimum: 0
      default: 2
      description: >-
        Decimal places for returned scores, confidence, and probabilities, including for_each
        answers. The packaged default is 2. Applies to output only.
    runtime_required: false
    required: false
examples: []
sources:
  - id: original-docs
    resource: https://wrangles.io/en/python/recipes/wrangles/ai
    title: AI Wrangles — original documentation
  - id: schema
    resource: >-
      https://github.com/wrangleworks/WranglesPY/blob/bd5f88fba479ec406b409cb2880689c54e72b298/wrangles/recipe_wrangles/ai.py
    title: WranglesPY schema
  - id: example-runtime
    resource: https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/docs/ai_answers.md
    title: WranglesPY AI decision guide and compatibility examples
configuration_schema:
  type: object
  additionalProperties: false
  required:
    - questions
  catalog_id: '149'
  status: legacy
  description: >-
    Compatibility alias for `ai.decisions`. Answers any combination of `choose`, `score`, and
    `true_false` questions about the input with structured results. Accepts multiple named questions
    in one provider request per row. Question labels determine default output names. Configuration
    and cache identity retain the existing `ai.answers` role.
  properties:
    input:
      type:
        - string
        - integer
        - array
      items:
        type:
          - string
          - integer
      description: >-
        Input column(s) sent as the shared provider state; omit to supply all columns. Question
        templates and for_each sources can reference other columns in the row.
    questions:
      type: object
      minProperties: 1
      propertyNames:
        pattern: \S
      additionalProperties:
        oneOf:
          - type: object
            additionalProperties: false
            required:
              - instructions
              - criteria
              - type
            properties:
              type:
                type: string
                enum:
                  - choose
                description: Question type to answer; optional for a wrangle dedicated to one type.
              instructions:
                anyOf:
                  - type: string
                    pattern: \S
                  - type: object
                    minProperties: 1
                  - type: array
                    minItems: 1
                description: >-
                  Question to answer about this row's input, as text or structured instructions.
                  String values support {{ column_name }} references to the current row, with
                  non-alphanumeric characters replaced by underscores. Templates work with or
                  without for_each; missing or ambiguous references fail.
              for_each:
                type: object
                additionalProperties: false
                required:
                  - values
                  - variable
                description: >-
                  Construct one question per item in this row's source collection, except blank
                  strings. All constructed and ordinary questions share one provider request per
                  row. The output is one column matching the source collection: a list of answers
                  for a list, or a dictionary of answers retaining the original keys for a
                  dictionary. Empty or whitespace-only strings produce {} at the original key or
                  list position, without generating a provider question. Missing keys or positions
                  are not added. Other JSON values are not skipped. An empty list produces [], and
                  an empty dictionary produces {}.
                properties:
                  values:
                    type: string
                    pattern: \S
                    description: >-
                      Exact source column name, never a literal collection. Each cell must contain a
                      list or a dictionary with string keys. Use empty-string entries to reserve
                      slots that return {} without scoring. The source column can be outside the
                      selected input columns.
                  variable:
                    type: string
                    pattern: ^[A-Za-z_][A-Za-z0-9_]*$
                    description: >-
                      Local template variable for the current list item or dictionary value. Use {{
                      variable_name }} in instructions or criterion descriptions. This binding takes
                      precedence over column shorthand within this question.
              output:
                description: >-
                  Destination columns in order: choice, confidence, probabilities. Omit, use null,
                  or use a blank string for defaults. Defaults are the question label followed by
                  _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label
                  and _true_criteria for `ai.true_false`. An explicit list must name every output
                  column. With for_each, use one column name or a single-entry list; blank defaults
                  to the question label. Each answer retains value and its answer fields;
                  blank-string candidate placeholders return {}.
                type:
                  - 'null'
                  - string
                  - array
              criteria:
                type: object
                minProperties: 1
                maxProperties: 255
                propertyNames:
                  pattern: \S
                additionalProperties:
                  anyOf:
                    - type: string
                      pattern: \S
                    - type: object
                      minProperties: 1
                    - type: array
                      minItems: 1
                    - type: 'null'
                description: >-
                  Choice labels mapped to their descriptions or structured criteria. Description
                  string values support row and for_each template references; labels stay literal.
            allOf:
              - if:
                  required:
                    - for_each
                then:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                        - type: array
                          minItems: 1
                          maxItems: 1
                          items:
                            type: string
                            pattern: \S
                else:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                          pattern: ^\s*$
                        - type: array
                          minItems: 3
                          maxItems: 3
                          uniqueItems: true
                          items:
                            type: string
                            pattern: \S
          - type: object
            additionalProperties: false
            required:
              - instructions
              - criteria
              - type
            properties:
              type:
                type: string
                enum:
                  - score
                description: Question type to answer; optional for a wrangle dedicated to one type.
              instructions:
                anyOf:
                  - type: string
                    pattern: \S
                  - type: object
                    minProperties: 1
                  - type: array
                    minItems: 1
                description: >-
                  Question to answer about this row's input, as text or structured instructions.
                  String values support {{ column_name }} references to the current row, with
                  non-alphanumeric characters replaced by underscores. Templates work with or
                  without for_each; missing or ambiguous references fail.
              for_each:
                type: object
                additionalProperties: false
                required:
                  - values
                  - variable
                description: >-
                  Construct one question per item in this row's source collection, except blank
                  strings. All constructed and ordinary questions share one provider request per
                  row. The output is one column matching the source collection: a list of answers
                  for a list, or a dictionary of answers retaining the original keys for a
                  dictionary. Empty or whitespace-only strings produce {} at the original key or
                  list position, without generating a provider question. Missing keys or positions
                  are not added. Other JSON values are not skipped. An empty list produces [], and
                  an empty dictionary produces {}.
                properties:
                  values:
                    type: string
                    pattern: \S
                    description: >-
                      Exact source column name, never a literal collection. Each cell must contain a
                      list or a dictionary with string keys. Use empty-string entries to reserve
                      slots that return {} without scoring. The source column can be outside the
                      selected input columns.
                  variable:
                    type: string
                    pattern: ^[A-Za-z_][A-Za-z0-9_]*$
                    description: >-
                      Local template variable for the current list item or dictionary value. Use {{
                      variable_name }} in instructions or criterion descriptions. This binding takes
                      precedence over column shorthand within this question.
              output:
                description: >-
                  Destination columns in order: score, confidence, probabilities. Omit, use null, or
                  use a blank string for defaults. Defaults are the question label followed by
                  _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label
                  and _true_criteria for `ai.true_false`. An explicit list must name every output
                  column. With for_each, use one column name or a single-entry list; blank defaults
                  to the question label. Each answer retains value and its answer fields;
                  blank-string candidate placeholders return {}.
                type:
                  - 'null'
                  - string
                  - array
              criteria:
                type: array
                minItems: 2
                maxItems: 10
                uniqueItems: true
                items:
                  type: string
                  pattern: \S
                description: >-
                  Distinct criterion descriptions used as probability keys. For `ai.score`, order
                  defines the native zero-based score positions; no custom scale. Descriptions
                  support {{ column_name }} and local for_each variable references. Rendered
                  descriptions must remain distinct and become the probability keys.
            allOf:
              - if:
                  required:
                    - for_each
                then:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                        - type: array
                          minItems: 1
                          maxItems: 1
                          items:
                            type: string
                            pattern: \S
                else:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                          pattern: ^\s*$
                        - type: array
                          minItems: 3
                          maxItems: 3
                          uniqueItems: true
                          items:
                            type: string
                            pattern: \S
          - type: object
            additionalProperties: false
            required:
              - instructions
              - type
            properties:
              type:
                type: string
                enum:
                  - true_false
                description: Question type to answer; optional for a wrangle dedicated to one type.
              instructions:
                anyOf:
                  - type: string
                    pattern: \S
                  - type: object
                    minProperties: 1
                  - type: array
                    minItems: 1
                description: >-
                  Question to answer about this row's input, as text or structured instructions.
                  String values support {{ column_name }} references to the current row, with
                  non-alphanumeric characters replaced by underscores. Templates work with or
                  without for_each; missing or ambiguous references fail.
              for_each:
                type: object
                additionalProperties: false
                required:
                  - values
                  - variable
                description: >-
                  Construct one question per item in this row's source collection, except blank
                  strings. All constructed and ordinary questions share one provider request per
                  row. The output is one column matching the source collection: a list of answers
                  for a list, or a dictionary of answers retaining the original keys for a
                  dictionary. Empty or whitespace-only strings produce {} at the original key or
                  list position, without generating a provider question. Missing keys or positions
                  are not added. Other JSON values are not skipped. An empty list produces [], and
                  an empty dictionary produces {}.
                properties:
                  values:
                    type: string
                    pattern: \S
                    description: >-
                      Exact source column name, never a literal collection. Each cell must contain a
                      list or a dictionary with string keys. Use empty-string entries to reserve
                      slots that return {} without scoring. The source column can be outside the
                      selected input columns.
                  variable:
                    type: string
                    pattern: ^[A-Za-z_][A-Za-z0-9_]*$
                    description: >-
                      Local template variable for the current list item or dictionary value. Use {{
                      variable_name }} in instructions or criterion descriptions. This binding takes
                      precedence over column shorthand within this question.
              output:
                description: >-
                  Destination columns in order: probability_true, true_criteria. Omit, use null, or
                  use a blank string for defaults. Defaults are the question label followed by
                  _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label
                  and _true_criteria for `ai.true_false`. An explicit list must name every output
                  column. With for_each, use one column name or a single-entry list; blank defaults
                  to the question label. Each answer retains value and its answer fields;
                  blank-string candidate placeholders return {}.
                type:
                  - 'null'
                  - string
                  - array
              criteria:
                type: object
                propertyNames:
                  enum:
                    - 'true'
                    - 'false'
                additionalProperties:
                  anyOf:
                    - type: string
                      pattern: \S
                    - type: object
                      minProperties: 1
                    - type: array
                      minItems: 1
                description: >-
                  Optional criteria keyed by the strings true and false; quote these YAML keys.
                  Description string values support row and for_each template references. The
                  rendered true criterion is retained in the true_criteria output.
            allOf:
              - if:
                  required:
                    - for_each
                then:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                        - type: array
                          minItems: 1
                          maxItems: 1
                          items:
                            type: string
                            pattern: \S
                else:
                  properties:
                    output:
                      oneOf:
                        - type: 'null'
                        - type: string
                          pattern: ^\s*$
                        - type: array
                          minItems: 2
                          maxItems: 2
                          uniqueItems: true
                          items:
                            type: string
                            pattern: \S
      description: Questions to answer for each input row, keyed by their distinct labels.
    api_key:
      type: string
      description: >-
        Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected
        provider.
    model:
      type: string
      description: Model ID; defaults to this wrangle's AI catalog selection.
    provider:
      type: string
      enum:
        - typesafe
        - openrouter
        - microsoft
      description: >-
        The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model
        owner.
    protocol:
      type: string
      enum:
        - systemone
        - decisions
      description: Provider protocol selected through the AI catalog.
    threads:
      type: integer
      minimum: 1
      description: Maximum row requests in parallel; defaults to the AI catalog.
    timeout:
      type: number
      exclusiveMinimum: 0
      description: Per-attempt request timeout in seconds; defaults to the AI catalog.
    retries:
      type: integer
      minimum: 0
      description: Additional attempts for retryable failures; defaults to the AI catalog.
    decimals:
      type: integer
      minimum: 0
      default: 2
      description: >-
        Decimal places for returned scores, confidence, and probabilities, including for_each
        answers. The packaged default is 2. Applies to output only.
    cache:
      type: boolean
      description: >-
        Reuse identical successful requests through the shared AI cache. Off by default for these
        wrangles; set true to enable.
    cache_ttl:
      type: number
      exclusiveMinimum: 0
      description: Override the cache result lifetime in seconds.
    if:
      $ref: '#/$defs/wrangles/commonProperties/if'
    where:
      $ref: '#/$defs/wrangles/commonProperties/where'
    where_params:
      $ref: '#/$defs/wrangles/commonProperties/where_params'
schema_origin: upstream-docstring
schema_adjustments: []
---

# Answers

Answers any combination of `choose`, `score`, and `true_false` questions about the input with structured results. Accepts multiple named questions in one provider request per row. Question labels determine default output names.

Combine `choose`, `score`, and `true_false` questions in one wrangle. Each question must declare its `type`; its other rules follow that question type. Named questions for the same row share one provider request.

Guidance adapted from the [original AI Wrangles documentation](https://wrangles.io/en/python/recipes/wrangles/ai). Parameter tables and nested validation rules are generated from the pinned WranglesPY schema, not maintained separately here.

Use `ai.decisions` for new recipes. `ai.answers` is its legacy compatibility name and accepts the same questions and output definitions.

## Examples

### Run a mixed question recipe with the legacy name

Set `TYPESAFE_API_KEY` in the recipe execution environment. Declare `type` inside every question and quote the `"true"` and `"false"` criterion keys. `is_repeat_contact` contains a probability from 0 to 1. The input column remains in the result.

The output below is illustrative. AI answers, confidence, and probabilities can vary.

```yaml
wrangles:
  - ai.answers:
      input: Message
      api_key: ${TYPESAFE_API_KEY}
      questions:
        issue_type:
          type: choose
          instructions: Which kind of issue is being reported?
          criteria:
            Bug: A feature behaves incorrectly or fails.
            Account: Sign-in, access, or account administration.
            Other: A request outside those categories.
        is_repeat_contact:
          type: true_false
          instructions: Has the customer contacted support about this before?
          criteria:
            'true': Mentions an earlier attempt to contact support.
            'false': Gives no indication of an earlier contact.
```

<div className="ww-sample-grid">

<div className="ww-sample-panel">

##### Input Sample

| Message |
| --- |
| Export crashes in Safari. I have reported this twice already. |

</div>

<div className="ww-sample-panel">

##### Output Sample

| issue_type | issue_type_confidence | issue_type_probabilities | is_repeat_contact | is_repeat_contact_true_criteria |
| --- | --- | --- | --- | --- |
| Bug | 1.0 | `{"Bug": 1.0, "Account": 0.0, "Other": 0.0}` | 0.97 | Mentions an earlier attempt to contact support. |

</div>

</div>
