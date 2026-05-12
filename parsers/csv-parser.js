const fs = require('fs');
const csv = require('csv-parser');

function parseCsv(filePath) {
    return new Promise((resolve, reject) => {
        const contacts = [];

        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => {
                const contact = mapCsvRowToContact(row);
                contacts.push(contact);
            })
            .on('end', () => {
                resolve(contacts);
            })
            .on('error', (err) => {
                reject(err);
            });
    });
}

function mapCsvRowToContact(row) {
    const firstName = row['First Name'] || row['\uFEFFFirst Name'] || '';
    const middleName = row['Middle Name'] || '';
    const lastName = row['Last Name'] || '';
    const fullName = `${firstName} ${middleName} ${lastName}`.trim();

    const phones = [];
    const phoneFields = [
        { key: 'Home Phone', type: 'HOME' },
        { key: 'Home Phone 2', type: 'HOME' },
        { key: 'Business Phone', type: 'WORK' },
        { key: 'Business Phone 2', type: 'WORK' },
        { key: 'Mobile Phone', type: 'CELL' },
        { key: 'Car Phone', type: 'CAR' },
        { key: 'Other Phone', type: 'OTHER' },
        { key: 'Primary Phone', type: 'PREF' },
        { key: 'Pager', type: 'PAGER' },
        { key: 'Business Fax', type: 'FAX,WORK' },
        { key: 'Home Fax', type: 'FAX,HOME' },
        { key: 'Other Fax', type: 'FAX,OTHER' },
    ];

    phoneFields.forEach(({ key, type }) => {
        if (row[key]) {
            phones.push({ type, value: row[key] });
        }
    });

    const emails = [];
    const emailFields = [
        'E-mail Address',
        'E-mail 2 Address',
        'E-mail 3 Address',
    ];

    emailFields.forEach((key) => {
        if (row[key]) {
            emails.push({ type: 'INTERNET', value: row[key] });
        }
    });

    let bday = '';
    if (row['Birthday']) {
        bday = row['Birthday'].replace(/-/g, '');
    }

    return {
        fn: fullName,
        n: {
            family: lastName,
            given: firstName,
            middle: middleName,
            prefix: row['Title'] || '',
            suffix: row['Suffix'] || '',
        },
        nickname: row['Nickname'] || '',
        phones,
        emails,
        org: row['Company'] || '',
        title: row['Job Title'] || '',
        bday,
        note: row['Notes'] || '',
        hwFields: {},
        uid: '',
    };
}

module.exports = { parseCsv };
