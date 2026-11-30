---
title: "Agent"
description: "Apply instructions or a local Skill to the complete supplied dataframe using the optional local Copilot SDK and OpenAI BYOK."
sidebar_label: "Agent"
slug: "/ai/agent"
registry_entry: true
toc_min_heading_level: 2
toc_max_heading_level: 3
---

import CopyableCode from '@site/src/components/CopyableCode';

# Agent <CopyableCode value="ai.agent" />

Apply instructions or a local Skill to the complete supplied dataframe using the optional local Copilot SDK and OpenAI BYOK.

Select the columns with `input` and declare each destination column and its type in `output`. The agent receives the complete supplied dataframe, so it can compare and count values across rows. Original columns and row order are preserved.

Running this example requires the optional `wrangles[agent]` runtime and an `OPENAI_API_KEY` in the recipe execution environment. A hosted runner must have those dependencies and credentials configured before it can run this example.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "catalog_id": "155",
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
    "instructions": {
      "type": "string",
      "pattern": "\\S"
    },
    "skills": {
      "type": "array",
      "minItems": 1,
      "uniqueItems": true,
      "items": {
        "type": "object",
        "required": [
          "model_id"
        ],
        "additionalProperties": false,
        "properties": {
          "model_id": {
            "type": "string",
            "maxLength": 64,
            "pattern": "^[a-z0-9]+(?:-[a-z0-9]+)*$"
          }
        }
      }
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
  "anyOf": [
    {
      "required": [
        "instructions"
      ]
    },
    {
      "required": [
        "skill"
      ]
    },
    {
      "required": [
        "skills"
      ]
    }
  ],
  "not": {
    "required": [
      "skill",
      "skills"
    ]
  },
  "if": {
    "required": [
      "skill_package"
    ]
  },
  "then": {
    "anyOf": [
      {
        "required": [
          "skill"
        ]
      },
      {
        "required": [
          "skills"
        ]
      }
    ]
  }
}
```

</details>

## Examples

### Normalize product names and count matching rows

The output below illustrates the requested transformation. The agent uses dataframe tools for capitalization and counting; completing the live recipe requires the configured AI runtime.

```yaml
wrangles:
  - ai.agent:
      input: Description
      output:
        Name:
          type: string
          description: Product description in title case.
        Count:
          type: integer
          description: Number of rows with the same normalized Name.
      instructions: Title-case Description into Name. Count matching normalized names across
        all supplied rows into Count.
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
| `instructions` | The instructions parameter. | string | `null` | Conditional; see schema |
| `skill` | The skill parameter. | string | `null` | Conditional; see schema |
| `skill_package` | Agent Plugins directory. Defaults to WRANGLES_AGENT_PLUGIN. | string | `null` | No |
| `model` | OpenAI inference model ID; distinct from the Skill name. | string | `"gpt-5-mini"` | No |
| `api_key` | OpenAI BYOK key; defaults to OPENAI_API_KEY. | string | `null` | No |
| `timeout` | The timeout parameter. | number | `120` | No |
| `skills` | The skills parameter. | array | `null` | Conditional; see schema |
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
| Catalog ID | `155` |
| Catalog key | `ai.agent` |
| Recipe key | `ai.agent` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.agent` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/wrangles/recipe_wrangles/ai.py)
- [WranglesPY dataframe agent acceptance examples](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/tests/recipes/wrangles/test_ai_runtime.py)

</details>
