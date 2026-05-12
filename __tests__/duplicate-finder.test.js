const { findDuplicate } = require('../merger/duplicate-finder');

describe('merger/duplicate-finder.js', () => {
    const existingContacts = [
        {
            fn: '张三',
            n: { family: '', given: '张三', middle: '', prefix: '', suffix: '' },
            phones: [{ type: 'CELL', value: '13800138000' }, { type: 'HOME', value: '010-12345678' }],
            emails: [{ type: 'INTERNET', value: 'zhang@example.com' }],
            org: 'ABC公司',
            title: '工程师',
            bday: '19900101',
            note: '测试备注',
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
            bday: '19850515',
            note: '',
            hwFields: {},
            uid: 'uid-002',
        },
        {
            fn: '',
            n: { family: '', given: '', middle: '', prefix: '', suffix: '' },
            phones: [{ type: 'CELL', value: '13500135000' }],
            emails: [],
            org: '',
            title: '',
            bday: '',
            note: '',
            hwFields: {},
            uid: 'uid-003',
        },
    ];

    describe('findDuplicate - phone matching', () => {
        test('should find duplicate by exact phone match', () => {
            const newContact = {
                fn: '张三',
                phones: [{ type: 'CELL', value: '13800138000' }],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(0);
        });

        test('should find duplicate by normalized phone match (spaces)', () => {
            const newContact = {
                fn: '张三',
                phones: [{ type: 'CELL', value: '138 0013 8000' }],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(0);
        });

        test('should find duplicate by normalized phone match (dashes)', () => {
            const newContact = {
                fn: '张三',
                phones: [{ type: 'HOME', value: '010-12345678' }],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(0);
        });

        test('should find duplicate by any matching phone', () => {
            const newContact = {
                fn: '新名字',
                phones: [{ type: 'CELL', value: '13900139000' }],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(1);
        });
    });

    describe('findDuplicate - name matching', () => {
        test('should find duplicate by name when no phones', () => {
            const newContact = {
                fn: '李四',
                phones: [],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(1);
        });

        test('should not match by name if phones exist but do not match', () => {
            const newContact = {
                fn: '李四',
                phones: [{ type: 'CELL', value: '19900000000' }],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(-1);
        });
    });

    describe('findDuplicate - no duplicate', () => {
        test('should return -1 when no match', () => {
            const newContact = {
                fn: '王五',
                phones: [{ type: 'CELL', value: '19900000000' }],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(-1);
        });

        test('should return -1 for empty contact', () => {
            const newContact = {
                fn: '',
                phones: [],
                emails: [],
                n: {},
                org: '',
                title: '',
                bday: '',
                note: '',
                hwFields: {},
                uid: '',
            };

            const result = findDuplicate(newContact, existingContacts);
            expect(result).toBe(-1);
        });
    });
});
