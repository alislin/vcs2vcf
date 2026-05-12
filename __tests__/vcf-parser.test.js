const path = require('path');
const { parseVcf } = require('../parsers/vcf-parser');

describe('parsers/vcf-parser.js', () => {
    const testVcfPath = path.join(__dirname, 'fixtures', 'test.vcf');

    describe('parseVcf', () => {
        test('should parse VCF file and return contacts array', () => {
            const contacts = parseVcf(testVcfPath);
            expect(contacts).toBeInstanceOf(Array);
            expect(contacts.length).toBe(3);
        });

        test('should parse contact with all fields', () => {
            const contacts = parseVcf(testVcfPath);
            const zhang = contacts[0];

            expect(zhang.fn).toBe('张三');
            expect(zhang.n.family).toBe('');
            expect(zhang.n.given).toBe('张三');
            expect(zhang.n.middle).toBe('');
            expect(zhang.n.prefix).toBe('');
            expect(zhang.n.suffix).toBe('');
            expect(zhang.phones).toEqual([
                { type: 'CELL', value: '13800138000' },
                { type: 'HOME', value: '010-12345678' },
            ]);
            expect(zhang.emails).toEqual([{ type: 'INTERNET', value: 'zhang@example.com' }]);
            expect(zhang.org).toBe('ABC公司');
            expect(zhang.title).toBe('工程师');
            expect(zhang.bday).toBe('19900101');
            expect(zhang.note).toBe('测试备注');
            expect(zhang.uid).toBe('test-uid-001');
        });

        test('should parse Huawei extension fields', () => {
            const contacts = parseVcf(testVcfPath);
            const zhang = contacts[0];

            expect(zhang.hwFields['X-HW-TIMES-CONTACTED']).toBe('5');
            expect(zhang.hwFields['X-HW-RESERVED2']).toBe('{"GROUP_NAME":"家人"}');
            expect(zhang.hwFields['X-HW-VERSION']).toBe('90006300');
            expect(zhang.hwFields['X-CUSTOM-PARAM']).toBe('0;0');
        });

        test('should parse N field with family;given format', () => {
            const contacts = parseVcf(testVcfPath);
            const wang = contacts[2];

            expect(wang.n.family).toBe('王');
            expect(wang.n.given).toBe('五');
        });

        test('should parse contact with partial fields', () => {
            const contacts = parseVcf(testVcfPath);
            const li = contacts[1];

            expect(li.fn).toBe('李四');
            expect(li.phones).toEqual([{ type: 'CELL', value: '13900139000' }]);
            expect(li.emails).toEqual([]);
            expect(li.org).toBe('');
            expect(li.bday).toBe('19850515');
        });

        test('should parse multiple phone types', () => {
            const contacts = parseVcf(testVcfPath);
            const wang = contacts[2];

            expect(wang.phones).toEqual([
                { type: 'CELL', value: '13700137000' },
                { type: 'WORK', value: '021-87654321' },
            ]);
        });
    });
});
