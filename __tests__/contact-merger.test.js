const { mergeContacts } = require('../merger/contact-merger');

describe('merger/contact-merger.js', () => {
    describe('mergeContacts', () => {
        test('should merge phones (deduplicate)', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [{ type: 'CELL', value: '13800138000' }],
                emails: [],
                org: 'ABC公司',
                title: '工程师',
                bday: '19900101',
                note: '旧备注',
                hwFields: { 'X-HW-TIMES-CONTACTED': '5' },
                uid: 'uid-001',
            };

            const newContact = {
                fn: '张三新',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [
                    { type: 'CELL', value: '13800138000' },
                    { type: 'HOME', value: '010-12345678' },
                ],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '新备注',
                hwFields: {},
                uid: '',
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.phones).toHaveLength(2);
            expect(merged.phones).toContainEqual({ type: 'CELL', value: '13800138000' });
            expect(merged.phones).toContainEqual({ type: 'HOME', value: '010-12345678' });
        });

        test('should merge phones with normalized match', () => {
            const oldContact = {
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
            };

            const newContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [{ type: 'CELL', value: '138 0013 8000' }],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.phones).toHaveLength(1);
        });

        test('should merge emails (deduplicate)', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [{ type: 'INTERNET', value: 'zhang@example.com' }],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: 'uid-001',
            };

            const newContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [
                    { type: 'INTERNET', value: 'zhang@example.com' },
                    { type: 'INTERNET', value: 'zhang2@example.com' },
                ],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.emails).toHaveLength(2);
        });

        test('should prefer old FN', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: 'uid-001',
            };

            const newContact = {
                fn: '张三新',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.fn).toBe('张三');
        });

        test('should prefer non-empty org/title/bday', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: 'ABC公司',
                title: '工程师',
                bday: '19900101',
                note: '',
                hwFields: {},
                uid: 'uid-001',
            };

            const newContact = {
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
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.org).toBe('ABC公司');
            expect(merged.title).toBe('工程师');
            expect(merged.bday).toBe('19900101');
        });

        test('should use new value if old is empty', () => {
            const oldContact = {
                fn: '',
                n: { family: '', given: '', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: 'uid-001',
            };

            const newContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: 'XYZ公司',
                title: '经理',
                bday: '19880808',
                note: '',
                hwFields: {},
                uid: '',
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.fn).toBe('张三');
            expect(merged.org).toBe('XYZ公司');
            expect(merged.title).toBe('经理');
            expect(merged.bday).toBe('19880808');
        });

        test('should merge notes', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '旧备注',
                hwFields: {},
                uid: 'uid-001',
            };

            const newContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '新备注',
                hwFields: {},
                uid: '',
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.note).toBe('旧备注 | 新备注');
        });

        test('should preserve old hwFields and uid', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: { 'X-HW-TIMES-CONTACTED': '5', 'X-HW-VERSION': '90006300' },
                uid: 'uid-001',
            };

            const newContact = {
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
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.hwFields).toEqual({ 'X-HW-TIMES-CONTACTED': '5', 'X-HW-VERSION': '90006300' });
            expect(merged.uid).toBe('uid-001');
        });

        test('should merge N fields correctly', () => {
            const oldContact = {
                fn: '张三',
                n: { family: '张', given: '三', middle: '', prefix: '先生', suffix: '' },
                phones: [],
                emails: [],
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: 'uid-001',
            };

            const newContact = {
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
            };

            const merged = mergeContacts(oldContact, newContact);

            expect(merged.n.family).toBe('张');
            expect(merged.n.given).toBe('三');
            expect(merged.n.prefix).toBe('先生');
        });
    });
});
