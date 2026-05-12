const { normalizePhone } = require('../utils/decoder');

function findDuplicate(newContact, existingContacts) {
    const newPhones = newContact.phones.map(p => normalizePhone(p.value)).filter(Boolean);

    if (newPhones.length > 0) {
        for (let i = 0; i < existingContacts.length; i++) {
            const existing = existingContacts[i];
            const existingPhones = existing.phones.map(p => normalizePhone(p.value)).filter(Boolean);

            const hasMatch = newPhones.some(newPhone =>
                existingPhones.some(existingPhone => newPhone === existingPhone)
            );

            if (hasMatch) {
                return i;
            }
        }
        return -1;
    }

    if (newContact.fn) {
        for (let i = 0; i < existingContacts.length; i++) {
            if (existingContacts[i].fn === newContact.fn) {
                return i;
            }
        }
    }

    return -1;
}

module.exports = { findDuplicate };
