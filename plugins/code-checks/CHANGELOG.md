# Changelog

## 1.1.0 - 2026-12-31

- Updated the write-tests subagent to group tests by function, group class tests by method using a language-specific structure, and cover every branch of logic in each function or method
- Added TypeScript and Python test structure examples to the write-tests skill, which passes the matching example to each subagent

## 1.0.0 - 2026-03-03

- Initial release combining `lint-changes` and `write-tests` plugins under a single `code-checks` plugin
- Updated `lint-changes` to accept `changes` or `branch` argument
