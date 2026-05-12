const fs = require('fs');
const { decodeQuotedPrintable } = require('../utils/decoder');

function parseVcf(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const vcardBlocks = extractVcardBlocks(content);
    return vcardBlocks.map(parseVcardBlock);
}

function extractVcardBlocks(content) {
    const blocks = [];
    const lines = content.split('\n');
    let currentBlock = [];
    let inBlock = false;

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed === 'BEGIN:VCARD') {
            inBlock = true;
            currentBlock = [trimmed];
        } else if (trimmed === 'END:VCARD') {
            currentBlock.push(trimmed);
            blocks.push(currentBlock.join('\n'));
            inBlock = false;
            currentBlock = [];
        } else if (inBlock) {
            currentBlock.push(line);
        }
    }

    return blocks;
}

function parseVcardBlock(block) {
    const lines = block.split('\n');
    const contact = {
        fn: '',
        n: { family: '', given: '', middle: '', prefix: '', suffix: '' },
        nickname: '',
        phones: [],
        emails: [],
        org: '',
        title: '',
        bday: '',
        note: '',
        hwFields: {},
        uid: '',
    };

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'BEGIN:VCARD' || trimmed === 'END:VCARD' || trimmed.startsWith('VERSION:')) {
            continue;
        }

        if (trimmed.startsWith('FN')) {
            contact.fn = extractFieldValue(trimmed);
        } else if (trimmed.startsWith('N;')) {
            const rawValue = extractRawValue(trimmed);
            const parts = rawValue.split(';');
            contact.n.family = decodeQuotedPrintable(parts[0] || '');
            contact.n.given = decodeQuotedPrintable(parts[1] || '');
            contact.n.middle = decodeQuotedPrintable(parts[2] || '');
            contact.n.prefix = decodeQuotedPrintable(parts[3] || '');
            contact.n.suffix = decodeQuotedPrintable(parts[4] || '');
        } else if (trimmed.startsWith('N:')) {
            const value = trimmed.substring(2);
            const parts = value.split(';');
            contact.n.family = parts[0] || '';
            contact.n.given = parts[1] || '';
            contact.n.middle = parts[2] || '';
            contact.n.prefix = parts[3] || '';
            contact.n.suffix = parts[4] || '';
        } else if (trimmed.startsWith('NICKNAME')) {
            contact.nickname = extractFieldValue(trimmed);
        } else if (trimmed.startsWith('TEL')) {
            const phone = parseTelLine(trimmed);
            if (phone) {
                contact.phones.push(phone);
            }
        } else if (trimmed.startsWith('EMAIL')) {
            const email = parseEmailLine(trimmed);
            if (email) {
                contact.emails.push(email);
            }
        } else if (trimmed.startsWith('ORG')) {
            contact.org = extractFieldValue(trimmed);
        } else if (trimmed.startsWith('TITLE')) {
            contact.title = extractFieldValue(trimmed);
        } else if (trimmed.startsWith('BDAY')) {
            contact.bday = trimmed.substring(5);
        } else if (trimmed.startsWith('NOTE')) {
            contact.note = extractFieldValue(trimmed);
        } else if (trimmed.startsWith('UID')) {
            contact.uid = trimmed.substring(4);
        } else if (trimmed.startsWith('X-HW-') || trimmed.startsWith('X-CUSTOM-')) {
            const eqIndex = trimmed.indexOf(':');
            if (eqIndex !== -1) {
                const key = trimmed.substring(0, eqIndex);
                const value = trimmed.substring(eqIndex + 1);
                contact.hwFields[key] = value;
            }
        }
    }

    return contact;
}

function extractFieldValue(line) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) return '';
    const value = line.substring(colonIndex + 1);
    return decodeQuotedPrintable(value);
}

function extractRawValue(line) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) return '';
    return line.substring(colonIndex + 1);
}

function parseTelLine(line) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) return null;

    const value = line.substring(colonIndex + 1).trim();
    let type = 'OTHER';

    if (line.includes('TYPE=')) {
        const typeMatch = line.match(/TYPE=([^;:]+)/i);
        if (typeMatch) {
            type = typeMatch[1];
        }
    } else if (line.includes(';CELL') || line.endsWith(';CELL')) {
        type = 'CELL';
    } else if (line.includes(';HOME') || line.endsWith(';HOME')) {
        type = 'HOME';
    } else if (line.includes(';WORK') || line.endsWith(';WORK')) {
        type = 'WORK';
    } else if (line.includes(';FAX')) {
        type = 'FAX';
    }

    return { type, value };
}

function parseEmailLine(line) {
    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) return null;

    const value = line.substring(colonIndex + 1).trim();
    let type = 'INTERNET';

    if (line.includes('TYPE=')) {
        const typeMatch = line.match(/TYPE=([^;:]+)/i);
        if (typeMatch) {
            type = typeMatch[1];
        }
    }

    return { type, value };
}

module.exports = { parseVcf };
