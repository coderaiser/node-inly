import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {sep, join} from 'node:path';
import {
    readFileSync,
    unlinkSync,
    rmdirSync,
    mkdtempSync,
} from 'node:fs';
import {test} from 'supertape';
import {inly as extract} from '../lib/inly.js';

const fixture = new URL('fixture', import.meta.url).pathname;

test('tar: extract: error: file not found', async (t) => {
    const expect = `ENOENT: no such file or directory, open 'hello.tar.gz'`;
    const extracter = extract('hello.tar.gz', 'hello');
    const [e] = await once(extracter, 'error');
    
    t.equal(e.message, expect, 'should emit error when file not found');
    t.end();
});

test('tar: extract: error: tar', async (t) => {
    const expect = 'No entries found';
    const from = join(fixture, 'empty.tar');
    const extracter = extract(from, 'hello');
    const [e] = await once(extracter, 'error');
    
    t.equal(e.message, expect, 'should emit error when file not found');
    t.end();
});

test('tar: extract: gz', async (t) => {
    const to = mkdtempSync(tmpdir() + sep);
    const from = join(fixture, 'fixture.tar.gz');
    const extracter = extract(from, to);
    
    await once(extracter, 'end');
    
    const pathUnpacked = join(to, 'fixture.txt');
    const pathFixture = join(fixture, 'fixture.txt');
    const fileUnpacked = readFileSync(pathUnpacked);
    const fileFixture = readFileSync(pathFixture);
    
    unlinkSync(pathUnpacked);
    rmdirSync(to);
    
    t.deepEqual(fileFixture, fileUnpacked, 'should extract file');
    t.end();
});

test('tar: extract: bz2', async (t) => {
    const to = mkdtempSync(tmpdir() + sep);
    const from = join(fixture, 'fixture.tar.bz2');
    const extracter = extract(from, to);
    
    await once(extracter, 'end');
    
    const pathUnpacked = join(to, 'fixture.txt');
    const pathFixture = join(fixture, 'fixture.txt');
    const fileUnpacked = readFileSync(pathUnpacked);
    const fileFixture = readFileSync(pathFixture);
    
    unlinkSync(pathUnpacked);
    rmdirSync(to);
    
    t.deepEqual(fileFixture, fileUnpacked, 'should extract file');
    t.end();
});

test('tar: extract: tar', async (t) => {
    const to = mkdtempSync(tmpdir() + sep);
    const fixture = new URL('fixture', import.meta.url).pathname;
    const from = join(fixture, 'fixture.tar');
    const extracter = extract(from, to);
    
    await once(extracter, 'end');
    
    const pathUnpacked = join(to, 'fixture.txt');
    const pathFixture = join(fixture, 'fixture.txt');
    const fileUnpacked = readFileSync(pathUnpacked);
    const fileFixture = readFileSync(pathFixture);
    
    unlinkSync(pathUnpacked);
    rmdirSync(to);
    
    t.deepEqual(fileFixture, fileUnpacked, 'should extract file');
    t.end();
});
