const path = require('path');
const { parseCsv } = require('../parsers/csv-parser');

describe('parsers/csv-parser.js', () => {
    const testCsvPath = path.join(__dirname, 'fixtures', 'test.csv');

    describe('parseCsv', () => {
        test('should parse CSV file and return contacts array', async () => {
            const contacts = await parseCsv(testCsvPath);
            expect(contacts).toBeInstanceOf(Array);
            expect(contacts.length).toBe(4);
        });

        test('should parse contact with all fields', async () => {
            const contacts = await parseCsv(testCsvPath);
            const zhang = contacts[0];

            expect(zhang.fn).toBe('张 三');
            expect(zhang.n.given).toBe('张');
            expect(zhang.n.middle).toBe('三');
            expect(zhang.n.family).toBe('');
            expect(zhang.n.prefix).toBe('先生');
            expect(zhang.nickname).toBe('');
            expect(zhang.emails).toEqual([{ type: 'INTERNET', value: 'zhang@example.com' }]);
            expect(zhang.phones).toEqual([
                { type: 'HOME', value: '010-12345678' },
                { type: 'CELL', value: '13800138000' },
            ]);
            expect(zhang.org).toBe('ABC公司');
            expect(zhang.title).toBe('工程师');
            expect(zhang.bday).toBe('19900101');
            expect(zhang.note).toBe('测试备注');
        });

        test('should parse contact with partial fields', async () => {
            const contacts = await parseCsv(testCsvPath);
            const li = contacts[1];

            expect(li.fn).toBe('李  四');
            expect(li.n.given).toBe('李');
            expect(li.n.family).toBe('四');
            expect(li.phones).toEqual([{ type: 'CELL', value: '13900139000' }]);
            expect(li.emails).toEqual([]);
            expect(li.org).toBe('');
            expect(li.bday).toBe('19850515');
        });

        test('should parse contact with multiple phones and emails', async () => {
            const contacts = await parseCsv(testCsvPath);
            const wang = contacts[2];

            expect(wang.fn).toBe('王 五 六');
            expect(wang.n.given).toBe('王');
            expect(wang.n.middle).toBe('五');
            expect(wang.n.family).toBe('六');
            expect(wang.nickname).toBe('小王');
            expect(wang.phones).toEqual([
                { type: 'WORK', value: '13600136000' },
                { type: 'CELL', value: '13700137000' },
            ]);
            expect(wang.emails).toEqual([{ type: 'INTERNET', value: 'wang@example.com' }]);
            expect(wang.org).toBe('XYZ公司');
            expect(wang.title).toBe('经理');
        });

        test('should parse contact without name', async () => {
            const contacts = await parseCsv(testCsvPath);
            const noName = contacts[3];

            expect(noName.fn).toBe('');
            expect(noName.phones).toEqual([]);
        });

        test('should format birthday to YYYYMMDD', async () => {
            const contacts = await parseCsv(testCsvPath);
            expect(contacts[0].bday).toBe('19900101');
            expect(contacts[1].bday).toBe('19850515');
        });
    });
});
