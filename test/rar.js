import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {sep, join} from 'node:path';
import {
    readFileSync,
    writeFileSync,
    unlinkSync,
    rmdirSync,
    mkdtempSync,
} from 'node:fs';
import {test} from 'supertape';
import {inly} from '../lib/inly.js';

const fixture = new URL('fixture', import.meta.url).pathname;

test('inly: extract: rar', async (t) => {
    const to = mkdtempSync(tmpdir() + sep);
    const from = join(fixture, 'fixture.rar');
    const extracted = inly(from, to);
    
    await once(extracted, 'end');
    
    const pathUnpacked = join(to, 'fixture.txt');
    const pathFixture = join(fixture, 'fixture.txt');
    
    const fileUnpacked = readFileSync(pathUnpacked);
    const fileFixture = readFileSync(pathFixture);
    
    unlinkSync(pathUnpacked);
    rmdirSync(to);
    
    t.deepEqual(fileUnpacked, fileFixture, 'should extract file');
    t.end();
});

test('inly: extract: rar: error: empty', async (t) => {
    const error = 'File is not RAR archive';
    const from = join(fixture, 'empty.rar');
    const extracted = inly(from, 'ss');
    
    const [e] = await once(extracted, 'error');
    
    t.equal(e.message, error, 'should emit error for an empty file');
    t.end();
});

test('inly: extract: rar: error: not found', async (t) => {
    const from = 'not-found.rar';
    const extracted = inly(from, 'ss');
    
    const [e] = await once(extracted, 'error');
    
    t.equal(e.message, `ENOENT: no such file or directory, open '${from}'`, 'should emit error');
    t.end();
});

test('inly: extract: rar: to directory does not exist yet', async (t) => {
    const to = join(mkdtempSync(tmpdir() + sep), 'nested', 'does-not-exist-yet');
    const from = join(fixture, 'fixture.rar');
    const extracted = inly(from, to);
    
    await once(extracted, 'end');
    
    const pathUnpacked = join(to, 'fixture.txt');
    const pathFixture = join(fixture, 'fixture.txt');
    
    const fileUnpacked = readFileSync(pathUnpacked);
    const fileFixture = readFileSync(pathFixture);
    
    t.deepEqual(fileUnpacked, fileFixture, 'should create the missing directory and extract into it');
    t.end();
});

test('inly: extract: rar: error: mid-extraction write failure', async (t) => {
    const to = mkdtempSync(tmpdir() + sep);
    const from = join(fixture, 'fixture-nested.rar');
    
    writeFileSync(join(to, 'sub'), 'blocks the directory this archive needs to create');
    
    const extracted = inly(from, to);
    const [e] = await once(extracted, 'error');
    
    t.equal(e.message, `EEXIST: file already exists, mkdir '${join(to, 'sub')}'`, 'should emit error');
    t.end();
});
