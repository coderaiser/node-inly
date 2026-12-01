import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {sep} from 'node:path';
import {mkdtempSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {tryCatch} from 'try-catch';
import {test} from 'supertape';
import {inly} from '../lib/inly.js';

const __filename = fileURLToPath(import.meta.url);
const tmp = () => mkdtempSync(tmpdir() + sep);

test('inly: extract: no args', (t) => {
    const [error] = tryCatch(inly);
    
    t.equal(error.message, 'from should be a string!', 'should throw when no args');
    t.end();
});

test('inly: extract: to', (t) => {
    const [error] = tryCatch(inly, 'hello');
    
    t.equal(error.message, 'to should be a string!', 'should throw when no to');
    t.end();
});

test('inly: extract: error: file not found', async (t) => {
    const expect = `ENOENT: no such file or directory, open 'hello.zip'`;
    const extracted = inly('hello.zip', 'hello');
    const [e] = await once(extracted, 'error');
    
    t.equal(e.message, expect, 'should emit error when file not found');
    t.end();
});

test('inly: extract: error: wrong file type', async (t) => {
    const expect = 'Not supported archive type: ".js"';
    const extracted = inly(__filename, tmp());
    
    const [{message}] = await once(extracted, 'error');
    
    t.equal(message, expect, 'should emit error when can not extract');
    t.end();
});
