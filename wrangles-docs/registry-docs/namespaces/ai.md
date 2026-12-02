---
title: "AI Wrangles"
description: "AI wrangles, with recipe examples, parameters, and behavior."
sidebar_label: "AI"
slug: "/namespaces/ai"
registry_entry: true
toc_min_heading_level: 2
toc_max_heading_level: 3
---

import CopyableCode from '@site/src/components/CopyableCode';
import RegistryLocationRedirect from '@site/src/components/RegistryLocationRedirect';

<RegistryLocationRedirect from={"/py/namespaces/ai"} routes={{}} />

# AI Wrangles

AI wrangles, with recipe examples, parameters, and behavior.

## Agent <CopyableCode value="ai.agent" /> {#agent}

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

### Examples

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


---

## Answers <span className="ww-legacy-help"><span className="ww-legacy-pill" tabIndex={0}>Legacy</span><span className="ww-legacy-tooltip">This wrangle is planned for deprecation. Your existing recipes will continue to work. For new recipes, use <a href="/py/namespaces/ai#decisions">ai.decisions</a>.</span></span> <CopyableCode value="ai.answers" /> {#answers}

Answers any combination of `choose`, `score`, and `true_false` questions about the input with structured results. Accepts multiple named questions in one provider request per row. Question labels determine default output names.

Combine `choose`, `score`, and `true_false` questions in one wrangle. Each question must declare its `type`; its other rules follow that question type. Named questions for the same row share one provider request.

Guidance adapted from the [original AI Wrangles documentation](https://wrangles.io/en/python/recipes/wrangles/ai). Parameter tables and nested validation rules are generated from the pinned WranglesPY schema, not maintained separately here.

Use `ai.decisions` for new recipes. `ai.answers` is its legacy compatibility name and accepts the same questions and output definitions.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "questions"
  ],
  "catalog_id": "149",
  "status": "legacy",
  "description": "Compatibility alias for `ai.decisions`. Answers any combination of `choose`, `score`, and `true_false` questions about the input with structured results. Accepts multiple named questions in one provider request per row. Question labels determine default output names. Configuration and cache identity retain the existing `ai.answers` role.",
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "items": {
        "type": [
          "string",
          "integer"
        ]
      },
      "description": "Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row."
    },
    "questions": {
      "type": "object",
      "minProperties": 1,
      "propertyNames": {
        "pattern": "\\S"
      },
      "additionalProperties": {
        "oneOf": [
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "instructions",
              "criteria",
              "type"
            ],
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "choose"
                ],
                "description": "Question type to answer; optional for a wrangle dedicated to one type."
              },
              "instructions": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  {
                    "type": "object",
                    "minProperties": 1
                  },
                  {
                    "type": "array",
                    "minItems": 1
                  }
                ],
                "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
              },
              "for_each": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "values",
                  "variable"
                ],
                "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
                "properties": {
                  "values": {
                    "type": "string",
                    "pattern": "\\S",
                    "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
                  },
                  "variable": {
                    "type": "string",
                    "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                    "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
                  }
                }
              },
              "output": {
                "description": "Destination columns in order: choice, confidence, probabilities. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
                "type": [
                  "null",
                  "string",
                  "array"
                ]
              },
              "criteria": {
                "type": "object",
                "minProperties": 1,
                "maxProperties": 255,
                "propertyNames": {
                  "pattern": "\\S"
                },
                "additionalProperties": {
                  "anyOf": [
                    {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    {
                      "type": "object",
                      "minProperties": 1
                    },
                    {
                      "type": "array",
                      "minItems": 1
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "description": "Choice labels mapped to their descriptions or structured criteria. Description string values support row and for_each template references; labels stay literal."
              }
            },
            "allOf": [
              {
                "if": {
                  "required": [
                    "for_each"
                  ]
                },
                "then": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string"
                        },
                        {
                          "type": "array",
                          "minItems": 1,
                          "maxItems": 1,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                },
                "else": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string",
                          "pattern": "^\\s*$"
                        },
                        {
                          "type": "array",
                          "minItems": 3,
                          "maxItems": 3,
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            ]
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "instructions",
              "criteria",
              "type"
            ],
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "score"
                ],
                "description": "Question type to answer; optional for a wrangle dedicated to one type."
              },
              "instructions": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  {
                    "type": "object",
                    "minProperties": 1
                  },
                  {
                    "type": "array",
                    "minItems": 1
                  }
                ],
                "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
              },
              "for_each": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "values",
                  "variable"
                ],
                "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
                "properties": {
                  "values": {
                    "type": "string",
                    "pattern": "\\S",
                    "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
                  },
                  "variable": {
                    "type": "string",
                    "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                    "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
                  }
                }
              },
              "output": {
                "description": "Destination columns in order: score, confidence, probabilities. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
                "type": [
                  "null",
                  "string",
                  "array"
                ]
              },
              "criteria": {
                "type": "array",
                "minItems": 2,
                "maxItems": 10,
                "uniqueItems": true,
                "items": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "description": "Distinct criterion descriptions used as probability keys. For `ai.score`, order defines the native zero-based score positions; no custom scale. Descriptions support {{ column_name }} and local for_each variable references. Rendered descriptions must remain distinct and become the probability keys."
              }
            },
            "allOf": [
              {
                "if": {
                  "required": [
                    "for_each"
                  ]
                },
                "then": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string"
                        },
                        {
                          "type": "array",
                          "minItems": 1,
                          "maxItems": 1,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                },
                "else": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string",
                          "pattern": "^\\s*$"
                        },
                        {
                          "type": "array",
                          "minItems": 3,
                          "maxItems": 3,
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            ]
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "instructions",
              "type"
            ],
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "true_false"
                ],
                "description": "Question type to answer; optional for a wrangle dedicated to one type."
              },
              "instructions": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  {
                    "type": "object",
                    "minProperties": 1
                  },
                  {
                    "type": "array",
                    "minItems": 1
                  }
                ],
                "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
              },
              "for_each": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "values",
                  "variable"
                ],
                "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
                "properties": {
                  "values": {
                    "type": "string",
                    "pattern": "\\S",
                    "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
                  },
                  "variable": {
                    "type": "string",
                    "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                    "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
                  }
                }
              },
              "output": {
                "description": "Destination columns in order: probability_true, true_criteria. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
                "type": [
                  "null",
                  "string",
                  "array"
                ]
              },
              "criteria": {
                "type": "object",
                "propertyNames": {
                  "enum": [
                    "true",
                    "false"
                  ]
                },
                "additionalProperties": {
                  "anyOf": [
                    {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    {
                      "type": "object",
                      "minProperties": 1
                    },
                    {
                      "type": "array",
                      "minItems": 1
                    }
                  ]
                },
                "description": "Optional criteria keyed by the strings true and false; quote these YAML keys. Description string values support row and for_each template references. The rendered true criterion is retained in the true_criteria output."
              }
            },
            "allOf": [
              {
                "if": {
                  "required": [
                    "for_each"
                  ]
                },
                "then": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string"
                        },
                        {
                          "type": "array",
                          "minItems": 1,
                          "maxItems": 1,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                },
                "else": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string",
                          "pattern": "^\\s*$"
                        },
                        {
                          "type": "array",
                          "minItems": 2,
                          "maxItems": 2,
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            ]
          }
        ]
      },
      "description": "Questions to answer for each input row, keyed by their distinct labels."
    },
    "api_key": {
      "type": "string",
      "description": "Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider."
    },
    "model": {
      "type": "string",
      "description": "Model ID; defaults to this wrangle's AI catalog selection."
    },
    "provider": {
      "type": "string",
      "enum": [
        "typesafe",
        "openrouter",
        "microsoft"
      ],
      "description": "The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner."
    },
    "protocol": {
      "type": "string",
      "enum": [
        "systemone",
        "decisions"
      ],
      "description": "Provider protocol selected through the AI catalog."
    },
    "threads": {
      "type": "integer",
      "minimum": 1,
      "description": "Maximum row requests in parallel; defaults to the AI catalog."
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Per-attempt request timeout in seconds; defaults to the AI catalog."
    },
    "retries": {
      "type": "integer",
      "minimum": 0,
      "description": "Additional attempts for retryable failures; defaults to the AI catalog."
    },
    "decimals": {
      "type": "integer",
      "minimum": 0,
      "default": 2,
      "description": "Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only."
    },
    "cache": {
      "type": "boolean",
      "description": "Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable."
    },
    "cache_ttl": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Override the cache result lifetime in seconds."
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
  }
}
```

</details>

### Examples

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

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Message |
| --- |
| Export crashes in Safari. I have reported this twice already. |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| issue_type | issue_type_confidence | issue_type_probabilities | is_repeat_contact | is_repeat_contact_true_criteria |
| --- | --- | --- | --- | --- |
| Bug | 1.0 | `{"Bug": 1.0, "Account": 0.0, "Other": 0.0}` | 0.97 | Mentions an earlier attempt to contact support. |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row. | string, integer, array | `null` | No |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `questions` | Questions to answer for each input row, keyed by their distinct labels. | object | — | Yes |
| `api_key` | Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider. | string | `null` | No |
| `model` | Model ID; defaults to this wrangle's AI catalog selection. | string | `null` | No |
| `provider` | The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner. | string; one of:<ul className="ww-param-enum-values"><li>typesafe</li><li>openrouter</li><li>microsoft</li></ul> | `null` | No |
| `protocol` | Provider protocol selected through the AI catalog. | string; one of:<ul className="ww-param-enum-values"><li>systemone</li><li>decisions</li></ul> | `null` | No |
| `threads` | Maximum row requests in parallel; defaults to the AI catalog. | integer | `null` | No |
| `timeout` | Per-attempt request timeout in seconds; defaults to the AI catalog. | number | `null` | No |
| `retries` | Additional attempts for retryable failures; defaults to the AI catalog. | integer | `null` | No |
| `cache` | Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable. | boolean | `null` | No |
| `cache_ttl` | Override the cache result lifetime in seconds. | number | `null` | No |
| `decimals` | Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only. | integer | — | No |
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
| Catalog ID | `149` |
| Catalog key | `ai.decisions` |
| Recipe key | `ai.answers` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.answers` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [AI Wrangles — original documentation](https://wrangles.io/en/python/recipes/wrangles/ai)
- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/bd5f88fba479ec406b409cb2880689c54e72b298/wrangles/recipe_wrangles/ai.py)
- [WranglesPY AI decision guide and compatibility examples](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/docs/ai_answers.md)

</details>


---

## Choose <CopyableCode value="ai.choose" /> {#choose}

Answers which option best fits the input, with the choice, confidence, and complete probabilities. Accepts multiple named questions in one provider request per row. Question labels determine default output names.

Define named questions with `instructions` and a `criteria` object whose keys are the available choices. Each ordinary question returns the selected choice, confidence, and probabilities.

Use `api_key: ${TYPESAFE_API_KEY}` to supply your Typesafe credential. The key can also be read from the `TYPESAFE_API_KEY` environment variable.

Guidance adapted from the [original AI Wrangles documentation](https://wrangles.io/en/python/recipes/wrangles/ai). Parameter tables and nested validation rules are generated from the pinned WranglesPY schema, not maintained separately here.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "questions"
  ],
  "catalog_id": "150",
  "status": "active",
  "description": "Answers which option best fits the input, with the choice, confidence, and complete probabilities. Accepts multiple named questions in one provider request per row. Question labels determine default output names.",
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "items": {
        "type": [
          "string",
          "integer"
        ]
      },
      "description": "Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row."
    },
    "questions": {
      "type": "object",
      "minProperties": 1,
      "propertyNames": {
        "pattern": "\\S"
      },
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "instructions",
          "criteria"
        ],
        "properties": {
          "type": {
            "type": "string",
            "enum": [
              "choose"
            ],
            "description": "Question type to answer; optional for a wrangle dedicated to one type."
          },
          "instructions": {
            "anyOf": [
              {
                "type": "string",
                "pattern": "\\S"
              },
              {
                "type": "object",
                "minProperties": 1
              },
              {
                "type": "array",
                "minItems": 1
              }
            ],
            "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
          },
          "for_each": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "values",
              "variable"
            ],
            "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
            "properties": {
              "values": {
                "type": "string",
                "pattern": "\\S",
                "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
              },
              "variable": {
                "type": "string",
                "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
              }
            }
          },
          "output": {
            "description": "Destination columns in order: choice, confidence, probabilities. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
            "type": [
              "null",
              "string",
              "array"
            ]
          },
          "criteria": {
            "type": "object",
            "minProperties": 1,
            "maxProperties": 255,
            "propertyNames": {
              "pattern": "\\S"
            },
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string",
                  "pattern": "\\S"
                },
                {
                  "type": "object",
                  "minProperties": 1
                },
                {
                  "type": "array",
                  "minItems": 1
                },
                {
                  "type": "null"
                }
              ]
            },
            "description": "Choice labels mapped to their descriptions or structured criteria. Description string values support row and for_each template references; labels stay literal."
          }
        },
        "allOf": [
          {
            "if": {
              "required": [
                "for_each"
              ]
            },
            "then": {
              "properties": {
                "output": {
                  "oneOf": [
                    {
                      "type": "null"
                    },
                    {
                      "type": "string"
                    },
                    {
                      "type": "array",
                      "minItems": 1,
                      "maxItems": 1,
                      "items": {
                        "type": "string",
                        "pattern": "\\S"
                      }
                    }
                  ]
                }
              }
            },
            "else": {
              "properties": {
                "output": {
                  "oneOf": [
                    {
                      "type": "null"
                    },
                    {
                      "type": "string",
                      "pattern": "^\\s*$"
                    },
                    {
                      "type": "array",
                      "minItems": 3,
                      "maxItems": 3,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "pattern": "\\S"
                      }
                    }
                  ]
                }
              }
            }
          }
        ]
      },
      "description": "Questions to answer for each input row, keyed by their distinct labels."
    },
    "api_key": {
      "type": "string",
      "description": "Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider."
    },
    "model": {
      "type": "string",
      "description": "Model ID; defaults to this wrangle's AI catalog selection."
    },
    "provider": {
      "type": "string",
      "enum": [
        "typesafe",
        "openrouter"
      ],
      "description": "The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner."
    },
    "protocol": {
      "type": "string",
      "enum": [
        "systemone",
        "decisions"
      ],
      "description": "Provider protocol selected through the AI catalog."
    },
    "threads": {
      "type": "integer",
      "minimum": 1,
      "description": "Maximum row requests in parallel; defaults to the AI catalog."
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Per-attempt request timeout in seconds; defaults to the AI catalog."
    },
    "retries": {
      "type": "integer",
      "minimum": 0,
      "description": "Additional attempts for retryable failures; defaults to the AI catalog."
    },
    "decimals": {
      "type": "integer",
      "minimum": 0,
      "default": 2,
      "description": "Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only."
    },
    "cache": {
      "type": "boolean",
      "description": "Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable."
    },
    "cache_ttl": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Override the cache result lifetime in seconds."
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
  }
}
```

</details>

### Examples

### Route a support message

Set `TYPESAFE_API_KEY` in the recipe execution environment. The question label creates the three output column names. The input column remains in the result.

The output below is illustrative. AI choices, confidence, and probabilities can vary.

```yaml
wrangles:
  - ai.choose:
      input: Message
      api_key: ${TYPESAFE_API_KEY}
      questions:
        department:
          instructions: Which department should handle this message?
          criteria:
            Billing: Charges, invoices, and refunds for payment errors.
            Delivery: Parcel tracking and delivery problems.
            Returns: Returning or exchanging a product.
```

<div className="ww-sample-grid">

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Message |
| --- |
| The invoice lists two charges for one order. Please refund the extra charge. |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| department | department_confidence | department_probabilities |
| --- | --- | --- |
| Billing | 1.0 | `{"Billing": 1.0, "Delivery": 0.0, "Returns": 0.0}` |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row. | string, integer, array | `null` | No |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `questions` | Questions to answer for each input row, keyed by their distinct labels. | object | — | Yes |
| `api_key` | Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider. | string | `null` | No |
| `model` | Model ID; defaults to this wrangle's AI catalog selection. | string | `null` | No |
| `provider` | The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner. | string; one of:<ul className="ww-param-enum-values"><li>typesafe</li><li>openrouter</li></ul> | `null` | No |
| `protocol` | Provider protocol selected through the AI catalog. | string; one of:<ul className="ww-param-enum-values"><li>systemone</li><li>decisions</li></ul> | `null` | No |
| `threads` | Maximum row requests in parallel; defaults to the AI catalog. | integer | `null` | No |
| `timeout` | Per-attempt request timeout in seconds; defaults to the AI catalog. | number | `null` | No |
| `retries` | Additional attempts for retryable failures; defaults to the AI catalog. | integer | `null` | No |
| `cache` | Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable. | boolean | `null` | No |
| `cache_ttl` | Override the cache result lifetime in seconds. | number | `null` | No |
| `decimals` | Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only. | integer | `2` | No |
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
| Catalog ID | `150` |
| Catalog key | `ai.choose` |
| Recipe key | `ai.choose` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.choose` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [AI Wrangles — original documentation](https://wrangles.io/en/python/recipes/wrangles/ai)
- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/bd5f88fba479ec406b409cb2880689c54e72b298/wrangles/recipe_wrangles/ai.py)
- [WranglesPY AI decision guide and examples](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/docs/ai_answers.md)

</details>


---

## Decisions <CopyableCode value="ai.decisions" /> {#decisions}

Answers any combination of `choose`, `score`, and `true_false` questions about the input with structured results. Accepts multiple named questions in one provider request per row. Question labels determine default output names. Configuration and cache identity retain the existing `ai.answers` role.

Combine named questions with `type: choose`, `type: score`, or `type: true_false`. Each question follows the output rules of its type. Questions for one row share a provider request.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "questions"
  ],
  "catalog_id": "149",
  "status": "active",
  "description": "Answers any combination of `choose`, `score`, and `true_false` questions about the input with structured results. Accepts multiple named questions in one provider request per row. Question labels determine default output names. Configuration and cache identity retain the existing `ai.answers` role.",
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "items": {
        "type": [
          "string",
          "integer"
        ]
      },
      "description": "Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row."
    },
    "questions": {
      "type": "object",
      "minProperties": 1,
      "propertyNames": {
        "pattern": "\\S"
      },
      "additionalProperties": {
        "oneOf": [
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "instructions",
              "criteria",
              "type"
            ],
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "choose"
                ],
                "description": "Question type to answer; optional for a wrangle dedicated to one type."
              },
              "instructions": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  {
                    "type": "object",
                    "minProperties": 1
                  },
                  {
                    "type": "array",
                    "minItems": 1
                  }
                ],
                "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
              },
              "for_each": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "values",
                  "variable"
                ],
                "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
                "properties": {
                  "values": {
                    "type": "string",
                    "pattern": "\\S",
                    "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
                  },
                  "variable": {
                    "type": "string",
                    "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                    "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
                  }
                }
              },
              "output": {
                "description": "Destination columns in order: choice, confidence, probabilities. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
                "type": [
                  "null",
                  "string",
                  "array"
                ]
              },
              "criteria": {
                "type": "object",
                "minProperties": 1,
                "maxProperties": 255,
                "propertyNames": {
                  "pattern": "\\S"
                },
                "additionalProperties": {
                  "anyOf": [
                    {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    {
                      "type": "object",
                      "minProperties": 1
                    },
                    {
                      "type": "array",
                      "minItems": 1
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "description": "Choice labels mapped to their descriptions or structured criteria. Description string values support row and for_each template references; labels stay literal."
              }
            },
            "allOf": [
              {
                "if": {
                  "required": [
                    "for_each"
                  ]
                },
                "then": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string"
                        },
                        {
                          "type": "array",
                          "minItems": 1,
                          "maxItems": 1,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                },
                "else": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string",
                          "pattern": "^\\s*$"
                        },
                        {
                          "type": "array",
                          "minItems": 3,
                          "maxItems": 3,
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            ]
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "instructions",
              "criteria",
              "type"
            ],
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "score"
                ],
                "description": "Question type to answer; optional for a wrangle dedicated to one type."
              },
              "instructions": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  {
                    "type": "object",
                    "minProperties": 1
                  },
                  {
                    "type": "array",
                    "minItems": 1
                  }
                ],
                "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
              },
              "for_each": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "values",
                  "variable"
                ],
                "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
                "properties": {
                  "values": {
                    "type": "string",
                    "pattern": "\\S",
                    "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
                  },
                  "variable": {
                    "type": "string",
                    "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                    "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
                  }
                }
              },
              "output": {
                "description": "Destination columns in order: score, confidence, probabilities. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
                "type": [
                  "null",
                  "string",
                  "array"
                ]
              },
              "criteria": {
                "type": "array",
                "minItems": 2,
                "maxItems": 10,
                "uniqueItems": true,
                "items": {
                  "type": "string",
                  "pattern": "\\S"
                },
                "description": "Distinct criterion descriptions used as probability keys. For `ai.score`, order defines the native zero-based score positions; no custom scale. Descriptions support {{ column_name }} and local for_each variable references. Rendered descriptions must remain distinct and become the probability keys."
              }
            },
            "allOf": [
              {
                "if": {
                  "required": [
                    "for_each"
                  ]
                },
                "then": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string"
                        },
                        {
                          "type": "array",
                          "minItems": 1,
                          "maxItems": 1,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                },
                "else": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string",
                          "pattern": "^\\s*$"
                        },
                        {
                          "type": "array",
                          "minItems": 3,
                          "maxItems": 3,
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            ]
          },
          {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "instructions",
              "type"
            ],
            "properties": {
              "type": {
                "type": "string",
                "enum": [
                  "true_false"
                ],
                "description": "Question type to answer; optional for a wrangle dedicated to one type."
              },
              "instructions": {
                "anyOf": [
                  {
                    "type": "string",
                    "pattern": "\\S"
                  },
                  {
                    "type": "object",
                    "minProperties": 1
                  },
                  {
                    "type": "array",
                    "minItems": 1
                  }
                ],
                "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
              },
              "for_each": {
                "type": "object",
                "additionalProperties": false,
                "required": [
                  "values",
                  "variable"
                ],
                "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
                "properties": {
                  "values": {
                    "type": "string",
                    "pattern": "\\S",
                    "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
                  },
                  "variable": {
                    "type": "string",
                    "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                    "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
                  }
                }
              },
              "output": {
                "description": "Destination columns in order: probability_true, true_criteria. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
                "type": [
                  "null",
                  "string",
                  "array"
                ]
              },
              "criteria": {
                "type": "object",
                "propertyNames": {
                  "enum": [
                    "true",
                    "false"
                  ]
                },
                "additionalProperties": {
                  "anyOf": [
                    {
                      "type": "string",
                      "pattern": "\\S"
                    },
                    {
                      "type": "object",
                      "minProperties": 1
                    },
                    {
                      "type": "array",
                      "minItems": 1
                    }
                  ]
                },
                "description": "Optional criteria keyed by the strings true and false; quote these YAML keys. Description string values support row and for_each template references. The rendered true criterion is retained in the true_criteria output."
              }
            },
            "allOf": [
              {
                "if": {
                  "required": [
                    "for_each"
                  ]
                },
                "then": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string"
                        },
                        {
                          "type": "array",
                          "minItems": 1,
                          "maxItems": 1,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                },
                "else": {
                  "properties": {
                    "output": {
                      "oneOf": [
                        {
                          "type": "null"
                        },
                        {
                          "type": "string",
                          "pattern": "^\\s*$"
                        },
                        {
                          "type": "array",
                          "minItems": 2,
                          "maxItems": 2,
                          "uniqueItems": true,
                          "items": {
                            "type": "string",
                            "pattern": "\\S"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            ]
          }
        ]
      },
      "description": "Questions to answer for each input row, keyed by their distinct labels."
    },
    "api_key": {
      "type": "string",
      "description": "Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider."
    },
    "model": {
      "type": "string",
      "description": "Model ID; defaults to this wrangle's AI catalog selection."
    },
    "provider": {
      "type": "string",
      "enum": [
        "typesafe",
        "openrouter",
        "microsoft"
      ],
      "description": "The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner."
    },
    "protocol": {
      "type": "string",
      "enum": [
        "systemone",
        "decisions"
      ],
      "description": "Provider protocol selected through the AI catalog."
    },
    "threads": {
      "type": "integer",
      "minimum": 1,
      "description": "Maximum row requests in parallel; defaults to the AI catalog."
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Per-attempt request timeout in seconds; defaults to the AI catalog."
    },
    "retries": {
      "type": "integer",
      "minimum": 0,
      "description": "Additional attempts for retryable failures; defaults to the AI catalog."
    },
    "decimals": {
      "type": "integer",
      "minimum": 0,
      "default": 2,
      "description": "Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only."
    },
    "cache": {
      "type": "boolean",
      "description": "Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable."
    },
    "cache_ttl": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Override the cache result lifetime in seconds."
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
  }
}
```

</details>

### Examples

### Classify an issue and identify repeat contact

Set `TYPESAFE_API_KEY` in the recipe execution environment. Declare `type` inside every question and quote the `"true"` and `"false"` criterion keys. `is_repeat_contact` contains a probability from 0 to 1. The input column remains in the result.

The output below is illustrative. AI answers, confidence, and probabilities can vary.

```yaml
wrangles:
  - ai.decisions:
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

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Message |
| --- |
| Export crashes in Safari. I have reported this twice already. |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| issue_type | issue_type_confidence | issue_type_probabilities | is_repeat_contact | is_repeat_contact_true_criteria |
| --- | --- | --- | --- | --- |
| Bug | 1.0 | `{"Bug": 1.0, "Account": 0.0, "Other": 0.0}` | 0.97 | Mentions an earlier attempt to contact support. |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row. | string, integer, array | `null` | No |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `questions` | Questions to answer for each input row, keyed by their distinct labels. | object | — | Yes |
| `api_key` | Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider. | string | `null` | No |
| `model` | Model ID; defaults to this wrangle's AI catalog selection. | string | `null` | No |
| `provider` | The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner. | string; one of:<ul className="ww-param-enum-values"><li>typesafe</li><li>openrouter</li><li>microsoft</li></ul> | `null` | No |
| `protocol` | Provider protocol selected through the AI catalog. | string; one of:<ul className="ww-param-enum-values"><li>systemone</li><li>decisions</li></ul> | `null` | No |
| `threads` | Maximum row requests in parallel; defaults to the AI catalog. | integer | `null` | No |
| `timeout` | Per-attempt request timeout in seconds; defaults to the AI catalog. | number | `null` | No |
| `retries` | Additional attempts for retryable failures; defaults to the AI catalog. | integer | `null` | No |
| `cache` | Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable. | boolean | `null` | No |
| `cache_ttl` | Override the cache result lifetime in seconds. | number | `null` | No |
| `decimals` | Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only. | integer | — | No |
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
| Catalog ID | `149` |
| Catalog key | `ai.decisions` |
| Recipe key | `ai.decisions` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.decisions` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/wrangles/recipe_wrangles/ai.py)
- [WranglesPY AI decision guide and compatibility examples](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/docs/ai_answers.md)

</details>


---

## Score <CopyableCode value="ai.score" /> {#score}

Answers where the input falls along ordered criteria, with the native score, confidence, and complete probabilities. Accepts multiple named questions in one provider request per row. Question labels determine default output names.

Define named questions with `instructions` and an ordered list of `criteria`. The order determines the zero-based score positions. Each ordinary question returns the score, confidence, and probabilities.

Column references in instructions can use `{{ column_name }}`. Use `for_each` when a question should evaluate candidates stored in a list or dictionary column.

Guidance adapted from the [original AI Wrangles documentation](https://wrangles.io/en/python/recipes/wrangles/ai). Parameter tables and nested validation rules are generated from the pinned WranglesPY schema, not maintained separately here.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "questions"
  ],
  "catalog_id": "151",
  "status": "active",
  "description": "Answers where the input falls along ordered criteria, with the native score, confidence, and complete probabilities. Accepts multiple named questions in one provider request per row. Question labels determine default output names.",
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "items": {
        "type": [
          "string",
          "integer"
        ]
      },
      "description": "Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row."
    },
    "questions": {
      "type": "object",
      "minProperties": 1,
      "propertyNames": {
        "pattern": "\\S"
      },
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "instructions",
          "criteria"
        ],
        "properties": {
          "type": {
            "type": "string",
            "enum": [
              "score"
            ],
            "description": "Question type to answer; optional for a wrangle dedicated to one type."
          },
          "instructions": {
            "anyOf": [
              {
                "type": "string",
                "pattern": "\\S"
              },
              {
                "type": "object",
                "minProperties": 1
              },
              {
                "type": "array",
                "minItems": 1
              }
            ],
            "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
          },
          "for_each": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "values",
              "variable"
            ],
            "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
            "properties": {
              "values": {
                "type": "string",
                "pattern": "\\S",
                "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
              },
              "variable": {
                "type": "string",
                "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
              }
            }
          },
          "output": {
            "description": "Destination columns in order: score, confidence, probabilities. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
            "type": [
              "null",
              "string",
              "array"
            ]
          },
          "criteria": {
            "type": "array",
            "minItems": 2,
            "maxItems": 10,
            "uniqueItems": true,
            "items": {
              "type": "string",
              "pattern": "\\S"
            },
            "description": "Distinct criterion descriptions used as probability keys. For `ai.score`, order defines the native zero-based score positions; no custom scale. Descriptions support {{ column_name }} and local for_each variable references. Rendered descriptions must remain distinct and become the probability keys."
          }
        },
        "allOf": [
          {
            "if": {
              "required": [
                "for_each"
              ]
            },
            "then": {
              "properties": {
                "output": {
                  "oneOf": [
                    {
                      "type": "null"
                    },
                    {
                      "type": "string"
                    },
                    {
                      "type": "array",
                      "minItems": 1,
                      "maxItems": 1,
                      "items": {
                        "type": "string",
                        "pattern": "\\S"
                      }
                    }
                  ]
                }
              }
            },
            "else": {
              "properties": {
                "output": {
                  "oneOf": [
                    {
                      "type": "null"
                    },
                    {
                      "type": "string",
                      "pattern": "^\\s*$"
                    },
                    {
                      "type": "array",
                      "minItems": 3,
                      "maxItems": 3,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "pattern": "\\S"
                      }
                    }
                  ]
                }
              }
            }
          }
        ]
      },
      "description": "Questions to answer for each input row, keyed by their distinct labels."
    },
    "api_key": {
      "type": "string",
      "description": "Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider."
    },
    "model": {
      "type": "string",
      "description": "Model ID; defaults to this wrangle's AI catalog selection."
    },
    "provider": {
      "type": "string",
      "enum": [
        "typesafe",
        "openrouter"
      ],
      "description": "The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner."
    },
    "protocol": {
      "type": "string",
      "enum": [
        "systemone",
        "decisions"
      ],
      "description": "Provider protocol selected through the AI catalog."
    },
    "threads": {
      "type": "integer",
      "minimum": 1,
      "description": "Maximum row requests in parallel; defaults to the AI catalog."
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Per-attempt request timeout in seconds; defaults to the AI catalog."
    },
    "retries": {
      "type": "integer",
      "minimum": 0,
      "description": "Additional attempts for retryable failures; defaults to the AI catalog."
    },
    "decimals": {
      "type": "integer",
      "minimum": 0,
      "default": 2,
      "description": "Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only."
    },
    "cache": {
      "type": "boolean",
      "description": "Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable."
    },
    "cache_ttl": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Override the cache result lifetime in seconds."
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
  }
}
```

</details>

### Examples

### Score the severity of a support issue

Set `TYPESAFE_API_KEY` in the recipe execution environment. Criteria positions start at zero. This illustrative score is `0 × 0.0 + 1 × 0.6 + 2 × 0.4 = 1.4`; it can fall between levels. The probability dictionary uses the exact criterion descriptions as keys. The input column remains in the result.

AI scores, confidence, and probabilities can vary.

```yaml
wrangles:
  - ai.score:
      input: Message
      api_key: ${TYPESAFE_API_KEY}
      questions:
        bug_severity:
          instructions: How much does this issue prevent users from completing their work?
          criteria:
            - Appearance issue; work is unaffected.
            - A feature fails; another method remains available.
            - Work cannot continue using any available method.
```

<div className="ww-sample-grid">

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Message |
| --- |
| Export crashes in Safari but works in Chrome. Some users cannot switch browsers. |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| bug_severity | bug_severity_confidence | bug_severity_probabilities |
| --- | --- | --- |
| 1.4 | 0.4 | `{"Appearance issue; work is unaffected.": 0.0, "A feature fails; another method remains available.": 0.6, "Work cannot continue using any available method.": 0.4}` |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row. | string, integer, array | `null` | No |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `questions` | Questions to answer for each input row, keyed by their distinct labels. | object | — | Yes |
| `api_key` | Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider. | string | `null` | No |
| `model` | Model ID; defaults to this wrangle's AI catalog selection. | string | `null` | No |
| `provider` | The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner. | string; one of:<ul className="ww-param-enum-values"><li>typesafe</li><li>openrouter</li></ul> | `null` | No |
| `protocol` | Provider protocol selected through the AI catalog. | string; one of:<ul className="ww-param-enum-values"><li>systemone</li><li>decisions</li></ul> | `null` | No |
| `threads` | Maximum row requests in parallel; defaults to the AI catalog. | integer | `null` | No |
| `timeout` | Per-attempt request timeout in seconds; defaults to the AI catalog. | number | `null` | No |
| `retries` | Additional attempts for retryable failures; defaults to the AI catalog. | integer | `null` | No |
| `cache` | Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable. | boolean | `null` | No |
| `cache_ttl` | Override the cache result lifetime in seconds. | number | `null` | No |
| `decimals` | Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only. | integer | `2` | No |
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
| Catalog ID | `151` |
| Catalog key | `ai.score` |
| Recipe key | `ai.score` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.score` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [AI Wrangles — original documentation](https://wrangles.io/en/python/recipes/wrangles/ai)
- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/bd5f88fba479ec406b409cb2880689c54e72b298/wrangles/recipe_wrangles/ai.py)
- [WranglesPY AI decision guide and examples](https://github.com/wrangleworks/WranglesPY/blob/6d5a67eeae557c4db9703b32056543ae8fb0a8d8/docs/ai_answers.md)

</details>


---

## Skill <CopyableCode value="ai.skill" /> {#skill}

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

### Examples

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


---

## True False <CopyableCode value="ai.true_false" /> {#true-false}

Answers how likely a statement is to be true for the input, with probability_true and the supplied true_criteria. Accepts multiple named questions in one provider request per row. Question labels determine default output names.

Define named questions with `instructions` describing the statement to evaluate. Optional criteria use the quoted keys `"true"` and `"false"`. Each ordinary question returns `probability_true` and `true_criteria`.

Guidance adapted from the [original AI Wrangles documentation](https://wrangles.io/en/python/recipes/wrangles/ai). Parameter tables and nested validation rules are generated from the pinned WranglesPY schema, not maintained separately here.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "questions"
  ],
  "catalog_id": "152",
  "status": "active",
  "description": "Answers how likely a statement is to be true for the input, with probability_true and the supplied true_criteria. Accepts multiple named questions in one provider request per row. Question labels determine default output names.",
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "items": {
        "type": [
          "string",
          "integer"
        ]
      },
      "description": "Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row."
    },
    "questions": {
      "type": "object",
      "minProperties": 1,
      "propertyNames": {
        "pattern": "\\S"
      },
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "instructions"
        ],
        "properties": {
          "type": {
            "type": "string",
            "enum": [
              "true_false"
            ],
            "description": "Question type to answer; optional for a wrangle dedicated to one type."
          },
          "instructions": {
            "anyOf": [
              {
                "type": "string",
                "pattern": "\\S"
              },
              {
                "type": "object",
                "minProperties": 1
              },
              {
                "type": "array",
                "minItems": 1
              }
            ],
            "description": "Question to answer about this row's input, as text or structured instructions. String values support {{ column_name }} references to the current row, with non-alphanumeric characters replaced by underscores. Templates work with or without for_each; missing or ambiguous references fail."
          },
          "for_each": {
            "type": "object",
            "additionalProperties": false,
            "required": [
              "values",
              "variable"
            ],
            "description": "Construct one question per item in this row's source collection, except blank strings. All constructed and ordinary questions share one provider request per row. The output is one column matching the source collection: a list of answers for a list, or a dictionary of answers retaining the original keys for a dictionary. Empty or whitespace-only strings produce {} at the original key or list position, without generating a provider question. Missing keys or positions are not added. Other JSON values are not skipped. An empty list produces [], and an empty dictionary produces {}.",
            "properties": {
              "values": {
                "type": "string",
                "pattern": "\\S",
                "description": "Exact source column name, never a literal collection. Each cell must contain a list or a dictionary with string keys. Use empty-string entries to reserve slots that return {} without scoring. The source column can be outside the selected input columns."
              },
              "variable": {
                "type": "string",
                "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
                "description": "Local template variable for the current list item or dictionary value. Use {{ variable_name }} in instructions or criterion descriptions. This binding takes precedence over column shorthand within this question."
              }
            }
          },
          "output": {
            "description": "Destination columns in order: probability_true, true_criteria. Omit, use null, or use a blank string for defaults. Defaults are the question label followed by _confidence and _probabilities for `ai.choose`/`ai.score`, or the question label and _true_criteria for `ai.true_false`. An explicit list must name every output column. With for_each, use one column name or a single-entry list; blank defaults to the question label. Each answer retains value and its answer fields; blank-string candidate placeholders return {}.",
            "type": [
              "null",
              "string",
              "array"
            ]
          },
          "criteria": {
            "type": "object",
            "propertyNames": {
              "enum": [
                "true",
                "false"
              ]
            },
            "additionalProperties": {
              "anyOf": [
                {
                  "type": "string",
                  "pattern": "\\S"
                },
                {
                  "type": "object",
                  "minProperties": 1
                },
                {
                  "type": "array",
                  "minItems": 1
                }
              ]
            },
            "description": "Optional criteria keyed by the strings true and false; quote these YAML keys. Description string values support row and for_each template references. The rendered true criterion is retained in the true_criteria output."
          }
        },
        "allOf": [
          {
            "if": {
              "required": [
                "for_each"
              ]
            },
            "then": {
              "properties": {
                "output": {
                  "oneOf": [
                    {
                      "type": "null"
                    },
                    {
                      "type": "string"
                    },
                    {
                      "type": "array",
                      "minItems": 1,
                      "maxItems": 1,
                      "items": {
                        "type": "string",
                        "pattern": "\\S"
                      }
                    }
                  ]
                }
              }
            },
            "else": {
              "properties": {
                "output": {
                  "oneOf": [
                    {
                      "type": "null"
                    },
                    {
                      "type": "string",
                      "pattern": "^\\s*$"
                    },
                    {
                      "type": "array",
                      "minItems": 2,
                      "maxItems": 2,
                      "uniqueItems": true,
                      "items": {
                        "type": "string",
                        "pattern": "\\S"
                      }
                    }
                  ]
                }
              }
            }
          }
        ]
      },
      "description": "Questions to answer for each input row, keyed by their distinct labels."
    },
    "api_key": {
      "type": "string",
      "description": "Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider."
    },
    "model": {
      "type": "string",
      "description": "Model ID; defaults to this wrangle's AI catalog selection."
    },
    "provider": {
      "type": "string",
      "enum": [
        "typesafe",
        "openrouter"
      ],
      "description": "The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner."
    },
    "protocol": {
      "type": "string",
      "enum": [
        "systemone",
        "decisions"
      ],
      "description": "Provider protocol selected through the AI catalog."
    },
    "threads": {
      "type": "integer",
      "minimum": 1,
      "description": "Maximum row requests in parallel; defaults to the AI catalog."
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Per-attempt request timeout in seconds; defaults to the AI catalog."
    },
    "retries": {
      "type": "integer",
      "minimum": 0,
      "description": "Additional attempts for retryable failures; defaults to the AI catalog."
    },
    "decimals": {
      "type": "integer",
      "minimum": 0,
      "default": 2,
      "description": "Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only."
    },
    "cache": {
      "type": "boolean",
      "description": "Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable."
    },
    "cache_ttl": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Override the cache result lifetime in seconds."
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
  }
}
```

</details>

### Examples

### Identify repeat contact

Set `TYPESAFE_API_KEY` in the recipe execution environment. The question label creates the probability column and its `_true_criteria` companion. Quote the `"true"` and `"false"` keys in YAML. The input column remains in the result.

The output below is illustrative. AI probabilities can vary. A value of `0.94` represents a 94% probability that the statement is true.

```yaml
wrangles:
  - ai.true_false:
      input: Message
      api_key: ${TYPESAFE_API_KEY}
      questions:
        is_repeat_contact:
          instructions: Has the customer contacted support about this before?
          criteria:
            "true": Mentions an earlier attempt to contact support.
            "false": Gives no indication of an earlier contact.
```

<div className="ww-sample-grid">

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Message |
| --- |
| I have asked three times now. Can I please speak to a real person? |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| is_repeat_contact | is_repeat_contact_true_criteria |
| --- | --- |
| 0.94 | Mentions an earlier attempt to contact support. |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Input column(s) sent as the shared provider state; omit to supply all columns. Question templates and for_each sources can reference other columns in the row. | string, integer, array | `null` | No |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `questions` | Questions to answer for each input row, keyed by their distinct labels. | object | — | Yes |
| `api_key` | Provider API key; defaults to TYPESAFE_API_KEY or OPENROUTER_API_KEY for the selected provider. | string | `null` | No |
| `model` | Model ID; defaults to this wrangle's AI catalog selection. | string | `null` | No |
| `provider` | The packaged default is TypeSafe. Composite decisions also accept Microsoft as the model owner. | string; one of:<ul className="ww-param-enum-values"><li>typesafe</li><li>openrouter</li></ul> | `null` | No |
| `protocol` | Provider protocol selected through the AI catalog. | string; one of:<ul className="ww-param-enum-values"><li>systemone</li><li>decisions</li></ul> | `null` | No |
| `threads` | Maximum row requests in parallel; defaults to the AI catalog. | integer | `null` | No |
| `timeout` | Per-attempt request timeout in seconds; defaults to the AI catalog. | number | `null` | No |
| `retries` | Additional attempts for retryable failures; defaults to the AI catalog. | integer | `null` | No |
| `cache` | Reuse identical successful requests through the shared AI cache. Off by default for these wrangles; set true to enable. | boolean | `null` | No |
| `cache_ttl` | Override the cache result lifetime in seconds. | number | `null` | No |
| `decimals` | Decimal places for returned scores, confidence, and probabilities, including for_each answers. The packaged default is 2. Applies to output only. | integer | `2` | No |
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
| Catalog ID | `152` |
| Catalog key | `ai.true_false` |
| Recipe key | `ai.true_false` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | No |
| Recipe Writer exclusion | Automatically documented from schema; execution eligibility requires review. |
| Namespace | `ai` |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.ai.true_false` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | None |

**Sources**

- [AI Wrangles — original documentation](https://wrangles.io/en/python/recipes/wrangles/ai)
- [WranglesPY schema](https://github.com/wrangleworks/WranglesPY/blob/bd5f88fba479ec406b409cb2880689c54e72b298/wrangles/recipe_wrangles/ai.py)

</details>


---

## Classify <CopyableCode value="classify" /> {#classify}

Run a custom classification wrangle on the specified column or columns. A classification wrangle must be trained first.

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "catalog_id": "71",
  "status": "active",
  "description": "Run classify wrangles on the specified columns.\nRequires WrangleWorks Account and Subscription.\n",
  "required": [
    "input",
    "output",
    "model_id"
  ],
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "description": "Name of the input column."
    },
    "output": {
      "type": [
        "string",
        "array"
      ],
      "description": "Name of the output column."
    },
    "model_id": {
      "type": "string",
      "description": "ID of the classification model to be used"
    },
    "include_confidence": {
      "type": "boolean",
      "description": "For models that support it, include the confidence level in the output"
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
  }
}
```

</details>

### Examples

```yaml
wrangles:
  - classify:
      input: Products
      output: Category
      model_id: ${model_id}
      where: Products = Milk
```

<div className="ww-sample-grid">

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Products |
| --- |
| Rice |
| Milk |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| Category |
| --- |
|  |
| Dairy |

</div>

</div>

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Name of the input column. | string, integer, array | — | Yes |
| `output` | Name of the output column. | string, array | — | Yes |
| <span className="ww-param-group-label">Formatting</span> |  |  |  |  |
| `include_confidence` | For models that support it, include the confidence level in the output | boolean | — | No |
| <span className="ww-param-group-label">Details</span> |  |  |  |  |
| `model_id` | ID of the classification model to be used | string | — | Yes |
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
| AI-powered | No |
| Requires WrangleWorks account | Yes |
| Requires subscription | No |
| Requires external API key | No |

</details>

<details className="ww-field-disclosure">

<summary>Technical details</summary>

| Field | Value |
| --- | --- |
| Catalog ID | `71` |
| Catalog key | `ai.classify` |
| Recipe key | `classify` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | Yes |
| Namespace | Root-level |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.main.classify` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | `06669ef8-cdd1-42f7-8078-98e0b7a42c30` |

**Sources**

- [WranglesPY classify implementation](https://github.com/wrangleworks/WranglesPY/blob/7916bf158e8b7e561270a1bea7b808f88956edc4/wrangles/recipe_wrangles/main.py)
- [Archived classify Markdown](https://github.com/wrangleworks/Wrangles-Docs/blob/6ad22fdaefc31154f38d7576e5e76746927daa69/wrangles-docs/wrangle-docs/ai/_sources/classify.md)

</details>


---

## Huggingface <CopyableCode value="huggingface" /> {#huggingface}

Use a model from huggingface

<details className="ww-field-disclosure">

<summary>Complete configuration schema</summary>

Schema source: upstream-docstring. Conditional and cross-parameter
rules below apply in addition to the parameter table. References resolve against
the [complete recipe schema](/schemas/recipes/registry/schema.json).



```json
{
  "type": "object",
  "catalog_id": "79",
  "status": "active",
  "description": "Use a model from huggingface",
  "required": [
    "input",
    "api_token",
    "model"
  ],
  "properties": {
    "input": {
      "type": [
        "string",
        "integer",
        "array"
      ],
      "description": "Name of the input column."
    },
    "output": {
      "type": [
        "string",
        "array"
      ],
      "description": "Name of the output column. If not provided, will overwrite the input column\n"
    },
    "model": {
      "type": "string",
      "description": "Name of the model to use. e.g. facebook/bart-large-cnn"
    },
    "api_token": {
      "type": "string",
      "description": "Huggingface API Token"
    },
    "parameters": {
      "type": "object",
      "description": "Optionally, provide additional parameters to define the model behaviour"
    },
    "timeout": {
      "type": "number",
      "exclusiveMinimum": 0,
      "description": "Request timeout in seconds; defaults to the AI configuration."
    },
    "retries": {
      "type": "integer",
      "minimum": 0,
      "description": "Additional attempts after transient failures; defaults to the AI configuration."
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
  }
}
```

</details>

### Examples

This template uses a Hugging Face summarization model. The exact response shape and text depend on the selected model.



```yaml
wrangles:
  - huggingface:
      input:
        - Product Description
      output:
        - Summary
      api_token: Your Hugging Face API token
      model: facebook/bart-large-cnn
```

<div className="ww-sample-grid">

<div className="ww-sample-panel ww-sample-panel--input" data-sample-role="input">

| Product Description |
| --- |
| A cordless drill with two batteries, a charger, and a compact carrying case. |

</div>

<div className="ww-sample-panel ww-sample-panel--output" data-sample-role="output">

| Summary |
| --- |
| Cordless drill kit with batteries, charger, and case. |

</div>

</div>

_Template based on the documented parameters; no published source example is currently available._

<details className="ww-field-disclosure">

<summary>Parameters</summary>

<div className="ww-parameters-table">

| Name | Description | Accepted Values | Default | Required |
| --- | --- | --- | --- | --- |
| <span className="ww-param-group-label">I/O</span> |  |  |  |  |
| `input` | Name of the input column. | string, integer, array | — | Yes |
| `output` | Name of the output column. If not provided, will overwrite the input column<br /> | string, array | `null` | No |
| <span className="ww-param-group-label">Options</span> |  |  |  |  |
| `parameters` | Optionally, provide additional parameters to define the model behaviour | object | `null` | No |
| `timeout` | Request timeout in seconds; defaults to the AI configuration. | number | `null` | No |
| `retries` | Additional attempts after transient failures; defaults to the AI configuration. | integer | `null` | No |
| <span className="ww-param-group-label">Details</span> |  |  |  |  |
| `api_token` | Huggingface API Token | string | — | Yes |
| `model` | Name of the model to use. e.g. facebook/bart-large-cnn | string | — | Yes |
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
| AI-powered | No |
| Requires WrangleWorks account | No |
| Requires subscription | No |
| Requires external API key | No |

</details>

<details className="ww-field-disclosure">

<summary>Technical details</summary>

| Field | Value |
| --- | --- |
| Catalog ID | `79` |
| Catalog key | `ai.huggingface` |
| Recipe key | `huggingface` |
| Catalog status | active |
| Lifecycle status | active |
| Recipe Writer eligible | Yes |
| Namespace | Root-level |
| Documentation group | `ai` |
| Aliases | None |
| Runtime symbol | `wrangles.recipe_wrangles.main.huggingface` |
| Accepted schema revision | `6d5a67eeae557c4db9703b32056543ae8fb0a8d8` |
| Legacy UUID | `ae12cf20-4934-428f-84a9-a6898cb7ffe0` |

**Sources**

- [WranglesPY huggingface implementation](https://github.com/wrangleworks/WranglesPY/blob/7916bf158e8b7e561270a1bea7b808f88956edc4/wrangles/recipe_wrangles/main.py)
- [Archived huggingface Markdown](https://github.com/wrangleworks/Wrangles-Docs/blob/6ad22fdaefc31154f38d7576e5e76746927daa69/wrangles-docs/wrangle-docs/ai/_sources/huggingface.md)

</details>
