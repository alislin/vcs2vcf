const fs = require('fs');
const path = require('path');
const { generateVcf } = require('../generators/vcf-generator');
const { parseVcf } = require('../parsers/vcf-parser');

describe('generators/vcf-generator.js', () => {
    const outputDir = path.join(__dirname, 'fixtures');
    const outputPath = path.join(outputDir, 'output-test.vcf');

    afterAll(() => {
        if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
        }
    });

    describe('generateVcf', () => {
        test('should generate VCF file', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                    phones: [{ type: 'CELL', value: '13800138000' }],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: '',
                },
            ];

            generateVcf(contacts, outputPath);

            expect(fs.existsSync(outputPath)).toBe(true);
        });

        test('should generate valid VCF that can be parsed back', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '张', given: '三', middle: '', prefix: '先生', suffix: '' },
                    phones: [
                        { type: 'CELL', value: '13800138000' },
                        { type: 'HOME', value: '010-12345678' },
                    ],
                    emails: [{ type: 'INTERNET', value: 'zhang@example.com' }],
                    org: 'ABC公司',
                    title: '工程师',
                    bday: '19900101',
                    note: '测试备注',
                    hwFields: {},
                    uid: 'test-uid-001',
                },
            ];

            generateVcf(contacts, outputPath);
            const parsed = parseVcf(outputPath);

            expect(parsed).toHaveLength(1);
            expect(parsed[0].fn).toBe('张三');
            expect(parsed[0].n.given).toBe('三');
            expect(parsed[0].n.family).toBe('张');
            expect(parsed[0].phones).toHaveLength(2);
            expect(parsed[0].emails).toHaveLength(1);
            expect(parsed[0].org).toBe('ABC公司');
            expect(parsed[0].title).toBe('工程师');
            expect(parsed[0].bday).toBe('19900101');
            expect(parsed[0].note).toBe('测试备注');
        });

        test('should generate UID if not provided', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                    phones: [],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: '',
                },
            ];

            generateVcf(contacts, outputPath);
            const content = fs.readFileSync(outputPath, 'utf-8');

            expect(content).toMatch(/UID:[a-f0-9-]{36}/);
        });

        test('should preserve provided UID', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                    phones: [],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: 'my-custom-uid',
                },
            ];

            generateVcf(contacts, outputPath);
            const parsed = parseVcf(outputPath);

            expect(parsed[0].uid).toBe('my-custom-uid');
        });

        test('should generate Huawei extension fields', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                    phones: [],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: '',
                },
            ];

            generateVcf(contacts, outputPath);
            const content = fs.readFileSync(outputPath, 'utf-8');

            expect(content).toContain('X-HW-TIMES-CONTACTED:0');
            expect(content).toContain('X-HW-RESERVED1:{"deviceCustomList":[]}');
            expect(content).toContain('X-HW-RESERVED2:{"GROUP_NAME":""}');
            expect(content).toContain('X-HW-VERSION:90006300');
            expect(content).toContain('X-CUSTOM-PARAM:0;0');
        });

        test('should preserve existing Huawei fields', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                    phones: [],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {
                        'X-HW-TIMES-CONTACTED': '10',
                        'X-HW-RESERVED2': '{"GROUP_NAME":"家人"}',
                    },
                    uid: 'uid-001',
                },
            ];

            generateVcf(contacts, outputPath);
            const parsed = parseVcf(outputPath);

            expect(parsed[0].hwFields['X-HW-TIMES-CONTACTED']).toBe('10');
            expect(parsed[0].hwFields['X-HW-RESERVED2']).toBe('{"GROUP_NAME":"家人"}');
        });

        test('should generate multiple contacts', () => {
            const contacts = [
                {
                    fn: '张三',
                    n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                    phones: [{ type: 'CELL', value: '13800138000' }],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: 'uid-001',
                },
                {
                    fn: '李四',
                    n: { family: '', given: '李四', middle: '', prefix: '', suffix: '' },
                    phones: [{ type: 'CELL', value: '13900139000' }],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: 'uid-002',
                },
            ];

            generateVcf(contacts, outputPath);
            const parsed = parseVcf(outputPath);

            expect(parsed).toHaveLength(2);
            expect(parsed[0].fn).toBe('张三');
            expect(parsed[1].fn).toBe('李四');
        });

        test('should handle empty contact', () => {
            const contacts = [
                {
                    fn: '',
                    n: { family: '', given: '', middle: '', prefix: '', suffix: '' },
                    phones: [],
                    emails: [],
                    org: '',
                    title: '',
                    bday: '',
                    note: '',
                    hwFields: {},
                    uid: '',
                },
            ];

            generateVcf(contacts, outputPath);
            const parsed = parseVcf(outputPath);

            expect(parsed).toHaveLength(1);
        });
    });
});
