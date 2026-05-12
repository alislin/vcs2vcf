const fs = require('fs');
const csv = require('csv-parser');
const quotedPrintable = require('quoted-printable');
const iconv = require('iconv-lite');

const inputCsvFile = 'contacts.csv'; // 替换为您的CSV文件路径
const outputVcfFile = 'contacts.vcf';

// 将输入字符串转换为UTF-8并进行quoted-printable编码
function encodeToQuotedPrintable(input) {
    if (!input || input === '') {
        return '';
    }
    const utf8String = iconv.encode(input, 'utf-8').toString('binary');
    return quotedPrintable.encode(utf8String);
}

function csvToVcf(csvFilePath, vcfFilePath) {
    const contacts = [];

    fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on('data', (row) => {
            // console.log(row);
            
            contacts.push(row);
        })
        .on('end', () => {
            const vcfData = contacts.map(contact => {
                const fullName = `${contact['First Name'] || ''} ${contact['Middle Name'] || ''} ${contact['Last Name'] || ''}`.trim();
                const encodedFullName = fullName ? `FN;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(fullName)}` : '';
                const encodedNickname = contact['Nickname'] ? `NICKNAME;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact['Nickname'])}` : '';
                const encodedCompany = contact['Company'] ? `ORG;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact['Company'])}` : '';
                const birthday = contact['Birthday'] ? `BDAY:${contact['Birthday'].replace(/-/g, '')}` : ''; // 格式化生日为YYYYMMDD

                const phoneNumbers = [
                    contact['Home Phone'] && `TEL;TYPE=HOME:${contact['Home Phone']}`,
                    contact['Home Phone 2'] && `TEL;TYPE=HOME:${contact['Home Phone 2']}`,
                    contact['Business Phone'] && `TEL;TYPE=WORK:${contact['Business Phone']}`,
                    contact['Business Phone 2'] && `TEL;TYPE=WORK:${contact['Business Phone 2']}`,
                    contact['Mobile Phone'] && `TEL;TYPE=CELL:${contact['Mobile Phone']}`,
                    contact['Car Phone'] && `TEL;TYPE=CAR:${contact['Car Phone']}`,
                    contact['Other Phone'] && `TEL;TYPE=OTHER:${contact['Other Phone']}`,
                    contact['Primary Phone'] && `TEL;TYPE=PREF:${contact['Primary Phone']}`,
                    contact['Pager'] && `TEL;TYPE=PAGER:${contact['Pager']}`,
                    contact['Business Fax'] && `TEL;TYPE=FAX,WORK:${contact['Business Fax']}`,
                    contact['Home Fax'] && `TEL;TYPE=FAX,HOME:${contact['Home Fax']}`,
                    contact['Other Fax'] && `TEL;TYPE=FAX,OTHER:${contact['Other Fax']}`,
                ].filter(Boolean).join('\n');

                const emails = [
                    contact['E-mail Address'] && `EMAIL;TYPE=INTERNET:${contact['E-mail Address']}`,
                    contact['E-mail 2 Address'] && `EMAIL;TYPE=INTERNET:${contact['E-mail 2 Address']}`,
                    contact['E-mail 3 Address'] && `EMAIL;TYPE=INTERNET:${contact['E-mail 3 Address']}`,
                ].filter(Boolean).join('\n');

                const notes = contact['Notes'] ? `NOTE;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact['Notes'])}` : '';

                return `BEGIN:VCARD
VERSION:2.1
${encodedFullName}
N;ENCODING=QUOTED-PRINTABLE;CHARSET=UTF-8:${encodeToQuotedPrintable(contact['Last Name'] || '')};${encodeToQuotedPrintable(contact['First Name'] || '')};${encodeToQuotedPrintable(contact['Middle Name'] || '')};${encodeToQuotedPrintable(contact['Title'] || '')};${encodeToQuotedPrintable(contact['Suffix'] || '')}
${encodedNickname}
${phoneNumbers}
${emails}
${encodedCompany}
TITLE:${contact['Job Title'] || ''}
${birthday}
${notes}
END:VCARD`.split('\n').filter(Boolean).join('\n'); // 去掉空行
            }).join('\n');

            fs.writeFile(vcfFilePath, vcfData, (err) => {
                if (err) {
                    console.error('Error writing VCF file:', err);
                } else {
                    console.log('VCF file has been saved.');
                }
            });
        });
}

csvToVcf(inputCsvFile, outputVcfFile);

