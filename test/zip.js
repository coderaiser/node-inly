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
import {inly} from '../lib/inly.js';

const fixture = new URL('fixture', import.meta.url).pathname;

test('inly: extract: zip', async (t) => {
    const to = mkdtempSync(tmpdir() + sep);
    const from = join(fixture, 'fixture.zip');
    const extracted = inly(from, to);
    
    await once(extracted, 'end');
    
    const pathUnpacked = join(to, 'fixture.txt');
    const pathFixture = join(fixture, 'fixture.txt');
    const fileUnpacked = readFileSync(pathUnpacked);
    const fileFixture = readFileSync(pathFixture);
    
    unlinkSync(pathUnpacked);
    rmdirSync(to);
    
    t.deepEqual(fileFixture, fileUnpacked, 'should extract file');
    t.end();
});

test('inly: extract: zip: empty: error', async (t) => {
    const error = 'End of central directory record signature not found. Either not a zip file, or file is truncated.';
    const from = join(fixture, 'empty.zip');
    const extracted = inly(from, 'hello');
    const [e] = await once(extracted, 'error');
    
    t.equal(e.message, error, 'should extract file');
    t.end();
});
