# Security Specification & Threat Model for Focus Flow

## Data Invariants
1. A profile cannot have unapproved properties and must restrict user profile modifications strictly to the authenticated owner.
2. A contact must belong to a specific owner, ensuring nobody else can read, write, or list other creators' contact lists.
3. A project's core status and role must be string-validated and restricted to the validated owner's sub-collection.
4. Financial transaction values (amounts) must be numeric, and recipient fields must have size bounds to prevent resource exhaustion.

## The "Dirty Dozen" Payloads

1. **Identity Spoofing Profile**: Attack where user `attacker_123` tries to create/update user profile `victim_456`.
2. **Untyped/Oversized Profile**: Attempting to upload a non-string `businessName` or a name longer than 200 characters.
3. **Privilege Escalation Profile**: Adding a ghost field like `isAdmin: true` to bypass verification rules.
4. **Foreign Contact Creation**: Attacker attempts to inject a contact directly inside a victim's contacts sub-collection.
5. **Oversized Notes on Contact**: Malicious payload targeting `contacts/{id}` with 1MB notes to cause denial of wallet/storage issues.
6. **No-ID Poisoning Project**: Creating a project with highly bloated characters in the document ID path variable.
7. **Invalid Status Project**: Creating a project with unsupported status or role formats to break application logic.
8. **Malicious Empty Arrays**: Injecting highly nested or infinite size arrays under `crewIds` to exhaust client processing memory.
9. **Foreign Project Hijacking**: Attacker attempting to read a victim's project collection.
10. **Negative Value Transaction**: Injecting a transaction with negative or infinite amount.
11. **Spoofed Project Reference**: Pointing a transaction's `projectId` to a different user's sub-collection or corrupted reference string.
12. **Unverified Email Modification**: Write attempt by a user whose `email_verified` claim is `false`.

## Target security rules
The rules strictly enforce owner-only validation, email-verified checks, standard schema properties, size bounds on every string or array, and default denial of all external paths.
