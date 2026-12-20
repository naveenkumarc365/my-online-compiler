# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is the individual developer building and using this workspace to practice and revisit coding problems.

## Product Purpose

Provide a personal place to keep coding problems and return to them for revision. Success means a saved problem can be reopened with its prompt, JavaScript code, and test cases intact, and the user can quickly run the code and see useful output beside the editor.

## Positioning

The workspace brings a cloud-saved practice notebook and an in-browser JavaScript runner together, keeping the problem materials and immediate run feedback in one workflow.

## Operating Context

The user works in a browser, writes or revises solutions to coding problems, runs them repeatedly, checks console output and test results, and returns to saved work later. Personal use and access across browser reinstalls or devices motivate cloud storage.

## Capabilities and Constraints

- Each saved practice item contains a problem prompt, JavaScript code, and test cases.
- The first release is JavaScript-only. React support was part of the initial idea and may follow after the JavaScript workflow is established.
- Code runs in the browser and presents console output and test results alongside the editor.
- Practice items must be stored in the cloud so they remain available beyond one browser installation.
- The current implementation is an early shell: problem prompts and test cases are not yet part of the data model, and cloud saving still requires Supabase project configuration.

## Product Principles

- Keep problem context, solution code, and tests together for revision.
- Make the edit-run-inspect loop quick and visible in one workspace.
- Preserve personal work in cloud storage so it can be revisited.
- Keep the initial scope focused on JavaScript before expanding to React.
