# Versions and support

The library has one version for all components, in the form major.minor.patch.

| Part | Goes up when |
| --- | --- |
| Major | A prop is removed or renamed, or a component behaves in a way that breaks existing code |
| Minor | A component, prop or state is added |
| Patch | A mistake is fixed |

## Supported versions

| Package | Supported |
| --- | --- |
| React | 19 |
| Tailwind CSS | 4 |
| TypeScript | 5.9 tested |
| Next.js | 16 tested. Other React frameworks should work and were not tested |
| Browsers | Tested in Chromium. Container queries need Chrome 105, Safari 16 or Firefox 110 |

## When something goes away

1. A component or prop is marked as deprecated in a minor version, with what to use in its place. It is shown on its page, in the registry and in the MCP server.
2. It stays for at least one more minor version and at least three months.
3. It is removed in a major version, with steps to change your code in the changelog.

Your copied source keeps working in any case. Nothing changes in your project until you add a component again.
