# Security policy

## Supported versions

During the beta, only the latest release receives fixes.

## Reporting a vulnerability

Please do not open a public issue. Use [GitHub's private vulnerability reporting](https://github.com/vdrmd/lint/security/advisories/new) and include the version, the steps to reproduce and the impact.

Never include material from a real data room. Reproduce the problem with an invented one.

## Scope

A data room may come from someone you do not trust, so a room that makes the linter read outside the room root, run code or use the network is a vulnerability.
