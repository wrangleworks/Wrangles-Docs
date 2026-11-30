---
schema_version: '0.2'
type: wrangle
id: null
wrangle_name: agent
namespace: ai
title: Agent
description: >-
  Apply instructions or a local Skill to the complete supplied dataframe using the optional local
  Copilot SDK and OpenAI BYOK.
wrangle_key: ai.agent
aliases: []
slug: ai/agent
status: active
visibility: public
recipe_writer:
  eligible: false
  reason: Automatically documented from schema; execution eligibility requires review.
tags:
  - ai
runtime:
  package: wrangles
  symbol: wrangles.recipe_wrangles.ai.agent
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
  - name: instructions
    description: The instructions parameter.
    param_group: Options
    schema:
      type: string
      pattern: \S
    runtime_required: false
    required: false
    runtime_default: null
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
  - name: skills
    description: The skills parameter.
    param_group: Options
    schema:
      type: array
      minItems: 1
      uniqueItems: true
      items:
        type: object
        required:
          - model_id
        additionalProperties: false
        properties:
          model_id:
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
configuration_schema:
  type: object
  additionalProperties: false
  catalog_id: '155'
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
    instructions:
      type: string
      pattern: \S
    skills:
      type: array
      minItems: 1
      uniqueItems: true
      items:
        type: object
        required:
          - model_id
        additionalProperties: false
        properties:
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
  anyOf:
    - required:
        - instructions
    - required:
        - skill
    - required:
        - skills
  not:
    required:
      - skill
      - skills
  if:
    required:
      - skill_package
  then:
    anyOf:
      - required:
          - skill
      - required:
          - skills
schema_origin: upstream-docstring
schema_adjustments: []
---

# Agent

Apply instructions or a local Skill to the complete supplied dataframe using the optional local Copilot SDK and OpenAI BYOK.

Usage guidance and examples have not yet been reviewed.
