"""Deterministic refresh-policy tests; no API, WranglesPY import or model calls."""
import copy
import ast
import json
import os
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch
import refresh_registry
from schema_functions import SchemaFunctions, generated_docstrings
from refresh_registry import mismatches, properties, required, source_file
from extract_wranglespy_schema import Extractor


class RefreshPolicyTests(unittest.TestCase):
    def test_imported_alias_names_preserve_shared_docstrings_without_execution(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            files = {
                'wrangles/connectors/__init__.py': '',
                'wrangles/recipe_wrangles/split.py': 'def dictionary(df):\n    """type: object\n    catalog_id: "63"\n    """\n    raise RuntimeError("never execute")\n',
                'wrangles/recipe_wrangles/structure.py': 'from .split import dictionary as split_dictionary\n',
                'wrangles/config.py': 'where_not_implemented = []\nwhere_overwrite_output = []\n',
                'schema/generate_recipe_schema.py': '',
                'schema/recipe_base_schema.json': '{}',
                'setup.py': 'setup(version="test")',
            }
            for name, content in files.items():
                target = root / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content)
            with patch('extract_wranglespy_schema.subprocess.check_output', return_value='revision'):
                definitions = Extractor(root).extract()['wrangle_definitions']
            self.assertEqual(definitions['split.dictionary']['docstring'], definitions['structure.split_dictionary']['docstring'])
            self.assertEqual(definitions['structure.split_dictionary']['python_symbol'], 'wrangles.recipe_wrangles.structure.split_dictionary')

    def test_generated_docstrings_resolve_literal_imported_constants(self):
        tree = ast.parse('''
from .. import ai as _ai
_FIELDS = _ai._FIELDS
def _schema(kind):
    return {"type": "object", "properties": {"output": {"minItems": len(_FIELDS[kind])}}}
for name, kind in (("choose", "choose"), ("score", "score")):
    globals()[name].__doc__ = _yaml.safe_dump(_schema(kind), sort_keys=False)
''')
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'wrangles').mkdir()
            (root / 'wrangles/ai.py').write_text(
                '_FIELDS = {"choose": ("choice", "confidence"), "score": ("score",)}\n'
                'raise RuntimeError("This module must never execute")\n')
            result = generated_docstrings(tree, root)
        self.assertEqual(result['choose']['schema']['properties']['output']['minItems'], 2)
        self.assertEqual(result['score']['schema']['properties']['output']['minItems'], 1)

    def test_data_only_schema_builder(self):
        tree = ast.parse('''
def description(nullable=False):
    values = [{"type": "string"}]
    if nullable:
        values.append({"type": "null"})
    return {"anyOf": values}
def schema(kind):
    result = {"properties": {"input": {**description(True)}}}
    required = []
    for name in ["questions", "input"]:
        required.append(name)
    result["required"] = required
    if kind == "choose":
        result["description"] = ", ".join(required)
    return result
''')
        result = SchemaFunctions(tree).call('schema', ['choose'], {})
        self.assertEqual(result['required'], ['questions', 'input'])
        self.assertEqual(result['properties']['input']['anyOf'][1], {'type': 'null'})
        self.assertEqual(result['description'], 'questions, input')

    def test_package_reexports_and_generated_schema_aliases(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            files = {
                'wrangles/connectors/__init__.py': '',
                'wrangles/ai.py': 'raise RuntimeError("The package takes precedence")\n',
                'wrangles/ai/__init__.py': 'from .definitions import FIELDS as _FIELDS, agent\n',
                'wrangles/ai/definitions.py': '''
FIELDS = ("first", "second")
def agent(df, input, output, instructions=None):
    raise RuntimeError("This function must never execute")
''',
                'wrangles/recipe_wrangles/ai.py': '''
from .. import ai as _ai
_FIELDS = _ai._FIELDS
agent = _ai.agent
def answers(df, input):
    raise RuntimeError("This function must never execute")
for name, catalog_id in (("answers", "149"), ("agent", "155")):
    definition = {"type": "object", "catalog_id": catalog_id, "status": "active"}
    definition["description"] = "Alias" if name == "answers" else "Agent"
    definition["description"] += "."
    definition["required"] = [field for field in _FIELDS]
    if name == "answers":
        definition["status"] = "legacy"
    globals()[name].__doc__ = _yaml.safe_dump(definition)
''',
                'wrangles/config.py': '',
                'schema/generate_recipe_schema.py': '',
                'schema/recipe_base_schema.json': '{}',
                'setup.py': 'setup(version="test")',
            }
            for name, content in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content)
            with patch('extract_wranglespy_schema.subprocess.check_output', return_value='revision'):
                definitions = Extractor(root).extract()['wrangle_definitions']
        self.assertEqual(definitions['ai.answers']['generated_schema'], {
            'type': 'object', 'catalog_id': '149', 'status': 'legacy',
            'description': 'Alias.', 'required': ['first', 'second'],
        })
        agent = definitions['ai.agent']
        self.assertEqual(agent['generated_schema'], {
            'type': 'object', 'catalog_id': '155', 'status': 'active',
            'description': 'Agent.', 'required': ['first', 'second'],
        })
        self.assertEqual(agent['python_symbol'], 'wrangles.recipe_wrangles.ai.agent')
        self.assertEqual(agent['source_file'], 'wrangles/recipe_wrangles/ai.py')
        self.assertEqual(agent['parameters'][-1],
                         {'name': 'instructions', 'required': False,
                          'kind': 'positional_or_keyword', 'default': None})

    def test_schema_builder_rejects_code_execution(self):
        tree = ast.parse('def schema():\n return __import__("os").system("false")')
        with self.assertRaises((ValueError, KeyError)):
            SchemaFunctions(tree).call('schema', [], {})
        tree = ast.parse('def schema():\n return schema()')
        evaluator = SchemaFunctions(tree)
        evaluator.remaining = 20
        with self.assertRaises(ValueError):
            evaluator.call('schema', [], {})

    def test_unsupported_builder_is_reported_without_losing_other_entries(self):
        tree = ast.parse('''
def schema(kind):
    if kind == "bad":
        return open("should-never-be-opened")
    return {"type": "object"}
for name, kind in (("broken", "bad"), ("valid", "good")):
    globals()[name].__doc__ = yaml.safe_dump(schema(kind))
''')
        result = generated_docstrings(tree, Path('.'))
        self.assertIn('error', result['broken'])
        self.assertEqual(result['valid']['schema'], {'type': 'object'})

    def test_required_uses_schema_not_python_default(self):
        snapshot = {'wrangle_definitions': {'test': {'parameters': [
            {'name': 'input', 'required': False}, {'name': 'df', 'required': True}]}},
            'wrangles': {'test': {'schema': {'type': 'object', 'properties': {'input': {'type': 'str'}}, 'required': ['input']}}}}
        before = copy.deepcopy(snapshot)
        result = mismatches(snapshot)
        self.assertEqual(result, [{'key': 'test', 'parameter': 'input', 'code': 'required_difference',
                                  'schema_required': True, 'python_required': False, 'policy': 'schema_wins'}])
        self.assertEqual(snapshot, before)

    def test_conditional_required_is_not_universal(self):
        schema = {'anyOf': [{'required': ['input']}, {'required': ['output']}]}
        self.assertFalse(required(schema, 'input'))
        self.assertTrue(required({'allOf': [{'required': ['input']}]}, 'input'))
        self.assertFalse(required(False, 'input'))

    def test_properties_stops_and_extracts_branches(self):
        self.assertEqual(properties({}), {})
        self.assertEqual(properties({'then': {'properties': {'x': {'type': 'int'}}}}), {'x': {'type': 'int'}})

    def test_new_entry_paths_match_existing_authoring_convention(self):
        self.assertEqual(source_file('format.clean_text'), Path('registry/input_wrangles/format/clean-text.md'))
        self.assertEqual(source_file('round'), Path('registry/input_wrangles/_root/round.md'))
        for key in ('../x', '/tmp/x', 'format.bad/name'):
            with self.assertRaises(ValueError):
                source_file(key)

    def test_missing_schema_is_reported_not_invented(self):
        result = mismatches({'wrangle_definitions': {'new': {'parameters': []}}, 'wrangles': {}})
        self.assertEqual(result[0]['code'], 'missing_literal_schema')

    @unittest.skipUnless(os.environ.get('REGISTRY_REFRESH_INTEGRATION') == '1', 'Opt-in full staged integration test')
    def test_bad_entry_does_not_block_valid_new_page_and_editorial_text_survives(self):
        root = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory(prefix='registry-refresh-test-') as directory:
            fixture = Path(directory)
            shutil.copy2(root / 'frontmatter.json', fixture / 'frontmatter.json')
            for folder in ('.github/workflows', 'registry', 'scripts', 'wrangles-docs'):
                shutil.copytree(root / folder, fixture / folder,
                                ignore=shutil.ignore_patterns('node_modules', '.venv', 'build', '.docusaurus', '__pycache__'))
            (fixture / 'wrangles-docs/node_modules').symlink_to(root / 'wrangles-docs/node_modules', target_is_directory=True)
            # Exercise actual compiler/refresh consumers with the new DB column,
            # not just the JSON normalizer. Keep the real catalog untouched.
            catalog_path = fixture / 'registry/catalog/api-core.json'
            catalog = json.loads(catalog_path.read_text())
            for row in catalog['catalog']:
                row['history'] = {}
            # Placement keys are editable and need not equal callable names.
            for row in catalog['catalog']:
                if row['catalog_id'] in ('82', '83'):
                    row['catalog_key'] = 'compute.' + row['wranglesPY_key']
                elif row['catalog_id'] in ('91', '95'):
                    row['catalog_key'] = 'format.' + row['wranglesPY_key']
            catalog['catalog'][0]['history'] = {'previous.name': 'legacy'}
            catalog_path.write_text(json.dumps(catalog))
            candidate = json.loads((fixture / 'registry/runtime/wranglespy-source-schema.json').read_text())
            candidate['wrangles']['math']['schema'].update(catalog_id='82', status='active')
            # Exercise all production renames together, including old-name lookups in tests.
            renamed = [('63', 'split.dictionary', 'structure.split_dictionary'),
                       ('64', 'split.list', 'structure.split_list'),
                       ('65', 'split.text', 'structure.split_text'),
                       ('66', 'split.tokenize', 'structure.tokenize'),
                       ('90', 'replace', 'standardize.replace')]
            for identity, legacy_name, current_name in renamed:
                for field in ('wrangles', 'wrangle_definitions'):
                    candidate[field][current_name] = copy.deepcopy(candidate[field][legacy_name])
                candidate['wrangles'][legacy_name]['schema'].update(catalog_id=identity, status='legacy')
                candidate['wrangles'][current_name]['schema'].update(catalog_id=identity, status='active')
                next(row for row in catalog['catalog'] if row['catalog_id'] == identity).update(
                    catalog_key=current_name, wranglesPY_key=current_name, history={legacy_name: 'legacy'})
            next(row for row in catalog['catalog'] if row['catalog_id'] == '101')['wranglesPY_key'] = 'lookup.key'
            # A merged identity removes the obsolete DB row but keeps both pages.
            lookup = next(row for row in catalog['catalog'] if row['catalog_id'] == '81')
            lookup.update(catalog_key='lookup.semantic', wranglesPY_key='lookup.semantic',
                          history={'lookup': 'legacy'})
            catalog['catalog'] = [row for row in catalog['catalog'] if row['catalog_id'] != '102']
            candidate['wrangles']['lookup']['schema'].update(catalog_id='81', status='legacy')
            candidate['wrangles']['lookup.semantic']['schema'].update(catalog_id='81', status='active')
            # A second supported name gets its own page but shares an identity.
            alias = 'format.refresh_alias'
            candidate['wrangle_definitions'][alias] = copy.deepcopy(candidate['wrangle_definitions']['format.suffix'])
            candidate['wrangles'][alias] = copy.deepcopy(candidate['wrangles']['format.suffix'])
            candidate['wrangles'][alias]['schema'].update(catalog_id='37', status='legacy')
            candidate['wrangles']['format.suffix']['schema'].update(catalog_id='37', status='active')
            catalog_row = next(row for row in catalog['catalog'] if row['catalog_id'] == '37')
            catalog_row['history'] = {alias: 'legacy'}
            # A direct deletion also retires its reviewed Recipe Writer entry.
            retired = next(row for row in catalog['catalog'] if row['catalog_id'] == '91')
            retired.update(status='not active', history={'round': 'not active'})
            for field in ('wrangles', 'wrangle_definitions'):
                candidate[field].pop('round')
            catalog_path.write_text(json.dumps(catalog))
            candidate['wrangles']['format.trim']['schema']['properties']['input']['type'] = 'invalid-type'
            definition = copy.deepcopy(candidate['wrangle_definitions']['format.trim'])
            definition['python_symbol'] = 'wrangles.recipe_wrangles.format.refresh_test'
            candidate['wrangle_definitions']['format.refresh_test'] = definition
            candidate['wrangles']['format.refresh_test'] = {
                **definition, 'schema': {'type': 'object', 'properties': {'input': {'type': 'str'}, 'output': {'type': 'str'},
                    'schema_only': {'type': 'str', 'description': 'Schema-only parameter.'}},
                    'required': ['input', 'schema_only'], 'description': 'Schema refresh integration fixture.'}}
            before = (fixture / 'registry/input_wrangles/format/trim.md').read_bytes()
            real_run = refresh_registry.run

            def intercepted(command, cwd):
                if 'scripts/import-wranglespy-schema.cjs' in command:
                    Path(command[-1]).write_text(json.dumps(candidate))
                    return ''
                return real_run(command, cwd)

            with patch.dict(os.environ, {'REGISTRY_REFRESH_INTEGRATION': '0'}), patch.object(refresh_registry, 'run', side_effect=intercepted), patch.object(
                    refresh_registry, 'documentation_lookup', return_value={'found': False}):
                report = refresh_registry.refresh(fixture, fixture, fixture / 'report', skip_build=True)
            self.assertEqual((fixture / 'registry/input_wrangles/format/trim.md').read_bytes(), before)
            self.assertTrue((fixture / 'registry/input_wrangles/format/refresh-test.md').exists())
            self.assertTrue((fixture / 'wrangles-docs/registry-docs/format/refresh-test.md').exists())
            legacy_page = fixture / 'wrangles-docs/registry-docs/format/refresh-alias.md'
            self.assertIn('ww-legacy-pill', legacy_page.read_text())
            self.assertTrue((fixture / 'registry/input_wrangles/format/suffix.md').exists())
            alias_contract = json.loads((fixture / 'wrangles-docs/static/registry/contracts/format/refresh-alias.json').read_text())
            self.assertEqual(alias_contract['catalog_id'], '37')
            self.assertEqual(alias_contract['catalog_status'], 'active')
            self.assertEqual(alias_contract['catalog_history'], {alias: {'status': 'legacy', 'catalog_key': alias}})
            self.assertEqual(alias_contract['name_status'], 'legacy')
            for key, identity in [('math', '82'), ('maths', '83')]:
                contract_path = fixture / f'wrangles-docs/static/registry/contracts/{key}.json'
                self.assertEqual(json.loads(contract_path.read_text())['catalog_id'], identity)
            for key, legacy in [('lookup', True), ('lookup/semantic', False)]:
                lookup_contract = json.loads((fixture / f'wrangles-docs/static/registry/contracts/{key}.json').read_text())
                self.assertEqual(lookup_contract['catalog_id'], '81')
                self.assertEqual(lookup_contract.get('name_status') == 'legacy', legacy)
            for filename in ('registry/input_wrangles/_root/round.md',
                             'wrangles-docs/registry-docs/round.md',
                             'wrangles-docs/static/registry/contracts/round.json'):
                self.assertFalse((fixture / filename).exists(), filename)
            contract = json.loads((fixture / 'wrangles-docs/static/registry/contracts/format/refresh-test.json').read_text())
            self.assertIsNone(contract['catalog_id'])
            self.assertEqual(contract['catalog_status'], 'pending-registration')
            audit = json.loads((fixture / 'registry/reports/catalog-schema-audit.json').read_text())
            self.assertIn('format.refresh_test', audit['missing_catalog_identities'])
            self.assertEqual(audit['summary']['schema_entries_missing_catalog_identity'], 1)
            parameter = next(item for item in contract['parameters'] if item['name'] == 'schema_only')
            self.assertTrue(parameter['required'])
            self.assertFalse(parameter['runtime_required'])
            self.assertTrue(any(item['key'] == 'format.trim' and item['action'] == 'retained_previous' for item in report['rejected']))
            self.assertTrue(any(item['key'] == 'format.refresh_test' and item['action'] == 'created' for item in report['accepted']))
            # Removing the legacy function removes its page on the next sync,
            # without removing the active page sharing the same catalog ID.
            catalog_row['history'][alias] = {'status': 'not active', 'catalog_key': alias}
            catalog_path.write_text(json.dumps(catalog))
            for field in ('wrangles', 'wrangle_definitions'):
                candidate[field].pop(alias)
            with patch.dict(os.environ, {'REGISTRY_REFRESH_INTEGRATION': '0'}), patch.object(refresh_registry, 'run', side_effect=intercepted):
                refresh_registry.refresh(fixture, fixture, fixture / 'report', skip_build=True)
            self.assertFalse(legacy_page.exists())
            self.assertFalse((fixture / 'registry/input_wrangles/format/refresh-alias.md').exists())
            self.assertTrue((fixture / 'wrangles-docs/registry-docs/format/suffix.md').exists())
            manifest = json.loads((fixture / 'wrangles-docs/static/registry/manifest.json').read_text())
            self.assertNotIn(alias, {entry['wrangle_key'] for entry in manifest['entries']})


if __name__ == '__main__':
    unittest.main()
