---
schema_version: '0.2'
type: wrangle
id: null
wrangle_name: skill
namespace: ai
title: Skill
description: >-
  Apply instructions or a local Skill to the complete supplied dataframe using the optional local
  Copilot SDK and OpenAI BYOK.
wrangle_key: ai.skill
aliases: []
slug: ai/skill
status: active
visibility: public
recipe_writer:
  eligible: false
  reason: Automatically documented from schema; execution eligibility requires review.
tags:
  - ai
runtime:
  package: wrangles
  symbol: wrangles.recipe_wrangles.ai.skill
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
  - name: input
    description: The input parameter.
    param_group: I/O
    schema:
      oneOf:
        - type: string
        - type: array
          minItems: 1
          uniqueItems: true
          items:
            type: string
    runtime_required: true
    required: true
  - name: output
    description: The output parameter.
    param_group: I/O
    schema:
      type: object
      minProperties: 1
      additionalProperties:
        type: object
        additionalProperties: false
        required:
          - type
        properties:
          type:
            enum:
              - string
              - integer
              - number
              - boolean
          description:
            type: string
    runtime_required: true
    required: true
  - name: skill
    description: The skill parameter.
    param_group: Options
    schema:
      type: string
      maxLength: 64
      pattern: ^[a-z0-9]+(?:-[a-z0-9]+)*$
    runtime_required: false
    required: false
    runtime_default: null
  - name: skill_package
    description: Agent Plugins directory. Defaults to WRANGLES_AGENT_PLUGIN.
    param_group: Options
    schema:
      type: string
      description: Agent Plugins directory. Defaults to WRANGLES_AGENT_PLUGIN.
    runtime_required: false
    required: false
    runtime_default: null
  - name: model
    description: OpenAI inference model ID; distinct from the Skill name.
    param_group: Options
    schema:
      type: string
      default: gpt-5-mini
      description: OpenAI inference model ID; distinct from the Skill name.
    runtime_required: false
    required: false
    runtime_default: gpt-5-mini
  - name: api_key
    description: OpenAI BYOK key; defaults to OPENAI_API_KEY.
    param_group: Options
    schema:
      type: string
      description: OpenAI BYOK key; defaults to OPENAI_API_KEY.
    runtime_required: false
    required: false
    runtime_default: null
  - name: timeout
    description: The timeout parameter.
    param_group: Options
    schema:
      type: number
      exclusiveMinimum: 0
      default: 120
    runtime_required: false
    required: false
    runtime_default: 120
  - name: model_id
    description: The model_id parameter.
    param_group: Options
    schema:
      type: string
      maxLength: 64
      pattern: ^[a-z0-9]+(?:-[a-z0-9]+)*$
    runtime_required: false
    required: false
    runtime_default: null
examples: []
sources:
  - id: schema
    resource: >-
      https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/wrangles/recipe_wrangles/ai.py
    title: WranglesPY schema
  - id: example-runtime
    resource: https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/tests/recipes/wrangles/test_ai_runtime.py
    title: WranglesPY local Skill package and acceptance examples
configuration_schema:
  type: object
  additionalProperties: false
  catalog_id: '156'
  status: active
  description: >-
    Apply instructions or a local Skill to the complete supplied dataframe using the optional local
    Copilot SDK and OpenAI BYOK.
  required:
    - input
    - output
  properties:
    input:
      oneOf:
        - type: string
        - type: array
          minItems: 1
          uniqueItems: true
          items:
            type: string
    output:
      type: object
      minProperties: 1
      additionalProperties:
        type: object
        additionalProperties: false
        required:
          - type
        properties:
          type:
            enum:
              - string
              - integer
              - number
              - boolean
          description:
            type: string
    skill:
      type: string
      maxLength: 64
      pattern: ^[a-z0-9]+(?:-[a-z0-9]+)*$
    skill_package:
      type: string
      description: Agent Plugins directory. Defaults to WRANGLES_AGENT_PLUGIN.
    model:
      type: string
      default: gpt-5-mini
      description: OpenAI inference model ID; distinct from the Skill name.
    api_key:
      type: string
      description: OpenAI BYOK key; defaults to OPENAI_API_KEY.
    timeout:
      type: number
      exclusiveMinimum: 0
      default: 120
    model_id:
      type: string
      maxLength: 64
      pattern: ^[a-z0-9]+(?:-[a-z0-9]+)*$
    if:
      $ref: '#/$defs/wrangles/commonProperties/if'
    where:
      $ref: '#/$defs/wrangles/commonProperties/where'
    where_params:
      $ref: '#/$defs/wrangles/commonProperties/where_params'
  oneOf:
    - required:
        - skill
    - required:
        - model_id
schema_origin: upstream-docstring
schema_adjustments: []
---

# Skill

Apply instructions or a local Skill to the complete supplied dataframe using the optional local Copilot SDK and OpenAI BYOK.

Apply a named local Skill using the same typed `output` format as `ai.agent`. `skill` selects the local Skill name. `model` selects the inference model. The recipe runs across the complete supplied dataframe and preserves the original columns and row order.

Running this example requires the optional `wrangles[agent]` runtime and an `OPENAI_API_KEY` in the recipe execution environment. The Skill files must also be available on the computer or server that executes the recipe.

Create this folder in the directory from which you run the recipe:

```text
product-skills/
  plugin.json
  skills/
    normalize-products/
      SKILL.md
```

Save the following as `product-skills/plugin.json`:

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "product-cleanup"
}
```

Save the following as `product-skills/skills/normalize-products/SKILL.md`:

```markdown
---
name: normalize-products
description: Normalize product names and count matching rows.
---

Title-case Description into Name. Count matching normalized names across all supplied rows into Count.
```

Set `skill_package` to the folder containing `plugin.json`. Relative paths are resolved from the recipe process's working directory. You can also set `WRANGLES_AGENT_PLUGIN` to that folder and omit `skill_package`.

## Examples

### Apply a reusable product cleanup Skill

The output below illustrates the transformation defined by the local Skill. A hosted runner needs the same Skill folder at its configured path, along with the optional runtime and AI credentials.

```yaml
wrangles:
  - ai.skill:
      input: Description
      output:
        Name:
          type: string
          description: Product description in title case.
        Count:
          type: integer
          description: Number of rows with the same normalized Name.
      skill: normalize-products
      skill_package: ./product-skills
      api_key: ${OPENAI_API_KEY}
```

<div className="ww-sample-grid">

<div className="ww-sample-panel">

##### Input Sample

| Description |
| --- |
| PUMP seal |
| valve kit |
| pump SEAL |

</div>

<div className="ww-sample-panel">

##### Output Sample

| Name | Count |
| --- | --- |
| Pump Seal | 2 |
| Valve Kit | 1 |
| Pump Seal | 2 |

</div>

</div>
