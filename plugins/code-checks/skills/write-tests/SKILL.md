---
name: write-tests
description: >-
  Create or update tests to reflect code changes. Use when the user asks to write tests for their changes, generate tests for a branch, ensure test coverage before merging a PR, or update existing tests to match code modifications.
argument-hint: "[changes|branch]"
allowed-tools: Bash(yarn test *), Bash(npx jest *), Bash(npm test *), Bash(pytest *)
---

# Write Tests

## Argument Handling

Check `$ARGUMENTS[0]` to determine the scope:

- **`changes`**: Generate tests for all staged and unstaged changes in the working directory
- **`branch`**: Generate tests for all changes on the current branch compared to the default branch

If `$ARGUMENTS[0]` is not provided or is neither `changes` nor `branch`, respond with:

> "Please specify the scope for test generation:
> - `/write-tests changes` - Generate tests for staged and unstaged changes
> - `/write-tests branch` - Generate tests for all changes on the current branch
>
> Which would you like?"

---
Staged and Unstaged Changes:
! git diff --name-status HEAD
---

## Workflow

### 1. Determine Scope and Analyze Changes

#### If `$ARGUMENTS[0]` == `changes`:

Use git commands to identify all modified files:
- Use the file names from "Staged and Unstaged Changes" above
- Identify which files have been added, modified, or deleted
- Determine the programming languages and frameworks in use

#### If `$ARGUMENTS[0]` == `branch`:

First, identify the branch context:
- Determine the current branch name using `git branch --show-current`
- Identify the default branch using `git symbolic-ref refs/remotes/origin/HEAD`
- Verify that the current branch is not the default branch (if it is, inform the user and exit gracefully)

Then, use git commands to identify all changes on the branch:
- Run `git diff --name-status <default-branch>...HEAD` to see the names and status of all files changed by this branch
- Use the file names from "Staged and Unstaged Changes" above as well
- Identify which files have been added, modified, or deleted since branching
- Determine the programming languages and frameworks in use

### 2. Identify Test Agent Requirements

Based on the file changes:
- Check available agents to find specialized test agents (e.g., "backend test agent" for Python, "frontend test agent" for TypeScript/React)
- If a specialized test agent exists for the language/framework, note it for later use
- Group files by test agent type (backend, frontend, etc.)

### 3. Determine Test Files

For each modified file:
- Identify the corresponding test file (or where it should be created)
- Check if the test file exists
- Determine if tests need to be created or updated
- Group test files by the agent type they require

### 4. Launch Subagents for Test Generation

For each test file that needs to be created or updated:
- Launch a specialized subagent (Task tool) if an appropriate test agent is available, otherwise use a general-purpose agent
- Use the instructions from `references/subagent-template.md` for each subagent
- Copy the matching section of [Test Structure Examples](#test-structure-examples), both guidance and code, into the subagent prompt. For other languages, include the "Other Languages" guidance and the closest example
- Provide the subagent with the source file changes, test file location, test framework, test command, and test structure example

**IMPORTANT**: Launch all subagents in parallel by making multiple Task tool calls in a single message. Do not wait for one to complete before launching the next.

### 5. Monitor Subagent Completion

- Wait for all subagents to complete their work
- Review the changes made by each subagent
- Check if any subagents reported test failures they couldn't fix after 5 attempts
- Note which test files (if any) still have failing tests

### 6. Run Full Test Suite

Once all subagents have finished:
- Identify the project's test command (check package.json, pytest, etc.)
- Run the complete test suite for the project
- Capture the results

### 7. Report Results

Provide a summary that includes:

- Scope used (changes or branch)
- For branch scope: branch name and comparison base
- A **table** with one row per test file:

  | Test file path | Number of tests created/updated | Final State (pass or fail) |
  |----------------|----------------------------------|----------------------------|

- Following the table, provide a list of key changes made to tests.

Example:

```
Key changes covered:
  - QuickEntryCard refactored to fetch amounts from store internally (removed prop)
  - Quick Add Dose functionality moved to HomeScreen with dose warning support
  - Error handling updated to use captureException (Sentry) instead of console.error
  - OTA update error toasts now include reloadApp action
```

- **If any test files have persistent failures**:
  - List each test file that still has failures
  - Include the failure messages from the subagent
  - Explain that the subagents attempted to fix the failures 5 times but were unsuccessful
  - Suggest the user manually review these test files (suggest using plan mode or an agent team to investigate)

## Quality Guidelines

### Test Coverage
- Tests must cover all code paths, including conditionals, loops, and error handlers
- Include positive cases, negative cases, edge cases, and error conditions
- Mock external dependencies appropriately
- Test both success and failure scenarios

### Test Quality
- Tests should be clear, focused, and well-named
- Each test should verify one specific behavior
- Use descriptive assertion messages
- Follow the existing test patterns in the codebase
- Group tests by function, and class tests by method, using the structure for the language in [Test Structure Examples](#test-structure-examples)
- Cover every branch of logic for each function or method

### Subagent Instructions

All detailed instructions for subagents are in `references/subagent-template.md`. This includes:
- How to create comprehensive tests
- Running tests and fixing failures iteratively (up to 5 attempts)
- Reporting results back to the main agent

### Additional resources

- For the subagent prompt, see [references/subagent-template.md](references/subagent-template.md)

## Test Structure Examples

Each function under test gets its own grouping, in the same order as the source. How class methods are grouped depends on the language.

### TypeScript and JavaScript

Use a `describe` per function. For classes, use an outer `describe` with a nested `describe` per method.

```typescript
/**
 * Sample TypeScript tests showing the required structure.
 */

import { clamp, formatName, ShoppingCart } from 'example';

/**
 * Testing a single function
 */
describe('formatName', () => {
  it('throws when firstName is empty', () => {
    expect(() => formatName('', 'Lovelace')).toThrow('firstName is required');
  });

  it('returns firstName when lastName is null', () => {
    expect(formatName('Ada', null)).toBe('Ada');
  });

  it('returns the full name when both names are present', () => {
    expect(formatName('Ada', 'Lovelace')).toBe('Ada Lovelace');
  });
});

describe('clamp', () => {
  it('returns min when value is below min', () => {
    expect(clamp(1, 5, 10)).toBe(5);
  });

  it('returns max when value is above max', () => {
    expect(clamp(12, 5, 10)).toBe(10);
  });

  it('returns value when it is within range', () => {
    expect(clamp(7, 5, 10)).toBe(7);
  });
});

/**
 * Testing a class
 */
describe('ShoppingCart', () => {
  describe('addItem', () => {
    it('throws when item is empty', () => {
      const cart = new ShoppingCart();

      expect(() => cart.addItem('')).toThrow('item is required');
    });

    it('adds the item when it is present', () => {
      const cart = new ShoppingCart();

      cart.addItem('notebook');

      expect(cart.itemCount()).toBe(1);
    });
  });

  describe('itemCount', () => {
    it('returns 0 when the cart is empty', () => {
      const cart = new ShoppingCart();

      expect(cart.itemCount()).toBe(0);
    });

    it('returns the number of items after items are added', () => {
      const cart = new ShoppingCart();
      cart.addItem('notebook');
      cart.addItem('pen');

      expect(cart.itemCount()).toBe(2);
    });
  });
});
```

### Python

Use a `unittest.TestCase` subclass per function or class. Keep class tests flat, naming each test `test_<method>__<case>` instead of nesting a class per method.

```python
"""Sample Python tests showing the required structure."""

import unittest

import pytest

from example import ShoppingCart, clamp, format_name


class FormatNameTestCase(unittest.TestCase):
    """Tests for the format_name function."""
    def test_raises_when_first_name_is_empty(self):
        with pytest.raises(ValueError, match='first_name is required'):
            format_name('', 'Lovelace')

    def test_returns_first_name_when_last_name_is_none(self):
        assert format_name('Ada', None) == 'Ada'

    def test_returns_full_name_when_both_names_are_present(self):
        assert format_name('Ada', 'Lovelace') == 'Ada Lovelace'


class ClampTestCase(unittest.TestCase):
    """Tests for the clamp function."""
    def test_returns_minimum_when_value_is_below_minimum(self):
        assert clamp(1, 5, 10) == 5

    def test_returns_maximum_when_value_is_above_maximum(self):
        assert clamp(12, 5, 10) == 10

    def test_returns_value_when_it_is_within_range(self):
        assert clamp(7, 5, 10) == 7


class ShoppingCartTestCase(unittest.TestCase):
    """Tests for the ShoppingCart class."""
    def test_add_item__raises_when_item_is_empty(self):
        cart = ShoppingCart()

        with pytest.raises(ValueError, match='item is required'):
            cart.add_item('')

    def test_add_item__adds_the_item_when_it_is_present(self):
        cart = ShoppingCart()

        cart.add_item('notebook')

        assert cart.item_count() == 1

    def test_item_count__returns_zero_when_the_cart_is_empty(self):
        cart = ShoppingCart()

        assert cart.item_count() == 0

    def test_item_count__returns_the_number_of_items_after_items_are_added(self):
        cart = ShoppingCart()
        cart.add_item('notebook')
        cart.add_item('pen')

        assert cart.item_count() == 2
```

### Other Languages

Use the example above that is closest to the language's test framework. Give each function its own grouping, and group class tests by method: nest the groupings if the framework idiomatically supports it, otherwise use method-name prefixes.

## Error Handling

- If `$ARGUMENTS[0]` is invalid or missing, prompt the user for the correct value
- If a subagent fails to complete, report the issue and continue with other agents
- If tests cannot be run (missing dependencies, etc.), report the issue clearly
- **If subagents report persistent failures, surface this information to the user with the test file names and failure details**
- If no changes are detected, inform the user and exit gracefully

## Example Usage

User: "/write-tests changes"
User: "/write-tests branch"
User: "Generate tests for my changes" → Should invoke with `changes` scope
User: "I need full test coverage before merging this PR" → Should invoke with `branch` scope
