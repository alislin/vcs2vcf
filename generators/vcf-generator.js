const fs = require('fs');
const crypto = require('crypto');
const { encodeToQuotedPrintable } = require('../utils/decoder');

function generateVcf(contacts, outputPath) {
    const vcfData = contacts.map(contactToVcf).join('\n');
    fs.writeFileSync(outputPath, vcfData, 'utf-8');
}

function contactToVcf(contact) {
    const fn = contact.fn ? `FN;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact.fn)}` : '';

    const nValue = `${encodeToQuotedPrintable(contact.n.family)};${encodeToQuotedPrintable(contact.n.given)};${encodeToQuotedPrintable(contact.n.middle)};${encodeToQuotedPrintable(contact.n.prefix)};${encodeToQuotedPrintable(contact.n.suffix)}`;
    const n = `N;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${nValue}`;

    const nickname = contact.nickname ? `NICKNAME;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact.nickname)}` : '';

    const phones = contact.phones.map(p => `TEL;${p.type}:${p.value}`).join('\n');

    const emails = contact.emails.map(e => `EMAIL;TYPE=${e.type}:${e.value}`).join('\n');

    const org = contact.org ? `ORG;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact.org)}` : '';

    const title = contact.title ? `TITLE;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact.title)}` : 'TITLE:';

    const bday = contact.bday ? `BDAY:${contact.bday}` : '';

    const note = contact.note ? `NOTE;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact.note)}` : '';

    const uid = contact.uid || crypto.randomUUID();

    const hwFields = Object.entries(contact.hwFields || {})
        .map(([key, value]) => `${key}:${value}`)
        .join('\n');

    const defaultHwFields = [
        'X-HW-TIMES-CONTACTED:0',
        'X-HW-RESERVED1:{"deviceCustomList":[]}',
        'X-HW-RESERVED2:{"GROUP_NAME":""}',
        'X-HW-VERSION:90006300',
        'X-CUSTOM-PARAM:0;0',
    ].join('\n');

    const hwOutput = hwFields || defaultHwFields;

    const lines = [
        'BEGIN:VCARD',
        'VERSION:2.1',
        fn,
        n,
        nickname,
        phones,
        emails,
        org,
        title,
        bday,
        note,
        hwOutput,
        `UID:${uid}`,
        'END:VCARD',
    ].filter(Boolean);

    return lines.join('\n');
}

module.exports = { generateVcf };
