const { normalizePhone } = require('../utils/decoder');

function mergeContacts(oldContact, newContact) {
    const merged = {
        fn: oldContact.fn || newContact.fn,
        n: {
            family: oldContact.n.family || newContact.n.family,
            given: oldContact.n.given || newContact.n.given,
            middle: oldContact.n.middle || newContact.n.middle,
            prefix: oldContact.n.prefix || newContact.n.prefix,
            suffix: oldContact.n.suffix || newContact.n.suffix,
        },
        nickname: oldContact.nickname || newContact.nickname,
        phones: mergePhones(oldContact.phones, newContact.phones),
        emails: mergeEmails(oldContact.emails, newContact.emails),
        org: oldContact.org || newContact.org,
        title: oldContact.title || newContact.title,
        bday: oldContact.bday || newContact.bday,
        note: mergeNotes(oldContact.note, newContact.note),
        hwFields: oldContact.hwFields,
        uid: oldContact.uid,
    };

    return merged;
}

function mergePhones(oldPhones, newPhones) {
    const merged = [...oldPhones];
    const existingNormalized = new Set(oldPhones.map(p => normalizePhone(p.value)));

    for (const newPhone of newPhones) {
        const normalized = normalizePhone(newPhone.value);
        if (normalized && !existingNormalized.has(normalized)) {
            merged.push(newPhone);
            existingNormalized.add(normalized);
        }
    }

    return merged;
}

function mergeEmails(oldEmails, newEmails) {
    const merged = [...oldEmails];
    const existingEmails = new Set(oldEmails.map(e => e.value.toLowerCase()));

    for (const newEmail of newEmails) {
        if (!existingEmails.has(newEmail.value.toLowerCase())) {
            merged.push(newEmail);
            existingEmails.add(newEmail.value.toLowerCase());
        }
    }

    return merged;
}

function mergeNotes(oldNote, newNote) {
    if (oldNote && newNote && oldNote !== newNote) {
        return `${oldNote} | ${newNote}`;
    }
    return oldNote || newNote;
}

module.exports = { mergeContacts };
