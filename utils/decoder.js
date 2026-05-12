const quotedPrintable = require('quoted-printable');
const iconv = require('iconv-lite');

function encodeToQuotedPrintable(input) {
    if (!input || input === '') {
        return '';
    }
    const utf8String = iconv.encode(input, 'utf-8').toString('binary');
    return quotedPrintable.encode(utf8String);
}

function decodeQuotedPrintable(encoded) {
    if (!encoded || encoded === '') {
        return '';
    }
    const decoded = quotedPrintable.decode(encoded);
    return iconv.decode(Buffer.from(decoded, 'binary'), 'utf-8');
}

function normalizePhone(phone) {
    if (!phone) return '';
    return phone.replace(/[\s\-\(\)\.]/g, '');
}

module.exports = {
    encodeToQuotedPrintable,
    decodeQuotedPrintable,
    normalizePhone
};
