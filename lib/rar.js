import process from 'node:process';
import {inherits} from 'node:util';
import {EventEmitter} from 'node:events';
import unrar from 'node-unrar-js';
import {tryCatch} from 'try-catch';
import {tryToCatch} from 'try-to-catch';

const isDirectory = (file) => file.fileHeader.flags.directory;
const isNotDirectory = (file) => !isDirectory(file);
const toName = (file) => file.fileHeader.name;

function toFiles(result) {
    const files = Array.from(result.files);
    
    return files.filter(isNotDirectory);
}

inherits(Rar, EventEmitter);

export default (from, to) => {
    const emitter = new Rar(from, to);
    
    process.nextTick(() => {
        emitter._start();
    });
    
    return emitter;
};

function Rar(from, to) {
    this._from = from;
    this._to = to;
}

Rar.prototype._start = async function() {
    const from = this._from;
    const to = this._to;
    
    const extractor = await unrar.createExtractorFromFile({
        filepath: from,
        targetPath: to,
    });
    
    const [extractError, result] = await tryToCatch(() => extractor.extract());
    
    if (extractError)
        return this.emit('error', extractError);
    
    const [filesError, files] = tryCatch(toFiles, result);
    
    if (filesError)
        return this.emit('error', filesError);
    
    files.forEach(this._emitFile, this);
    this.emit('end');
};

Rar.prototype._emitFile = function(file, index, files) {
    const percent = Math.round((index + 1) * 100 / files.length);
    
    this.emit('file', toName(file));
    this.emit('progress', percent);
};
