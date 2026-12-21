import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRuntimeResolution, getDshRuntimeVersion, loadProfileDirectory, PluginPackages} from '@deepseek-ai/dsh-app-boot';
import {runtime, FixtureAdapter, disposeRuntime} from './runtime.js';

test('linked bundle uses Host packages even with conflicting development copies and serves local history', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'jand-link-'));
  const ctx = await runtime(new FixtureAdapter(() => { throw Error('Unexpected model call'); }));
  const fibers = [];
  t.after(async () => {
    for (const fiber of fibers.reverse()) await fiber.dispose();
    await disposeRuntime(ctx);
    fs.rmSync(home, {recursive:true, force:true});
  });
  const bundle = path.join(home, 'linked');
  const profileDir = path.join(home, 'profiles', 'fixture');
  const link = path.join(profileDir, 'node_modules', '@xiaomao361', 'dsh-jand');
  fs.mkdirSync(path.dirname(link), {recursive:true});
  fs.mkdirSync(bundle);
  for (const file of ['package.json', 'cordis.patch.yml', 'index.js', 'src', 'kernel']) {
    fs.cpSync(new URL('../' + file, import.meta.url), path.join(bundle,file), {recursive:true});
  }
  fs.symlinkSync(bundle, link, 'junction');
  fs.writeFileSync(path.join(profileDir, 'package.json'), JSON.stringify({
    dependencies:{'@xiaomao361/dsh-jand':'link:' + bundle}, dsh:{profile:{bundles:['@xiaomao361/dsh-jand']}},
  }));
  // A local package must lose to the host even when Node would find it first.
  for (const name of ['@deepseek-ai/dsh-typert-protocol', '@deepseek-ai/dsh-tools',
    '@deepseek-ai/dsh-llm', '@deepseek-ai/schemastery', 'zod']) {
    const dir = path.join(bundle, 'node_modules', name);
    fs.mkdirSync(dir, {recursive:true});
    fs.writeFileSync(path.join(dir,'package.json'), JSON.stringify({name, version:'0.0.0', exports:'./index.js'}));
    fs.writeFileSync(path.join(dir,'index.js'), 'throw Error("Loaded stale development package");');
  }
  const installAnchor = fileURLToPath(import.meta.resolve('@deepseek-ai/dsh/package.json'));
  const profile = loadProfileDirectory('dsh', profileDir, installAnchor);
  assert.deepEqual(profile.skippedBundles, []);
  const resolution = await createRuntimeResolution({home, profile, installAnchor});
  assert.ok(resolution.linkedRoots.some(root => root.name === '@xiaomao361/dsh-jand'));
  async function mount(plugin, config = {}) {
    const fiber = ctx.plugin(plugin.default ?? plugin, config);
    fibers.push(fiber);
    await fiber;
    if (fiber.error) throw fiber.error;
  }
  await mount(PluginPackages, {resolution});
  for (const name of ['dsh-typert-registry','dsh-api-remote-access','dsh-api-gateway']) {
    await mount(await import('@deepseek-ai/' + name));
  }
  await mount(await import(pathToFileURL(path.join(link, 'index.js'))), {dataDir:path.join(home,'data')});
  const peer = {signal:new AbortController().signal, principal:{kind:'owner'}};
  const result = await ctx.typertGateway.invokeRpc('jandPanel/read', {args:{request:{mode:'local'}}}, undefined, peer);
  assert.equal(result.ok, true);
  assert.equal(result.value.status.harness.version, getDshRuntimeVersion());
  assert.deepEqual(result.value.conversations, []);
  assert.equal(result.value.status.health.state, 'unchecked');
});
