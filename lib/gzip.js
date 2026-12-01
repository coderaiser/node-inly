import process from 'node:process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {inherits} from 'node:util';
import {EventEmitter} from 'node:events';
import pipe from 'pipe-io';
import through from 'through2';
import {tryToCatch} from 'try-to-catch';

const {stat} = fs.promises;

inherits(Gzip, EventEmitter);

export default (from, to) => {
    const emitter = new Gzip(from, to);
    
    process.nextTick(() => {
        emitter._start();
    });
    
    return emitter;
};

function Gzip(from, to) {
    EventEmitter.call(this);
    
    const name = path.basename(from.replace('.gz', ''));
    
    this._from = from;
    this._to = path.join(to, name);
    this._i = 0;
    this._n = 0;
    this._percent = 0;
    this._percentPrev = 0;
}

Gzip.prototype._start = async function() {
    const from = this._from;
    const to = this._to;
    
    const [statError, statData] = await tryToCatch(stat, from);
    
    if (statError)
        return this.emit('error', statError);
    
    if (!statData.size)
        return this.emit('error', Error('archive is empty'));
    
    this._n = statData.size;
    
    const unzipStream = zlib.createGunzip();
    const readStream = fs.createReadStream(from);
    const writeStream = fs.createWriteStream(to);
    const progressStream = this.getProgressStream();
    
    const [e] = await tryToCatch(pipe, [
        readStream,
        progressStream,
        unzipStream,
        writeStream,
    ]);
    
    if (e)
        return this.emit('error', e);
    
    this.emit('file', path.basename(to));
    this.emit('end');
};

Gzip.prototype.getProgressStream = function() {
    return through((chunk, enc, callback) => {
        this._i += chunk.length;
        this._progress();
        callback(null, chunk);
    });
};

Gzip.prototype._progress = function() {
    const value = Math.round(this._i * 100 / this._n);
    
    this._percent = value;
    
    if (value !== this._percentPrev) {
        this._percentPrev = value;
        this.emit('progress', value);
    }
};
