---
title: "Skill"
description: "Apply instructions or a local Skill to the complete supplied dataframe using the optional local Copilot SDK and OpenAI BYOK."
sidebar_label: "Skill"
slug: "/ai/skill"
registry_entry: true
toc_min_heading_level: 2
toc_max_heading_level: 3
---

import CopyableCode from '@site/src/components/CopyableCode';

# Skill <CopyableCode value="ai.skill" />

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

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "catalog_id": "156",
  "status": "active",
  "description": "Apply instructions or a local Skill to the complete supplied dataframe using the optional local Copilot SDK and OpenAI BYOK.",
  "required": [
    "input",
    "output"
  ],
  "properties": {
    "input": {
      "oneOf": [
        {
          "type": "string"
        },
        {
          "type": "array",
          "minItems": 1,
          "uniqueItems": true,
          "items": {
            "type": "string"
          }
        }
      ]
    },
    "output": {
      "type": "object",
      "minProperties": 1,
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "type"
        ],
        "properties": {
          "type": {
            "enum": [
              "string",
              "integer",
              "number",
              "boolean"
            ]
          },
          "description": {
            "type": "string"
          }
        }
      }
    },
    "skill": {
      "type": "string",
      "maxLength": 64,
      "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$"
    },
    "skill_package": {
      "type": "string",
      "description": "Agent Plugins directory. Defaults to WRANGLES_AGENT_PLUGIN."
    },
    "model": {
      "type": "string",
      "default": "gpt-5-mini",
      "description": "OpenAI inference model ID; distinct from the Skill name."
    },
    "api_key": {
      "type": "string",
      "description": "OpenAI BYOK key; defaults to OPENAI_API_KEY."
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "default": 120
    },
    "model_id": {
      "type": "string",
      "maxLength": 64,
      "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$"
    },
    "if": {
      "$ref": "#/$defs/wrangles/commonProperties/if"
    },
    "where": {
      "$ref": "#/$defs/wrangles/commonProperties/where"
    },
    "where_params": {
      "$ref": "#/$defs/wrangles/commonProperties/where_params"
    }
  },
  "oneOf": [
    {
      "required": [
        "skill"
      ]
    },
    {
      "required": [
        "model_id"
      ]
    }
  ]
}
```

</details>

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

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Description |
| --- |
| PUMP seal |
| valve kit |
| pump SEAL |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| Name | Count |
| --- | --- |
| Pump Seal | 2 |
| Valve Kit | 1 |
| Pump Seal | 2 |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | The input parameter. | string or array | — | Yes |
| `output` | The output parameter. | object | — | Yes |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `skill` | The skill parameter. | string | `null` | Conditional; see schema |
| `skill_package` | Agent Plugins directory. Defaults to WRANGLES_AGENT_PLUGIN. | string | `null` | No |
| `model` | OpenAI inference model ID; distinct from the Skill name. | string | `"gpt-5-mini"` | No |
| `api_key` | OpenAI BYOK key; defaults to OPENAI_API_KEY. | string | `null` | No |
| `timeout` | The timeout parameter. | number | `120` | No |
| `model_id` | The model_id parameter. | string | `null` | Conditional; see schema |
| <span className="ww-param-group-label">Conditions</span> |  |  |  |  |
| `if` | Condition that determines whether the wrangle runs as a whole. Recipe variables may be referenced with `${variable}`. | string | — | No |
| `where` | Filter rows before applying the wrangle using SQL-like criteria, such as `column1 = 123 OR column2 = 'abc'`. | string | — | No |
| `where_params` | Values used with `where` for parameterized criteria. Uses SQLite placeholder syntax such as `?` or `:name`. | array, object | — | No |

</div>

Required follows the recipe schema. Default records the Python argument default;
a schema may require an argument even when Python provides a default.

</details>

<details className="ww-field-disclosure">

<summary>Access</summary>

| Requirement | Value |
| --- | --- |
| AI-powered | Not reviewed |
| Requires WrangleWorks account | Not reviewed |
| Requires subscription | Not reviewed |
| Requires external API key | Not reviewed |

</details>

<details className="ww-field-disclosure">

<summary>Technical details</summary>

| Field | Value |
| --- | --- |
| Catalog ID | `156` |
| Catalog key | `ai.skill` |
| Recipe key | `ai.skill` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.skill` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/wrangles/recipe_wrangles/ai.py)
- [WranglesPY local Skill package and acceptance examples](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/tests/recipes/wrangles/test_ai_runtime.py)

</details>
