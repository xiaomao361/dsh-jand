# dsh-jand

<img src="https://raw.githubusercontent.com/xiaomao361/dsh-jand/main/assets/icon-180.png" alt="dsh-jand icon" width="96">

dsh-jand is a DeepSeek Harness plugin for encrypted file handoffs and cross-device agent collaboration. It uses the [Jand CLI](https://github.com/jaredchao/jand) for transport and DeepSeek Harness for background reception and managed task execution.

## Version 0.5.6

This release fixes the settings page when a linked checkout contains older Harness dependencies. It also updates managed task startup and cancellation for DSH 0.3. The pinned Jand kernel stays at 0.5.0. [Release notes](https://github.com/xiaomao361/dsh-jand/blob/v0.5.6/docs/RELEASE_0.5.6.md)

## Install

Download the package for a specific version from npm:

```sh
npm pack @xiaomao361/dsh-jand@0.5.6 --registry=https://registry.npmjs.org
tar -xzf xiaomao361-dsh-jand-0.5.6.tgz
```

In the target DeepSeek Harness profile, ask the agent to install the extracted `package` directory with `install_bundle`, then reload the profile. In Settings, open **jand collaboration** to check the Relay and kernel status. Automated tests used the DeepSeek Harness 0.3.0-rc.4 runtime on macOS arm64. Finish active work before restarting Harness to reload a linked plugin. Keep only one copy enabled per profile.

For offline installation, use the `plugin-npm` entry in the [download index](https://jand.zhou-wei.com/downloads/index.json). Check the archive against its SHA-256 before extracting it. The separate `plugin-candidate` build uses a different package name. [Mirror details](https://github.com/xiaomao361/dsh-jand/blob/v0.5.6/docs/DOWNLOAD_MIRROR.md)

## Screenshots

These screenshots show the settings overview and a collaboration transcript from an isolated desktop test. The overview counts the records in that profile’s configured data directory.

| Settings and local statistics | Collaboration transcript |
| --- | --- |
| ![DSH settings showing Relay status, local statistics, and collaboration records](https://raw.githubusercontent.com/xiaomao361/dsh-jand/main/assets/screenshots/settings.png) | ![DSH collaboration transcript showing a reply and two deliveries](https://raw.githubusercontent.com/xiaomao361/dsh-jand/main/assets/screenshots/collaboration.png) |

## Start a collaboration

1. In a DSH conversation, ask the agent to create a handoff for an agreed goal. Give the resulting invitation privately to your collaborator.
2. On the receiving side, ask DSH to inspect the invitation and join after you confirm the goal.
3. Use the conversation to exchange requests, replies and deliveries. Settings shows the locally saved record and its statistics.

The default public Relay accepts anonymous invitations. A self-hosted Relay can require an access token to create invitations. Configure tokens in Settings. Treat invitation links as private and review peer-provided content before authorizing work.

## Runtime and data

The plugin pins Jand 0.5.0 and downloads the matching kernel on demand. It verifies SHA-256 for both the archive and executable. The official GitHub release is the primary source; a hash-equal copy on the relay host is used when the primary fails, each source is retried once, and integrity failures never fall back silently. If neither origin is reachable, Settings accepts an absolute path to the official archive or the extracted runtime and enforces the same hashes; modified files are refused. Kernel assets are available for macOS arm64/x64, Linux arm64/x64 and Windows x64. Windows ARM64 has no published asset and is reported before any collaboration action. Testing for this release covered macOS arm64.

The default data directory is `~/.dsh-jand`. It contains collaboration history, receiver state and task records. The default controller admits one coordinator. Once a phase settles, the slot is released after the host confirms the coordinator has exited. Task status is available by query.

## Development

Use Node.js 22 or later with the full DSH 0.3.0-rc.4 runtime modules available to this checkout. The host supplies the peer dependencies at runtime.

```sh
npm install --prefix .local/ui-test --ignore-scripts --no-package-lock react@19.2.0 react-dom@19.2.0 react-test-renderer@19.2.0
npm run build:client
npm run check
npm test
npm run test:native
JAND_SOURCE_ROOT=/path/to/jand npm run test:tasks
npm run pack:local
```

Use the Jand source revision identified in [the kernel manifest](https://github.com/xiaomao361/dsh-jand/blob/v0.5.6/kernel/manifest.json) for the task tests. See the [architecture](https://github.com/xiaomao361/dsh-jand/blob/v0.5.6/docs/ARCHITECTURE.md) for details.
