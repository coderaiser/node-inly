import process from 'node:process';
import path from 'node:path';
import util from 'node:util';
import {EventEmitter} from 'node:events';
import {onezip} from 'onezip';
import jaguar from 'jaguar';
import bizzy from 'bizzy';
import gzip from './gzip.js';
import bzip2 from './bzip2.js';
import rar from './rar.js';

const isString = (a) => typeof a === 'string';

util.inherits(Inly, EventEmitter);

export const inly = (from, to) => {
    check(from, to);
    const emitter = new Inly(from, to);
    
    process.nextTick(() => {
        emitter._start();
    });
    
    return emitter;
};

function check(from, to) {
    if (!isString(from))
        throw Error('from should be a string!');
    
    if (!isString(to))
        throw Error('to should be a string!');
}

function Inly(from, to) {
    this._from = from;
    this._to = to;
    
    EventEmitter.call(this);
}

function getExtractor(name) {
    if (/\.zip/.test(name))
        return onezip.extract;
    
    if (/\.(tar\.gz|tgz|tar)$/.test(name))
        return jaguar.extract;
    
    if (/\.(tar\.bz2|tbz2|tar)$/.test(name))
        return bizzy;
    
    if (/\.gz/.test(name))
        return gzip;
    
    if (/\.bz2/.test(name))
        return bzip2;
    
    if (/\.rar/.test(name))
        return rar;
}

Inly.prototype._start = function() {
    const from = this._from;
    const to = this._to;
    const ext = path.extname(from);
    const error = Error(`Not supported archive type: "${ext}"`);
    const extractor = getExtractor(from);
    
    if (!extractor)
        return this.emit('error', error);
    
    extractor(from, to)
        .on('error', (e) => {
            this.emit('error', e);
        })
        .on('progress', (n) => {
            this.emit('progress', n);
        })
        .on('file', (file) => {
            this.emit('file', file);
        })
        .on('end', () => {
            this.emit('end');
        });
};
