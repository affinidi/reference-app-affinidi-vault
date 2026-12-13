"""Run one sample file with its third-party packages replaced by stubs.

Lets a test check start-up code, such as secret validation, without installing each
sample's dependencies. Usage: python3 -I run_with_stubs.py <path/to/sample/file.py>
"""
import importlib.abc
import importlib.machinery
import os
import runpy
import sys
import types
from unittest import mock


class _StubModule(types.ModuleType):
    def __getattr__(self, name):
        if name.startswith('__'):
            raise AttributeError(name)
        value = mock.MagicMock(name=f'{self.__name__}.{name}')
        setattr(self, name, value)
        return value


class _Config:
    """Stand-in for starlette.config.Config that reads the process environment."""

    def __init__(self, *args, **kwargs):
        pass

    def __call__(self, key, cast=None, default=None):
        value = os.environ.get(key, default)
        return cast(value) if cast and value is not None else value


def _dotenv():
    module = _StubModule('dotenv')
    module.load_dotenv = lambda *args, **kwargs: True
    module.find_dotenv = lambda *args, **kwargs: ''
    module.dotenv_values = lambda *args, **kwargs: dict(os.environ)
    return module


def _starlette_config():
    module = _StubModule('starlette.config')
    module.Config = _Config
    return module


_SPECIAL = {'dotenv': _dotenv, 'starlette.config': _starlette_config}


class _StubFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, fullname, path, target=None):
        if fullname.split('.')[0] in sys.stdlib_module_names:
            return None
        return importlib.machinery.ModuleSpec(fullname, self, is_package=True)

    def create_module(self, spec):
        factory = _SPECIAL.get(spec.name)
        module = factory() if factory else _StubModule(spec.name)
        module.__path__ = []
        return module

    def exec_module(self, module):
        pass


sys.meta_path.insert(0, _StubFinder())
target = os.path.abspath(sys.argv[1])
os.chdir(os.path.dirname(target))
runpy.run_path(target, run_name='sample_under_test')
