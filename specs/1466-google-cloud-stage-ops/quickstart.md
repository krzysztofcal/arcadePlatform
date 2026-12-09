# Validation after implementation GO

1. Run `node --test tests/google-cloud-stage-ops.test.mjs`. Cover wrong actor/ref/attempt, wrong resource, valid OFF and ON, unexpected configuration, failed GET and sanitized errors. Use deterministic local fixtures and mocked fetch.
2. After separate OWNER bootstrap GO, verify the pinned Stage topic, exact WIF claim mappings, Environment protection, and effective reader permissions. Confirm GET on target, absent update/consume/actAs, and denied other-resource GET. Use IAM permission inspection for the negative mutation checks. Record only sanitized evidence.
3. After separate live verification GO, dispatch a status read from main as the App and compare the receipt with the existing approved operator readback. No forced toggle or new purchase to exercise status. Emergency toggles still use the existing VC8 procedure.
